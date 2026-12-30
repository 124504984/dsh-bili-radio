window.__ModuleLoader__.load({
  id: '@zmx/dsh-bili-radio',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    let ReactDOM = null;
    try { ReactDOM = require('react-dom'); } catch { /* inline fallback */ }
    const CATEGORIES = [
      { id: 'music', label: '音乐' },
      { id: 'novel', label: '小说' },
      { id: 'comedy', label: '相声小品' },
    ];
    const MINI_W = 268;
    const MINI_H = 40;
    const PANEL_W = 340;
    const GAP = 10;
    const EDGE = 12;
    const POS_KEY = 'bili-radio-pos';
    const FAV_KEY = 'bili-radio-favs';
    const GAIN_KEY = 'bili-radio-gain';
    const GAINS = [1, 1.5, 2, 3];
    const RATE_KEY = 'bili-radio-rate';
    const RATES = [1, 1.5, 2, 3];
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const fmt = (sec) => {
      const s = Math.max(0, Math.floor(Number(sec) || 0));
      const m = Math.floor(s / 60);
      return String(m).padStart(2, '0') + ':' + String(s % 60);
    };
    const positionLimits = () => ({
      maxX: Math.max(EDGE, window.innerWidth - MINI_W - EDGE),
      maxY: Math.max(EDGE, window.innerHeight - MINI_H - EDGE),
    });
    const readPos = () => {
      const { maxX, maxY } = positionLimits();
      try {
        const raw = localStorage.getItem(POS_KEY);
        if (raw) {
          const p = JSON.parse(raw);
          if (Number.isFinite(p.x) && Number.isFinite(p.y)) {
            return { x: clamp(p.x, EDGE, maxX), y: clamp(p.y, EDGE, maxY) };
          }
        }
      } catch { /* ignore storage errors */ }
      return { x: maxX, y: maxY };
    };
    const readFavs = () => {
      try {
        const raw = localStorage.getItem(FAV_KEY);
        const list = raw ? JSON.parse(raw) : [];
        return Array.isArray(list) ? list : [];
      } catch { return []; }
    };
    const writeFavs = (list) => {
      try { localStorage.setItem(FAV_KEY, JSON.stringify(list)); } catch { /* ignore */ }
    };
    const readGain = () => {
      try {
        const v = Number(localStorage.getItem(GAIN_KEY));
        return GAINS.includes(v) ? v : 1;
      } catch { return 1; }
    };
    const readRate = () => {
      try {
        const v = Number(localStorage.getItem(RATE_KEY));
        return RATES.includes(v) ? v : 1;
      } catch { return 1; }
    };
    const STATE_KEY = 'bili-radio-state';
    const readState = () => {
      try {
        const raw = localStorage.getItem(STATE_KEY);
        if (!raw) return null;
        const st = JSON.parse(raw);
        if (!st || !Array.isArray(st.queue) || !st.queue.length) return null;
        return st;
      } catch { return null; }
    };

    function RadioBar() {
      const audioRef = React.useRef(null);
      const [pos, setPos] = React.useState(readPos);
      const dragRef = React.useRef(null);
      const [category, setCategory] = React.useState('music');
      const [expanded, setExpanded] = React.useState(false);
      const [loading, setLoading] = React.useState(false);
      const [current, setCurrent] = React.useState(null);
      const [parts, setParts] = React.useState([]);
      const [activePart, setActivePart] = React.useState(null);
      const [showParts, setShowParts] = React.useState(false);
      const [showQueue, setShowQueue] = React.useState(false);
      const [showFavs, setShowFavs] = React.useState(false);
      const [playing, setPlaying] = React.useState(false);
      const [currentTime, setCurrentTime] = React.useState(0);
      const [duration, setDuration] = React.useState(0);
      const [volume, setVolume] = React.useState(0.8);
      const [gain, setGain] = React.useState(readGain);
      const [rate, setRate] = React.useState(readRate);
      const [favs, setFavs] = React.useState(readFavs);
      const [error, setError] = React.useState('');
      const [skipped, setSkipped] = React.useState({});
      const [, setQueueTick] = React.useState(0);
      const [loadingMore, setLoadingMore] = React.useState(false);
      const queueRef = React.useRef([]);
      const currentRef = React.useRef(null);
      const partsRef = React.useRef([]);
      const activePartRef = React.useRef(null);
      const categoryRef = React.useRef('music');
      const skippedRef = React.useRef({});
      const pageRef = React.useRef(1);
      const exhaustedRef = React.useRef(false);
      const loadingMoreRef = React.useRef(false);
      const queueScrollRef = React.useRef(null);
      const currentQueueItemRef = React.useRef(null);
      const lastBatchPageRef = React.useRef(0);
      const prefetchAtRef = React.useRef(0);
      const playTokenRef = React.useRef(0);
      const loadTokenRef = React.useRef(0);
      const errorTimerRef = React.useRef(null);
      const ignoreErrorRef = React.useRef(false);
      const favModeRef = React.useRef(false);
      const posSaveRef = React.useRef(0);
      const stateSaveRef = React.useRef(0);
      const restoredRef = React.useRef(false);
      const audioCtxRef = React.useRef(null);
      const gainNodeRef = React.useRef(null);
      const sourceNodeRef = React.useRef(null);
      const gainRef = React.useRef(gain);
      const rateRef = React.useRef(rate);

      const setPartsState = (list) => {
        partsRef.current = list || [];
        setParts(partsRef.current);
      };

      const ensureAudioGraph = React.useCallback(() => {
        const audio = audioRef.current;
        if (!audio) return;
        if (!audioCtxRef.current) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          try {
            const ctx = new AC();
            const source = ctx.createMediaElementSource(audio);
            const gainNode = ctx.createGain();
            gainNode.gain.value = gainRef.current;
            source.connect(gainNode);
            gainNode.connect(ctx.destination);
            audioCtxRef.current = ctx;
            sourceNodeRef.current = source;
            gainNodeRef.current = gainNode;
          } catch { return; }
        }
        if (audioCtxRef.current.state === 'suspended') {
          audioCtxRef.current.resume().catch(() => {});
        }
      }, []);

      const fetchPage = React.useCallback(async (cat, page) => {
        const res = await fetch('/bili-radio/search?category=' + encodeURIComponent(cat) + '&page=' + page);
        if (!res.ok) throw new Error('search ' + res.status);
        const data = await res.json();
        return data.items || [];
      }, []);

      const attachAndPlay = (bvid, cid, token, resumeSec = 0, noSkip = false) => {
        const audio = audioRef.current;
        if (!audio || token !== playTokenRef.current) return;
        ensureAudioGraph();
        ignoreErrorRef.current = true;
        audio.pause();
        audio.src = '/bili-radio/stream?bvid=' + encodeURIComponent(bvid) + '&cid=' + encodeURIComponent(cid);
        audio.load();
        ignoreErrorRef.current = false;
        const seekTo = () => {
          if (resumeSec > 1 && Number.isFinite(audio.duration) && resumeSec < audio.duration - 5) {
            try { audio.currentTime = resumeSec; } catch { /* ignore */ }
          }
        };
        audio.addEventListener('loadedmetadata', seekTo, { once: true });
        audio.play().then(() => setPlaying(true)).catch(() => {
          if (token !== playTokenRef.current) return;
          setPlaying(false);
          // 恢复播放时自动播放被浏览器拦截：停在保存位置，不跳曲
          if (noSkip) return;
          setError('无法播放，正在跳过');
          clearTimeout(errorTimerRef.current);
          errorTimerRef.current = setTimeout(() => next(true), 600);
        });
      };

      const playTrack = React.useCallback(async (item, page = null, opts = {}) => {
        if (!item) return;
        const token = ++playTokenRef.current;
        clearTimeout(errorTimerRef.current);
        currentRef.current = item;
        setCurrent(item);
        setError('');
        setCurrentTime(0);
        setDuration(0);
        setActivePart(page);
        activePartRef.current = page || null;
        favModeRef.current = Boolean(opts.favMode);
        const resumeSec = opts.resumeSec || 0;
        const noSkip = Boolean(opts.noSkip);
        if (page && page.cid) {
          attachAndPlay(item.bvid, page.cid, token, resumeSec, noSkip);
          return;
        }
        setPartsState([]);
        setShowParts(false);
        try {
          const res = await fetch('/bili-radio/parts?bvid=' + encodeURIComponent(item.bvid));
          if (token !== playTokenRef.current) return;
          const data = await res.json();
          if (token !== playTokenRef.current) return;
          const list = data.parts || [];
          if (!list.length) {
            setError('无可用分集');
            return;
          }
          setPartsState(list);
          setActivePart(list[0]);
          activePartRef.current = list[0];
          attachAndPlay(item.bvid, list[0].cid, token, resumeSec, noSkip);
        } catch {
          if (token === playTokenRef.current) setError('分集获取失败');
        }
      }, []);

      // 合集分集续播：当前合集还有下一集则播放它并返回 true，否则返回 false（交给队列逻辑）
      const playNextPart = React.useCallback(() => {
        const item = currentRef.current;
        const plist = partsRef.current;
        const cur = activePartRef.current;
        if (!item || !cur || plist.length < 2) return false;
        const idx = plist.findIndex((p) => p.cid === cur.cid);
        if (idx < 0 || idx + 1 >= plist.length) return false;
        playTrack(item, plist[idx + 1]);
        return true;
      }, [playTrack]);

      // 合集分集回退：当前合集有上一集则播放它并返回 true，否则返回 false（交给队列逻辑）
      const playPrevPart = React.useCallback(() => {
        const item = currentRef.current;
        const plist = partsRef.current;
        const cur = activePartRef.current;
        if (!item || !cur || plist.length < 2) return false;
        const idx = plist.findIndex((p) => p.cid === cur.cid);
        if (idx <= 0) return false;
        playTrack(item, plist[idx - 1]);
        return true;
      }, [playTrack]);

      const appendNextPage = React.useCallback(async () => {
        if (loadingMoreRef.current || exhaustedRef.current) return;
        loadingMoreRef.current = true;
        setLoadingMore(true);
        try {
          const items = await fetchPage(categoryRef.current, pageRef.current + 1);
          if (!items.length) {
            exhaustedRef.current = true;
            return;
          }
          pageRef.current += 1;
          const known = new Set(queueRef.current.map((v) => v.bvid));
          const fresh = items.filter((v) => !known.has(v.bvid) && !skippedRef.current[v.bvid]);
          if (fresh.length) {
            queueRef.current = queueRef.current.concat(fresh);
            setQueueTick((t) => t + 1);
            persistState();
          }
        } catch { /* keep current queue */ } finally {
          loadingMoreRef.current = false;
          setLoadingMore(false);
        }
      }, [fetchPage]);

      const loadCategory = React.useCallback(async (cat, autoplay = false) => {
        const token = ++loadTokenRef.current;
        clearTimeout(errorTimerRef.current);
        setLoading(true);
        setError('');
        try {
          const items = await fetchPage(cat, 1);
          if (token !== loadTokenRef.current) return;
          queueRef.current = items.filter((v) => !skippedRef.current[v.bvid]);
          setQueueTick((t) => t + 1);
          pageRef.current = 1;
          exhaustedRef.current = items.length === 0;
          persistState();
          if (autoplay && queueRef.current.length) playTrack(queueRef.current[0]);
        } catch {
          if (token === loadTokenRef.current) setError('加载失败');
        } finally {
          if (token === loadTokenRef.current) setLoading(false);
        }
      }, [playTrack, fetchPage]);

      const next = React.useCallback(async (skipCurrent = false) => {
        // 合集分集优先：当前合集还有下一集则先续播，播完最后一集才落回队列逻辑
        if (playNextPart()) return;
        const token = ++playTokenRef.current;
        if (skipCurrent && currentRef.current) {
          const bad = currentRef.current.bvid;
          skippedRef.current = { ...skippedRef.current, [bad]: true };
          setSkipped(skippedRef.current);
        }
        if (favModeRef.current) {
          favModeRef.current = false;
          const list = queueRef.current;
          const first = list.find((v) => !skippedRef.current[v.bvid]) || list[0];
          if (first) { playTrack(first); return; }
          await loadCategory(categoryRef.current, true);
          return;
        }
        const list = queueRef.current;
        if (!list.length) {
          await loadCategory(categoryRef.current, true);
          return;
        }
        const idx = list.findIndex((v) => v.bvid === (currentRef.current && currentRef.current.bvid));
        if (idx >= 0 && idx + 1 < list.length) {
          playTrack(list[idx + 1]);
          return;
        }
        await appendNextPage();
        if (token !== playTokenRef.current) return;
        const updated = queueRef.current;
        if (idx >= 0 && idx + 1 < updated.length) {
          playTrack(updated[idx + 1]);
          return;
        }
        const first = updated.find((v) => !skippedRef.current[v.bvid]) || updated[0];
        if (first) playTrack(first);
      }, [playTrack, loadCategory, appendNextPage, playNextPart]);

      const prev = React.useCallback(() => {
        // 合集分集优先：当前合集有上一集则先回退，第一集才落回队列逻辑
        if (playPrevPart()) return;
        const list = queueRef.current;
        if (!list.length) return;
        const idx = list.findIndex((v) => v.bvid === (currentRef.current && currentRef.current.bvid));
        playTrack(list[(idx - 1 + list.length) % list.length]);
      }, [playTrack, playPrevPart]);

      const switchBatch = React.useCallback(async () => {
        setLoading(true);
        setError('');
        try {
          if (exhaustedRef.current || pageRef.current >= 8) {
            pageRef.current = 1 + Math.floor(Math.random() * 4);
            exhaustedRef.current = false;
          } else {
            pageRef.current += 1;
          }
          const items = await fetchPage(categoryRef.current, pageRef.current);
          if (!items.length) {
            exhaustedRef.current = true;
            setError('没有更多结果');
            return;
          }
          // 「换一批」= 用新一批内容整体替换当前队列（而非追加），避免队列越点越长
          const use = items.filter((v) => !skippedRef.current[v.bvid]);
          const list = use.length ? use : items;
          queueRef.current = list;
          setQueueTick((t) => t + 1);
          persistState();
          playTrack(list[0]);
        } catch {
          setError('加载失败');
        } finally {
          setLoading(false);
        }
      }, [playTrack, fetchPage]);

      React.useEffect(() => {
        categoryRef.current = category;
        loadCategory(category, false);
        return () => clearTimeout(errorTimerRef.current);
      }, [category, loadCategory]);

      React.useEffect(() => {
        const audio = audioRef.current;
        if (audio) audio.volume = volume;
      }, [volume]);

      React.useEffect(() => {
        gainRef.current = gain;
        if (gainNodeRef.current) gainNodeRef.current.gain.value = gain;
        try { localStorage.setItem(GAIN_KEY, String(gain)); } catch { /* ignore */ }
      }, [gain]);

      React.useEffect(() => {
        rateRef.current = rate;
        if (audioRef.current) audioRef.current.playbackRate = rate;
        try { localStorage.setItem(RATE_KEY, String(rate)); } catch { /* ignore */ }
      }, [rate]);

      React.useEffect(() => {
        const onResize = () => {
          const { maxX, maxY } = positionLimits();
          setPos((p) => ({ x: clamp(p.x, EDGE, maxX), y: clamp(p.y, EDGE, maxY) }));
        };
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
      }, []);

      // 队列面板打开时，把当前正在播放的项滚动到可视范围（居中）
      React.useEffect(() => {
        if (!showQueue) return undefined;
        const id = requestAnimationFrame(() => {
          const el = currentQueueItemRef.current;
          const container = queueScrollRef.current;
          if (!el || !container) return;
          const elRect = el.getBoundingClientRect();
          const cRect = container.getBoundingClientRect();
          const delta = (elRect.top - cRect.top) - (cRect.height / 2 - elRect.height / 2);
          container.scrollTop += delta;
        });
        return () => cancelAnimationFrame(id);
      }, [showQueue]);

      const toggle = () => {
        const audio = audioRef.current;
        if (!audio || !audio.src) {
          if (queueRef.current.length) playTrack(queueRef.current[0]);
          return;
        }
        ensureAudioGraph();
        if (audio.paused) audio.play().then(() => setPlaying(true)).catch(() => setError('无法播放'));
        else { audio.pause(); setPlaying(false); }
      };

      const chooseCategory = (cat) => {
        if (cat === category) return;
        ++playTokenRef.current;
        ++loadTokenRef.current;
        clearTimeout(errorTimerRef.current);
        skippedRef.current = {};
        setSkipped({});
        pageRef.current = 1;
        exhaustedRef.current = false;
        queueRef.current = [];
        setQueueTick((t) => t + 1);
        setCategory(cat);
        setCurrent(null);
        setActivePart(null);
        activePartRef.current = null;
        currentRef.current = null;
        setPartsState([]);
        setShowParts(false);
        setShowQueue(false);
        setShowFavs(false);
        favModeRef.current = false;
        setCurrentTime(0);
        setDuration(0);
        setError('');
        setPlaying(false);
        const audio = audioRef.current;
        if (audio) {
          ignoreErrorRef.current = true;
          audio.pause();
          audio.removeAttribute('src');
          audio.load();
          ignoreErrorRef.current = false;
        }
      };

      const isFav = (bvid) => favs.some((f) => f.bvid === bvid);

      const toggleFav = () => {
        const item = currentRef.current;
        if (!item) return;
        const audio = audioRef.current;
        const exists = favs.some((f) => f.bvid === item.bvid);
        let list;
        if (exists) {
          list = favs.filter((f) => f.bvid !== item.bvid);
        } else {
          const entry = {
            bvid: item.bvid,
            title: item.title,
            author: item.author || '',
            category: categoryRef.current,
            cid: activePart ? activePart.cid : null,
            page: activePart ? activePart.page : null,
            part: activePart ? activePart.part : '',
            pos: audio && Number.isFinite(audio.currentTime) ? Math.floor(audio.currentTime) : 0,
            savedAt: Date.now(),
          };
          list = [entry].concat(favs);
        }
        setFavs(list);
        writeFavs(list);
      };

      const playFavorite = (fav) => {
        setShowFavs(false);
        const item = { bvid: fav.bvid, title: fav.title, author: fav.author };
        const page = fav.cid ? { page: fav.page, cid: fav.cid, part: fav.part } : null;
        const resumeSec = fav.pos || 0;
        if (fav.category && fav.category !== categoryRef.current) {
          setCategory(fav.category);
          ++playTokenRef.current;
          ++loadTokenRef.current;
          clearTimeout(errorTimerRef.current);
          skippedRef.current = {};
          setSkipped({});
          pageRef.current = 1;
          exhaustedRef.current = false;
          queueRef.current = [];
          setQueueTick((t) => t + 1);
          setCurrent(item);
          currentRef.current = item;
          setActivePart(page);
          activePartRef.current = page || null;
          setPartsState([]);
          favModeRef.current = true;
          setCurrentTime(0);
          setDuration(0);
          setError('');
          setPlaying(false);
          const audio = audioRef.current;
          if (audio) {
            ignoreErrorRef.current = true;
            audio.pause();
            audio.removeAttribute('src');
            audio.load();
            ignoreErrorRef.current = false;
          }
          const token = ++playTokenRef.current;
          fetchPage(fav.category, 1).then((items) => {
            if (token !== playTokenRef.current) return;
            queueRef.current = items.filter((v) => !skippedRef.current[v.bvid]);
            setQueueTick((t) => t + 1);
            pageRef.current = 1;
            exhaustedRef.current = items.length === 0;
            playTrack(item, page, { favMode: true, resumeSec });
          }).catch(() => {
            if (token !== playTokenRef.current) return;
            playTrack(item, page, { favMode: true, resumeSec });
          });
        } else {
          playTrack(item, page, { favMode: true, resumeSec });
        }
      };

      const saveFavPosition = () => {
        const item = currentRef.current;
        const audio = audioRef.current;
        if (!item || !audio || !Number.isFinite(audio.currentTime)) return;
        const now = Date.now();
        if (now - posSaveRef.current < 5000) return;
        posSaveRef.current = now;
        const list = readFavs();
        const idx = list.findIndex((f) => f.bvid === item.bvid);
        if (idx < 0) return;
        list[idx] = { ...list[idx], pos: Math.floor(audio.currentTime) };
        writeFavs(list);
        setFavs(list);
      };

      // 持久化播放状态（队列/当前集/分集/进度），供刷新或重开后恢复续播
      const persistState = () => {
        const audio = audioRef.current;
        const item = currentRef.current;
        const idx = item ? queueRef.current.findIndex((v) => v.bvid === item.bvid) : -1;
        const st = {
          category: categoryRef.current,
          queue: queueRef.current.map((v) => ({ bvid: v.bvid, title: v.title, author: v.author || '' })),
          index: idx >= 0 ? idx : 0,
          part: activePartRef.current
            ? { cid: activePartRef.current.cid, page: activePartRef.current.page, part: activePartRef.current.part }
            : null,
          favMode: favModeRef.current,
          pos: audio && Number.isFinite(audio.currentTime) ? Math.floor(audio.currentTime) : 0,
          savedAt: Date.now(),
        };
        try { localStorage.setItem(STATE_KEY, JSON.stringify(st)); } catch { /* ignore */ }
      };
      const persistStateThrottled = () => {
        const now = Date.now();
        if (now - stateSaveRef.current < 5000) return;
        stateSaveRef.current = now;
        persistState();
      };

      // 挂载时恢复上次播放状态并尝试续播（自动播放被拦截则停在保存位置）
      React.useEffect(() => {
        if (restoredRef.current) return;
        restoredRef.current = true;
        const st = readState();
        if (!st) return;
        const cat = CATEGORIES.some((c) => c.id === st.category) ? st.category : 'music';
        const idx = Math.min(Math.max(0, Number(st.index) || 0), st.queue.length - 1);
        const item = st.queue[idx];
        if (!item || !item.bvid) return;
        categoryRef.current = cat;
        setCategory(cat);
        queueRef.current = st.queue;
        setQueueTick((t) => t + 1);
        pageRef.current = 1;
        const part = st.part && st.part.cid ? { cid: st.part.cid, page: st.part.page, part: st.part.part } : null;
        playTrack(item, part, { favMode: Boolean(st.favMode), resumeSec: Number(st.pos) || 0, noSkip: true });
      }, [playTrack]);

      // 分类/当前曲目/播放状态变化时落盘
      React.useEffect(() => {
        if (!restoredRef.current) return;
        persistState();
      }, [category, current, playing]);

      // 注入滑块样式：缩小进度条/音量的拖动圆点并细化轨道（内联样式无法命中伪元素）
      React.useEffect(() => {
        const id = 'bili-radio-range-style';
        if (document.getElementById(id)) return;
        const el = document.createElement('style');
        el.id = id;
        el.textContent = '.bili-range{-webkit-appearance:none;appearance:none;background:transparent;cursor:pointer;outline:none;}'
          + '.bili-range::-webkit-slider-runnable-track{height:4px;border-radius:2px;background:var(--dsw-alias-border-l1,rgba(128,128,128,0.35));}'
          + '.bili-range::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:10px;height:10px;margin-top:-3px;border:none;border-radius:50%;background:var(--dsw-alias-brand-primary,#2563eb);}'
          + '.bili-range::-moz-range-track{height:4px;border-radius:2px;background:var(--dsw-alias-border-l1,rgba(128,128,128,0.35));}'
          + '.bili-range::-moz-range-thumb{width:10px;height:10px;border:none;border-radius:50%;background:var(--dsw-alias-brand-primary,#2563eb);}';
        document.head.appendChild(el);
      }, []);

      const onPointerDown = (e) => {
        if (e.button !== 0 || (e.target.closest && e.target.closest('button, a, input, select'))) return;
        dragRef.current = { id: e.pointerId, dx: e.clientX - pos.x, dy: e.clientY - pos.y, x: pos.x, y: pos.y };
        e.currentTarget.setPointerCapture(e.pointerId);
      };
      const onPointerMove = (e) => {
        const d = dragRef.current;
        if (!d || d.id !== e.pointerId) return;
        const { maxX, maxY } = positionLimits();
        d.x = clamp(e.clientX - d.dx, EDGE, maxX);
        d.y = clamp(e.clientY - d.dy, EDGE, maxY);
        setPos({ x: d.x, y: d.y });
      };
      const onPointerUp = (e) => {
        const d = dragRef.current;
        if (!d || d.id !== e.pointerId) return;
        dragRef.current = null;
        try { localStorage.setItem(POS_KEY, JSON.stringify({ x: d.x, y: d.y })); } catch { /* ignore */ }
      };

      const box = {
        position: 'fixed', left: pos.x, top: pos.y, zIndex: 9998,
        width: MINI_W, height: MINI_H, boxSizing: 'border-box', padding: '0 8px',
        display: 'flex', alignItems: 'center', gap: 6,
        borderRadius: 10, border: '1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.35))',
        background: 'var(--dsw-alias-bg-overlay, var(--dsw-alias-bg-layer-2, #1e1e1e))',
        color: 'var(--dsw-alias-label-primary, inherit)', fontSize: 12,
        fontFamily: 'var(--dsw-font-family, system-ui, sans-serif)',
        boxShadow: '0 6px 22px rgba(0,0,0,0.22)',
        cursor: 'grab', userSelect: 'none', touchAction: 'none',
        pointerEvents: 'auto',
      };
      const btn = {
        background: 'transparent', border: '1px solid var(--dsw-alias-border-l1, rgba(128,128,128,0.3))',
        color: 'inherit', borderRadius: 6, padding: '0 8px', height: 28, boxSizing: 'border-box',
        cursor: 'pointer', fontSize: 12, whiteSpace: 'nowrap',
      };
      const activeBtn = { ...btn, background: 'var(--dsw-alias-brand-primary, #2563eb)', color: '#fff', borderColor: 'transparent' };
      const iconBtn = { ...btn, width: 28, height: 28, minWidth: 28, padding: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' };
      const iconActiveBtn = { ...activeBtn, width: 28, height: 28, minWidth: 28, padding: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' };
      const panelBg = 'var(--dsw-alias-bg-overlay, var(--dsw-alias-bg-layer-2, #1e1e1e))';

      const nowPlaying = current
        ? current.title + (activePart && parts.length > 1 ? ' · ' + activePart.page + '. ' + activePart.part : (current.author ? ' · ' + current.author : ''))
        : (loading ? '加载中…' : '免费音频电台 · 点▶开始');

      const panelPos = (width) => {
        const rightSide = pos.x + MINI_W / 2 > window.innerWidth / 2;
        const x = clamp(rightSide ? pos.x + MINI_W - width : pos.x, EDGE, Math.max(EDGE, window.innerWidth - width - EDGE));
        const above = pos.y + MINI_H / 2 > window.innerHeight / 2;
        return {
          left: x,
          ...(above ? { bottom: window.innerHeight - pos.y + GAP } : { top: pos.y + MINI_H + GAP }),
          maxHeight: Math.max(140, (above ? pos.y : window.innerHeight - pos.y - MINI_H) - GAP * 2),
        };
      };
      const floating = {
        position: 'fixed', zIndex: 9999,
        width: PANEL_W, maxWidth: 'calc(100vw - 24px)', boxSizing: 'border-box',
        padding: 10, borderRadius: 10,
        display: 'flex', flexDirection: 'column',
        border: '1px solid var(--dsw-alias-border-l2, rgba(128,128,128,0.4))',
        background: panelBg,
        color: 'var(--dsw-alias-label-primary, inherit)',
        fontFamily: 'var(--dsw-font-family, system-ui, sans-serif)', fontSize: 12,
        boxShadow: '0 8px 28px rgba(0,0,0,0.25)',
      };
      const row = { display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 };
      const panelHead = { ...row, flex: '0 0 auto', justifyContent: 'space-between', marginBottom: 6 };
      const panelBody = { flex: '1 1 auto', minHeight: 0, overflowY: 'auto' };

      const partsPanel = showParts && parts.length > 1 ? h('div', {
        style: { ...floating, ...panelPos(PANEL_W), zIndex: 10000 },
      },
        h('div', { style: panelHead },
          h('strong', null, '分集列表（' + parts.length + '）'),
          h('button', { type: 'button', style: btn, onClick: () => setShowParts(false) }, '关闭')
        ),
        h('div', { style: panelBody },
          parts.map((p) => {
            const selected = activePart && activePart.cid === p.cid;
            return h('button', {
              key: p.page, type: 'button',
              style: {
                ...btn, display: 'block', width: '100%', textAlign: 'left', marginBottom: 4,
                background: selected ? 'var(--dsw-alias-brand-primary, #2563eb)' : 'transparent',
                color: selected ? '#fff' : 'inherit',
                borderColor: selected ? 'transparent' : 'var(--dsw-alias-border-l1, rgba(128,128,128,0.3))',
              },
              onClick: () => playTrack(current, p),
            }, p.page + '. ' + p.part + '  [' + fmt(p.duration) + ']');
          })
        )
      ) : null;

      const queuePanel = showQueue ? h('div', {
        style: { ...floating, ...panelPos(PANEL_W), zIndex: 10000 },
      },
        h('div', { style: panelHead },
          h('strong', null, '播放队列（' + queueRef.current.length + '）'),
          h('button', { type: 'button', style: btn, onClick: () => setShowQueue(false) }, '关闭')
        ),
        h('div', { style: panelBody, ref: queueScrollRef },
          queueRef.current.length ? queueRef.current.map((v, i) => {
            const isCurrent = current && v.bvid === current.bvid;
            return h('button', {
              key: v.bvid + ':' + i, type: 'button',
              ref: isCurrent ? currentQueueItemRef : undefined,
              style: {
                ...btn, display: 'block', width: '100%', textAlign: 'left', marginBottom: 4,
                background: isCurrent ? 'var(--dsw-alias-brand-primary, #2563eb)' : 'transparent',
                color: isCurrent ? '#fff' : 'inherit',
                borderColor: isCurrent ? 'transparent' : 'var(--dsw-alias-border-l1, rgba(128,128,128,0.3))',
              },
              onClick: () => { setShowQueue(false); playTrack(v); },
            }, (i + 1) + '. ' + v.title + (v.author ? ' · ' + v.author : ''));
          }) : h('div', { style: { opacity: 0.7, padding: '8px 0' } }, '队列为空，点「换一批」获取内容')
        ),
        h('div', { style: { flex: '0 0 auto', marginTop: 6 } },
          h('button', {
            type: 'button', disabled: loadingMore,
            style: { ...btn, width: '100%' },
            onClick: appendNextPage,
          }, loadingMore ? '加载中…' : '下一页（追加一批）')
        )
      ) : null;

      const favsPanel = showFavs ? h('div', {
        style: { ...floating, ...panelPos(PANEL_W), zIndex: 10000 },
      },
        h('div', { style: panelHead },
          h('strong', null, '收藏（' + favs.length + '）'),
          h('button', { type: 'button', style: btn, onClick: () => setShowFavs(false) }, '关闭')
        ),
        h('div', { style: panelBody },
          favs.length ? favs.map((f) => {
            const catLabel = (CATEGORIES.find((c) => c.id === f.category) || {}).label || f.category;
            return h('div', { key: f.bvid, style: { display: 'flex', gap: 6, marginBottom: 4, alignItems: 'stretch' } },
              h('button', {
                type: 'button',
                style: { ...btn, flex: '1 1 auto', minWidth: 0, textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
                title: f.title + '（' + catLabel + '）',
                onClick: () => playFavorite(f),
              }, '♥ ' + f.title + ' · ' + catLabel + (f.pos > 5 ? ' · 从 ' + fmt(f.pos) : '')),
              h('button', {
                type: 'button', style: { ...btn, flex: '0 0 auto', width: 28, padding: 0 },
                title: '取消收藏', 'aria-label': '取消收藏',
                onClick: () => {
                  const list = favs.filter((v) => v.bvid !== f.bvid);
                  setFavs(list);
                  writeFavs(list);
                },
              }, '×')
            );
          }) : h('div', { style: { opacity: 0.7, padding: '8px 0' } }, '暂无收藏，播放时点 ♥ 收藏')
        )
      ) : null;

      const fullPanel = expanded ? h('div', { style: { ...floating, ...panelPos(PANEL_W) } },
        h('div', { style: panelHead },
          h('strong', null, '免费音频电台'),
          h('button', { type: 'button', style: btn, onClick: () => { setShowParts(false); setShowQueue(false); setShowFavs(false); setExpanded(false); } }, '收起')
        ),
        h('div', { style: panelBody },
          h('div', { style: row },
            CATEGORIES.map((c) => h('button', {
              key: c.id, type: 'button', 'aria-label': c.label,
              style: { ...(category === c.id ? activeBtn : btn), flex: '1 1 0', minWidth: 0, padding: '0 4px' },
              onClick: () => chooseCategory(c.id),
            }, c.label))
          ),
          h('div', { style: row },
            h('button', {
              type: 'button', disabled: loading,
              style: { ...btn, flex: '1 1 0', minWidth: 0 },
              onClick: switchBatch,
            }, loading ? '加载中…' : '换一批'),
            h('button', {
              type: 'button',
              style: { ...btn, flex: '0 0 auto', padding: '0 8px' },
              onClick: () => { setShowQueue((v) => !v); setShowFavs(false); },
              title: '播放队列', 'aria-label': '播放队列',
            }, '队列 ' + queueRef.current.length),
            h('button', {
              type: 'button',
              style: { ...btn, flex: '0 0 auto', padding: '0 8px' },
              onClick: () => { setShowFavs((v) => !v); setShowQueue(false); },
              title: '收藏列表', 'aria-label': '收藏列表',
            }, '♥ ' + favs.length)
          ),
          h('div', { style: row },
            h('span', { style: { flex: '0 0 auto', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', fontSize: 11, opacity: 0.75 } }, fmt(currentTime) + ' / ' + fmt(duration)),
            h('input', {
              type: 'range', className: 'bili-range', min: 0, max: Math.max(1, Math.floor(duration)), step: 1,
              value: Math.min(currentTime, Math.max(1, Math.floor(duration))),
              onChange: (e) => { const a = audioRef.current; if (a) a.currentTime = Number(e.target.value); },
              style: { flex: '1 1 auto', minWidth: 0, height: 14 },
              title: '进度条', 'aria-label': '进度条',
            }),
            h('select', {
              value: String(rate),
              onChange: (e) => setRate(Number(e.target.value)),
              style: {
                width: 46, flex: '0 0 46px', height: 24, fontSize: 11, boxSizing: 'border-box',
                background: 'transparent', color: 'inherit', cursor: 'pointer',
                border: '1px solid var(--dsw-alias-border-l1, rgba(128,128,128,0.3))', borderRadius: 6,
              },
              title: '倍速', 'aria-label': '倍速',
            }, RATES.map((r) => h('option', { key: r, value: String(r) }, r + '×')))
          ),
          h('div', { style: { ...row, marginBottom: 0 } },
            h('span', { style: { fontSize: 11, opacity: 0.75 } }, '音量'),
            h('input', {
              type: 'range', className: 'bili-range', min: 0, max: 1, step: 0.01, value: volume,
              onChange: (e) => setVolume(Number(e.target.value)),
              style: { width: 60, flex: '0 0 60px', height: 14 },
              title: '音量', 'aria-label': '音量',
            }),
            h('select', {
              value: String(gain),
              onChange: (e) => setGain(Number(e.target.value)),
              style: {
                width: 46, flex: '0 0 46px', height: 24, fontSize: 11, boxSizing: 'border-box',
                background: 'transparent', color: 'inherit', cursor: 'pointer',
                border: '1px solid var(--dsw-alias-border-l1, rgba(128,128,128,0.3))', borderRadius: 6,
              },
              title: '音量增强', 'aria-label': '音量增强',
            }, GAINS.map((g) => h('option', { key: g, value: String(g) }, g + '×'))),
            h('button', {
              type: 'button', disabled: parts.length <= 1,
              style: { ...btn, width: 70, flex: '0 0 70px', padding: '0 4px', marginLeft: 'auto' },
              onClick: () => setShowParts(true),
              title: '分集列表', 'aria-label': '分集列表',
            }, '分集' + (parts.length > 1 ? ' (' + parts.length + ')' : ''))
          ),
          h('div', { style: { ...row, marginBottom: 0, marginTop: 6 } },
            current ? h('button', {
              type: 'button',
              style: {
                ...iconBtn, flex: '0 0 auto',
                color: isFav(current.bvid) ? '#f43f5e' : 'inherit',
                borderColor: isFav(current.bvid) ? '#f43f5e' : 'var(--dsw-alias-border-l1, rgba(128,128,128,0.3))',
              },
              onClick: toggleFav,
              title: isFav(current.bvid) ? '取消收藏' : '收藏', 'aria-label': isFav(current.bvid) ? '取消收藏' : '收藏',
            }, '♥') : null,
            h('span', {
              style: { flex: '1 1 auto', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 11, opacity: 0.8 },
              title: nowPlaying,
            }, nowPlaying),
            error ? h('span', { style: { color: 'var(--dsw-alias-state-error-primary, #ef4444)', fontSize: 11, flex: '0 0 auto' } }, error) : null
          )
        )
      ) : null;

      const mini = h('div', {
        style: box,
        onPointerDown, onPointerMove, onPointerUp,
        onPointerCancel: onPointerUp,
        title: '拖动可移动位置',
      },
        h('audio', {
          ref: audioRef,
          onTimeUpdate: (e) => {
            const a = e.currentTarget;
            setCurrentTime(a.currentTime);
            const now = Date.now();
            const left = queueRef.current.length - queueRef.current.findIndex((v) => v.bvid === (currentRef.current && currentRef.current.bvid)) - 1;
            if (now - prefetchAtRef.current > 5000 && left < 6 && a.duration - a.currentTime < 30) {
              prefetchAtRef.current = now;
              appendNextPage();
            }
            saveFavPosition();
            persistStateThrottled();
          },
          onLoadedMetadata: (e) => { setDuration(e.currentTarget.duration || 0); e.currentTarget.playbackRate = rateRef.current; },
          onPlay: (e) => { e.currentTarget.playbackRate = rateRef.current; },
          onEnded: () => next(false),
          onError: () => {
            if (ignoreErrorRef.current) return;
            setPlaying(false);
            setError('音源失效，自动跳过');
            clearTimeout(errorTimerRef.current);
            errorTimerRef.current = setTimeout(() => next(true), 600);
          },
        }),
        h('span', {
          style: { flex: '1 1 auto', minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 12 },
          title: nowPlaying + (error ? ' · ' + error : ''),
        }, nowPlaying),
        current ? h('button', {
          type: 'button',
          style: { ...iconBtn, color: isFav(current.bvid) ? '#f43f5e' : 'inherit', borderColor: isFav(current.bvid) ? '#f43f5e' : 'var(--dsw-alias-border-l1, rgba(128,128,128,0.3))' },
          onClick: toggleFav,
          title: isFav(current.bvid) ? '取消收藏' : '收藏', 'aria-label': isFav(current.bvid) ? '取消收藏' : '收藏',
        }, '♥') : null,
        h('button', { type: 'button', style: iconBtn, onClick: prev, title: '上一首', 'aria-label': '上一首' }, '⏮'),
        h('button', {
          type: 'button', style: iconActiveBtn, onClick: toggle,
          title: current && playing ? '暂停' : '播放', 'aria-label': current && playing ? '暂停' : '播放',
        }, current && playing ? '⏸' : '▶'),
        h('button', { type: 'button', style: iconBtn, onClick: () => next(true), title: '下一首 / 跳过', 'aria-label': '下一首' }, '⏭'),
        h('button', {
          type: 'button', style: iconBtn,
          onClick: () => setExpanded((v) => !v),
          title: '更多控制', 'aria-label': '更多控制',
        }, '⋯')
      );

      const content = h(React.Fragment, null, mini, fullPanel, partsPanel, queuePanel, favsPanel);
      return ReactDOM && typeof ReactDOM.createPortal === 'function'
        ? ReactDOM.createPortal(content, document.body)
        : content;
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'bili-radio',
          order: 5,
        }, RadioBar));
      },
    };
  },
});