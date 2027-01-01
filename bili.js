import https from 'node:https';
import crypto from 'node:crypto';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const REFERER = 'https://www.bilibili.com/';
const COOKIE = 'buvid3=00000000-0000-0000-0000-000000000000infoc; b_nut=1700000000; CURRENT_FNVAL=4048';
const WBI_MIX = [46,47,18,2,53,8,23,32,15,50,10,31,58,3,45,35,27,43,5,49,33,9,42,19,29,28,14,39,12,38,41,13,37,48,7,16,24,55,40,61,26,17,0,1,60,51,30,4,22,25,54,21,56,59,6,63,57,62,11,36,20,34,44,52];

export const CATEGORIES = [
  { id: 'music', label: '音乐', queries: ['音乐 MV', '现场 live 音乐', '原创音乐'] },
  { id: 'novel', label: '小说', queries: ['有声小说', '小说 有声书 全集', '有声书 广播剧'] },
  { id: 'comedy', label: '相声小品', queries: ['相声 全集', '小品 合集', '脱口秀 相声'] },
];

const json = (res, status, data) => {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'no-store',
  });
  res.end(body);
};

function get(url, headers = {}, redirects = 0) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, {
      headers: { 'User-Agent': UA, Referer: REFERER, Cookie: COOKIE, ...headers },
    }, (res) => {
      if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location && redirects < 3) {
        res.resume();
        const next = new URL(res.headers.location, url).href;
        resolve(get(next, headers, redirects + 1));
        return;
      }
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks).toString('utf8') }));
      res.on('error', reject);
    });
    req.on('error', reject);
    req.setTimeout(12000, () => req.destroy(new Error('upstream timeout')));
  });
}

function wbiMix(input) {
  const chars = [...input];
  return chars.concat(chars.map((_, i) => chars[WBI_MIX[i]])).join('');
}

let wbiKey = null;
let wbiKeyAt = 0;

async function getWbiKey() {
  if (wbiKey && Date.now() - wbiKeyAt < 30 * 60 * 1000) return wbiKey;
  const resp = await get('https://api.bilibili.com/x/web-interface/nav');
  const data = JSON.parse(resp.body)?.data;
  const img = data?.wbi_img?.img_url?.split('/').pop()?.split('.')[0];
  const sub = data?.wbi_img?.sub_url?.split('/').pop()?.split('.')[0];
  if (!img || !sub) throw new Error('wbi key unavailable');
  wbiKey = wbiMix(img + sub).slice(0, 32);
  wbiKeyAt = Date.now();
  return wbiKey;
}

function signWbi(params, key) {
  const withTs = { ...params, wts: Math.floor(Date.now() / 1000) };
  const sorted = Object.fromEntries(Object.entries(withTs).sort(([a], [b]) => a.localeCompare(b)));
  const query = Object.entries(sorted).map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&');
  const wRid = crypto.createHash('md5').update(query + key).digest('hex');
  return query + '&w_rid=' + wRid;
}

