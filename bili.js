import https from 'node:https';
import http from 'node:http';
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

// 每个分类拆成独立子类词：搜索时逐个与用户关键词分别组合查询，不做合并
const SEARCH_SUBCATEGORY_TERMS = {
  music: ['音乐', '歌曲', 'MV', '现场', '原创音乐'],
  novel: ['小说', '有声书', '听书', '广播剧', '评书'],
  comedy: ['相声', '小品', '脱口秀', '二人转'],
};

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
    const mod = url.startsWith('http:') ? http : https;
    const clean = {};
    for (const [k, v] of Object.entries({ 'User-Agent': UA, Referer: REFERER, Cookie: COOKIE, ...headers })) {
      if (v !== '' && v != null) clean[k] = v;
    }
    const req = mod.get(url, { headers: clean }, (res) => {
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

// 支持空格、逗号、顿号、分号、竖线、斜杠、加号分隔多个关键词，去重并限制数量
export function splitKeywords(rawQuery = '') {
  const parts = String(rawQuery || '')
    .split(/[\s,，、;；|｜/\\+＋]+/)
    .map((s) => s.trim().slice(0, 40))
    .filter(Boolean);
  const seen = new Set();
  const out = [];
  for (const part of parts) {
    const norm = normalizeMatchText(part);
    if (!norm || seen.has(norm)) continue;
    seen.add(norm);
    out.push(part);
    if (out.length >= 6) break;
  }
  return out;
}

export function filterSearchResults(items, categoryId, rawQuery = '') {
  const rule = SEARCH_FILTERS[categoryId];
  if (!rule) return [];
  const tokens = splitKeywords(rawQuery).map(normalizeMatchText).filter(Boolean);
  return (items || []).filter((item) => {
    const title = String(item.title || '');
    if (rule.excludeTitle && rule.excludeTitle.test(title)) return false;
    // 搜索关键词只匹配标题，避免标签/简介含关键词的无关有声书混入（例如标题无「鬼」但标签有「鬼故事」）
    const titleText = normalizeMatchText(title);
    if (tokens.length && !tokens.some((t) => titleText.includes(t))) return false;
    const categoryText = normalizeMatchText([title, item.tag, item.typename, item.author].filter(Boolean).join(' '));
    return rule.include.test(categoryText);
  });
}

export function buildSearchPlan(categoryId, rawQuery = '') {
  const category = CATEGORIES.find((c) => c.id === categoryId);
  if (!category) throw new Error('unknown category');
  const terms = splitKeywords(String(rawQuery || '').trim().slice(0, 80));
  if (terms.length) {
    const subs = SEARCH_SUBCATEGORY_TERMS[categoryId] || [];
    const keywords = [];
    const seen = new Set();
    const push = (kw) => {
      const norm = normalizeMatchText(kw);
      if (!norm || seen.has(norm)) return;
      seen.add(norm);
      keywords.push(kw);
    };
    // 每个用户关键词：与分类下每个独立子类词组合一路，关键词本身再单独一路；不做词合并。
    // 组合顺序为用户词在前（如「鬼 小说」）：B 站搜索对前置词加权更高，实测「小说 鬼」翻 10 页不召回《鬼吹灯》而「鬼 小说」第 2 位即召回（2027-01-02 用户综合页签实测）。
    for (const term of terms.slice(0, 4)) {
      for (const sub of subs) push(term + ' ' + sub);
      push(term);
    }
    for (const term of terms.slice(4)) push(term);
    return {
      query: terms.join(' '), keywords, terms,
      order: 'totalrank', filterByCategory: true,
    };
  }
  return { query: '', keywords: category.queries.slice(0, 2), terms: [], order: 'click', filterByCategory: false };
}

export function buildSearchKeywords(categoryId, rawQuery = '') {
  return buildSearchPlan(categoryId, rawQuery).keywords;
}

const SEARCH_POOL_TTL_MS = 5 * 60 * 1000;
const SEARCH_POOL_MAX = 12;
const SEARCH_CONCURRENCY = 6;
const searchPools = new Map();

async function mapLimit(list, limit, fn) {
  const results = new Array(list.length);
  let cursor = 0;
  const worker = async () => {
    while (cursor < list.length) {
      const index = cursor++;
      try {
        results[index] = { status: 'fulfilled', value: await fn(list[index]) };
      } catch (err) {
        results[index] = { status: 'rejected', reason: err };
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, list.length) }, worker));
  return results;
}

// —— 喜马拉雅来源（原生 API，免登录免令牌）：分类专辑 + play/v1/show 分集 + baseInfo 签名播放 URL ——
// 音频域名白名单（stream 代理校验；a.xmcdn.com 等签名 URL 域名也在 xmcdn.com 内）
const PODCAST_HOST_RE = /(^|\.)(ximalaya\.com|xmcdn\.com|qingting\.fm|qtfm\.cn|apple\.com|firstory\.me)$/i;
const PODCAST_CACHE_MS = 5 * 60 * 1000;
// 喜马拉雅 WAF 对连续高频请求会临时封 IP（实测连续 ~25 次软封、冷却 20-30s 恢复），请求间加间隔
const PODCAST_STAGGER_MS = 800;
const PODCAST_MAX_ITEMS = 10;
// 单次搜索请求最多补拉的上游分类页数（每页间隔 800ms，防单请求过慢与 WAF 连发）
const PODCAST_MAX_FETCH_PER_REQ = 4;
// 每分类免费专辑缓冲上限（按需分页游标，防无限增长）
const PODCAST_BUFFER_MAX = 400;
// 每专辑懒加载分集：渐进式拉取——同步只取第 1 页即返回播放，后续页由服务端后台按 2s 间隔续拉；
// 上游 play/v1/show 忽略 size 参数、固定每页 30 条（实测），故页数上限按 30 条/页折算；
// 撞 WAF 软封（空页/非 200/ret 异常）停在断点，冷却 90s 后由后台定时器或客户端请求触发续拉；
// 排序保持上游默认序（sort=-1），不再自行反转；每专辑缓存 30 分钟
const XMLY_TRACKS_SIZE = 100;
const XMLY_TRACKS_MAX_PAGES = 200;
const XMLY_TRACKS_BG_INTERVAL_MS = 2000;
const XMLY_TRACKS_WAF_COOLDOWN_MS = 90 * 1000;
const xmlyTracksCache = new Map();
const XM_TRACKS_CACHE_MS = 30 * 60 * 1000;
// 渐进拉取状态：albumId → { at, parts, nextNum, done, blockedAt, running }
const xmlyTracksState = new Map();
// 上游单页缓存：key=categoryId|sortSuffix|pageNum → { at, albums, total }；失败绝不写入，报错时回退旧值
const xmlyPageCache = new Map();
// 坏专辑记忆：确认 VIP/付费（匿名不可播）的专辑后续获取时排除；TTL 30 分钟
const xmlyBadAlbum = new Map();
const XM_BAD_ALBUM_MS = 30 * 60 * 1000;
function xmlyMarkBadAlbum(albumId) {
  const id = Number(albumId) || 0;
  if (!id) return;
  xmlyBadAlbum.set(id, Date.now());
  const now = Date.now();
  for (const [k, at] of xmlyBadAlbum) if (now - at > XM_BAD_ALBUM_MS) xmlyBadAlbum.delete(k);
}
function xmlyIsBadAlbum(albumId) {
  const id = Number(albumId) || 0;
  const at = xmlyBadAlbum.get(id);
  if (!at) return false;
  if (Date.now() - at > XM_BAD_ALBUM_MS) { xmlyBadAlbum.delete(id); return false; }
  return true;
}
// ret=1001（系统繁忙/防爬拒绝）按专辑计数：同一专辑连续 2 次即记坏专辑，避免反复试播
const xmlyBusyCount = new Map();
function xmlyNoteBusy(albumId) {
  const id = Number(albumId) || 0;
  if (!id) return false;
  const n = (xmlyBusyCount.get(id) || 0) + 1;
  xmlyBusyCount.set(id, n);
  if (n >= 2) { xmlyMarkBadAlbum(id); xmlyBusyCount.delete(id); return true; }
  return false;
}
function xmlyClearBusy(albumId) {
  xmlyBusyCount.delete(Number(albumId) || 0);
}
// 每分类免费专辑缓冲（按需分页游标）：{ at, items, seen, upstreamPage, exhausted, total }
const xmlyBuffer = new Map();

function podcastBvid(src) {
  const hex = crypto.createHash('md5').update(src).digest('hex');
  let out = '';
  for (let i = 0; i < 10; i++) out += parseInt(hex.slice(i * 2, i * 2 + 2), 16).toString(36);
  return ('BV' + out.toUpperCase()).slice(0, 12);
}

function isAllowedAudioHost(rawUrl) {
  try {
    return PODCAST_HOST_RE.test(new URL(rawUrl).hostname);
  } catch {
    return false;
  }
}

// ===== 喜马拉雅原生 API（免登录免令牌，已实测验证）=====
// 分类 → categoryId（URL 前缀 a+id：a2=音乐 a3=有声书 a12=相声评书）
const XMLY_CATEGORY_IDS = { '音乐': 2, '有声书': 3, '相声评书': 12 };
// 分类排序策略：有声书默认排序免费专辑密度极低（1/20），sort=2 提升至 5-7/20；
// 音乐（17/20）与相声评书（12/20）默认排序密度已够，保持不变
const XMLY_CATEGORY_SORT = { '有声书': '&sort=2' };

async function xmlyGetJson(url, referer) {
  // 不带 B 站 Cookie；Referer 仅在显式传入时携带——baseInfo 接口对首页 Referer 返回 ret=1001，
  // 实测无 Referer / 专辑页 Referer / 任意第三方 Referer 均正常，故播放 URL 请求不传 Referer
  const headers = {
    Accept: 'application/json, text/plain, */*',
    'Accept-Language': 'zh-CN,zh;q=0.9',
    Cookie: '',
  };
  if (referer) headers.Referer = referer;
  const resp = await get(url, headers);
  if (resp.status !== 200) throw new Error('xmly HTTP ' + resp.status);
  const data = JSON.parse(resp.body);
  // 分类/分集接口成功 ret=200；baseInfo 接口成功 ret=0
  if (data.ret !== 200 && data.ret !== 0) throw new Error('xmly ret=' + data.ret + ' ' + (data.msg || ''));
  return data;
}

// 分类专辑列表（免登录，total≈3000；isPaid 可过滤付费专辑；sortSuffix 可选排序参数）
async function xmlyCategoryAlbums(categoryId, pageNum, pageSize = 20, sortSuffix = '') {
  const data = await xmlyGetJson(
    'https://www.ximalaya.com/revision/category/v2/albums?categoryId=' + categoryId + '&pageNum=' + pageNum + '&pageSize=' + pageSize + sortSuffix,
    'https://www.ximalaya.com/category/a' + categoryId + '/',
  );
  const d = data.data || {};
  return { albums: d.albums || [], total: Number(d.total) || 0 };
}

// 带上游单页缓存的分类专辑请求：成功才写缓存；失败（WAF 软封/网络抖动）绝不写空，有旧值回退旧值
async function xmlyCategoryAlbumsCached(categoryId, pageNum, sortSuffix) {
  const key = categoryId + '|' + sortSuffix + '|' + pageNum;
  const now = Date.now();
  const hit = xmlyPageCache.get(key);
  if (hit && now - hit.at < PODCAST_CACHE_MS) return hit;
  try {
    const fresh = await xmlyCategoryAlbums(categoryId, pageNum, 20, sortSuffix);
    const entry = { at: now, albums: fresh.albums, total: fresh.total };
    xmlyPageCache.set(key, entry);
    while (xmlyPageCache.size > 60) xmlyPageCache.delete(xmlyPageCache.keys().next().value);
    return entry;
  } catch (err) {
    if (hit) return hit; // 服务降级：宁可用旧数据也不返回空
    throw err;
  }
}

// 拉取单页分集并追加到状态；返回是否仍应继续（hasMore 且未撞上限）
async function xmlyFetchTracksPage(st) {
  const data = await xmlyGetJson(
    'https://www.ximalaya.com/revision/play/v1/show?id=' + st.id + '&num=' + st.nextNum + '&sort=-1&size=' + XMLY_TRACKS_SIZE + '&ptype=0',
    'https://www.ximalaya.com/album/' + st.id + '/',
  );
  const tracks = (data.data && data.data.tracksAudioPlay) || [];
  const hasMore = Boolean(data.data && data.data.hasMore);
  // 空页但 hasMore=true 属异常（WAF 软封常见形态）：按断点处理而非自然结束
  if (!tracks.length) {
    if (hasMore) throw new Error('xmly tracks empty page (suspected WAF)');
    st.done = true;
    return false;
  }
  const base = st.parts.length;
  for (let i = 0; i < tracks.length; i++) {
    const t = tracks[i];
    st.parts.push({ page: base + i + 1, cid: 0, part: t.trackName, duration: Number(t.duration) || 0, trackId: t.trackId });
  }
  st.nextNum += 1;
  st.at = Date.now();
  if (!hasMore || st.parts.length >= XMLY_TRACKS_MAX_PAGES * 30) st.done = true;
  return !st.done;
}

// 后台续拉循环：2s 间隔逐页追加；撞 WAF（抛错/空页）记断点时间并停，冷却 90s 后自动恢复
function xmlyRunTracksLoop(st) {
  if (st.running) return;
  st.running = true;
  const tick = async () => {
    try {
      const cont = await xmlyFetchTracksPage(st);
      if (!cont) { st.running = false; xmlyTracksCache.set(st.id, { at: Date.now(), parts: st.parts }); return; }
      setTimeout(tick, XMLY_TRACKS_BG_INTERVAL_MS);
    } catch {
      // WAF 软封/网络抖动：停在断点，保留已取部分；冷却期满由定时器或客户端请求续拉
      st.blockedAt = Date.now();
      st.running = false;
      xmlyTracksCache.set(st.id, { at: Date.now(), parts: st.parts });
      setTimeout(() => xmlyResumeTracks(st.id), XMLY_TRACKS_WAF_COOLDOWN_MS);
    }
  };
  setTimeout(tick, XMLY_TRACKS_BG_INTERVAL_MS);
}

// 冷却期满后续拉：状态仍在（未过期）则重启后台循环，否则丢弃等客户端下次请求重头取
function xmlyResumeTracks(id) {
  const st = xmlyTracksState.get(id);
  if (!st) return;
  if (Date.now() - st.at > XM_TRACKS_CACHE_MS) { xmlyTracksState.delete(id); return; }
  if (st.done) { xmlyTracksCache.set(id, { at: Date.now(), parts: st.parts }); return; }
  st.blockedAt = 0;
  xmlyRunTracksLoop(st);
}

// 专辑分集列表（play/v1/show，免登录免令牌；duration 为秒数，与 B 站分 P 单位一致）
// 渐进式：同步只取第 1 页（约 30 条）立即返回，后台 2s 间隔续拉后续页；返回 { parts, done, total? }
// 排序保持上游默认序（sort=-1：连载专辑最新在前、完结专辑最旧在前），不再反转
async function xmlyAlbumTracks(albumId) {
  const id = Number(albumId) || 0;
  const cached = xmlyTracksCache.get(id);
  if (cached && Date.now() - cached.at < XM_TRACKS_CACHE_MS) {
    const st = xmlyTracksState.get(id);
    return { parts: cached.parts, done: st ? st.done : true };
  }
  let st = xmlyTracksState.get(id);
  if (st && Date.now() - st.at > XM_TRACKS_CACHE_MS) { xmlyTracksState.delete(id); st = null; }
  if (!st) {
    // 同步取第 1 页：失败直接抛错（客户端提示重试），不写半截状态
    const data = await xmlyGetJson(
      'https://www.ximalaya.com/revision/play/v1/show?id=' + id + '&num=1&sort=-1&size=' + XMLY_TRACKS_SIZE + '&ptype=0',
      'https://www.ximalaya.com/album/' + id + '/',
    );
    const tracks = (data.data && data.data.tracksAudioPlay) || [];
    if (!tracks.length) throw new Error('xmly tracks empty');
    st = { id, at: Date.now(), parts: [], nextNum: 2, done: false, blockedAt: 0, running: false };
    for (let i = 0; i < tracks.length; i++) {
      const t = tracks[i];
      st.parts.push({ page: i + 1, cid: 0, part: t.trackName, duration: Number(t.duration) || 0, trackId: t.trackId });
    }
    if (!(data.data && data.data.hasMore) || st.parts.length >= XMLY_TRACKS_MAX_PAGES * 30) st.done = true;
    xmlyTracksState.set(id, st);
    xmlyTracksCache.set(id, { at: Date.now(), parts: st.parts });
    if (!st.done) xmlyRunTracksLoop(st);
    return { parts: st.parts, done: st.done };
  }
  // 已有状态：WAF 断点且冷却期满则立即续拉一次（客户端请求即触发时机）
  if (!st.done && st.blockedAt && Date.now() - st.blockedAt >= XMLY_TRACKS_WAF_COOLDOWN_MS && !st.running) {
    xmlyResumeTracks(id);
  }
  return { parts: st.parts, done: st.done };
}

// 播放 URL：baseInfo 返回 trackInfo.playUrlList[].url，为 AES-128-ECB(Base64url) 密文（密钥取自网页播放器 JS）
// 签名 URL（sign/token/timestamp）有时效，必须播放时现取，不能缓存进队列
const XMLY_AES_KEY = Buffer.from('aaad3e4fd540b0f79dca95606e72bf93', 'hex');
function xmlyDecryptUrl(enc) {
  const b64 = String(enc).replace(/-/g, '+').replace(/_/g, '/');
  const d = crypto.createDecipheriv('aes-128-ecb', XMLY_AES_KEY, null);
  return Buffer.concat([d.update(Buffer.from(b64, 'base64')), d.final()]).toString('utf8');
}
const XMLY_QUALITY_PREF = ['128KMP3', 'M4A_64', 'MP3_64', 'M4A_24', 'MP3_32', 'AAC_24'];
async function xmlyTrackPlayUrl(trackId) {
  // 不传 Referer：首页 Referer 会触发 ret=1001（实测），无 Referer 正常
  const data = await xmlyGetJson(
    'https://www.ximalaya.com/mobile-playpage/track/v3/baseInfo/' + Date.now() + '?device=web&trackId=' + encodeURIComponent(trackId) + '&trackQualityLevel=1',
    null,
  );
  const ti = data.trackInfo || {};
  const list = ti.playUrlList || [];
  if (!list.length) throw new Error('xmly no play url');
  let pick = list[0];
  for (const p of XMLY_QUALITY_PREF) {
    const hit = list.find((x) => x.type === p);
    if (hit) { pick = hit; break; }
  }
  // 返回 trackInfo 供调用方做 VIP/付费判定（isPaid/isVipFree/isFree）
  return { url: xmlyDecryptUrl(pick.url), trackInfo: ti };
}

// 按需分页：按请求页码补拉上游分类页填充免费专辑缓冲（isPaid=false），分集由客户端懒加载（专辑=队列项）。
// exhausted 仅在上游真到底（空页或 pageNum*pageSize >= total）时为 true；
// 拉取失败（WAF 软封/网络抖动）保持缓冲原样、不标 exhausted，客户端据此提示重试而非「没有更多结果」。
async function searchPodcast(term, page = 1) {
  const categoryId = XMLY_CATEGORY_IDS[term];
  if (!categoryId) return { items: [], exhausted: true, total: 0 };
  const sortSuffix = XMLY_CATEGORY_SORT[term] || '';
  let buf = xmlyBuffer.get(term);
  if (!buf) {
    buf = { at: Date.now(), items: [], seen: new Set(), upstreamPage: 0, exhausted: false, total: 0 };
    xmlyBuffer.set(term, buf);
  }
  const start = Math.max(0, (page - 1) * PODCAST_MAX_ITEMS);
  let fetches = 0;
  while (
    buf.items.length < start + PODCAST_MAX_ITEMS
    && !buf.exhausted
    && buf.items.length < PODCAST_BUFFER_MAX
    && fetches < PODCAST_MAX_FETCH_PER_REQ
  ) {
    await new Promise((r) => setTimeout(r, PODCAST_STAGGER_MS));
    fetches += 1;
    buf.upstreamPage += 1;
    let pageData;
    try {
      pageData = await xmlyCategoryAlbumsCached(categoryId, buf.upstreamPage, sortSuffix);
    } catch {
      break; // WAF 软封或网络抖动：返回缓冲已有内容，不标 exhausted、不清缓冲
    }
    buf.total = pageData.total || buf.total;
    if (!pageData.albums.length || buf.upstreamPage * 20 >= buf.total) {
      buf.exhausted = true; // 上游真到底
      break;
    }
    for (const a of pageData.albums) {
      if (a.isPaid || buf.seen.has(a.albumId) || xmlyIsBadAlbum(a.albumId)) continue;
      buf.seen.add(a.albumId);
      buf.items.push({
        bvid: podcastBvid('xmly|' + a.albumId),
        title: a.albumTitle,
        author: a.albumUserNickName || a.albumTitle,
        duration: '',
        tag: '免费',
        typename: '喜马拉雅',
        description: String(a.intro || '').slice(0, 120),
        play: Number(a.albumPlayCount) || 0,
        isPay: false,
        albumId: a.albumId,
        category: 'podcast',
      });
      if (buf.items.length >= PODCAST_BUFFER_MAX) break;
    }
    buf.at = Date.now();
  }
  // 切片前排除坏专辑（播放时确认 VIP/付费的专辑），保证每页满额且不再出现已知不可播内容
  const avail = buf.items.filter((v) => !xmlyIsBadAlbum(v.albumId));
  const items = avail.slice(start, start + PODCAST_MAX_ITEMS);
  const exhausted = buf.exhausted && avail.length <= start + items.length;
  return { items, exhausted, total: buf.total };
}

async function fetchSearchKeyword(keyword, order, page, categoryId) {
  const url = 'https://api.bilibili.com/x/web-interface/search/type?search_type=video&order=' + order + '&page=' + encodeURIComponent(page)
    + '&keyword=' + encodeURIComponent(keyword);
  const resp = await get(url);
  if (resp.status !== 200 || !/^\s*[{[]/.test(resp.body)) {
    // 上游风控（如 HTTP 412 返回 HTML 拦截页）或非 JSON 响应，给出明确报错而非解析异常
    throw new Error('上游搜索暂不可用(HTTP ' + resp.status + ')，请稍后重试');
  }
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
}

function getSearchPool(key) {
  const now = Date.now();
  const existing = searchPools.get(key);
  if (existing && now - existing.createdAt < SEARCH_POOL_TTL_MS) {
    return existing;
  }
  if (existing) searchPools.delete(key);
  const pool = { createdAt: now, pages: new Map(), sorted: null, emitted: [], emittedBvids: new Set() };
  while (searchPools.size >= SEARCH_POOL_MAX) {
    const oldest = searchPools.keys().next().value;
    searchPools.delete(oldest);
  }
  searchPools.set(key, pool);
  return pool;
}

async function searchCategory(categoryId, page = 1, rawQuery = '') {
  const category = CATEGORIES.find((c) => c.id === categoryId);
  if (!category) throw new Error('unknown category');
  // 用户搜索：每个子类词分别与关键词组合成独立上游查询，关键词本身也单独一路，全部结果合并去重后本地筛选与排序；
  // 分页时补齐 1..page 每路结果到同一个候选池，避免每页各自截断导致结果不全或翻页重复。
  // 分类浏览：沿用原来的热门候选池 + 随机顺序。
  const plan = buildSearchPlan(categoryId, rawQuery);
  if (!plan.filterByCategory) {
    const settled = await mapLimit(plan.keywords, SEARCH_CONCURRENCY, (keyword) => fetchSearchKeyword(keyword, plan.order, page, categoryId));
    const batches = settled.filter((r) => r.status === 'fulfilled').map((r) => r.value);
    if (!batches.length) throw settled[0]?.reason || new Error('search failed');
    const seen = new Set();
    let items = [];
    for (const v of batches.flat()) {
      if (!v.bvid || v.isPay || seen.has(v.bvid)) continue;
      seen.add(v.bvid);
      items.push(v);
    }
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items.slice(0, 30);
  }
  const targetPage = Math.max(1, Number(page) || 1);
  const key = categoryId + '|' + plan.order + '|' + plan.terms.join('\u0001');
  const pool = getSearchPool(key);
  let lastError = null;
  for (let p = 1; p <= targetPage; p++) {
    if (pool.pages.has(p)) continue;
    const settled = await mapLimit(plan.keywords, SEARCH_CONCURRENCY, (keyword) => fetchSearchKeyword(keyword, plan.order, p, categoryId));
    const batches = settled.filter((r) => r.status === 'fulfilled').map((r) => r.value);
    if (!batches.length) {
      lastError = settled.find((r) => r.status === 'rejected')?.reason || new Error('search failed');
      if (p === targetPage && !pool.pages.size) throw lastError;
      break;
    }
    pool.pages.set(p, batches.flat());
    pool.sorted = null;
  }
  if (!pool.pages.size) throw lastError || new Error('search failed');
  if (!pool.sorted) {
    const seen = new Set();
    let items = [];
    for (const p of [...pool.pages.keys()].sort((a, b) => a - b)) {
      for (const v of pool.pages.get(p)) {
        if (!v.bvid || v.isPay || seen.has(v.bvid)) continue;
        seen.add(v.bvid);
        items.push(v);
      }
    }
    items = filterSearchResults(items, categoryId, plan.query);
    const termNorms = plan.terms.map(normalizeMatchText).filter(Boolean);
    if (termNorms.length) {
      const score = (v) => {
        const title = normalizeMatchText(v.title);
        let s = 0;
        for (const t of termNorms) {
          if (title.includes(t)) s += 3;
        }
        return s;
      };
      items.sort((a, b) => score(b) - score(a) || (b.play || 0) - (a.play || 0));
    }
    pool.sorted = items;
  }
  // 候选池随新页增长后会重新排序：按“已发出条目”递增取下一页，先前页已出现过的条目不重复返回
  while (pool.emitted.length / 30 < targetPage) {
    const batch = [];
    for (const v of pool.sorted) {
      if (batch.length >= 30) break;
      if (pool.emittedBvids.has(v.bvid)) continue;
      pool.emittedBvids.add(v.bvid);
      batch.push(v);
    }
    pool.emitted.push(...batch);
    if (!batch.length) break;
  }
  return pool.emitted.slice((targetPage - 1) * 30, targetPage * 30);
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

function openStream(url, headers, redirects = 0, plain = false) {
  return new Promise((resolve, reject) => {
    const mod = url.startsWith('http:') ? http : https;
    const req = mod.get(url, {
      headers: plain ? { 'User-Agent': UA, ...headers } : { 'User-Agent': UA, Referer: REFERER, Cookie: COOKIE, ...headers },
    }, (res) => {
      if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location && redirects < 3) {
        res.resume();
        resolve(openStream(new URL(res.headers.location, url).href, headers, redirects + 1, plain));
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
  const src = url.searchParams.get('src') || '';
  const trackId = url.searchParams.get('trackId') || '';
  const bvid = url.searchParams.get('bvid') || '';
  const cid = url.searchParams.get('cid') || '';
  let streamUrl;
  let plain = false;
  let streamAlbumId = '';
  if (src) {
    // 播客等外部直连音频：仅允许白名单域名，不带 B 站 Cookie/Referer
    if (!isAllowedAudioHost(src)) return json(res, 403, { error: 'audio host not allowed' });
    streamUrl = src;
    plain = true;
  } else if (trackId) {
    // 喜马拉雅原生：签名播放 URL 有时效，播放时现取现解，再走同源代理（不带 B 站凭据）
    const albumId = url.searchParams.get('albumId') || '';
    let resolved;
    try {
      resolved = await xmlyTrackPlayUrl(trackId);
    } catch (err) {
      const msg = String(err.message || err);
      // ret=1001：内容带防爬/登录限制（网页播放器携带会话 Cookie 与签名头），匿名请求被拒
      if (msg.includes('ret=1001')) {
        xmlyNoteBusy(albumId);
        return json(res, 403, { error: '该分集带防爬/登录限制，无法匿名播放' });
      }
      return json(res, 502, { error: msg });
    }
    xmlyClearBusy(albumId);
    // VIP/付费分集：匿名播放会被 CDN 拒绝，服务端直接识别并记住坏专辑（后续获取排除）
    const ti = resolved.trackInfo || {};
    if (ti.isPaid === true && ti.isVipFree !== true && ti.isFree !== true) {
      xmlyMarkBadAlbum(albumId);
      return json(res, 403, { error: '该分集为 VIP/付费内容，无法匿名播放' });
    }
    streamUrl = resolved.url;
    streamAlbumId = albumId;
    if (!isAllowedAudioHost(streamUrl)) return json(res, 403, { error: 'audio host not allowed' });
    plain = true;
  } else {
    if (!bvid || !cid) return json(res, 400, { error: 'missing bvid or cid' });
    try {
      streamUrl = await getAudioUrl(bvid, cid);
    } catch (err) {
      return json(res, 404, { error: String(err.message || err) });
    }
    if (!streamUrl) return json(res, 404, { error: 'no free audio stream' });
  }
  const hop = {};
  for (const name of ['range', 'if-none-match']) {
    if (req.headers[name]) hop[name] = req.headers[name];
  }
  // 喜马签名 URL 带喜马 Referer 更稳（与网页播放器行为一致）
  if (trackId) hop['Referer'] = 'https://www.ximalaya.com/';
  try {
    const upstream = await openStream(streamUrl, hop, plain);
    if (upstream.statusCode >= 400) {
      upstream.resume();
      // CDN 鉴权拒绝（401/403）视为内容问题：记住坏专辑，后续获取排除
      if ([401, 403].includes(upstream.statusCode) && streamAlbumId) xmlyMarkBadAlbum(streamAlbumId);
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
    if (!out['content-type']) out['content-type'] = streamUrl.includes('.m4s') || streamUrl.includes('.m4a') ? 'audio/mp4' : 'audio/mpeg';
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
      const source = url.searchParams.get('source') || 'bili';
      if (source === 'xmly') {
        const term = String(url.searchParams.get('q') || url.searchParams.get('category') || '').trim() || '电台';
        const page = Number(url.searchParams.get('page')) || 1;
        const result = await searchPodcast(term, page);
        json(res, 200, result);
        return;
      }
      const items = await searchCategory(
        url.searchParams.get('category') || 'music',
        Number(url.searchParams.get('page')) || 1,
        url.searchParams.get('q') || '',
      );
      // B 站路径：空结果即上游到底（失败会抛错走 502），统一带 exhausted 供客户端判断
      json(res, 200, { items, exhausted: !items.length });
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

  // 喜马拉雅专辑分集懒加载（play/v1/show，免登录；duration 为秒数）
  add('/bili-radio/xmly-tracks', async (req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    try {
      const albumId = Number(url.searchParams.get('albumId')) || 0;
      if (!albumId) return json(res, 400, { error: 'missing albumId', parts: [] });
      const r = await xmlyAlbumTracks(albumId);
      json(res, 200, { parts: r.parts, done: r.done });
    } catch (err) {
      json(res, 502, { error: String(err.message || err), parts: [] });
    }
  });

  add('/bili-radio/stream', handleStream);
  return routes;
}
