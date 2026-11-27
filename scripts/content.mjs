import { normalizeModules, themeLabels } from './journey-options.mjs';
import { cityName, mapCities, maxTravelStops } from './travel-options.mjs';

export let content = typeof window === 'undefined' ? undefined : window.frameElement?.inviteContent;
export const photos = content
  ? { bridge: content.journal.photos[1], stairs: content.journal.photos[0], blueHour: content.place }
  : { bridge: { src: '', position: 'center' }, stairs: undefined, blueHour: undefined };
export const levels = Object.fromEntries([0, 1, 2, 3, 4, 7].map(id => [id, { title: '', text: '' }]));

function field(value, label, limit) {
  if (typeof value !== 'string' || !value.trim() || [...value].length > limit) {
    throw new Error(`${label}请填写 1–${limit} 个字符。`);
  }
  return value.trim();
}

function slots(items, count, label) {
  if (!Array.isArray(items) || items.length !== count) throw new Error(`${label}需要 ${count} 项。`);
  return items;
}

export const mediaPath = /^media\/[a-z0-9_-]+\.(webp|png|jpe?g)$/i;

export function photoSlots(raw) {
  return [...raw.hanging, raw.letterPhoto, ...raw.ticketPhotos, ...raw.film, ...raw.journal.photos,
    ...raw.packs.flatMap(pack => pack.photos),
    ...(raw.route.mapMode ? raw.route.stops.map(stop => stop.photo) : []),
    ...(raw.route.alternate?.stops.map(stop => stop.photo) ?? []),
    ...(raw.party.gift ? [raw.party.gift.photo] : [])];
}

function photo(raw, label, resolve) {
  if (!raw || typeof raw.file !== 'string' || !mediaPath.test(raw.file)) {
    throw new Error(`${label}请选择 media 目录中有效的照片。`);
  }
  const position = raw.position ?? '50% 50%';
  if (typeof position !== 'string' || !/^(?:100|\d{1,2})% (?:100|\d{1,2})%$/.test(position)) {
    throw new Error(`${label}裁切焦点的格式为「50% 50%」。`);
  }
  return { src: resolve(raw.file), label: field(raw.label ?? label, label, 48), position };
}