function cleanText(s) {
  return String(s || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

const SEARCH_FILTERS = {
  music: {
    include: /音乐|歌曲|歌单|mv|现场|演唱会|翻唱|原创|钢琴|吉他|架子鼓|演奏|乐队|纯音乐|电台|专辑|单曲|新歌|ost|bgm|live|remix|说唱|民谣|摇滚|流行|古风|华语|欧美|乐评|声乐|合唱|编曲|作曲|乐器|分享|无损|hifi|hi-res|歌词|听歌|音质|官方|音乐综合|音乐现场/,
    excludeTitle: /reaction|聊聊|锐评|直播|教程|教学|解说|drum|鼓手|架子鼓|ai\s*mv|ai音乐|鬼畜|整活|盘点|对比|\bpk\b/i,
  },
  novel: {
    include: /有声|听书|说书|评书|广播剧|演播|朗读|读书|小说|文学|睡前故事|多人剧|动态漫\.广播剧/,
    excludeTitle: /^(?!.*(?:有声|听书|广播剧|小说|演播|朗读)).*(?:reaction|解说|影评|盘点|聊聊|锐评|混剪|教程|教学)/i,
  },
  comedy: {
    include: /相声|小品|二人转|双簧|快板|评书|单口|群口|对口|脱口秀|喜人|开心麻花|德云社|喜剧|搞笑|春晚|笑剧|滑稽/,
    excludeTitle: /ai\s*mv|ai音乐|ai名场面|ai翻唱|新歌|官方mv|官方\s+mv|drum|\bcover\b|架子鼓|鼓手|演奏|钢琴|吉他|教程|教学|reaction|解说|影评|乐评|盘点|锐评|聊聊|混剪|鬼畜|直播/i,
  },
};

const normalizeMatchText = (s) => cleanText(s).toLowerCase().replace(/[\s\-_~～·｜|/\\,，。.!！?？:：;；'"“”‘’《》「」【】\[\]()（）]+/g, '');

export function filterSearchResults(items, categoryId, rawQuery = '') {
  const rule = SEARCH_FILTERS[categoryId];
  if (!rule) return [];
  const tokens = String(rawQuery || '').toLowerCase().split(/\s+/).map(normalizeMatchText).filter(Boolean);
  return (items || []).filter((item) => {
    const title = String(item.title || '');
    if (rule.excludeTitle && rule.excludeTitle.test(title)) return false;
    const allText = normalizeMatchText([title, item.tag, item.author, item.description, item.typename].filter(Boolean).join(' '));
    if (tokens.length && !tokens.some((t) => allText.includes(t))) return false;
    const categoryText = normalizeMatchText([title, item.tag, item.typename, item.author].filter(Boolean).join(' '));
    return rule.include.test(categoryText);
  });
}

export function buildSearchPlan(categoryId, rawQuery = '') {
  const category = CATEGORIES.find((c) => c.id === categoryId);
  if (!category) throw new Error('unknown category');
  const query = String(rawQuery || '').trim().slice(0, 80);
  if (query) return { query, keywords: [query], order: 'totalrank', filterByCategory: true };
  return { query: '', keywords: category.queries.slice(0, 2), order: 'click', filterByCategory: false };
}

export function buildSearchKeywords(categoryId, rawQuery = '') {
  return buildSearchPlan(categoryId, rawQuery).keywords;
}

async function searchCategory(categoryId, page = 1, rawQuery = '') {
  const category = CATEGORIES.find((c) => c.id === categoryId);
  if (!category) throw new Error('unknown category');
  // 用户搜索：只把输入内容交给上游，并使用综合排序保留相关性；分类标签用于本地筛选，不拼进关键词。
  // 分类浏览：沿用原来的热门候选池 + 随机顺序。
  const plan = buildSearchPlan(categoryId, rawQuery);
  const settled = await Promise.allSettled(plan.keywords.map(async (keyword) => {
    const url = 'https://api.bilibili.com/x/web-interface/search/type?search_type=video&order=' + plan.order + '&page=' + encodeURIComponent(page)
      + '&keyword=' + encodeURIComponent(keyword);
    const resp = await get(url);
    const data = JSON.parse(resp.body);
    if (data.code !== 0) throw new Error(data.message || 'search failed');
    return (data.data?.result || []).map((v) => ({
      bvid: v.bvid,
      title: cleanText(v.title),
      author: v.author,
      duration: v.duration,
      tag: cleanText(v.tag),
      typename: v.typename,
      description: cleanText(v.description),
      play: v.play,
      isPay: Boolean(v.is_pay || v.badgepay || v.is_charge_video),
      parts: Number(v.episode_count_text && v.episode_count_text.match(/\d+/)?.[0]) || 0,
      category: categoryId,
    }));
  }));
  const batches = settled.filter((r) => r.status === 'fulfilled').map((r) => r.value);
  if (!batches.length) throw settled[0]?.reason || new Error('search failed');
  const seen = new Set();
  let items = [];
  for (const v of batches.flat()) {
    if (!v.bvid || v.isPay || seen.has(v.bvid)) continue;
    seen.add(v.bvid);
    items.push(v);
  }
  if (plan.filterByCategory) {
    items = filterSearchResults(items, categoryId, plan.query);
    return items.slice(0, 30);
  }
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items.slice(0, 30);
}

async function getParts(bvid) {
  if (!/^BV[0-9A-Za-z]+$/.test(bvid || '')) throw new Error('invalid bvid');
  const resp = await get('https://api.bilibili.com/x/player/pagelist?bvid=' + encodeURIComponent(bvid));
  const data = JSON.parse(resp.body);
  if (data.code !== 0) throw new Error(data.message || 'pagelist failed');
  return (data.data || []).map((p) => ({
    page: p.page,
    cid: p.cid,
    part: p.part,
    duration: p.duration,
  }));
}

async function getAudioUrl(bvid, cid) {
  const key = await getWbiKey();
  const query = signWbi({ bvid, cid: Number(cid), qn: 16, fnval: 16, noqos: 1 }, key);
  const resp = await get('https://api.bilibili.com/x/player/wbi/playurl?' + query);
  const data = JSON.parse(resp.body);
  if (data.code !== 0) throw new Error(data.message || 'playurl failed');
  const audios = data.data?.dash?.audio || [];
  if (audios.length) {
    const best = audios.reduce((a, b) => (b.bandwidth || 0) > (a.bandwidth || 0) ? b : a);
    return best.baseUrl || best.backup_url?.[0] || null;
  }
  return data.data?.durl?.[0]?.url || null;
}

function openStream(url, headers, redirects = 0) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, {
      headers: { 'User-Agent': UA, Referer: REFERER, Cookie: COOKIE, ...headers },
    }, (res) => {
      if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location && redirects < 3) {
        res.resume();
        resolve(openStream(new URL(res.headers.location, url).href, headers, redirects + 1));
        return;
      }
      resolve(res);
    });
    req.on('error', reject);
    req.setTimeout(15000, () => req.destroy(new Error('stream timeout')));
  });
}

