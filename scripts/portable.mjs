import { strFromU8, strToU8, unzipSync, zipSync } from './fflate.mjs';
import { configure, mediaPath, photoSlots } from './content.mjs';

export const mediaLimit = 8 * 1024 * 1024;
const projectLimit = 30 * 1024 * 1024;
const configName = 'invite.json';
const base = 'https://preview.invalid/';

function photoFormat(bytes) {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'jpeg';
  if ([137,80,78,71,13,10,26,10].every((value, i) => bytes[i] === value)) return 'png';
  if (strFromU8(bytes.subarray(0, 4), true) === 'RIFF' && strFromU8(bytes.subarray(8, 12), true) === 'WEBP') return 'webp';
}

export function photoType(path, bytes) {
  const extension = path.split('.').at(-1).toLowerCase().replace(/^jpg$/, 'jpeg');
  if (!mediaPath.test(path) || !bytes?.length || bytes.length > mediaLimit || photoFormat(bytes) !== extension) {
    throw new Error(`照片「${path}」缺失、格式不符或超过 8 MB。`);
  }
  return 'image/' + extension;
}

export function checkedProject(raw, getFile) {
  configure(raw, base);
  const photos = new Map();
  let size = 0;
  for (const { file } of photoSlots(raw)) {
    if (photos.has(file)) continue;
    const bytes = getFile(file);
    photoType(file, bytes);
    photos.set(file, bytes);
    size += bytes.length;
    if (size > projectLimit) throw new Error('本邀请函的照片合计超过 30 MB，请缩小照片再试。');
  }
  return photos;
}

export function readProject(zip) {
  if (zip.length > projectLimit + 128 * 1024) throw new Error('工程包超过 30 MB。');
  let total = 0;
  const seen = new Set();
  const entries = unzipSync(zip, { filter: ({ name, originalSize }) => {
    if (seen.has(name) || seen.size >= 47 || (name !== configName && !mediaPath.test(name))) {
      throw new Error('工程包只接受 invite.json 和引用到的照片。');
    }
    if (originalSize > (name === configName ? 64 * 1024 : mediaLimit) ||
        (name !== configName && (total += originalSize) > projectLimit)) {
      throw new Error('工程包中有文件超过大小限制。');
    }
    seen.add(name);
    return true;
  } });
  if (!entries[configName]) throw new Error('工程包缺少 invite.json。');
  const raw = JSON.parse(strFromU8(entries[configName]));
  const photos = checkedProject(raw, file => entries[file]);
  return { raw, photos };
}

export function packProject(raw, photos) {
  const entries = Object.fromEntries(checkedProject(raw, file => photos.get(file)));
  entries[configName] = strToU8(JSON.stringify(raw, null, 2) + '\n');
  return zipSync(entries, { level: 0 });
}

async function sha256(bytes) {
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return [...hash].map(value => value.toString(16).padStart(2, '0')).join('');
}

export async function releaseInvitation(raw, photos) {
  const { releaseId: previousRelease, ...content } = raw;
  const files = [...photos.keys()].sort();
  const media = await Promise.all(files.map(async name => [name, await sha256(photos.get(name))]));
  const fingerprint = JSON.stringify([content, media], (_, value) => value && typeof value === 'object' && !Array.isArray(value)
    ? Object.fromEntries(Object.keys(value).sort().map(key => [key, value[key]])) : value);
  return { ...content, releaseId: await sha256(strToU8(fingerprint)) };
}

export async function packWebsite(template, raw, photos) {
  const entries = Object.fromEntries(template);
  if (!entries['index.html'] || !entries['film-lab.html']) throw new Error('播放器包不完整，请重新打开编辑页。');
  const selected = checkedProject(raw, file => photos.get(file));
  Object.assign(entries, Object.fromEntries(selected));
  entries[configName] = strToU8(JSON.stringify(await releaseInvitation(raw, selected), null, 2) + '\n');
  return zipSync(entries, { level: 0 });
}