export function configure(raw, base, resolve = file => new URL(file, base).href) {
  if (raw?.schemaVersion !== 1 || raw?.templateVersion !== 'six-scenes-1') throw new Error('该邀请函格式版本暂不支持。');
  if (typeof raw.id !== 'string' || !/^[a-z0-9-]{1,48}$/.test(raw.id)) throw new Error('请使用有效的邀请函编号。');
  if (raw.releaseId !== undefined && (typeof raw.releaseId !== 'string' || !/^[a-f0-9]{64}$/.test(raw.releaseId))) throw new Error('成品的版本编号无效。');
  const date = field(raw.date, '活动日期', 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date) {
    throw new Error('请填写有效的活动日期（YYYY-MM-DD）。');
  }
  const time = field(raw.time, '活动时间', 5);
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new Error('请填写有效的活动时间（HH:MM）。');
  const timeZone = field(raw.timeZone ?? 'Asia/Shanghai', '活动时区', 64);
  try { new Intl.DateTimeFormat('zh-CN', { timeZone }); } catch { throw new Error('请填写有效的活动时区。'); }
  const picture = (rawPhoto, label) => photo(rawPhoto, label, resolve);
  const film = slots(raw.film, 4, '胶片').map((item, index) => {
    const selected = picture(item, `胶片第 ${index + 1} 格`);
    return { ...selected, sketch: selected.src, fit: 'cover', caption: field(item.caption, '胶片题签', 26) };
  });
  const journal = slots(raw.journal?.photos, 2, '手账照片').map((item, index) => ({
    ...picture(item, `手账第 ${index + 1} 页`), caption: field(item.caption, '手账题签', 26),
  }));
  const hanging = slots(raw.hanging, 5, '挂照').map((item, index) => picture(item, `第 ${index + 1} 张挂照`));
  if (!Array.isArray(raw.packs) || raw.packs.length < 1 || raw.packs.length > 6) throw new Error('请选择 1–6 个卡包。');
  const packCount = raw.packCount ?? raw.packs.length;
  if (!Number.isInteger(packCount) || packCount < 1 || packCount > raw.packs.length) throw new Error('卡包数量无效。');
  const packs = raw.packs.map((pack, index) => {
    const id = 'abcdef'[index];
    const name = field(pack?.name, `第 ${index + 1} 个包名`, 12);
    if (typeof pack.color !== 'string' || !/^#[0-9a-f]{6}$/i.test(pack.color)) throw new Error(`${name}的颜色请使用六位色值。`);
    return {
      id, name, color: pack.color, handwriting: true, vintage: true,
      photos: slots(pack.photos, 3, `${name}的照片`).map((item, i) => {
        const image = picture(item, `${name} · 第 ${i + 1} 张`);
        return { ...image, foil: image.src, album: 'together' };
      }),
    };
  });
  let flight;
  if (raw.route?.mapMode !== undefined) {
    const itinerary = ({ mapMode, stops }) => {
      if (!Object.hasOwn(mapCities, mapMode)) throw new Error('请选择中国版或世界版地图。');
      if (!Array.isArray(stops) || stops.length < 2 || stops.length > maxTravelStops) throw new Error('航程需要 2–6 站。');
      return {
        mapMode,
        stops: stops.map((stop, index) => {
          const city = cityName(field(stop?.city, `第 ${index + 1} 站城市`, 16));
          if (!Object.hasOwn(mapCities[mapMode], city)) throw new Error(`第 ${index + 1} 站「${city}」不在此地图的城市列表中。`);
          return { city, coordinates: mapCities[mapMode][city], caption: field(stop.caption, `第 ${index + 1} 站回忆`, 32),
            photo: picture(stop.photo, `${city}相片`) };
        }),
      };
    };
    const active = itinerary(raw.route);
    const alternate = raw.route.alternate ? itinerary(raw.route.alternate) : undefined;
    if (alternate?.mapMode === active.mapMode) throw new Error('两套航程需要使用不同的地图。');
    flight = { depart: active.stops[0].city, transfer: active.stops[1].city, arrive: active.stops.at(-1).city,
      itinerary: active, alternate };
  } else {
    flight = Object.fromEntries(['depart', 'transfer', 'arrive'].map(key => [key, field(raw.route?.[key], '路线地名', 12)]));
    flight.stops = slots(raw.route?.stops, 4, '集合路线的起点').map(stop => field(stop, '起点地名', 12));
    flight.photos = hanging.map(item => item.src);
  }
  const gift = raw.party?.gift;
  const giftEnabled = raw.party?.giftEnabled;
  if (giftEnabled !== undefined && typeof giftEnabled !== 'boolean') throw new Error('现实礼物模式无效。');
  const physicalGift = gift ? { photo: picture(gift.photo, '现实礼物照片'), clue: field(gift.clue, '现实藏礼提示', 64) } : undefined;
  const letterPhoto = picture(raw.letterPhoto, '邀请函邮票照片');
  const ticketPhotos = slots(raw.ticketPhotos, 2, '票根照片').map((item, i) => picture(item, `第 ${i + 1} 张票根照片`));
  const themePreset = raw.themePreset ?? 'invitation';
  if (!Object.hasOwn(themeLabels, themePreset)) throw new Error('请选择有效的主题。');
  const modules = normalizeModules(raw.modules);
  content = {
    themePreset, modules: raw.modules === undefined ? undefined : modules,
    checkpointId: `${raw.id}-${raw.templateVersion}${raw.releaseId ? '-' + raw.releaseId : ''}`,
    title: field(raw.title, '活动标题', 24), to: field(raw.to, '收件称呼', 16), from: field(raw.from, '落款', 16),
    date, time, timeZone, placeName: field(raw.place, '活动地点', 32), message: field(raw.message, '邀请正文', 160),
    cover: slots(raw.cover, 3, '封面题字').map(line => field(line, '封面题字', 14)),
    bookingQuestion: field(raw.bookingQuestion, '订票问句', 24),
    reveals: { admit: field(raw.ticketTitle, '票面标题', 18) },
    capturedPhoto: film[0], film,
    place: ticketPhotos[0], hanging, letterPhoto, ticketPhotos, packs: packs.slice(0, packCount),
    journal: {
      title: field(raw.journal.title, '手账标题', 18), entry: field(raw.journal.entry, '手账手记', 48),
      note: field(raw.journal.note, '雨中短句', 32), leftCaption: journal[0].caption, rightCaption: journal[1].caption, photos: journal,
    },
    flight,
    party: {
      portrait: film[0].src,
      message: field(raw.party?.message, '聚会留言', 60),
      toast: slots(raw.party?.toast, 2, '祝词').map(line => field(line, '祝词', 24)),
      gift: giftEnabled === false ? undefined : physicalGift,
    },
  };
  return content;
}
