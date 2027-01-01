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
    const MINI_W = 340;
    const MINI_H = 40;
    const PANEL_W = 340;
    const POP_W = 304;
    const GAP = 10;
    const EDGE = 12;
    const POS_KEY = 'bili-radio-pos';
    const FAV_KEY = 'bili-radio-favs';
    const GAIN_KEY = 'bili-radio-gain';
    const GAINS = [1, 1.5, 2, 3];
    const RATE_KEY = 'bili-radio-rate';
    const RATES = [1, 1.5, 2, 3];
    const POP_H = { parts: 380, queue: 400, favs: 360 };
    const SEARCH_TIPS = {
      music: '搜歌名/歌手（可多词）',
      novel: '搜书名/作者（可多词）',
      comedy: '搜段子/演员（可多词）',
    };
    const SOURCES = [
      { id: 'bili', label: 'bilibili' },
      { id: 'xmly', label: '喜马拉雅' },
    ];
    const SOURCE_KEY = 'bili-radio-source';
    const PODCAST_CATEGORIES = [
      { id: '音乐', label: '音乐' },
      { id: '有声书', label: '有声书' },
      { id: '相声评书', label: '相声评书' },
    ];
    const PODCAST_HINT = '选择分类 · 点「换一批」播放免费音频';
    const readSource = () => {
      try {
        const v = localStorage.getItem(SOURCE_KEY);
        return SOURCES.some((s) => s.id === v) ? v : 'bili';
      } catch { return 'bili'; }
    };
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const svg = (size, extraStyle, ...children) => h('svg', {
      viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor',
      strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': 'true',
      style: { display: 'block', flex: '0 0 auto', ...extraStyle },
    }, ...children);
    const Ico = {
      search: (s = 15) => svg(s, null, h('circle', { key: 'c', cx: 10.8, cy: 10.8, r: 6.6 }), h('path', { key: 'p', d: 'm16 16 4.3 4.3' })),
      close: (s = 12) => svg(s, null, h('path', { key: 'p', d: 'M6.5 6.5l11 11M17.5 6.5l-11 11' })),
      chevron: (s = 12) => svg(s, null, h('path', { key: 'p', d: 'm6.5 9 5.5 5.5L17.5 9' })),
      refresh: (s = 14) => svg(s, null, h('path', { key: 'a', d: 'M20 11.5A8 8 0 0 0 5.2 6.8L4 8.2' }), h('path', { key: 'b', d: 'M4 4v4.2h4.2' }), h('path', { key: 'c', d: 'M4 12.5a8 8 0 0 0 14.8 4.7l1.2-1.4' }), h('path', { key: 'd', d: 'M20 20v-4.2h-4.2' })),
      list: (s = 14) => svg(s, null, h('path', { key: 'a', d: 'M9 7h11M9 12h11M9 17h11' }), h('path', { key: 'b', d: 'M4.5 7h.01M4.5 12h.01M4.5 17h.01' })),
      heart: (s = 15) => svg(s, null, h('path', { key: 'p', d: 'M20.8 5.1a5.2 5.2 0 0 0-7.4 0L12 6.5l-1.4-1.4a5.2 5.2 0 0 0-7.4 7.4L12 21l8.8-8.5a5.2 5.2 0 0 0 0-7.4Z' })),
      heartFill: (s = 15) => svg(s, { fill: 'currentColor' }, h('path', { key: 'p', d: 'M20.8 5.1a5.2 5.2 0 0 0-7.4 0L12 6.5l-1.4-1.4a5.2 5.2 0 0 0-7.4 7.4L12 21l8.8-8.5a5.2 5.2 0 0 0 0-7.4Z' })),
      speaker: (s = 14) => svg(s, null, h('path', { key: 'a', d: 'M4 9.5v5h3.6l4.6 3.8V5.7L7.6 9.5H4Z' }), h('path', { key: 'b', d: 'M16.2 9a4.3 4.3 0 0 1 0 6' }), h('path', { key: 'c', d: 'M19 6.4a8.1 8.1 0 0 1 0 11.2' })),
      speakerMute: (s = 14) => svg(s, null, h('path', { key: 'a', d: 'M4 9.5v5h3.6l4.6 3.8V5.7L7.6 9.5H4Z' }), h('path', { key: 'b', d: 'm16.1 9.7 4.1 4.1' }), h('path', { key: 'c', d: 'm20.2 9.7-4.1 4.1' })),
      prev: (s = 14) => svg(s, null, h('path', { key: 'a', d: 'M6 5v14' }), h('path', { key: 'b', d: 'M19 6.3v11.4L9.2 12 19 6.3Z', fill: 'currentColor' })),
      next: (s = 14) => svg(s, null, h('path', { key: 'a', d: 'M18 5v14' }), h('path', { key: 'b', d: 'M5 6.3v11.4L14.8 12 5 6.3Z', fill: 'currentColor' })),
      pause: (s = 14) => svg(s, { fill: 'currentColor', stroke: 'none' }, h('rect', { key: 'a', x: 7, y: 5.5, width: 3.4, height: 13, rx: 1.1 }), h('rect', { key: 'b', x: 13.6, y: 5.5, width: 3.4, height: 13, rx: 1.1 })),
      play: (s = 14) => svg(s, { fill: 'currentColor', stroke: 'none' }, h('path', { key: 'p', d: 'M8 5.2v13.6a1 1 0 0 0 1.55.83l9.8-6.8a1 1 0 0 0 0-1.66l-9.8-6.8A1 1 0 0 0 8 5.2Z' })),
      more: (s = 17) => svg(s, { fill: 'currentColor', stroke: 'none' }, h('circle', { key: 'a', cx: 5.5, cy: 12, r: 1.5 }), h('circle', { key: 'b', cx: 12, cy: 12, r: 1.5 }), h('circle', { key: 'c', cx: 18.5, cy: 12, r: 1.5 })),
      check: (s = 12) => svg(s, { strokeWidth: 2.3 }, h('path', { key: 'p', d: 'M5 12.5l4.2 4.2L19 6.8' })),
    };
    const wave = (className, n = 5) => h('span', { className: 'bili-wave ' + (className || ''), 'aria-hidden': 'true' },
      Array.from({ length: n }, (_, i) => h('i', { key: i })));

    // 浮层定位：优先贴在完整面板左侧/右侧；横向空间不足时改放到面板上方/下方，始终避开完整面板与触发按钮。
    const computePopoverRect = ({ anchor, width, desiredHeight, viewportW, viewportH, edge = EDGE, gap = GAP }) => {
      if (!anchor || viewportW <= 0 || viewportH <= 0) return null;
      const w = Math.min(width, Math.max(0, viewportW - edge * 2));
      const leftSpace = anchor.left - gap - edge;
      const rightSpace = viewportW - anchor.right - gap - edge;
      if (Math.max(leftSpace, rightSpace) >= w) {
        const side = rightSpace >= leftSpace ? 'right' : 'left';
        const left = side === 'right' ? anchor.right + gap : anchor.left - gap - w;
        const maxHeight = Math.min(desiredHeight, Math.max(0, viewportH - edge * 2));
        const top = clamp(anchor.top, edge, Math.max(edge, viewportH - edge - maxHeight));
        return {
          placement: side, left: Math.round(left), top: Math.round(top), width: Math.round(w),
          maxHeight: Math.round(Math.max(0, Math.min(maxHeight, viewportH - edge - top))),
        };
      }
      const aboveSpace = anchor.top - gap - edge;
      const belowSpace = viewportH - anchor.bottom - gap - edge;
      const above = aboveSpace >= belowSpace;
      const available = Math.max(0, above ? aboveSpace : belowSpace);
      const maxHeight = Math.min(desiredHeight, available);
      const top = above ? anchor.top - gap - maxHeight : anchor.bottom + gap;
      return {
        placement: above ? 'above' : 'below',
        left: Math.round(clamp(anchor.left + (anchor.width - w) / 2, edge, Math.max(edge, viewportW - edge - w))),
        top: Math.round(top), width: Math.round(w), maxHeight: Math.round(maxHeight),
      };
    };
    const fmt = (sec) => {
      const s = Math.max(0, Math.floor(Number(sec) || 0));
      const m = Math.floor(s / 60);
      return String(m).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    };
    // 方案 D「杏白 · 轻巧精修」：全部限定在 .bili-radio-layer 下，避免污染宿主样式。
    const STYLE_TEXT = `
      .bili-radio-layer{--bili-ui:"Noto Sans SC","Microsoft YaHei UI","Microsoft YaHei","Segoe UI",sans-serif;--bili-display:"Noto Serif SC","Source Han Serif SC","Songti SC",serif;--bili-mono:"Bahnschrift","Noto Sans SC",sans-serif;--bili-ctl-h:28px;--bili-ctl-r:8px;--bili-ctl-fs:11.5px;--bili-ink:#153C35;--bili-teal:#0A7A69;--bili-teal-deep:#076254;--bili-coral:#D57760;font-family:var(--bili-ui);color:var(--bili-ink);-webkit-font-smoothing:antialiased;text-rendering:geometricPrecision}
      .bili-radio-layer,.bili-radio-layer *{box-sizing:border-box}
      :where(.bili-radio-layer) button{appearance:none;-webkit-appearance:none;font-family:inherit;border:0;padding:0;margin:0;background:none;color:inherit;cursor:pointer;text-transform:none;letter-spacing:inherit;line-height:normal}
      .bili-radio-layer button:focus-visible{outline:2px solid var(--bili-teal);outline-offset:2px}
      .bili-radio-layer button:disabled{cursor:not-allowed}
      @keyframes bili-spin{to{transform:rotate(360deg)}}
      @keyframes bili-eq{0%,100%{transform:scaleY(.38)}50%{transform:scaleY(1)}}
      .bili-wave{display:flex;align-items:center;justify-content:center;gap:1.8px;height:15px}
      .bili-wave i{display:block;width:1.9px;height:4px;border-radius:2px;background:currentColor}
      .bili-wave i:nth-child(2){height:8px}.bili-wave i:nth-child(3){height:13px}.bili-wave i:nth-child(4){height:10px}.bili-wave i:nth-child(5){height:5px}

      .bili-panel{position:fixed;z-index:9999;width:340px;max-width:calc(100vw - 24px);padding:15px 16px 14px;border-radius:20px;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#BFDCD3 transparent;color:var(--bili-ink);background:linear-gradient(168deg,#FEFFFE 0%,#F4FBF8 100%);border:1px solid rgba(32,106,92,.14);box-shadow:0 24px 44px -28px rgba(25,100,86,.42),0 6px 16px rgba(25,100,86,.06),inset 0 1px 0 #fff}
      .bili-panel::-webkit-scrollbar{width:5px}
      .bili-panel::-webkit-scrollbar-thumb{border-radius:5px;background:#BFDCD3}
      .bili-panel-sheen{position:absolute;right:-44px;top:-58px;width:150px;height:150px;border-radius:50%;pointer-events:none;background:radial-gradient(circle,rgba(43,155,136,.11),rgba(43,155,136,0) 68%)}
      .bili-panel>:not(.bili-panel-sheen){position:relative;z-index:1}
      .bili-top{display:flex;align-items:center;justify-content:space-between;min-height:32px}
      .bili-brand{display:flex;align-items:center;gap:9px;min-width:0}
      .bili-brandmark{width:32px;height:32px;border-radius:10px;display:flex;align-items:center;justify-content:center;flex:0 0 auto;color:#F2FFFC;background:linear-gradient(145deg,#1A9B87 0%,#0C806E 52%,#086455 100%);box-shadow:0 4px 9px -3px rgba(11,116,99,.5),inset 0 1px 0 rgba(255,255,255,.24)}
      .bili-brandmark .bili-wave{height:15px;gap:1.8px}
      .bili-brandmark .bili-wave i{width:1.9px}
      .bili-brandmark .bili-wave i:nth-child(1){height:4px}.bili-brandmark .bili-wave i:nth-child(2){height:8px}.bili-brandmark .bili-wave i:nth-child(3){height:13px}.bili-brandmark .bili-wave i:nth-child(4){height:10px}.bili-brandmark .bili-wave i:nth-child(5){height:5px}
      .bili-brand-copy{min-width:0}
      .bili-brand-copy h1{margin:0;font-family:var(--bili-display);font-size:18px;line-height:1.22;font-weight:700;letter-spacing:.025em;color:#123D36}
      .bili-brand-copy p{margin:3px 0 0;display:flex;align-items:center;gap:5px;font-size:8px;line-height:1.1;font-weight:600;letter-spacing:.1em;color:#5F8980;white-space:nowrap}
      .bili-onair-dot{width:4px;height:4px;border-radius:50%;background:#1B9B87;box-shadow:0 0 0 2.5px rgba(20,139,120,.12);flex:0 0 auto}
      .bili-collapse{display:inline-flex;align-items:center;gap:2px;height:var(--bili-ctl-h);padding:0 2px 0 4px;border-radius:0;font-size:11px;font-weight:500;color:#4D766D;background:transparent;border:0;box-shadow:none;white-space:nowrap;flex:0 0 auto;transition:color .15s}
      .bili-collapse:hover{background:transparent;color:#0A6A5C}
      .bili-collapse svg{width:12px;height:12px}

      .bili-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:0;height:34px;padding:0 4px;margin-top:9px;border-radius:0;background:transparent;border:0;border-bottom:1px solid #D5E7E1}
      .bili-tab{position:relative;height:34px;border-radius:0;display:flex;align-items:center;justify-content:center;font-size:12.5px;line-height:1;font-weight:500;letter-spacing:.03em;color:#6B938A;background:transparent;box-shadow:none;transition:color .15s}
      .bili-tab:hover{color:#28695C}
      .bili-tab.is-active{background:transparent;color:#075E51;font-weight:700;box-shadow:none}
      .bili-tab.is-active::after{content:"";position:absolute;left:50%;bottom:-1px;width:22px;height:2px;transform:translateX(-50%);border-radius:2px;background:#128C79}

      .bili-search{display:flex;align-items:center;height:28px;margin-top:9px;padding:0 2px 0 10px;border-radius:9px;background:#FFFFFF;border:1px solid #C9DFD8;box-shadow:0 1px 2px rgba(32,101,88,.04);transition:border-color .15s,box-shadow .15s}
      .bili-search:hover{border-color:#B6D5CB}
      .bili-search:focus-within{border-color:#7FBDAF;box-shadow:0 0 0 2.5px rgba(15,132,113,.12),0 1px 2px rgba(32,101,88,.04)}
      .bili-search-label{flex:0 0 auto;font-size:12px;line-height:1;font-weight:700;color:#0A7564;letter-spacing:.01em;white-space:nowrap}
      .bili-search-divider{flex:0 0 auto;width:1px;height:14px;margin:0 9px;background:#D4E6E0}
      .bili-search-input{flex:1 1 auto;min-width:0;width:100%;height:26px;margin:0;padding:0;border:0;outline:0;border-radius:0;background:transparent;box-shadow:none;color:#153C35;font-family:var(--bili-ui);font-size:12.5px;line-height:26px;font-weight:500;letter-spacing:.01em;appearance:none;-webkit-appearance:none}
      .bili-search-input::placeholder{color:#7FA39B;font-weight:400;opacity:1}
      .bili-search-input:focus-visible{outline:none}
      .bili-clear{flex:0 0 auto;width:20px;height:20px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#5F8980;background:#EAF4F0;margin-left:3px;opacity:0;pointer-events:none;transition:opacity .14s ease,background .14s ease}
      .bili-search:hover .bili-clear,.bili-search:focus-within .bili-clear{opacity:1;pointer-events:auto}
      .bili-clear:hover{background:#DDEFE9;color:#3A6A60}
      .bili-clear svg{width:11px;height:11px;stroke-width:2.2}
      .bili-search-btn{flex:0 0 auto;width:26px;height:26px;border-radius:7px;display:flex;align-items:center;justify-content:center;margin-left:4px;color:#0A7C6B;background:transparent;border:0;box-shadow:none;transition:background .15s,color .15s}
      .bili-search-btn:hover{background:#E6F4EF;color:#086455}
      .bili-search-btn:active{transform:none}
      .bili-search-btn:disabled{cursor:progress;opacity:.65}
      .bili-search-btn svg{width:15px;height:15px;stroke-width:2.2}
      .bili-spinner{display:block;width:14px;height:14px;border-radius:50%;border:1.8px solid rgba(10,122,105,.25);border-top-color:#0A7A69;animation:bili-spin .8s linear infinite}
      .bili-xmly-hint{margin-top:9px;padding:7px 10px;font-size:11.5px;line-height:1.3;font-weight:500;color:#7FA39B;text-align:center;letter-spacing:.02em;border-radius:9px;background:rgba(255,255,255,.55);border:1px dashed #D4E6E0}

      .bili-quick{display:grid;grid-template-columns:1.18fr 1fr 1fr;gap:6px;margin-top:8px}
      .bili-quick-btn{height:var(--bili-ctl-h);border-radius:var(--bili-ctl-r);display:flex;align-items:center;justify-content:center;gap:5px;font-size:11.5px;line-height:1;font-weight:600;color:#4C766D;background:transparent;border:0;white-space:nowrap;box-shadow:none;transition:background .15s,color .15s}
      .bili-quick-btn:hover{background:rgba(18,140,121,.08);color:#0A6A5C}
      .bili-quick-btn:disabled{opacity:.55;cursor:default}
      .bili-quick-btn svg{width:14px;height:14px}
      .bili-quick-btn.bili-refresh{background:transparent;color:#0A7A69}
      .bili-quick-btn.bili-refresh:hover{background:rgba(18,140,121,.1);color:#075E51}
      .bili-quick-btn.is-on{background:transparent;color:#075E51;font-weight:700}
      .bili-count{font-family:var(--bili-mono);font-size:10.5px;line-height:1;font-weight:700;font-variant-numeric:tabular-nums;margin-left:1px}
      .bili-queue-count{color:#0B7A68}.bili-fav-count{color:#D57760}

      .bili-now{display:flex;align-items:center;gap:8px;margin-top:11px;min-height:28px}
      .bili-now-art{width:28px;height:28px;border-radius:9px;display:flex;align-items:center;justify-content:center;gap:2px;flex:0 0 auto;color:#0A7A68;background:transparent;border:1px solid rgba(17,125,108,.2);box-shadow:none;overflow:hidden}
      .bili-now-art i{display:block;width:2.1px;border-radius:2px;background:currentColor;height:6px;transform-origin:center;will-change:transform}
      .bili-now-art i:nth-child(2){height:11px}.bili-now-art i:nth-child(3){height:8px}.bili-now-art i:nth-child(4){height:5px}
      .bili-now-art.is-playing i{animation:bili-eq .9s ease-in-out infinite}
      .bili-now-art.is-playing i:nth-child(1){animation-delay:-.1s}
      .bili-now-art.is-playing i:nth-child(2){animation-delay:-.38s}
      .bili-now-art.is-playing i:nth-child(3){animation-delay:-.62s}
      .bili-now-art.is-playing i:nth-child(4){animation-delay:-.24s}
      .bili-now-copy{flex:1 1 auto;min-width:0}
      .bili-now-label{font-size:8.5px;line-height:1.1;font-weight:700;letter-spacing:.12em;color:#0C7C6B;margin-bottom:3px}
      .bili-now-title{font-size:11.5px;line-height:1.35;font-weight:600;color:#153C35;letter-spacing:.005em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .bili-fav-btn{width:28px;height:28px;border-radius:var(--bili-ctl-r);display:flex;align-items:center;justify-content:center;flex:0 0 auto;color:#5D8A80;background:transparent;border:1px solid transparent;transition:background .15s,color .15s}
      .bili-fav-btn:hover{background:#EAF5F1;color:#178A78}
      .bili-fav-btn.is-fav{color:#D36B59}
      .bili-fav-btn svg{width:15px;height:15px}
      .bili-alert-slot{position:relative;margin-top:9px}
      .bili-alert-slot .bili-search,.bili-alert-slot .bili-xmly-hint{margin-top:0}
      .bili-alert{position:absolute;inset:0;display:flex;align-items:center;gap:6px;padding:0 5px 0 10px;border-radius:9px;background:#FDEBEA;border:1px solid #F3C9C4;box-shadow:0 2px 8px rgba(160,60,50,.10)}
      .bili-alert-text{flex:1;min-width:0;font-size:11.5px;line-height:1.3;font-weight:500;color:#B4453C;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .bili-alert-close{flex:none;width:20px;height:20px;display:flex;align-items:center;justify-content:center;border:none;background:transparent;color:#B4453C;cursor:pointer;border-radius:6px}
      .bili-alert-close:hover{background:rgba(180,69,60,.10)}

      .bili-player{margin-top:10px;padding-top:10px;border-top:1px solid #D8EAE4}
      .bili-control-row{display:flex;align-items:center;gap:8px;height:28px}
      .bili-volume-row{height:28px;margin-top:5px}
      .bili-time{display:flex;align-items:baseline;gap:3px;flex:0 0 auto;line-height:1;font-variant-numeric:tabular-nums}
      .bili-time b{font-family:var(--bili-mono);font-size:11.5px;line-height:1;font-weight:700;letter-spacing:.015em;color:#153C35}
      .bili-time span{font-family:var(--bili-mono);font-size:10.5px;line-height:1;font-weight:500;letter-spacing:.015em;color:#73968E}
      .bili-range{flex:1 1 auto;min-width:0;width:100%;height:18px;margin:0;padding:0;border:0;outline:none;border-radius:0;background:transparent;cursor:pointer;appearance:none;-webkit-appearance:none;--bili-pct:0%}
      .bili-range:focus-visible{outline:2px solid rgba(18,140,121,.45);outline-offset:2px;border-radius:4px}
      .bili-range::-webkit-slider-runnable-track{height:4px;border-radius:4px;background:linear-gradient(90deg,#50C3B0 0,#128C79 var(--bili-pct),#D8E9E3 var(--bili-pct),#D8E9E3 100%);box-shadow:inset 0 1px 1px rgba(25,92,79,.07)}
      .bili-range::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:12px;height:12px;margin-top:-4px;border-radius:50%;background:#FFFFFF;border:2.5px solid #128C79;box-shadow:0 1px 3px rgba(16,96,82,.26)}
      .bili-range::-moz-range-track{height:4px;border-radius:4px;background:linear-gradient(90deg,#50C3B0 0,#128C79 var(--bili-pct),#D8E9E3 var(--bili-pct),#D8E9E3 100%);box-shadow:inset 0 1px 1px rgba(25,92,79,.07)}
      .bili-range::-moz-range-thumb{width:7px;height:7px;border-radius:50%;background:#FFFFFF;border:2.5px solid #128C79;box-shadow:0 1px 3px rgba(16,96,82,.26)}
      .bili-chip{flex:0 0 auto;height:var(--bili-ctl-h);min-width:44px;padding:0 4px 0 7px;border-radius:var(--bili-ctl-r);display:inline-flex;align-items:center;justify-content:center;gap:2px;font-family:var(--bili-ui);font-size:11.5px;line-height:1;font-weight:600;letter-spacing:.02em;font-variant-numeric:tabular-nums;color:#2E6157;background:transparent;border:0;white-space:nowrap;cursor:pointer;outline:none;box-shadow:none;transition:color .15s}
      .bili-chip:hover{background:transparent;color:#0A6B5C}
      .bili-chip.is-open{background:transparent;color:#075E51}
      .bili-chip:focus-visible{outline:2px solid var(--bili-teal);outline-offset:1px}
      .bili-chip svg{width:10px;height:10px;opacity:.68;pointer-events:none;transition:transform .15s}
      .bili-chip.is-open svg{transform:rotate(180deg)}
      .bili-chip-value{display:inline-block;line-height:1}
      .bili-select-menu{position:fixed;z-index:10002;padding:4px;border-radius:11px;display:flex;flex-direction:column;gap:2px;background:#FDFFFE;border:1px solid #C9DFD8;box-shadow:0 12px 26px -12px rgba(25,100,86,.35),0 3px 8px rgba(25,100,86,.08),inset 0 1px 0 #fff;font-family:var(--bili-ui);animation:bili-select-in .12s ease-out}
      @keyframes bili-select-in{from{opacity:0;transform:translateY(-2px)}to{opacity:1;transform:none}}
      .bili-select-opt{width:100%;height:28px;padding:0 7px 0 9px;border-radius:7px;display:flex;align-items:center;justify-content:space-between;gap:6px;font-family:var(--bili-ui);font-size:11.5px;line-height:1;font-weight:500;letter-spacing:.02em;font-variant-numeric:tabular-nums;color:#2E6157;background:transparent;white-space:nowrap;transition:background .12s,color .12s}
      .bili-select-opt:hover,.bili-select-opt:focus-visible{background:#EAF5F1;color:#0A6B5C;outline:none}
      .bili-select-opt.is-selected{background:#D8EFE8;color:#075E51;font-weight:600}
      .bili-select-opt svg{width:11px;height:11px;color:#0A7A69}
      .bili-vol-label{display:inline-flex;align-items:center;gap:4px;flex:0 0 auto;font-size:11px;line-height:1;font-weight:500;color:#568178;white-space:nowrap}
      .bili-vol-toggle{height:28px;padding:0 2px;margin:0 -2px;border-radius:6px;cursor:pointer;transition:color .15s}
      .bili-vol-toggle:hover,.bili-vol-toggle.is-muted{color:#0A7A69}
      .bili-vol-ico{display:inline-flex;align-items:center;justify-content:center}
      .bili-vol-ico-muted{display:none}
      .bili-vol-toggle:hover .bili-vol-ico-normal{display:none}
      .bili-vol-toggle:hover .bili-vol-ico-muted{display:inline-flex}
      .bili-vol-toggle.is-muted .bili-vol-ico-normal{display:none}
      .bili-vol-toggle.is-muted .bili-vol-ico-muted{display:inline-flex}
      .bili-vol-label svg{width:14px;height:14px}
      .bili-range.is-muted{opacity:.55}
      .bili-parts-btn{flex:0 0 auto;height:var(--bili-ctl-h);padding:0 5px 0 4px;border-radius:var(--bili-ctl-r);display:inline-flex;align-items:center;gap:4px;font-size:11.5px;line-height:1;font-weight:600;color:#1C6052;background:transparent;border:0;box-shadow:none;white-space:nowrap;margin-left:1px;transition:background .15s,color .15s}
      .bili-parts-btn:hover{background:rgba(18,140,121,.08);color:#0A6A5C}
      .bili-parts-btn.is-on{background:transparent;color:#075E51;font-weight:700}
      .bili-parts-btn:disabled{opacity:.5;cursor:not-allowed}
      .bili-parts-btn svg{width:13px;height:13px}
      .bili-parts-btn b{display:inline;height:auto;min-width:0;padding:0;border-radius:0;font-family:var(--bili-mono);font-size:10px;line-height:1;font-weight:700;font-variant-numeric:tabular-nums;color:inherit;background:transparent;opacity:.9}

      .bili-pop{position:fixed;z-index:10000;display:flex;flex-direction:column;padding:13px 13px 12px;border-radius:18px;overflow:hidden;overscroll-behavior:contain;color:var(--bili-ink);background:linear-gradient(170deg,#FEFFFE 0%,#F4FBF8 100%);border:1px solid rgba(32,106,92,.14);box-shadow:0 20px 38px -24px rgba(25,100,86,.4),0 5px 12px rgba(25,100,86,.06),inset 0 1px 0 rgba(255,255,255,.9)}
      .bili-pop-head{display:flex;align-items:center;justify-content:space-between;min-height:28px;margin-bottom:8px;padding-right:4px;flex:0 0 auto}
      .bili-pop-title{display:flex;align-items:baseline;gap:6px;font-family:var(--bili-display);font-size:15px;line-height:1.2;font-weight:700;letter-spacing:.02em;color:#123D36}
      .bili-pop-title small{font-family:var(--bili-mono);font-size:8.5px;line-height:1;font-weight:600;letter-spacing:.1em;color:#0C7D6B;text-transform:uppercase}
      .bili-pop-close{width:28px;height:28px;border-radius:var(--bili-ctl-r);display:flex;align-items:center;justify-content:center;flex:0 0 auto;color:#4E786E;background:transparent;border:0;box-shadow:none;transition:color .15s}
      .bili-pop-close:hover{background:transparent;color:#0A6F60}
      .bili-pop-close svg{width:12px;height:12px}
      .bili-pop-body{display:flex;flex-direction:column;gap:4px;flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;padding-right:0;scrollbar-gutter:stable both-edges;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#BFDCD3 transparent}
      .bili-pop-body::-webkit-scrollbar{width:5px}
      .bili-pop-body::-webkit-scrollbar-thumb{border-radius:5px;background:#BFDCD3}
      .bili-pop-item{flex:0 0 auto;display:flex;align-items:center;gap:8px;width:100%;height:32px;padding:0 12px 0 9px;border-radius:var(--bili-ctl-r);text-align:left;font-size:11px;line-height:1;font-weight:500;color:#2F5F56;background:#FDFFFE;border:1px solid #DCEDE7;white-space:nowrap;overflow:hidden;transition:background .15s,border-color .15s}
      .bili-pop-item:hover{background:#EFF9F5;border-color:#C8E2D9}
      .bili-pop-item.is-active{background:linear-gradient(135deg,#E7F7F1 0%,#D9F0E8 100%);border-color:#9FD5C8;color:#075E51;box-shadow:none}
      .bili-pop-item.is-active:hover{background:linear-gradient(135deg,#E7F7F1 0%,#D9F0E8 100%);border-color:#9FD5C8}
      .bili-idx{flex:0 0 auto;width:16px;text-align:right;font-family:var(--bili-mono);font-size:9.5px;line-height:1;font-weight:700;font-variant-numeric:tabular-nums;color:#6D9A90}
      .bili-pop-item.is-active .bili-idx{color:#0B7A69}
      .bili-name{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis}
      .bili-dur{flex:0 0 auto;min-width:31px;text-align:right;font-family:var(--bili-mono);font-size:9.5px;line-height:1;font-weight:600;font-variant-numeric:tabular-nums;color:#6F9A91}
      .bili-pop-item.is-active .bili-dur{color:#0B7A69}
      .bili-pop-foot{display:flex;align-items:center;margin-top:8px;flex:0 0 auto}
      .bili-pop-more{flex:1 1 auto;height:var(--bili-ctl-h);border-radius:var(--bili-ctl-r);display:inline-flex;align-items:center;justify-content:center;gap:5px;font-size:11px;line-height:1;font-weight:600;color:#0A7463;background:#E4F4EE;border:1px solid #C4E1D7;transition:background .15s}
      .bili-pop-more:hover{background:#D9EFE8}
      .bili-pop-more:disabled{opacity:.6;cursor:default}
      .bili-pop-more svg{width:13px;height:13px}
      .bili-empty{padding:22px 6px;text-align:center;font-size:11.5px;line-height:1.7;color:#5F8A80}
      .bili-fav-row{position:relative;display:flex;flex:0 0 auto;align-items:center;width:100%}
      .bili-fav-play{flex:1 1 auto;width:100%;min-width:0;height:40px;padding-right:40px}
      .bili-fav-ico{display:flex;align-items:center;justify-content:center;flex:0 0 auto;color:#D36B59}
      .bili-fav-ico svg{width:12px;height:12px}
      .bili-fav-copy{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:3px;text-align:left}
      .bili-fav-title{font-size:11px;line-height:1.2;font-weight:600;color:#1F5148;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .bili-fav-meta{font-size:9.5px;line-height:1;font-weight:500;color:#6E958C;display:flex;align-items:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .bili-pop-remove{position:absolute;right:8px;top:50%;transform:translateY(-50%);z-index:2;width:20px;height:20px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#5F8980;background:#EAF4F0;border:0;box-shadow:none;opacity:1;transition:background .15s,color .15s}
      .bili-pop-remove:hover{background:#DDEFE9;color:#3A6A60}
      .bili-pop-remove svg{width:11px;height:11px;stroke-width:2.2}

      .bili-mini{position:fixed;z-index:9998;display:flex;align-items:center;width:340px;height:40px;max-width:calc(100vw - 24px);padding:0 8px 0 9px;gap:6px;border-radius:13px;overflow:hidden;color:#183F37;background:linear-gradient(180deg,#FDFFFE 0%,#F2FBF8 100%);border:1px solid rgba(41,112,98,.18);box-shadow:0 12px 24px -14px rgba(25,100,86,.42),0 3px 8px rgba(25,100,86,.06),inset 0 1px 0 #fff;font-size:11.5px;cursor:grab;user-select:none;-webkit-user-select:none;touch-action:none;pointer-events:auto}
      .bili-mini:active{cursor:grabbing}
      .bili-mini button{cursor:pointer}
      .bili-mini-mark{width:24px;height:24px;border-radius:8px;display:flex;align-items:center;justify-content:center;flex:0 0 auto;margin-right:0;color:#F2FFFC;background:linear-gradient(145deg,#1B9A87,#0B7867);box-shadow:0 3px 6px -2px rgba(11,118,100,.42)}
      .bili-mini-mark .bili-wave{height:12px;gap:1.5px}
      .bili-mini-mark .bili-wave i{width:1.7px;height:4px}
      .bili-mini-mark .bili-wave i:nth-child(2){height:8px}.bili-mini-mark .bili-wave i:nth-child(3){height:11px}.bili-mini-mark .bili-wave i:nth-child(4){height:6px}
      .bili-mini-title{flex:1 1 auto;min-width:0;font-size:11.5px;line-height:1.3;font-weight:600;letter-spacing:.005em;color:#183F37;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-right:0}
      .bili-mini-actions{display:flex;align-items:center;justify-content:space-between;gap:6px;flex:0 0 auto}
      .bili-mini-btn{flex:0 0 auto;width:22px;height:22px;border-radius:var(--bili-ctl-r);display:flex;align-items:center;justify-content:center;color:#477569;transition:background .15s,color .15s}
      .bili-mini-btn:hover{background:rgba(15,132,113,.1);color:#0A6F60}
      .bili-mini-btn svg{width:13px;height:13px}
      .bili-mini-btn.bili-mini-fav{color:#C77462}
      .bili-mini-btn.bili-mini-fav.is-fav{color:#D45C53}
      .bili-mini-btn.bili-mini-fav svg{width:13px;height:13px}
      .bili-mini-btn.bili-mini-more{background:transparent}
      .bili-mini-btn.bili-mini-more:hover{background:transparent;color:#0A6F60}
      .bili-mini-btn.bili-mini-more svg{width:16px;height:16px}
      .bili-mini-play{flex:0 0 auto;width:22px;height:22px;border-radius:var(--bili-ctl-r);display:flex;align-items:center;justify-content:center;margin:0;color:#F2FFFC;background:linear-gradient(150deg,#1A9B87,#0A7A69);box-shadow:0 4px 8px -3px rgba(10,121,104,.48),inset 0 1px 0 rgba(255,255,255,.22);transition:filter .15s}
      .bili-mini-play:hover{filter:brightness(1.06)}
      .bili-mini-play svg{width:13px;height:13px}
      .bili-mini.is-playing .bili-mini-mark .bili-wave i{animation:bili-eq .9s ease-in-out infinite;transform-origin:center}
      .bili-mini.is-playing .bili-mini-mark .bili-wave i:nth-child(1){animation-delay:-.1s}
      .bili-mini.is-playing .bili-mini-mark .bili-wave i:nth-child(2){animation-delay:-.38s}
      .bili-mini.is-playing .bili-mini-mark .bili-wave i:nth-child(3){animation-delay:-.62s}
      .bili-mini.is-playing .bili-mini-mark .bili-wave i:nth-child(4){animation-delay:-.24s}
      @media (max-width:360px){
        .bili-panel{padding-left:13px;padding-right:13px}
        .bili-search{padding-left:9px}
        .bili-search-divider{margin:0 7px}
        .bili-quick{gap:4px}
      }
      @media (prefers-reduced-motion:reduce){
        .bili-select-menu{animation:none}
        .bili-spinner{animation-duration:1.6s}
      }
    `;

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
      const [source, setSource] = React.useState(readSource);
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
      const [searchText, setSearchText] = React.useState('');
      const [searching, setSearching] = React.useState(false);
      const [viewport, setViewport] = React.useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
      const [panelBox, setPanelBox] = React.useState(null);
      const [selectMenu, setSelectMenu] = React.useState(null);
      const [skipped, setSkipped] = React.useState({});
      const [, setQueueTick] = React.useState(0);
      const [loadingMore, setLoadingMore] = React.useState(false);
      const queueRef = React.useRef([]);
      const currentRef = React.useRef(null);
      const partsRef = React.useRef([]);
      const activePartRef = React.useRef(null);
      const categoryRef = React.useRef('music');
      const sourceRef = React.useRef(source);
      const skippedRef = React.useRef({});
      const pageRef = React.useRef(1);
      const exhaustedRef = React.useRef(false);
      const loadingMoreRef = React.useRef(false);
      const queueScrollRef = React.useRef(null);
      const currentQueueItemRef = React.useRef(null);
      const partsScrollRef = React.useRef(null);
      const currentPartItemRef = React.useRef(null);
      const favsScrollRef = React.useRef(null);
      const currentFavItemRef = React.useRef(null);
      const lastBatchPageRef = React.useRef(0);
      const prefetchAtRef = React.useRef(0);
      const playTokenRef = React.useRef(0);
      const loadTokenRef = React.useRef(0);
      const searchTokenRef = React.useRef(0);
      const queryRef = React.useRef('');
      const errorTimerRef = React.useRef(null);
      // 渐进补全：服务端后台续拉期间为 true；轮询定时器与单次刷新逻辑
      const partsPendingRef = React.useRef(false);
      const partsRefreshTimerRef = React.useRef(null);
      // 播放失败：在提示条槽位悬浮短告警，3 秒后自动跳过队列当前项（整张专辑，非专辑内下一分集）；
      // 告警自身 3 秒自动消失，另带 × 手动关闭
      const handlePlayFail = (msg) => {
        clearTimeout(errorTimerRef.current);
        setError(msg);
        errorTimerRef.current = setTimeout(() => next(true, true), 3000);
      };
      // 告警 3 秒自动消失；error 变化（含清空）时重置计时，× 按钮手动关闭走 setError('')
      React.useEffect(() => {
        if (!error) return undefined;
        const t = setTimeout(() => setError(''), 3000);
        return () => clearTimeout(t);
      }, [error]);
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
      const lastVolumeRef = React.useRef(0.8);
      const searchInputRef = React.useRef(null);
      const fullPanelRef = React.useRef(null);
      const selectMenuRef = React.useRef(null);
      const rateBtnRef = React.useRef(null);
      const gainBtnRef = React.useRef(null);
      const sourceBtnRef = React.useRef(null);

      const setPartsState = (list) => {
        partsRef.current = list || [];
        setParts(partsRef.current);
      };

      // 单次拉取分集增长：数据驱动更新分集状态（仅列表与计数变化），不触碰播放与页面布局
      const refreshXmlyParts = async (item, token) => {
        try {
          const res = await fetch('/bili-radio/xmly-tracks?albumId=' + encodeURIComponent(item.albumId));
          if (token !== playTokenRef.current) return null;
          const data = await res.json();
          const list = data.parts || [];
          if (list.length && list.length !== partsRef.current.length) {
            item.parts = list;
            setPartsState(list);
            persistStateThrottled();
          }
          partsPendingRef.current = data.done !== true;
          return list;
        } catch { return null; }
      };
      // 后台续拉期间每 3s 轮询一次（服务端缓存命中，不产生上游请求）；done 后自动停
      const startPartsRefresh = (item, pending) => {
        clearTimeout(partsRefreshTimerRef.current);
        partsPendingRef.current = Boolean(pending);
        if (!pending) return;
        const token = playTokenRef.current;
        const poll = async () => {
          await refreshXmlyParts(item, token);
          if (token !== playTokenRef.current) return;
          if (partsPendingRef.current) partsRefreshTimerRef.current = setTimeout(poll, 3000);
        };
        partsRefreshTimerRef.current = setTimeout(poll, 3000);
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

      // 返回 { items, exhausted }：exhausted 由服务端判定（喜马拉雅=上游真到底；B 站=空结果），
      // 拉取失败走 throw，客户端不得据此标记「没有更多」
      const fetchPage = React.useCallback(async (cat, page, query = '') => {
        const q = String(query || '').trim();
        const res = await fetch('/bili-radio/search?source=' + encodeURIComponent(sourceRef.current)
          + '&category=' + encodeURIComponent(cat) + '&page=' + page + (q ? '&q=' + encodeURIComponent(q) : ''));
        if (!res.ok) throw new Error('search ' + res.status);
        const data = await res.json();
        return { items: data.items || [], exhausted: data.exhausted === true };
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
        audio.play().then(() => { setPlaying(true); }).catch(() => {
          if (token !== playTokenRef.current) return;
          setPlaying(false);
          // 恢复播放时自动播放被浏览器拦截：停在保存位置，不跳曲
          if (noSkip) return;
          handlePlayFail('内容无法加载，3秒后跳过');
        });
      };

      const attachAndPlaySrc = (src, token, resumeSec = 0, noSkip = false) => {
        const audio = audioRef.current;
        if (!audio || token !== playTokenRef.current) return;
        ensureAudioGraph();
        ignoreErrorRef.current = true;
        audio.pause();
        audio.src = '/bili-radio/stream?src=' + encodeURIComponent(src);
        audio.load();
        ignoreErrorRef.current = false;
        const seekTo = () => {
          if (resumeSec > 1 && Number.isFinite(audio.duration) && resumeSec < audio.duration - 5) {
            try { audio.currentTime = resumeSec; } catch { /* ignore */ }
          }
        };
        audio.addEventListener('loadedmetadata', seekTo, { once: true });
        audio.play().then(() => { setPlaying(true); }).catch(() => {
          if (token !== playTokenRef.current) return;
          setPlaying(false);
          if (noSkip) return;
          handlePlayFail('内容无法加载，3秒后跳过');
        });
      };

      // 喜马拉雅原生分集：服务端按 trackId 现取签名播放 URL 再代理（URL 有时效，不能前端缓存）
      // albumId 透传给服务端：VIP/付费分集或 CDN 鉴权拒绝时服务端据此记住坏专辑
      const attachAndPlayTrackId = (trackId, token, resumeSec = 0, noSkip = false, albumId = '') => {
        const audio = audioRef.current;
        if (!audio || token !== playTokenRef.current) return;
        ensureAudioGraph();
        ignoreErrorRef.current = true;
        audio.pause();
        audio.src = '/bili-radio/stream?trackId=' + encodeURIComponent(trackId) + (albumId ? '&albumId=' + encodeURIComponent(albumId) : '');
        audio.load();
        ignoreErrorRef.current = false;
        const seekTo = () => {
          if (resumeSec > 1 && Number.isFinite(audio.duration) && resumeSec < audio.duration - 5) {
            try { audio.currentTime = resumeSec; } catch { /* ignore */ }
          }
        };
        audio.addEventListener('loadedmetadata', seekTo, { once: true });
        audio.play().then(() => { setPlaying(true); }).catch(() => {
          if (token !== playTokenRef.current) return;
          setPlaying(false);
          if (noSkip) return;
          handlePlayFail('内容无法加载，3秒后跳过');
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
        // 喜马拉雅原生专辑：分集渐进加载（条目携带 albumId）——服务端先回第 1 页即播，后台续拉期间轮询增长
        if (item.albumId) {
          try {
            const res = await fetch('/bili-radio/xmly-tracks?albumId=' + encodeURIComponent(item.albumId));
            if (token !== playTokenRef.current) return;
            const data = await res.json();
            const list = data.parts || [];
            if (!list.length) {
              setError('无可用分集');
              return;
            }
            item.parts = list; // 回写队列条目：切集/收藏/持久化复用，避免重复请求
            setPartsState(list);
            startPartsRefresh(item, data.done !== true);
            const target = (page && list.find((p) => p.page === page.page)) || list[0];
            setActivePart(target);
            activePartRef.current = target;
            attachAndPlayTrackId(target.trackId, token, resumeSec, noSkip, item.albumId);
          } catch {
            if (token === playTokenRef.current) setError('分集获取失败');
          }
          return;
        }
        // 播客专辑：分集内嵌在条目里，直接播指定分集或第一集，无需向上游取 pagelist
        if (item.parts && item.parts.length) {
          const list = item.parts;
          setPartsState(list);
          const target = (page && list.find((p) => p.page === page.page)) || list[0];
          setActivePart(target);
          activePartRef.current = target;
          if (target.src) attachAndPlaySrc(target.src, token, resumeSec, noSkip);
          else attachAndPlayTrackId(target.trackId, token, resumeSec, noSkip, item.albumId || '');
          return;
        }
        // 旧版单集直连条目（兼容历史存档）：单集本身就是分集
        if (item.src) {
          const list = [{ page: 1, cid: 0, part: item.title, duration: 0 }];
          setPartsState(list);
          const target = list[0];
          setActivePart(target);
          activePartRef.current = target;
          attachAndPlaySrc(item.src, token, resumeSec, noSkip);
          return;
        }
        // 始终加载分集列表：保证分集面板有内容、播完能续播下一集；指定了分集则播它，否则播第一集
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
          const target = (page && page.cid && list.find((p) => p.cid === page.cid)) ? page : list[0];
          setActivePart(target);
          activePartRef.current = target;
          attachAndPlay(item.bvid, target.cid, token, resumeSec, noSkip);
        } catch {
          if (token === playTokenRef.current) setError('分集获取失败');
        }
      }, []);

      // 合集分集续播：当前合集还有下一集则播放它并返回 true，否则返回 false（交给队列逻辑）
      const playNextPart = React.useCallback(async () => {
        const item = currentRef.current;
        let plist = partsRef.current;
        const cur = activePartRef.current;
        if (!item || !cur || plist.length < 2) return false;
        let idx = plist.findIndex((p) => p.page === cur.page);
        if (idx < 0) return false;
        // 已到列表末尾但服务端仍在后台补全：先拉一次，若增长则续播新末集，否则落回队列逻辑
        if (idx + 1 >= plist.length && partsPendingRef.current && item.albumId) {
          const list = await refreshXmlyParts(item, playTokenRef.current);
          if (list && list.length > plist.length) {
            plist = partsRef.current;
            idx = plist.findIndex((p) => p.page === cur.page);
          }
        }
        if (idx + 1 >= plist.length) return false;
        playTrack(item, plist[idx + 1]);
        return true;
      }, [playTrack]);

      // 合集分集回退：当前合集有上一集则播放它并返回 true，否则返回 false（交给队列逻辑）
      const playPrevPart = React.useCallback(() => {
        const item = currentRef.current;
        const plist = partsRef.current;
        const cur = activePartRef.current;
        if (!item || !cur || plist.length < 2) return false;
        const idx = plist.findIndex((p) => p.page === cur.page);
        if (idx <= 0) return false;
        playTrack(item, plist[idx - 1]);
        return true;
      }, [playTrack]);

      const appendNextPage = React.useCallback(async () => {
        if (loadingMoreRef.current || exhaustedRef.current) return;
        loadingMoreRef.current = true;
        setLoadingMore(true);
        try {
          const data = await fetchPage(categoryRef.current, pageRef.current + 1, queryRef.current);
          const items = data.items;
          if (!items.length) {
            // 仅服务端确认上游到底才标记 exhausted；拉取失败保持可重试
            if (data.exhausted) exhaustedRef.current = true;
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
        queryRef.current = '';
        clearTimeout(errorTimerRef.current);
        setLoading(true);
        setError('');
        try {
          const data = await fetchPage(cat, 1);
          if (token !== loadTokenRef.current) return;
          const items = data.items;
          queueRef.current = items.filter((v) => !skippedRef.current[v.bvid]);
          setQueueTick((t) => t + 1);
          pageRef.current = 1;
          exhaustedRef.current = data.exhausted;
          persistState();
          if (autoplay && queueRef.current.length) playTrack(queueRef.current[0]);
        } catch {
          if (token === loadTokenRef.current) setError('加载失败');
        } finally {
          if (token === loadTokenRef.current) setLoading(false);
        }
      }, [playTrack, fetchPage]);

      const next = React.useCallback(async (skipCurrent = false, queueOnly = false) => {
        // 合集分集优先：当前合集还有下一集则先续播，播完最后一集才落回队列逻辑；
        // queueOnly=true 时跳过续播分集，直接按队列跳过当前项（播放失败告警的 3 秒跳过走此通道）
        if (!queueOnly && await playNextPart()) return;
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
        // 点击即停：立即暂停当前播放并清除待跳过计时，不等新一批加载完成
        const audio = audioRef.current;
        if (audio) audio.pause();
        setPlaying(false);
        clearTimeout(errorTimerRef.current);
        setLoading(true);
        setError('');
        try {
          const query = queryRef.current;
          // 「换一批」= 顺序翻到下一页并整体替换队列；到底后从第 1 页开始新一轮（不再随机跳页）
          if (exhaustedRef.current) {
            pageRef.current = 1;
            exhaustedRef.current = false;
          } else {
            pageRef.current += 1;
          }
          let data = await fetchPage(categoryRef.current, pageRef.current, query);
          if (!data.items.length) {
            if (!data.exhausted) {
              // 上游拉取失败（WAF/网络）：不标 exhausted、页码回退一步，下次点击可重试同一页
              pageRef.current = Math.max(1, pageRef.current - 1);
              setError('加载失败，请稍后重试');
              return;
            }
            // 上游真到底：已在第 1 页则确实没有更多；否则回卷到第 1 页开始新一轮
            if (pageRef.current === 1) {
              exhaustedRef.current = true;
              setError(query ? '该搜索词暂时没有更多结果' : '没有更多结果');
              return;
            }
            pageRef.current = 1;
            data = await fetchPage(categoryRef.current, 1, query);
            if (!data.items.length) {
              exhaustedRef.current = true;
              setError(query ? '该搜索词暂时没有更多结果' : '没有更多结果');
              return;
            }
          }
          const items = data.items;
          exhaustedRef.current = data.exhausted;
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

      const closePopovers = () => {
        setShowParts(false);
        setShowQueue(false);
        setShowFavs(false);
        setSelectMenu(null);
      };

      const togglePopover = (name) => {
        // 同一个列表按钮再点一次即关闭；点其它列表按钮则切换到对应列表。
        setSelectMenu(null);
        // 打开分集列表 = WAF 断点续拉的触发时机之一：立即拉一次（服务端按冷却期决定是否续拉）
        const openingParts = name === 'parts' && !showParts && partsPendingRef.current
          && currentRef.current && currentRef.current.albumId;
        setShowParts((v) => (name === 'parts' ? !v : false));
        setShowQueue((v) => (name === 'queue' ? !v : false));
        setShowFavs((v) => (name === 'favs' ? !v : false));
        if (openingParts) refreshXmlyParts(currentRef.current, playTokenRef.current);
      };

      // 倍速/音量增强使用自绘 small 下拉：不受操作系统原生 select 字体影响。
      const toggleSelectMenu = (kind, button) => {
        setShowParts(false);
        setShowQueue(false);
        setShowFavs(false);
        setSelectMenu((cur) => {
          if (cur && cur.kind === kind) return null;
          const r = button.getBoundingClientRect();
          const width = kind === 'source' ? 112 : 72;
          const optCount = kind === 'source' ? SOURCES.length : 4;
          const needed = optCount * 30 + 10;
          const spaceBelow = viewport.h - r.bottom - 5 - EDGE;
          const spaceAbove = r.top - 5 - EDGE;
          const above = spaceBelow < needed && spaceAbove > spaceBelow;
          return {
            kind, width, placement: above ? 'above' : 'below',
            left: Math.round(clamp(r.left + r.width / 2 - width / 2, EDGE, Math.max(EDGE, viewport.w - width - EDGE))),
            ...(above ? { bottom: Math.round(viewport.h - r.top + 5) } : { top: Math.round(r.bottom + 5) }),
          };
        });
      };

      const chooseSelectValue = (kind, value) => {
        if (kind === 'rate') {
          setRate(value);
          try { localStorage.setItem(RATE_KEY, String(value)); } catch { /* ignore storage errors */ }
        } else if (kind === 'source') {
          chooseSource(value);
        } else {
          setGain(value);
          try { localStorage.setItem(GAIN_KEY, String(value)); } catch { /* ignore storage errors */ }
        }
        setSelectMenu(null);
        const btn = kind === 'rate' ? rateBtnRef.current : (kind === 'source' ? sourceBtnRef.current : gainBtnRef.current);
        if (btn) btn.focus();
      };

      // 清空搜索输入 = 回到分类浏览模式：重置检索词与页码，「换一批 / 下一页」不再携带旧关键词
      const resetSearchMode = () => {
        queryRef.current = '';
        pageRef.current = 0;
        exhaustedRef.current = false;
      };

      const clearSearch = () => {
        setSearchText('');
        resetSearchMode();
        const input = searchInputRef.current;
        if (input) input.focus();
      };

      // 喇叭/「音量」整块可点击：静音时记下原音量并置 0，再点恢复；拖动音量条超过 0 自动解除静音。
      const toggleMute = () => {
        setVolume((v) => {
          if (v > 0.001) {
            lastVolumeRef.current = v;
            return 0;
          }
          const restored = lastVolumeRef.current > 0.001 ? lastVolumeRef.current : 0.8;
          return restored;
        });
      };

      const changeVolume = (v) => {
        if (v > 0.001) lastVolumeRef.current = v;
        setVolume(v);
      };

      // 搜索：把当前分类标签（与服务端拼接的检索词一致）和输入内容一起提交；结果替换队列并从第一首开始播放。
      const runSearch = async () => {
        const token = ++searchTokenRef.current;
        const q = searchText.trim();
        const cat = categoryRef.current;
        ++loadTokenRef.current;
        loadingMoreRef.current = false;
        setLoadingMore(false);
        setLoading(false);
        setSearching(true);
        setError('');
        closePopovers();
        try {
          const data = await fetchPage(cat, 1, q);
          if (token !== searchTokenRef.current) return;
          const items = data.items;
          if (!items.length) {
            // 搜索无结果时清空队列并停止播放，避免旧队列继续显示/自动续播
            const audio = audioRef.current;
            if (audio) {
              audio.pause();
              ignoreErrorRef.current = true;
              audio.removeAttribute('src');
              audio.load();
              ignoreErrorRef.current = false;
            }
            queueRef.current = [];
            currentRef.current = null;
            setCurrent(null);
            setPartsState([]);
            setActivePart(null);
            activePartRef.current = null;
            setPlaying(false);
            setQueueTick((t) => t + 1);
            queryRef.current = q;
            pageRef.current = 1;
            exhaustedRef.current = true;
            favModeRef.current = false;
            skippedRef.current = {};
            setSkipped({});
            persistState();
            setError(q ? '没有找到相关内容，换个关键词试试' : '没有找到可播放的内容');
            return;
          }
          skippedRef.current = {};
          setSkipped({});
          queryRef.current = q;
          favModeRef.current = false;
          queueRef.current = items;
          setQueueTick((t) => t + 1);
          pageRef.current = 1;
          exhaustedRef.current = false;
          persistState();
          playTrack(items[0]);
        } catch {
          if (token === searchTokenRef.current) setError('搜索失败，请稍后重试');
        } finally {
          if (token === searchTokenRef.current) setSearching(false);
        }
      };

      // 分类切换不自动加载队列：由调用方（标签点击/恢复/收藏）自行决定队列来源，杜绝异步加载覆盖手动设置的队列
      React.useEffect(() => {
        categoryRef.current = category;
        return () => clearTimeout(errorTimerRef.current);
      }, [category]);

      React.useEffect(() => {
        sourceRef.current = source;
      }, [source]);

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
          setViewport({ w: window.innerWidth, h: window.innerHeight });
        };
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
      }, []);

      // 量取完整面板当前位置与尺寸，供分集/队列/收藏浮层计算“贴边但不遮挡”的坐标。
      React.useLayoutEffect(() => {
        if (!expanded) {
          setPanelBox(null);
          return undefined;
        }
        const el = fullPanelRef.current;
        if (!el) {
          setPanelBox(null);
          return undefined;
        }
        const measure = () => {
          const r = el.getBoundingClientRect();
          const next = {
            left: r.left, top: r.top, right: r.right, bottom: r.bottom,
            width: r.width, height: r.height,
          };
          setPanelBox((prev) => (prev && ['left', 'top', 'right', 'bottom', 'width', 'height'].every((k) => Math.abs(prev[k] - next[k]) < 0.5) ? prev : next));
        };
        measure();
        let ro = null;
        if (typeof ResizeObserver !== 'undefined') {
          ro = new ResizeObserver(measure);
          ro.observe(el);
        }
        window.addEventListener('resize', measure);
        return () => {
          if (ro) ro.disconnect();
          window.removeEventListener('resize', measure);
        };
      }, [expanded, pos.x, pos.y]);

      React.useEffect(() => {
        if (!(showParts || showQueue || showFavs)) return undefined;
        const onKey = (e) => { if (e.key === 'Escape') closePopovers(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
      }, [showParts, showQueue, showFavs]);

      React.useEffect(() => {
        if (!selectMenu) return undefined;
        const onDown = (e) => {
          if (selectMenuRef.current && selectMenuRef.current.contains(e.target)) return;
          if (e.target && e.target.closest && e.target.closest('.bili-chip')) return;
          setSelectMenu(null);
        };
        const onKey = (e) => {
          if (e.key !== 'Escape') return;
          const btn = selectMenu.kind === 'rate' ? rateBtnRef.current : (selectMenu.kind === 'source' ? sourceBtnRef.current : gainBtnRef.current);
          setSelectMenu(null);
          if (btn) btn.focus();
        };
        const closeOnMove = () => setSelectMenu(null);
        document.addEventListener('pointerdown', onDown, true);
        window.addEventListener('keydown', onKey);
        window.addEventListener('resize', closeOnMove);
        window.addEventListener('scroll', closeOnMove, true);
        return () => {
          document.removeEventListener('pointerdown', onDown, true);
          window.removeEventListener('keydown', onKey);
          window.removeEventListener('resize', closeOnMove);
          window.removeEventListener('scroll', closeOnMove, true);
        };
      }, [selectMenu]);

      // 列表面板打开时，把当前播放/选中项滚动到可视范围（居中）：分集、队列、收藏三个列表统一处理。
      // 首帧定位后再下一帧兜底一次，避免弹层刚挂载、布局未稳时定位失败。
      const scrollListToCurrent = (container, item) => {
        if (!container || !item) return;
        const elRect = item.getBoundingClientRect();
        const cRect = container.getBoundingClientRect();
        const delta = (elRect.top - cRect.top) - (cRect.height / 2 - elRect.height / 2);
        container.scrollTop += delta;
      };
      const scrollCurrentIntoView = (getRefs) => {
        const run = () => scrollListToCurrent(getRefs()[0], getRefs()[1]);
        const id = requestAnimationFrame(() => { run(); requestAnimationFrame(run); });
        return id;
      };
      React.useEffect(() => {
        if (!showQueue) return undefined;
        const id = scrollCurrentIntoView(() => [queueScrollRef.current, currentQueueItemRef.current]);
        return () => cancelAnimationFrame(id);
      }, [showQueue, current && current.bvid]);
      React.useEffect(() => {
        if (!showParts) return undefined;
        const id = scrollCurrentIntoView(() => [partsScrollRef.current, currentPartItemRef.current]);
        return () => cancelAnimationFrame(id);
      }, [showParts, activePart && activePart.page, parts.length]);
      React.useEffect(() => {
        if (!showFavs) return undefined;
        const id = scrollCurrentIntoView(() => [favsScrollRef.current, currentFavItemRef.current]);
        return () => cancelAnimationFrame(id);
      }, [showFavs, favs.length, current && current.bvid]);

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
        ++searchTokenRef.current;
        queryRef.current = '';
        setSearching(false);
        setSearchText('');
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
        setSelectMenu(null);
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
        loadCategory(cat, false);
      };

      // 来源切换：播客来源沿用当前页面（搜索 + 队列），仅切换检索渠道与文案；bilibili 恢复三分类
      const chooseSource = (id) => {
        if (id === sourceRef.current) return;
        ++playTokenRef.current;
        ++loadTokenRef.current;
        ++searchTokenRef.current;
        queryRef.current = '';
        setSearching(false);
        setSearchText('');
        clearTimeout(errorTimerRef.current);
        skippedRef.current = {};
        setSkipped({});
        pageRef.current = 1;
        exhaustedRef.current = false;
        queueRef.current = [];
        setQueueTick((t) => t + 1);
        sourceRef.current = id;
        setSource(id);
        try { localStorage.setItem(SOURCE_KEY, id); } catch { /* ignore */ }
        const cat = id === 'bili' ? 'music' : PODCAST_CATEGORIES[0].id;
        setCategory(cat);
        categoryRef.current = cat;
        setCurrent(null);
        setActivePart(null);
        activePartRef.current = null;
        currentRef.current = null;
        setPartsState([]);
        setShowParts(false);
        setShowQueue(false);
        setShowFavs(false);
        setSelectMenu(null);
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
        loadCategory(cat, false);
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
            src: item.src || null,
            albumId: item.albumId || null,
            parts: item.parts && item.parts.length ? item.parts : undefined,
            source: sourceRef.current,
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
        closePopovers();
        ++loadTokenRef.current;
        ++searchTokenRef.current;
        queryRef.current = '';
        setSearching(false);
        setSearchText('');
        const item = { bvid: fav.bvid, title: fav.title, author: fav.author, src: fav.src || undefined, parts: fav.parts, albumId: fav.albumId || undefined };
        const favSource = fav.source === 'itunes' ? 'xmly' : fav.source;
        if (favSource && SOURCES.some((s) => s.id === favSource) && favSource !== sourceRef.current) {
          sourceRef.current = favSource;
          setSource(favSource);
          try { localStorage.setItem(SOURCE_KEY, favSource); } catch { /* ignore */ }
        }
        const page = (fav.cid || fav.page) ? { page: fav.page, cid: fav.cid, part: fav.part } : null;
        const resumeSec = fav.pos || 0;
        // 点击收藏：队列只保留被点击项（不再重置为整个分类第 1 页）
        if (fav.category && fav.category !== categoryRef.current) {
          setCategory(fav.category);
          ++playTokenRef.current;
          clearTimeout(errorTimerRef.current);
          skippedRef.current = {};
          setSkipped({});
          categoryRef.current = fav.category;
          pageRef.current = 1;
          exhaustedRef.current = false;
          queueRef.current = [item];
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
          playTrack(item, page, { favMode: true, resumeSec });
        } else {
          queueRef.current = [item];
          setQueueTick((t) => t + 1);
          pageRef.current = 1;
          exhaustedRef.current = false;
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
          source: sourceRef.current,
          queue: queueRef.current.map((v) => ({ bvid: v.bvid, title: v.title, author: v.author || '', src: v.src || undefined, albumId: v.albumId || undefined, parts: v.parts && v.parts.length ? v.parts : undefined })),
          index: idx >= 0 ? idx : 0,
          page: pageRef.current,
          query: queryRef.current,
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

      // 挂载时恢复上次播放状态并尝试续播（自动播放被拦截则停在保存位置）；无有效存档则加载默认分类
      React.useEffect(() => {
        if (restoredRef.current) return;
        restoredRef.current = true;
        const st = readState();
        const legacySrc = st && st.source === 'itunes' ? 'xmly' : st && st.source;
        const src = legacySrc && SOURCES.some((s) => s.id === legacySrc) ? legacySrc : 'bili';
        sourceRef.current = src;
        setSource(src);
        if (!st) {
          loadCategory('music', false);
          return;
        }
        const cat = src === 'bili'
          ? (CATEGORIES.some((c) => c.id === st.category) ? st.category : 'music')
          : (PODCAST_CATEGORIES.some((c) => c.id === st.category) ? st.category : PODCAST_CATEGORIES[0].id);
        const idx = Math.min(Math.max(0, Number(st.index) || 0), st.queue.length - 1);
        const item = st.queue[idx];
        if (!item || !item.bvid) {
          categoryRef.current = cat;
          setCategory(cat);
          loadCategory(cat, false);
          return;
        }
        categoryRef.current = cat;
        setCategory(cat);
        queueRef.current = st.queue;
        setQueueTick((t) => t + 1);
        pageRef.current = Number(st.page) || 1;
        queryRef.current = st.favMode ? '' : (typeof st.query === 'string' ? st.query : '');
        const part = st.part && (st.part.cid || st.part.page) ? { cid: st.part.cid, page: st.part.page, part: st.part.part } : null;
        playTrack(item, part, { favMode: Boolean(st.favMode), resumeSec: Number(st.pos) || 0, noSkip: true });
      }, [playTrack, loadCategory]);

      // 分类/当前曲目/播放状态变化时落盘
      React.useEffect(() => {
        if (!restoredRef.current) return;
        persistState();
      }, [category, current, playing]);

      // 注入整套皮肤与滑块伪元素样式；热更新时原地替换，不重复追加节点。
      React.useEffect(() => {
        const id = 'bili-radio-range-style';
        let el = document.getElementById(id);
        if (!el) {
          el = document.createElement('style');
          el.id = id;
          document.head.appendChild(el);
        }
        el.textContent = STYLE_TEXT;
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

      const categoryMeta = (source === 'bili' ? CATEGORIES : PODCAST_CATEGORIES).find((c) => c.id === category)
        || (source === 'bili' ? CATEGORIES[0] : PODCAST_CATEGORIES[0]);
      const categoryLabel = categoryMeta.label;
      const sourceLabel = (SOURCES.find((s) => s.id === source) || SOURCES[0]).label;
      const searchTip = SEARCH_TIPS[category] || '输入关键词';
      const nowPlaying = current
        ? current.title + (activePart && parts.length > 1 ? ' · ' + activePart.page + '. ' + activePart.part : (current.author ? ' · ' + current.author : ''))
        : (loading ? '加载中…' : '免费音频电台 · 点▶开始');
      const activePopover = showParts && parts.length > 1 ? 'parts' : (showQueue ? 'queue' : (showFavs ? 'favs' : null));
      const popRect = activePopover && panelBox
        ? computePopoverRect({
          anchor: panelBox, width: POP_W, desiredHeight: POP_H[activePopover],
          viewportW: viewport.w, viewportH: viewport.h,
        })
        : null;
      const popStyle = popRect
        ? { left: popRect.left, top: popRect.top, width: popRect.width, maxHeight: popRect.maxHeight }
        : null;

      const anchorPanel = (width) => {
        const rightSide = pos.x + MINI_W / 2 > viewport.w / 2;
        const x = clamp(rightSide ? pos.x + MINI_W - width : pos.x, EDGE, Math.max(EDGE, viewport.w - width - EDGE));
        const above = pos.y + MINI_H / 2 > viewport.h / 2;
        const available = above
          ? pos.y - GAP - EDGE
          : viewport.h - (pos.y + MINI_H + GAP) - EDGE;
        return {
          left: Math.round(x),
          ...(above ? { bottom: Math.round(viewport.h - pos.y + GAP) } : { top: Math.round(pos.y + MINI_H + GAP) }),
          maxHeight: Math.round(Math.max(140, available)),
        };
      };

      const partsPanel = activePopover === 'parts' && popStyle ? h('div', {
        key: 'parts', className: 'bili-pop', style: popStyle,
        role: 'dialog', 'aria-label': '分集列表', 'data-placement': popRect.placement,
      },
        h('div', { className: 'bili-pop-head' },
          h('div', { className: 'bili-pop-title' }, '分集列表', h('small', null, parts.length + ' PARTS')),
          h('button', { type: 'button', className: 'bili-pop-close', onClick: () => setShowParts(false), title: '关闭', 'aria-label': '关闭分集列表' }, Ico.close(13))
        ),
        h('div', { className: 'bili-pop-body', ref: partsScrollRef },
          parts.length ? parts.map((p) => {
            const selected = activePart && activePart.page === p.page;
            return h('button', {
              key: p.page, type: 'button',
              ref: selected ? currentPartItemRef : undefined,
              className: 'bili-pop-item' + (selected ? ' is-active' : ''),
              title: p.page + '. ' + p.part + '  [' + fmt(p.duration) + ']',
              'aria-current': selected ? 'true' : undefined,
              onClick: () => { setShowParts(false); playTrack(current, p); },
            },
              h('span', { className: 'bili-idx' }, String(p.page).padStart(2, '0')),
              h('span', { className: 'bili-name' }, p.part),
              h('span', { className: 'bili-dur' }, fmt(p.duration))
            );
          }) : h('div', { className: 'bili-empty' }, '暂无可用分集')
        )
      ) : null;

      const queuePanel = activePopover === 'queue' && popStyle ? h('div', {
        key: 'queue', className: 'bili-pop', style: popStyle,
        role: 'dialog', 'aria-label': '播放队列', 'data-placement': popRect.placement,
      },
        h('div', { className: 'bili-pop-head' },
          h('div', { className: 'bili-pop-title' }, '播放队列', h('small', null, queueRef.current.length + ' TRACKS')),
          h('button', { type: 'button', className: 'bili-pop-close', onClick: () => setShowQueue(false), title: '关闭', 'aria-label': '关闭播放队列' }, Ico.close(13))
        ),
        h('div', { className: 'bili-pop-body', ref: queueScrollRef },
          queueRef.current.length ? queueRef.current.map((v, i) => {
            const isCurrent = current && v.bvid === current.bvid;
            return h('button', {
              key: v.bvid + ':' + i, type: 'button',
              ref: isCurrent ? currentQueueItemRef : undefined,
              className: 'bili-pop-item' + (isCurrent ? ' is-active' : ''),
              title: (i + 1) + '. ' + v.title + (v.author ? ' · ' + v.author : ''),
              'aria-current': isCurrent ? 'true' : undefined,
              onClick: () => { setShowQueue(false); playTrack(v); },
            },
              h('span', { className: 'bili-idx' }, String(i + 1).padStart(2, '0')),
              h('span', { className: 'bili-name' }, v.title)
            );
          }) : h('div', { className: 'bili-empty' }, source === 'bili' ? '队列为空，点「换一批」或搜索获取内容' : '队列为空，点「换一批」获取内容')
        ),
        h('div', { className: 'bili-pop-foot' },
          h('button', {
            type: 'button', className: 'bili-pop-more', disabled: loadingMore, onClick: appendNextPage,
          }, Ico.list(14), h('span', null, loadingMore ? '加载中…' : (queryRef.current ? '下一页（继续当前搜索）' : '下一页（追加一批）')))
        )
      ) : null;

      const favsPanel = activePopover === 'favs' && popStyle ? h('div', {
        key: 'favs', className: 'bili-pop', style: popStyle,
        role: 'dialog', 'aria-label': '收藏列表', 'data-placement': popRect.placement,
      },
        h('div', { className: 'bili-pop-head' },
          h('div', { className: 'bili-pop-title' }, '收藏列表', h('small', null, favs.length + ' SAVED')),
          h('button', { type: 'button', className: 'bili-pop-close', onClick: () => setShowFavs(false), title: '关闭', 'aria-label': '关闭收藏列表' }, Ico.close(13))
        ),
        h('div', { className: 'bili-pop-body', ref: favsScrollRef },
          favs.length ? favs.map((f) => {
            const catLabel = (CATEGORIES.find((c) => c.id === f.category) || {}).label || f.category;
            return h('div', {
              key: f.bvid, className: 'bili-fav-row',
              ref: current && f.bvid === current.bvid ? currentFavItemRef : undefined,
            },
              h('button', {
                type: 'button',
                className: 'bili-pop-item bili-fav-play',
                title: f.title + '（' + catLabel + '）' + (f.pos > 5 ? ' · 从 ' + fmt(f.pos) + ' 续播' : ''),
                onClick: () => playFavorite(f),
              },
                h('span', { className: 'bili-fav-ico' }, Ico.heartFill(13)),
                h('span', { className: 'bili-fav-copy' },
                  h('span', { className: 'bili-fav-title' }, f.title),
                  h('span', { className: 'bili-fav-meta' }, catLabel + (f.pos > 5 ? ' · 从 ' + fmt(f.pos) + ' 续播' : ''))
                )
              ),
              h('button', {
                type: 'button', className: 'bili-pop-remove',
                title: '取消收藏', 'aria-label': '取消收藏',
                onClick: () => {
                  const list = favs.filter((v) => v.bvid !== f.bvid);
                  setFavs(list);
                  writeFavs(list);
                },
              }, Ico.close(12))
            );
          }) : h('div', { className: 'bili-empty' }, '暂无收藏，播放时点心形按钮即可收藏')
        )
      ) : null;

      const nowLabel = current ? (playing ? '正在播放' : '已暂停') : (loading ? '正在加载' : '准备就绪');
      const favNow = current && isFav(current.bvid);
      const maxProgress = Math.max(1, Math.floor(duration));
      const progressValue = Math.min(currentTime, maxProgress);
      const progressPct = Math.round(clamp((progressValue / maxProgress) * 100, 0, 100) * 10) / 10;
      const volumePct = Math.round(clamp(volume, 0, 1) * 100);
      const isMuted = volume <= 0.001;

      const fullPanel = expanded ? h('div', {
        ref: fullPanelRef, className: 'bili-panel', style: anchorPanel(PANEL_W),
        role: 'dialog', 'aria-label': '免费音频电台完整控制面板',
      },
        h('div', { className: 'bili-panel-sheen', 'aria-hidden': 'true' }),
        h('div', { className: 'bili-top' },
          h('div', { className: 'bili-brand' },
            h('div', { className: 'bili-brandmark' }, wave(null, 5)),
            h('div', { className: 'bili-brand-copy' },
              h('h1', null, '免费音频电台'),
              h('p', null, h('span', { className: 'bili-onair-dot' }), 'ON AIR · 让声音陪你一会儿')
            )
          ),
          h('button', {
            ref: sourceBtnRef, type: 'button',
            className: 'bili-chip' + (selectMenu && selectMenu.kind === 'source' ? ' is-open' : ''),
            onClick: (e) => toggleSelectMenu('source', e.currentTarget),
            title: '选择音频来源', 'aria-label': '音频来源：' + sourceLabel,
            'aria-haspopup': 'listbox', 'aria-expanded': Boolean(selectMenu && selectMenu.kind === 'source'),
          }, h('span', { className: 'bili-chip-value' }, sourceLabel), Ico.chevron(10)),
          h('button', {
            type: 'button', className: 'bili-collapse', title: '收起完整面板', 'aria-label': '收起完整面板',
            onClick: () => { closePopovers(); setExpanded(false); },
          }, h('span', null, '收起'), Ico.chevron(14))
        ),
        h('nav', { className: 'bili-tabs', role: 'tablist', 'aria-label': '内容分类' },
          (source === 'bili' ? CATEGORIES : PODCAST_CATEGORIES).map((c) => h('button', {
            key: c.id, type: 'button', role: 'tab', 'aria-selected': category === c.id,
            className: 'bili-tab' + (category === c.id ? ' is-active' : ''),
            onClick: () => chooseCategory(c.id),
          }, c.label))
        ),
        h('div', { className: 'bili-alert-slot' },
          source === 'bili' ? h('div', { className: 'bili-search', role: 'search' },
            h('span', { className: 'bili-search-label' }, categoryLabel),
            h('span', { className: 'bili-search-divider', 'aria-hidden': 'true' }),
            h('input', {
              ref: searchInputRef, type: 'text', className: 'bili-search-input', value: searchText,
              placeholder: searchTip,
              onChange: (e) => {
                const v = e.target.value;
                setSearchText(v);
                if (!v.trim()) resetSearchMode();
              },
              onKeyDown: (e) => {
                if (e.key === 'Enter' && !searching && !loading) {
                  e.preventDefault();
                  runSearch();
                }
              },
              maxLength: 80, autoComplete: 'off', spellCheck: false,
              'aria-label': '在' + categoryLabel + '分类中搜索', 'aria-busy': searching ? 'true' : undefined,
            }),
            searchText ? h('button', {
              type: 'button', className: 'bili-clear', title: '清空搜索内容', 'aria-label': '清空搜索内容',
              onMouseDown: (e) => e.preventDefault(), onClick: clearSearch,
            }, Ico.close(13)) : null,
            h('button', {
              type: 'button', className: 'bili-search-btn', disabled: searching || loading,
              title: searching ? '正在搜索' : '搜索（Enter）', 'aria-label': searching ? '正在搜索' : '搜索',
              onClick: () => { if (!searching && !loading) runSearch(); },
            }, searching ? h('span', { className: 'bili-spinner' }) : Ico.search(17))
          ) : h('div', { className: 'bili-xmly-hint' }, PODCAST_HINT),
          // 告警悬浮在提示条/搜索栏槽位上方（不替换、不撑高布局）：3 秒自动消失，× 手动关闭兜底
          error ? h('div', { className: 'bili-alert', role: 'status' },
            h('span', { className: 'bili-alert-text' }, error),
            h('button', {
              type: 'button', className: 'bili-alert-close', title: '关闭提示', 'aria-label': '关闭提示',
              onClick: () => setError(''),
            }, Ico.close(12))
          ) : null
        ),
        h('div', { className: 'bili-quick' },
          h('button', {
            type: 'button', className: 'bili-quick-btn bili-refresh', disabled: loading || searching,
            onClick: switchBatch, title: '换一批', 'aria-label': '换一批',
          }, Ico.refresh(15), h('span', null, loading ? '加载中…' : '换一批')),
          h('button', {
            type: 'button', className: 'bili-quick-btn' + (showQueue ? ' is-on' : ''),
            onClick: () => togglePopover('queue'), title: '播放队列', 'aria-label': '播放队列',
            'aria-expanded': showQueue,
          }, Ico.list(15), h('span', null, '队列'), h('b', { className: 'bili-count bili-queue-count' }, String(queueRef.current.length))),
          h('button', {
            type: 'button', className: 'bili-quick-btn' + (showFavs ? ' is-on' : ''),
            onClick: () => togglePopover('favs'), title: '收藏列表', 'aria-label': '收藏列表',
            'aria-expanded': showFavs,
          }, Ico.heart(15), h('span', null, '收藏'), h('b', { className: 'bili-count bili-fav-count' }, String(favs.length)))
        ),
        h('div', { className: 'bili-now' },
          h('div', { className: 'bili-now-art' + (playing && current ? ' is-playing' : ''), 'aria-hidden': 'true' },
            h('i', null), h('i', null), h('i', null), h('i', null)
          ),
          h('div', { className: 'bili-now-copy' },
            h('div', { className: 'bili-now-label' }, nowLabel),
            h('div', { className: 'bili-now-title', title: nowPlaying }, nowPlaying)
          ),
          current ? h('button', {
            type: 'button', className: 'bili-fav-btn' + (favNow ? ' is-fav' : ''),
            onClick: toggleFav, title: favNow ? '取消收藏' : '收藏', 'aria-label': favNow ? '取消收藏' : '收藏',
            'aria-pressed': favNow,
          }, favNow ? Ico.heartFill(15) : Ico.heart(15)) : null
        ),
        h('div', { className: 'bili-player' },
          h('div', { className: 'bili-control-row' },
            h('div', { className: 'bili-time' }, h('b', null, fmt(currentTime)), h('span', null, '/ ' + fmt(duration))),
            h('input', {
              type: 'range', className: 'bili-range', min: 0, max: maxProgress, step: 1,
              value: progressValue, style: { '--bili-pct': progressPct + '%' },
              onChange: (e) => { const a = audioRef.current; if (a) a.currentTime = Number(e.target.value); },
              title: '进度条', 'aria-label': '进度条', 'aria-valuetext': fmt(currentTime) + ' / ' + fmt(duration),
            }),
            h('button', {
              ref: rateBtnRef, type: 'button',
              className: 'bili-chip' + (selectMenu && selectMenu.kind === 'rate' ? ' is-open' : ''),
              onClick: (e) => toggleSelectMenu('rate', e.currentTarget),
              title: '播放倍速', 'aria-label': '播放倍速：' + rate + '×',
              'aria-haspopup': 'listbox', 'aria-expanded': Boolean(selectMenu && selectMenu.kind === 'rate'),
            }, h('span', { className: 'bili-chip-value' }, rate + '×'), Ico.chevron(10))
          ),
          h('div', { className: 'bili-control-row bili-volume-row' },
            h('button', {
              type: 'button',
              className: 'bili-vol-label bili-vol-toggle' + (isMuted ? ' is-muted' : ''),
              onClick: toggleMute, title: isMuted ? '取消静音' : '静音',
              'aria-label': isMuted ? '取消静音' : '静音', 'aria-pressed': isMuted,
            },
              h('span', { className: 'bili-vol-ico bili-vol-ico-normal', 'aria-hidden': 'true' }, Ico.speaker(16)),
              h('span', { className: 'bili-vol-ico bili-vol-ico-muted', 'aria-hidden': 'true' }, Ico.speakerMute(16)),
              h('span', null, '音量')
            ),
            h('input', {
              type: 'range', className: 'bili-range' + (isMuted ? ' is-muted' : ''), min: 0, max: 1, step: 0.01, value: volume,
              style: { '--bili-pct': volumePct + '%' },
              onChange: (e) => changeVolume(Number(e.target.value)),
              title: isMuted ? '音量（拖动取消静音）' : '音量', 'aria-label': '音量',
              'aria-valuetext': isMuted ? '已静音' : volumePct + '%',
            }),
            h('button', {
              ref: gainBtnRef, type: 'button',
              className: 'bili-chip' + (selectMenu && selectMenu.kind === 'gain' ? ' is-open' : ''),
              onClick: (e) => toggleSelectMenu('gain', e.currentTarget),
              title: '音量增强', 'aria-label': '音量增强：' + gain + '×',
              'aria-haspopup': 'listbox', 'aria-expanded': Boolean(selectMenu && selectMenu.kind === 'gain'),
            }, h('span', { className: 'bili-chip-value' }, gain + '×'), Ico.chevron(10)),
            h('button', {
              type: 'button', className: 'bili-parts-btn' + (showParts ? ' is-on' : ''),
              disabled: parts.length <= 1, onClick: () => togglePopover('parts'),
              title: parts.length > 1 ? '分集列表（' + parts.length + '）' : '暂无分集',
              'aria-label': '分集列表', 'aria-expanded': showParts,
            }, Ico.list(14), h('span', null, '分集'), parts.length > 1 ? h('b', null, String(parts.length)) : null)
          )
        )
      ) : null;

      const mini = h('div', {
        className: 'bili-mini' + (playing ? ' is-playing' : ''),
        style: { left: pos.x, top: pos.y },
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
            handlePlayFail('内容无法加载，3秒后跳过');
          },
        }),
        h('div', { className: 'bili-mini-mark', 'aria-hidden': 'true' }, wave(null, 4)),
        h('span', {
          className: 'bili-mini-title',
          title: nowPlaying + (error ? ' · ' + error : ''),
        }, nowPlaying),
        h('div', { className: 'bili-mini-actions' },
          current ? h('button', {
            type: 'button', className: 'bili-mini-btn bili-mini-fav' + (favNow ? ' is-fav' : ''),
            onClick: toggleFav, title: favNow ? '取消收藏' : '收藏', 'aria-label': favNow ? '取消收藏' : '收藏',
          }, favNow ? Ico.heartFill(15) : Ico.heart(15)) : null,
          h('button', { type: 'button', className: 'bili-mini-btn', onClick: prev, title: '上一首', 'aria-label': '上一首' }, Ico.prev(16)),
          h('button', {
            type: 'button', className: 'bili-mini-play', onClick: toggle,
            title: current && playing ? '暂停' : '播放', 'aria-label': current && playing ? '暂停' : '播放',
          }, current && playing ? Ico.pause(16) : Ico.play(16)),
          h('button', { type: 'button', className: 'bili-mini-btn', onClick: () => next(true), title: '下一首 / 跳过', 'aria-label': '下一首' }, Ico.next(16)),
          h('button', {
            type: 'button', className: 'bili-mini-btn bili-mini-more',
            onClick: () => {
              if (expanded) closePopovers();
              setExpanded((v) => !v);
            },
            title: '更多控制', 'aria-label': '更多控制', 'aria-expanded': expanded,
          }, Ico.more(19))
        )
      );

      const selectOptions = selectMenu
        ? (selectMenu.kind === 'rate'
          ? RATES.map((v) => ({ value: v, label: v + '×' }))
          : (selectMenu.kind === 'source'
            ? SOURCES.map((s) => ({ value: s.id, label: s.label }))
            : GAINS.map((v) => ({ value: v, label: v + '×' }))))
        : [];
      const selectedValue = selectMenu ? (selectMenu.kind === 'rate' ? rate : (selectMenu.kind === 'source' ? source : gain)) : null;
      const selectMenuNode = selectMenu ? h('div', {
        ref: selectMenuRef, className: 'bili-select-menu', role: 'listbox',
        'aria-label': selectMenu.kind === 'rate' ? '播放倍速选项' : (selectMenu.kind === 'source' ? '音频来源选项' : '音量增强选项'),
        'data-placement': selectMenu.placement,
        style: {
          left: selectMenu.left, width: selectMenu.width,
          ...(selectMenu.placement === 'above' ? { bottom: selectMenu.bottom } : { top: selectMenu.top }),
        },
      }, selectOptions.map((opt) => h('button', {
        key: String(opt.value), type: 'button', role: 'option', 'data-value': String(opt.value),
        'aria-selected': selectedValue === opt.value,
        className: 'bili-select-opt' + (selectedValue === opt.value ? ' is-selected' : ''),
        onClick: () => chooseSelectValue(selectMenu.kind, opt.value),
      }, h('span', null, opt.label), selectedValue === opt.value ? Ico.check(11) : null))) : null;

      // 错误告警悬浮在面板内提示条槽位（bili-alert-slot），不插入流式布局：出现/消失不改变面板高度
      const content = h('div', { className: 'bili-radio-layer' }, mini, fullPanel, partsPanel, queuePanel, favsPanel, selectMenuNode);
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