async function handleStream(req, res) {
  const url = new URL(req.url, 'http://127.0.0.1');
  const bvid = url.searchParams.get('bvid') || '';
  const cid = url.searchParams.get('cid') || '';
  if (!bvid || !cid) return json(res, 400, { error: 'missing bvid or cid' });
  let streamUrl;
  try {
    streamUrl = await getAudioUrl(bvid, cid);
  } catch (err) {
    return json(res, 404, { error: String(err.message || err) });
  }
  if (!streamUrl) return json(res, 404, { error: 'no free audio stream' });
  const hop = {};
  for (const name of ['range', 'if-none-match']) {
    if (req.headers[name]) hop[name] = req.headers[name];
  }
  try {
    const upstream = await openStream(streamUrl, hop);
    if (upstream.statusCode >= 400) {
      upstream.resume();
      return json(res, upstream.statusCode === 416 ? 416 : 502, { error: 'upstream ' + upstream.statusCode });
    }
    const out = {
      'Access-Control-Allow-Origin': '*',
      'Accept-Ranges': upstream.headers['accept-ranges'] || 'bytes',
      'Cache-Control': 'no-store',
    };
    for (const name of ['content-type', 'content-length', 'content-range']) {
      if (upstream.headers[name]) out[name] = upstream.headers[name];
    }
    if (!out['content-type']) out['content-type'] = streamUrl.includes('.m4s') ? 'audio/mp4' : 'audio/mpeg';
    res.writeHead(upstream.statusCode || 200, out);
    await new Promise((resolve) => {
      upstream.on('error', () => { res.destroy(); resolve(); });
      upstream.on('end', resolve);
      res.on('error', () => { upstream.destroy(); resolve(); });
      res.on('close', () => { upstream.destroy(); resolve(); });
      upstream.pipe(res);
    });
  } catch (err) {
    if (!res.headersSent) json(res, 502, { error: String(err.message || err) });
    else res.destroy();
  }
}

export function createBiliRadioRoutes(ctx) {
  const routes = [];
  const add = (path, handler) => routes.push({ kind: 'exact', path, auth: 'anonymous', handler });

  add('/bili-radio/categories', async (_req, res) => {
    json(res, 200, {
      categories: CATEGORIES.map(({ id, label }) => ({ id, label })),
    });
  });

  add('/bili-radio/search', async (req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    try {
      const items = await searchCategory(
        url.searchParams.get('category') || 'music',
        Number(url.searchParams.get('page')) || 1,
        url.searchParams.get('q') || '',
      );
      json(res, 200, { items });
    } catch (err) {
      ctx.logger?.warn('bili-radio search error: ' + String(err.message || err));
      json(res, 502, { error: String(err.message || err), items: [] });
    }
  });

  add('/bili-radio/parts', async (req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    try {
      const parts = await getParts(url.searchParams.get('bvid') || '');
      json(res, 200, { parts });
    } catch (err) {
      json(res, 502, { error: String(err.message || err), parts: [] });
    }
  });

  add('/bili-radio/stream', handleStream);
  return routes;
}
