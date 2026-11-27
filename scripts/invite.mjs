import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { readFileSync, realpathSync } from 'node:fs';
import { cp, mkdir, realpath, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkedProject, packProject, packWebsite, readProject } from './portable.mjs';

const assetRoot = fileURLToPath(new URL('../assets/', import.meta.url));
const player = path.join(assetRoot, 'player');
const [command, source, destination] = process.argv.slice(2);
const reply = value => console.log(value);

async function templateFiles() {
  const listing = JSON.parse(await readFile(path.join(assetRoot, 'template-files.json'), 'utf8'));
  return new Map(await Promise.all(listing.map(async name => [name, await readFile(path.join(player, name))])));
}

async function loadProject(source) {
  if (source.toLowerCase().endsWith('.zip')) return readProject(await readFile(source));
  const raw = JSON.parse(await readFile(path.join(source, 'invite.json'), 'utf8'));
  const directory = await realpath(source);
  const photos = checkedProject(raw, file => {
    try {
      const actual = realpathSync(path.join(directory, file));
      if (path.relative(directory, actual) !== path.normalize(file)) throw new Error('照片必须放在当前工程的 media 目录内。');
      return readFileSync(actual);
    }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
  });
  return { raw, photos };
}

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.wav': 'audio/wav' };

async function main() {
  if (!source || !['init', 'check', 'preview', 'export'].includes(command) || (command === 'export' && !destination)) {
    throw new Error('用法：node invite.mjs init|check|preview <工程目录或工程包>，或 export <工程目录或工程包> <新成品目录>。');
  }
  if (command === 'init') {
    await mkdir(source);
    const raw = JSON.parse(await readFile(path.join(player, 'invite.json'), 'utf8'));
    raw.id = 'inv-' + randomUUID();
    await writeFile(path.join(source, 'invite.json'), JSON.stringify(raw, null, 2) + '\n');
    await cp(path.join(player, 'media'), path.join(source, 'media'), { recursive: true });
    reply(`工程已创建于 ${source}`);
    return;
  }
  const { raw, photos } = await loadProject(source);
  if (command === 'check') { reply(`配置通过。${raw.title}，${photos.size} 个已引用图片文件。`); return; }
  const template = await templateFiles();
  if (command === 'preview') {
    const content = new Map([...template, ...photos, ['invite.json', Buffer.from(JSON.stringify(raw))]]);
    createServer((request, response) => {
      const file = new URL(request.url, 'http://127.0.0.1').pathname.slice(1) || 'index.html';
      const bytes = content.get(file);
      if (!bytes) { response.writeHead(404).end(); return; }
      response.writeHead(200, { 'Content-Type': types[path.extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' }).end(bytes);
    }).listen(0, '127.0.0.1', function () { reply(`http://127.0.0.1:${this.address().port}/`); });
    return;
  }
  const engineering = packProject(raw, photos);
  const website = await packWebsite(template, raw, photos);
  await mkdir(destination);
  await writeFile(path.join(destination, 'project.zip'), engineering);
  await writeFile(path.join(destination, 'website.zip'), website);
  reply(`已导出 ${destination} 下的 project.zip 与 website.zip。`);
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
