import { defaultGiftClues, defaultItinerary } from './travel-options.mjs';

export const moduleLabels = {
  cover_letter: '封面和信',
  tickets: '挂照和票根',
  travel_map: '航程',
  film: '拍照和胶片',
  rain_journal: '雨天手账',
  gift_reveal: '聚会和礼物',
  card_pack: '盲袋卡包',
};

export const themeLabels = { birthday: '生日', confession: '表白', invitation: '邀请函' };

export const defaultModules = () => Object.keys(moduleLabels).map(id => ({ id, enabled: true }));

export function normalizeModules(value) {
  if (value === undefined) return defaultModules();
  if (!Array.isArray(value) || value.length > Object.keys(moduleLabels).length) throw new Error('环节组合格式有误。');
  const seen = new Set();
  const result = value.map(item => {
    if (!item || !Object.hasOwn(moduleLabels, item.id) || typeof item.enabled !== 'boolean' || seen.has(item.id)) {
      throw new Error('环节组合包含无效或重复的环节。');
    }
    seen.add(item.id);
    return { id: item.id, enabled: item.enabled };
  });
  return [...result, ...defaultModules().filter(item => !seen.has(item.id)).map(item => ({ ...item, enabled: false }))];
}

const commonFields = (title, cover, message, bookingQuestion, ticketTitle, journal, party, film, rainCaptions, names) => ({
  cover_letter: { title, cover, message },
  tickets: { ticketTitle },
  travel_map: { bookingQuestion },
  film: { film },
  rain_journal: { journal, rainCaptions },
  gift_reveal: { party },
  card_pack: { names },
});

export const themeDefaults = {
  birthday: commonFields(
    '今天是你的生日', ['今天是', '你的', '生日！'], '今天想把喜欢的瞬间都送给你。吹完蜡烛，我们再合拍一张吧。生日快乐！',
    '一起去过生日吗？', '生日同行票',
    { title: '生日手记', entry: '先避一会儿雨，再去吃蛋糕。', note: '蛋糕留着，等雨停了分。' },
    { message: '我把窗边的位置留给你，来吹蜡烛吧。', toast: ['为今天的主角', '也为新一岁！'] },
    ['生日第一张', '先碰个杯', '灯亮起来了', '再许个愿'], ['等你来', '有灯的傍晚'],
    ['生日礼物', '许个愿', '切蛋糕', '合张影', '吹蜡烛', '明年见'],
  ),
  confession: commonFields(
    '有句话想说给你', ['有句话', '想说', '给你听'], '和你走过的那段路，我后来又走了几次。每次路过桥边，还是想起你。今天想亲口说，我喜欢你。',
    '再陪我走一段吗？', '只给你的票',
    { title: '想起你的两页', entry: '和你一起走，绕远一点也没关系。', note: '下次还想和你撑一把伞。' },
    { message: '话还没说完。坐下来，听我慢慢说吧。', toast: ['为第一次见面', '也为此刻的我们。'] },
    ['第一次见你', '说了很久的话', '一起走过', '那天的倒影'], ['见你之前', '舍不得回家'],
    ['第一次', '想起你', '给你的', '悄悄话', '下一次', '还想见你'],
  ),
  invitation: commonFields(
    '杭州春日见面', ['Meet me', 'by the', 'water.'], '小俞，三月的风把柳岸吹绿了。周日下午来喝茶吧。我们沿着湖走，看到喜欢的光就停一下。',
    '一起去柳岸吗？', '春日同行票',
    { title: '柳岸两页', entry: 'Walk slowly. Stay for tea.', note: '如果下雨，我们就慢慢等晴。' },
    { message: '我到了，窗边有两个位置。给你留一杯热茶。', toast: ['为这个下午', '也为下一次见面。'] },
    ['By the lake', 'Two cups', 'The old lamp', 'Lake reflections'], ['Before tea', 'At sunset'],
    ['小俞', '林岚', '白芷', '阿澄', '柚子', '留给明天'],
  ),
};

export function defaultTextEdits(raw, theme, modules) {
  return modules.flatMap(id => Object.entries(themeDefaults[theme][id]).flatMap(([key, value]) => {
    if (key === 'bookingQuestion' && raw.route.mapMode) {
      const memories = [raw.route, raw.route.alternate].filter(Boolean).flatMap(route => {
        const defaults = defaultItinerary(theme, route.mapMode).stops;
        return route.stops.flatMap(stop => {
          const seed = defaults.find(item => item.city === stop.city);
          return seed ? [[stop, 'caption', seed.caption]] : [];
        });
      });
      return [[raw, key, value], ...memories];
    }
    if (key === 'film') return value.map((caption, index) => [raw.film[index], 'caption', caption]);
    if (key === 'rainCaptions') return value.map((caption, index) => [raw.journal.photos[index], 'caption', caption]);
    if (key === 'names') return raw.packs.map((pack, index) => [pack, 'name', value[index]]);
    if (key === 'cover') return value.map((line, index) => [raw.cover, index, line]);
    if (key === 'party') return [[raw.party, 'message', value.message], ...value.toast.map((line, index) => [raw.party.toast, index, line]),
      ...(raw.party.gift ? [[raw.party.gift, 'clue', defaultGiftClues[theme]]] : [])];
    if (key === 'journal') return Object.entries(value).map(([part, copy]) => [raw.journal, part, copy]);
    return [[raw, key, value]];
  }));
}

