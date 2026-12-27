/* 元素炼金屋 · 被撕去的第七页 —— 剧情运行时（全新，不加载旧 quest/gacha） */
(function () {
  const S = window.STORY = window.STORY || {};
  const SAVE_KEY = 'element-alchemy-story-v1';
  const $ = function (id) { return document.getElementById(id); };
  const app = $('app'), bgLayer = $('bg-layer');

  /* ───────── 存档 ───────── */
  function freshSave() {
    return { v: 1, ch: 'p', idx: 0, flags: {}, clues: [], notes: [], chars: [], settings: { sound: true, speed: 1 } };
  }
  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const o = JSON.parse(raw);
      if (!o || o.v !== 1 || typeof o.ch !== 'string' || typeof o.idx !== 'number') return null;
      const base = freshSave();
      o.flags = o.flags || {}; o.clues = o.clues || []; o.notes = o.notes || []; o.chars = o.chars || [];
      o.settings = Object.assign(base.settings, o.settings || {});
      return o;
    } catch (e) { return null; }
  }
  let save = loadSave() || freshSave();
  function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { } }
  S.getSave = function () { return save; };
  S.resetSave = function () { save = freshSave(); persist(); };

  /* ───────── 音效（WebAudio 合成，无外部文件） ───────── */
  let actx = null;
  function ac() {
    if (!save.settings.sound) return null;
    try { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); return actx; } catch (e) { return null; }
  }
  function tone(freq, dur, type, vol, delay, slide) {
    const c = ac(); if (!c) return;
    try {
      const t0 = c.currentTime + (delay || 0);
      const o = c.createOscillator(), g = c.createGain();
      o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t0);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.08, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.03);
    } catch (e) { }
  }
  function noise(dur, vol, delay, hz) {
    const c = ac(); if (!c) return;
    try {
      const len = Math.max(1, Math.floor(c.sampleRate * dur));
      const buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = c.createBufferSource(); src.buffer = buf;
      const f = c.createBiquadFilter(); f.type = hz ? 'bandpass' : 'lowpass'; f.frequency.value = hz || 900;
      const g = c.createGain(); g.gain.value = vol || 0.12;
      src.connect(f); f.connect(g); g.connect(c.destination); src.start(c.currentTime + (delay || 0));
    } catch (e) { }
  }
  S.sfx = function (name) {
    if (name === 'click') tone(620, 0.05, 'triangle', 0.045);
    else if (name === 'next') tone(760, 0.045, 'sine', 0.035);
    else if (name === 'choose') { tone(523, 0.09, 'triangle', 0.06); tone(784, 0.12, 'triangle', 0.05, 0.06); }
    else if (name === 'ok') { tone(523, 0.12, 'triangle', 0.08); tone(659, 0.12, 'triangle', 0.07, 0.08); tone(784, 0.24, 'triangle', 0.08, 0.16); }
    else if (name === 'big') { tone(392, 0.2, 'triangle', 0.09); tone(523, 0.2, 'triangle', 0.08, 0.1); tone(659, 0.2, 'triangle', 0.08, 0.2); tone(784, 0.5, 'triangle', 0.09, 0.3); noise(0.5, 0.07, 0.28, 1800); }
    else if (name === 'fail') { tone(220, 0.16, 'sine', 0.06, 0, 150); }
    else if (name === 'flame') { noise(0.6, 0.14, 0, 520); }
    else if (name === 'boom') { noise(0.7, 0.24, 0, 160); tone(70, 0.5, 'sine', 0.16, 0, 38); }
    else if (name === 'banner') { tone(110, 0.7, 'sawtooth', 0.05); tone(220, 0.6, 'sine', 0.06, 0.02); noise(0.4, 0.06, 0, 400); }
    else if (name === 'spark') { for (let i = 0; i < 5; i++) noise(0.06, 0.1, i * 0.05, 3400); }
    else if (name === 'clue') { tone(880, 0.1, 'sine', 0.06); tone(1175, 0.22, 'sine', 0.05, 0.09); }
  };

  /* ───────── 背景与装饰 ───────── */
  const DECO = {};
  DECO.shop = function () {
    return '<svg viewBox="0 0 1200 640" preserveAspectRatio="xMidYMid slice"><g opacity=".92">' +
      '<rect x="850" y="64" width="250" height="300" fill="#22375c" opacity=".5"/><rect x="850" y="64" width="250" height="300" fill="none" stroke="#070b14" stroke-width="12"/>' +
      '<path d="M975 64 V364 M850 214 H1100" stroke="#070b14" stroke-width="10"/>' +
      '<path d="M880 64 V364 M904 64 V364 M1020 64 V364 M1046 64 V364" stroke="#9fc3ef" stroke-width="2" opacity=".28"/>' +
      '<rect x="40" y="232" width="360" height="16" rx="4" fill="#070b12"/><rect x="40" y="404" width="360" height="16" rx="4" fill="#070b12"/>' +
      '<g fill="#0b1220"><rect x="66" y="160" width="42" height="72" rx="8"/><rect x="74" y="142" width="26" height="22" rx="5"/><rect x="128" y="178" width="34" height="54" rx="6"/><rect x="134" y="160" width="22" height="20" rx="4"/><rect x="182" y="150" width="52" height="82" rx="10"/><rect x="194" y="128" width="28" height="26" rx="5"/><rect x="256" y="176" width="36" height="56" rx="6"/><rect x="310" y="162" width="44" height="70" rx="8"/></g>' +
      '<g fill="#12202f"><rect x="80" y="336" width="56" height="68" rx="8"/><rect x="160" y="352" width="38" height="52" rx="6"/><rect x="228" y="330" width="60" height="74" rx="10"/><rect x="316" y="356" width="40" height="48" rx="6"/></g>' +
      '<path d="M470 0 V120 M540 0 V96 M610 0 V140" stroke="#070b12" stroke-width="4"/><circle cx="470" cy="150" r="34" fill="#0a0f18"/><circle cx="540" cy="118" r="24" fill="#0a0f18"/><rect x="596" y="140" width="30" height="44" rx="8" fill="#0a0f18"/>' +
      '<path d="M0 548 H1200 V640 H0Z" fill="#09080d"/><rect x="0" y="544" width="1200" height="5" fill="#2a211b" opacity=".8"/>' +
      '<g fill="#12101a"><rect x="60" y="500" width="76" height="44" rx="8"/><rect x="150" y="512" width="46" height="32" rx="6"/><path d="M960 512 h120 l-10 32 h-100z"/></g></g></svg>';
  };
  DECO.alley = function () {
    return '<svg viewBox="0 0 1200 640" preserveAspectRatio="xMidYMid slice"><g>' +
      '<path d="M0 360 L0 300 L120 250 L220 300 L300 262 L420 320 L520 280 L620 336 L720 292 L820 340 L940 296 L1060 344 L1200 300 L1200 640 L0 640Z" fill="#0a1322" opacity=".88"/>' +
      '<path d="M0 640 V420 L120 380 L230 420 L230 640Z" fill="#070d18"/><path d="M880 640 V400 L990 356 L1110 402 L1110 640Z" fill="#070d18"/><path d="M980 640 V470 L1030 448 L1080 470 L1080 640Z" fill="#050a12"/>' +
      '<rect x="60" y="470" width="34" height="48" fill="#3a2a1a" opacity=".75"/><rect x="150" y="474" width="30" height="44" fill="#1c2230"/>' +
      '<g stroke="#060a12" stroke-width="8" fill="none"><path d="M320 640 V330"/><path d="M320 332 Q320 300 352 300"/><path d="M760 640 V350"/><path d="M760 352 Q760 322 730 322"/></g>' +
      '<path d="M344 300 h30 l-6 36 h-18z" fill="#0d1320"/><path d="M712 322 h30 l-6 36 h-18z" fill="#0d1320"/>' +
      '<g fill="#060c14" transform="translate(500 250)"><ellipse cx="60" cy="368" rx="70" ry="10" fill="#000" opacity=".4"/><path d="M22 366 C22 300 42 256 60 248 C78 256 98 300 98 366Z"/><path d="M40 366 L42 280 H78 L80 366Z"/><circle cx="60" cy="228" r="26"/><path d="M40 222 H80 L76 232 H44Z" fill="#16222c"/><path d="M6 300 C8 276 24 264 42 270 L40 294 C28 290 18 296 14 310Z"/><path d="M114 300 C112 276 96 264 78 270 L80 294 C92 290 102 296 106 310Z"/></g>' +
      '<ellipse cx="560" cy="470" rx="150" ry="70" fill="#4fae86" opacity=".16"/></g></svg>';
  };
  DECO.tower = function () {
    return '<svg viewBox="0 0 1200 640" preserveAspectRatio="xMidYMid slice"><g>' +
      '<path d="M470 0 C470 150 520 220 600 220 C680 220 730 150 730 0Z" fill="#1d3350" opacity=".6"/><path d="M470 0 C470 150 520 220 600 220 C680 220 730 150 730 0" fill="none" stroke="#060a12" stroke-width="14"/>' +
      '<path d="M600 0 V220 M520 40 V170 M680 40 V170 M470 110 H730" stroke="#060a12" stroke-width="9"/>' +
      '<path d="M70 640 V260 C70 160 120 100 180 100 C240 100 290 160 290 260 V640Z" fill="#080d18"/><path d="M910 640 V260 C910 160 960 100 1020 100 C1080 100 1130 160 1130 260 V640Z" fill="#080d18"/>' +
      '<g fill="none" stroke="#0a1018" stroke-width="14" opacity=".92"><circle cx="880" cy="200" r="70"/><circle cx="880" cy="200" r="22" fill="#0a1018"/><path d="M880 120 V100 M880 280 V300 M800 200 H780 M960 200 H980 M823 143 L808 128 M937 257 L952 272 M823 257 L808 272 M937 143 L952 128"/></g>' +
      '<path d="M0 582 H1200 V640 H0Z" fill="#070a10"/></g></svg>';
  };
  DECO.dawn = function () {
    let lamps = '';
    [[190, 452], [420, 446], [660, 452], [900, 446], [1110, 452]].forEach(function (p) {
      lamps += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="26" fill="#ffc878" opacity=".28"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="7" fill="#ffe2a8"/>';
    });
    return '<svg viewBox="0 0 1200 640" preserveAspectRatio="xMidYMid slice"><g opacity=".92">' +
      '<circle cx="780" cy="440" r="150" fill="#ffcf8a" opacity=".26"/><circle cx="780" cy="440" r="70" fill="#ffe2b0" opacity=".35"/>' +
      '<path d="M0 640 V470 L110 420 L210 466 L330 416 L460 472 L600 430 L730 476 L860 424 L980 472 L1100 426 L1200 468 V640Z" fill="#141a28"/>' + lamps +
      '<path d="M0 640 V560 H1200 V640Z" fill="#0c1018"/></g></svg>';
  };
  DECO.kiln = function () {
    return '<svg viewBox="0 0 1200 640" preserveAspectRatio="xMidYMid slice"><g opacity=".9">' +
      '<path d="M0 640 V430 C160 380 300 410 430 440 C560 470 700 400 860 420 C980 436 1100 420 1200 440 V640Z" fill="#c9b38c"/>' +
      '<path d="M0 640 V520 C200 486 380 500 620 512 C840 524 1010 490 1200 510 V640Z" fill="#b39b74"/>' +
      '<g fill="#8a7458"><path d="M840 640 V420 C840 360 876 330 916 330 C956 330 992 360 992 420 V640Z"/><rect x="880" y="250" width="72" height="90"/><rect x="896" y="150" width="40" height="106"/></g>' +
      '<path d="M896 150 C900 110 930 96 958 104 C936 112 932 130 936 150Z" fill="#e8e2d2" opacity=".75"/>' +
      '<g fill="#6e5a44"><path d="M120 640 V470 L200 430 L280 470 V640Z"/><rect x="236" y="380" width="30" height="56"/></g></g></svg>';
  };
  DECO.title = function () {
    return '<svg viewBox="0 0 1200 640" preserveAspectRatio="xMidYMid slice"><g>' +
      '<ellipse cx="600" cy="590" rx="360" ry="120" fill="#ff9a3c" opacity=".14"/>' +
      '<path d="M430 640 V520 C430 470 480 440 600 440 C720 440 770 470 770 520 V640Z" fill="#080b10"/>' +
      '<path d="M500 470 C500 430 530 410 600 410 C670 410 700 430 700 470" fill="none" stroke="#0c1118" stroke-width="22"/>' +
      '<path d="M540 640 V560 C540 532 566 512 600 512 C634 512 660 532 660 560 V640Z" fill="#ff9a3c" opacity=".5"/>' +
      '<path d="M566 640 V580 C566 560 582 548 600 548 C618 548 634 560 634 580 V640Z" fill="#ffd27a" opacity=".8"/>' +
      '<g fill="#0a0e15"><rect x="250" y="560" width="120" height="80" rx="8"/><rect x="830" y="560" width="120" height="80" rx="8"/><rect x="160" y="600" width="60" height="40" rx="6"/><rect x="980" y="600" width="60" height="40" rx="6"/></g></g></svg>';
  };
  const BG_DECO = { shop_night: 'shop', shop_warm: 'shop', alley_night: 'alley', tower_stair: 'tower', tower_heart: 'tower', tower_dawn: 'dawn', kiln: 'kiln', title: 'title', to_be: '' };
  let curBg = '';
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function setBg(name) {
    if (!name) return;
    curBg = name;
    bgLayer.dataset.bg = name;
    let html = DECO[BG_DECO[name]] ? DECO[BG_DECO[name]]() : '';
    if (name === 'shop_night' || name === 'alley_night') {
      let r = '';
      for (let i = 0; i < 26; i++) r += '<i style="left:' + rnd(2, 98).toFixed(1) + '%;animation-duration:' + rnd(.7, 1.25).toFixed(2) + 's;animation-delay:-' + rnd(0, 1.2).toFixed(2) + 's;opacity:' + rnd(.25, .8).toFixed(2) + '"></i>';
      html += '<div class="rain">' + r + '</div>';
    }
    if (name === 'shop_warm' || name === 'tower_dawn' || name === 'title') {
      let e = '';
      for (let i = 0; i < 14; i++) e += '<i style="left:' + rnd(6, 94).toFixed(1) + '%;--dx:' + rnd(-60, 60).toFixed(0) + 'px;animation-duration:' + rnd(4.5, 9).toFixed(1) + 's;animation-delay:-' + rnd(0, 8).toFixed(1) + 's"></i>';
      html += '<div class="embers">' + e + '</div>';
    }
    bgLayer.innerHTML = html + '<div class="grain"></div><div class="vig"></div>';
  }
  S.setBg = setBg;

  /* ───────── 小工具 ───────── */
  const toastEl = $('toast');
  let toastTimer = null;
  S.toast = function (msg, cls) {
    toastEl.textContent = msg; toastEl.className = 'on ' + (cls || '');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.className = ''; }, 2200);
  };
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function setMode(m) { app.dataset.mode = m; }
  S.setMode = setMode;
  function fade(on, ms) {
    const f = $('fade');
    return new Promise(function (res) {
      if (on) { f.classList.add('on'); setTimeout(res, ms || 260); }
      else { f.classList.remove('on'); setTimeout(res, ms || 260); }
    });
  }
  S.fade = fade;

  /* ───────── 收藏：线索 / 笔记 / 人物 ───────── */
  function addClue(c) {
    if (!c) return;
    if (save.clues.some(function (x) { return x.t === c.t; })) return;
    save.clues.push({ t: c.t, d: c.d, ic: c.ic || '◆' });
    S.toast('线索已记入手记：' + c.t, 'good'); S.sfx('clue');
  }
  function addNote(id) {
    if (!id) return;
    if (save.notes.indexOf(id) >= 0) return;
    save.notes.push(id);
    const r = (S.REACTIONS || []).filter(function (x) { return x.id === id; })[0];
    if (r) { S.toast('新反应已记入手记：' + r.title, 'good'); S.sfx('clue'); }
  }
  function meetChar(id) { if (id && save.chars.indexOf(id) < 0) save.chars.push(id); }
  S.addClue = addClue; S.addNote = addNote; S.meetChar = meetChar;
  S.flag = function (k) { return !!save.flags[k]; };

  /* ───────── 对话（视觉小说） ───────── */
  const SPK = {
    lin: { name: '林昭', col: '#e8a23b', side: 'left' },
    me: { name: '林昭 · 心声', col: '#e8a23b', side: 'left', think: true },
    sui: { name: '小燧', col: '#ff8a3c', side: 'right' },
    bai: { name: '白岚', col: '#8fd3f4', side: 'left' },
    gu: { name: '顾伯', col: '#c9a26a', side: 'left' },
    shen: { name: '沈砚', col: '#c98b5a', side: 'left' }
  };
  const vnPts = $('vn-pts'), vnBox = $('vn-box'), vnName = $('vn-name'), vnText = $('vn-text'), vnNext = $('vn-next'), vnHint = $('vn-hint');
  let pts = [], vnLines = [], vnI = 0, vnResolve = null, vnTyping = false, vnTimer = null, vnFull = '', vnChoiceMode = false, vnDyn = null;
  let lastMood = {};

  function renderPts(newIds) {
    vnPts.innerHTML = pts.map(function (p) {
      const mood = p.active ? (lastMood[p.id] || 'normal') : 'normal';
      return '<div class="pt ' + p.side + (p.active ? '' : ' dim') + (newIds && newIds.indexOf(p.id) >= 0 ? ' enter' : '') + '" data-id="' + p.id + '">' + S.portrait(p.id, mood) + '</div>';
    }).join('');
    const act = vnPts.querySelector('.pt:not(.dim)');
    if (act) { act.classList.remove('talk'); void act.offsetWidth; act.classList.add('talk'); }
  }
  function setStage(who, line) {
    const prevIds = pts.map(function (p) { return p.id; });
    if (line.clear || (line.bg && line.bg !== curBg) || (line._bgChanged)) { pts = []; }
    if (line.stage) { pts = line.stage.map(function (id) { return { id: id, side: (SPK[id] && SPK[id].side) || 'left', active: false }; }); lastMood = {}; }
    const spk = SPK[who];
    if (spk) {
      const cid = who === 'me' ? 'lin' : who;
      let cur = null; pts.forEach(function (p) { if (p.id === cid) cur = p; });
      if (!cur) {
        const pref = spk.side;
        pts.forEach(function (p) { if (p.side === pref) p.side = pref === 'left' ? 'right' : 'left'; });
        cur = { id: cid, side: pref, active: true }; pts.push(cur);
        if (pts.length > 2) { pts.shift(); }
      }
      pts.forEach(function (p) { if (p.id !== cid && p.side === cur.side) p.side = cur.side === 'left' ? 'right' : 'left'; });
      pts.forEach(function (p) { p.active = (p.id === cid); });
      if (line.mood) lastMood[cid] = line.mood; else if (lastMood[cid] && lastMood[cid] !== 'normal') lastMood[cid] = 'normal';
    } else {
      pts.forEach(function (p) { p.active = false; });
    }
    const newIds = pts.filter(function (p) { return prevIds.indexOf(p.id) < 0; }).map(function (p) { return p.id; });
    renderPts(newIds);
  }
  function applyLineFx(line) {
    if (line.sfx) S.sfx(line.sfx);
    if (line.meet) { [].concat(line.meet).forEach(meetChar); }
    if (line.clue) addClue(line.clue);
    if (line.note) addNote(line.note);
    if (line.flag) save.flags[line.flag] = true;
    if (line.bg) setBg(line.bg);
  }
  function typeLine(text) {
    clearTimeout(vnTimer); vnFull = text; vnTyping = true; vnText.textContent = ''; vnNext.style.opacity = '0';
    const speeds = [34, 21, 9]; const base = speeds[save.settings.speed == null ? 1 : save.settings.speed];
    let i = 0;
    function step() {
      if (!vnTyping) return;
      if (i >= vnFull.length) { finishType(); return; }
      const ch = vnFull.charAt(i++); vnText.textContent += ch;
      let d = base;
      if ('，、；：'.indexOf(ch) >= 0) d = base + 130;
      else if ('。！？…'.indexOf(ch) >= 0) d = base + 190;
      else if (ch === '—') d = base + 60;
      vnTimer = setTimeout(step, d);
    }
    step();
  }
  function finishType() { vnTyping = false; clearTimeout(vnTimer); vnText.textContent = vnFull; vnNext.style.opacity = '1'; }
  function showVnLine() {
    const line = vnLines[vnI];
    if (!line) return;
    setMode('vn'); vnBox.style.display = ''; vnPts.style.display = ''; vnChoiceMode = false;
    const bgChanged = !!(line.bg && line.bg !== curBg);
    applyLineFx(line);
    const spk = SPK[line.who];
    if (spk) { vnName.style.display = ''; vnName.textContent = spk.name; vnName.style.setProperty('--nc', spk.col); vnName.className = 'vn-name' + (spk.think ? ' think' : ''); }
    else { vnName.style.display = 'none'; }
    vnBox.className = 'vn-box' + (spk ? '' : ' narr');
    if (line.who) meetChar(line.who === 'me' ? 'lin' : line.who);
    setStage(line.who || '', line._bgChanged !== undefined ? line : Object.assign({}, line, { _bgChanged: bgChanged }));
    vnHint.textContent = '点击 / 空格 继续';
    typeLine(line.text);
  }
  /* lines: [{who,text,mood,bg,stage,clear,clue,note,flag,meet,sfx,if}] */
  function playLines(lines, opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      vnLines = (lines || []).filter(function (l) {
        if (!l) return false;
        if (l.if) { const neg = l.if.charAt(0) === '!'; const k = neg ? l.if.slice(1) : l.if; const v = !!save.flags[k]; if (neg ? v : !v) return false; }
        return true;
      });
      vnResolve = resolve; vnI = 0; lastMood = {};
      if (!vnLines.length) { vnResolve = null; resolve(); return; }
      if (opts.resetStage) pts = [];
      showVnLine();
    });
  }
  function advanceVn() {
    if (vnChoiceMode) return;
    if (!vnLines.length) return;
    if (vnTyping) { finishType(); return; }
    S.sfx('next');
    if (vnI < vnLines.length - 1) { vnI++; showVnLine(); return; }
    const r = vnResolve; vnResolve = null; vnLines = [];
    if (r) r();
  }
  S.playLines = playLines;
  S.advanceVn = advanceVn;

  /* ───────── 选项 ───────── */
  function playChoice(node) {
    return new Promise(function (resolve) {
      setMode('choice'); vnChoiceMode = true; vnLines = [];
      const spk = SPK[node.who || 'me'];
      vnPts.style.display = 'none';
      vnBox.style.display = ''; vnBox.className = 'vn-box';
      vnName.style.display = ''; vnName.textContent = node.name || spk.name; vnName.style.setProperty('--nc', spk.col); vnName.className = 'vn-name' + (spk.think ? ' think' : '');
      vnNext.style.opacity = '0'; vnHint.textContent = '按 1-' + node.options.length + ' 或点击选择';
      let html = '<div class="choice-hint">◆ 你的选择 · 点击，或按 1-' + node.options.length + '</div>' + (node.prompt ? '<div style="font-family:var(--font-story);font-size:clamp(16.5px,1.35vw,20px);line-height:1.85;margin-bottom:12px;color:#f3ecdf">' + esc(node.prompt) + '</div>' : '') + '<div class="choice-list">';
      node.options.forEach(function (o, i) { html += '<button class="choice-btn" data-i="' + i + '"><span class="idx">' + (i + 1) + '</span><span>' + esc(o.label) + '</span></button>'; });
      html += '</div>';
      vnText.innerHTML = html;
      const btns = vnText.querySelectorAll('.choice-btn');
      let picked = false;
      function pick(i) {
        if (picked) return; picked = true; vnChoiceMode = false;
        const o = node.options[i];
        S.sfx('choose');
        if (o.flag) save.flags[o.flag] = true;
        if (o.flags) o.flags.forEach(function (f) { save.flags[f] = true; });
        if (o.clue) addClue(o.clue);
        if (o.rel) { const k = 'rel_' + o.rel.who; save.flags[k] = (save.flags[k] || 0) + (o.rel.n || 1); }
        const reply = (o.reply || []).slice();
        if (node.after && node.after[i]) reply.push({ who: '', text: node.after[i], sfx: 'clue' });
        pts = [];
        const run = function () { if (reply.length) playLines(reply).then(function () { resolve(o); }); else resolve(o); };
        if (reply.length && reply[0].bg) setBg(reply[0].bg);
        run();
      }
      btns.forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); pick(+b.dataset.i); }); });
      S._choicePick = pick; S._choiceCount = btns.length;
    });
  }
  S.playChoice = playChoice;
  S._vn = function () { return { get typing() { return vnTyping; } }; };
  S._typeLine = typeLine;


  /* ───────── 顶栏 / 章节 ───────── */
  const tb = { ch: $('tb-ch'), title: $('tb-title'), dot: $('tb-dot'), route: $('tb-route'), book: $('tb-book'), sound: $('tb-sound'), menu: $('tb-menu') };
  function order() { return S.order && S.order.length ? S.order : ['p']; }
  function curCh() { return S.chapters ? S.chapters[save.ch] : null; }
  function curNode() { const c = curCh(); return c ? c.nodes[save.idx] : null; }
  function updateTopbar() {
    const c = curCh(); if (!c) return;
    tb.ch.textContent = c.chip; tb.title.textContent = c.title;
    tb.dot.style.background = c.theme || '#f2a93b'; tb.dot.style.boxShadow = '0 0 10px ' + (c.theme || '#f2a93b');
    tb.route.style.display = (c.route && c.route.length) ? '' : 'none';
    tb.sound.textContent = '音效 ' + (save.settings.sound ? '开' : '关');
    tb.sound.classList.toggle('off', !save.settings.sound);
    document.documentElement.style.setProperty('--ch', c.theme || '#f2a93b');
  }
  function advanceNode() {
    const c = curCh(); if (!c) return;
    save.idx++;
    if (save.idx >= c.nodes.length) {
      const o = order(); const k = o.indexOf(save.ch);
      if (k >= 0 && k < o.length - 1 && S.chapters[o[k + 1]]) { save.ch = o[k + 1]; save.idx = 0; }
      else { save.idx = c.nodes.length - 1; }
    }
    persist(); runNode();
  }

  /* ───────── 章节卡片 ───────── */
  let cardNext = null;
  function showCard(node, done) {
    setBg(node.bg || 'to_be'); setMode('card');
    const cl = $('card-layer');
    cl.innerHTML = '<div class="ch-card"><div class="kicker">' + esc(node.kicker || 'ELEMENTAL ATELIER') + '</div><div class="num">' + node.num + '</div><div class="rule"></div><div class="sub">' + esc(node.sub || '') + '</div>' +
      (node.tag ? '<div class="theme-tag">' + esc(node.tag) + '</div>' : '') + '<div class="go">点击 / 空格 继续</div></div>';
    cl.classList.add('show');
    let fired = false;
    cardNext = function () {
      if (fired) return; fired = true; cardNext = null;
      S.sfx('choose'); cl.classList.remove('show'); cl.innerHTML = ''; done();
    };
  }

  /* ───────── 路线图 ───────── */
  const KIND = { story: { ic: '❖', tag: '剧情' }, explore: { ic: '◎', tag: '调查' }, battle: { ic: '⚔', tag: '实验对决' }, mini: { ic: '✹', tag: '小Boss' }, boss: { ic: '♛', tag: '章末Boss' } };
  let routeClose = null;
  function showRoute(pending) {
    const c = curCh(); if (!c || !c.route) return;
    const rl = $('route-layer');
    const total = c.nodes.length;
    const curKey = (function () {
      for (let i = 0; i < c.route.length; i++) {
        const ns = c.nodes.map(function (n, j) { return n.rk === c.route[i].k ? j : -1; }).filter(function (x) { return x >= 0; });
        if (ns.some(function (j) { return j >= save.idx; })) return c.route[i].k;
      }
      return c.route[c.route.length - 1].k;
    })();
    let html = '<div class="rt-head"><div class="k">' + esc(c.chip) + ' · 本章路线</div><div class="t">' + esc(c.title) + '</div><div class="s">' + esc(c.routeSub || c.tagline || '') + '　·　已完成 ' + Math.min(save.idx, total) + ' / ' + total + ' 步</div></div><div class="rt-track">';
    c.route.forEach(function (r, i) {
      const ns = c.nodes.map(function (n, j) { return n.rk === r.k ? j : -1; }).filter(function (x) { return x >= 0; });
      const maxJ = ns.length ? Math.max.apply(null, ns) : -1;
      const isDone = maxJ >= 0 && maxJ < save.idx;
      const isCur = r.k === curKey && !isDone;
      const kd = KIND[r.kind || 'story'];
      html += '<div class="rt-node ' + (isDone ? 'done' : '') + ' ' + (isCur ? 'cur ' + (r.kind || 'story') : '') + ' ' + (!isDone && !isCur ? 'lock' : '') + '"><div class="no">节点 ' + (i + 1) + '</div><div class="ic">' + kd.ic + '</div><div class="nm">' + esc(r.label) + '</div><div class="kd">' + kd.tag + '</div>' + (isCur ? '<div class="tag">' + (pending ? '现在前往' : '进行中') + '</div>' : '') + '</div>';
    });
    html += '</div><div class="rt-actions">';
    if (pending) html += '<button class="btn-gold" id="rt-go">出发 →</button>';
    else html += '<button class="btn-gold" id="rt-close">返回故事</button>';
    html += '</div>';
    rl.innerHTML = html; rl.classList.add('show');
    S.sfx('choose');
    routeClose = function () { rl.classList.remove('show'); rl.innerHTML = ''; routeClose = null; };
    if (pending) $('rt-go').addEventListener('click', function () { const f = routeClose; f(); S.sfx('choose'); advanceNode(); });
    else $('rt-close').addEventListener('click', function () { routeClose(); });
  }

  /* ───────── 探索 ───────── */
  const exLayer = $('explore-layer'), exSpots = $('ex-spots'), exBar = $('ex-bar');
  let exNode = null, exDone = {}, exNeed = 0, exGoShown = false, exAfterPlayed = false;
  let rdLines = [], rdI = 0, rdResolve = null, rdTyping = false, rdTimer = null, rdFull = '';
  const exRead = $('ex-read'), exText = $('ex-text'), exName = $('ex-name');
  function readType(text) {
    clearTimeout(rdTimer); rdFull = text; rdTyping = true; exText.textContent = ''; const base = [30, 18, 8][save.settings.speed == null ? 1 : save.settings.speed];
    let i = 0;
    (function step() {
      if (!rdTyping) return;
      if (i >= rdFull.length) { rdTyping = false; exText.textContent = rdFull; return; }
      exText.textContent += rdFull.charAt(i++);
      const ch = rdFull.charAt(i - 1);
      rdTimer = setTimeout(step, ('，。！？…；：'.indexOf(ch) >= 0) ? base + 120 : base);
    })();
  }
  function openRead(title, lines) {
    exName.textContent = title; exRead.classList.add('on'); rdLines = lines.slice(); rdI = 0;
    return new Promise(function (res) {
      rdResolve = res;
      readType(rdLines[0]);
    });
  }
  function readAdvance() {
    if (rdTyping) { rdTyping = false; clearTimeout(rdTimer); exText.textContent = rdFull; return; }
    S.sfx('next');
    if (rdI < rdLines.length - 1) { rdI++; readType(rdLines[rdI]); return; }
    exRead.classList.remove('on'); const r = rdResolve; rdResolve = null; if (r) r();
  }
  function exProgress() {
    const n = Object.keys(exDone).length, m = exNode.spots.length;
    $('ex-prog').innerHTML = '已调查 <b>' + n + '</b> / ' + m + '　·　点击场景里发光的地方';
    $('ex-sub').innerHTML = exNode.sub || '';
  }
  function exAfterDone() {
    if (Object.keys(exDone).length < exNeed || exGoShown) return;
    exGoShown = true;
    const c = curCh(), node = c.nodes[save.idx];
    if (node.after && !exAfterPlayed) {
      exAfterPlayed = true;
      playLines(node.after).then(function () { setMode('explore'); exShowGo(); });
    } else exShowGo();
  }
  function exShowGo() {
    if ($('ex-go')) return;
    const b = document.createElement('button'); b.className = 'ex-go'; b.id = 'ex-go'; b.textContent = '带上发现，继续 →';
    exBar.appendChild(b);
    b.addEventListener('click', function () { S.sfx('choose'); advanceNode(); });
  }
  function renderExplore(node) {
    exNode = node; exDone = {}; exNeed = node.need || node.spots.length; exGoShown = false; exAfterPlayed = false;
    setMode('explore'); if (node.bg) setBg(node.bg);
    $('ex-title').textContent = node.title || ''; $('ex-sub').innerHTML = node.sub || '';
    exRead.classList.remove('on');
    exBar.innerHTML = '<div class="prog" id="ex-prog"></div>';
    exSpots.innerHTML = node.spots.map(function (s, i) {
      return '<button class="hotspot" data-i="' + i + '" style="left:' + s.x + '%;top:' + s.y + '%"><span class="ring">' + (s.icon || '🔍') + '</span><span class="lb">' + esc(s.label) + '</span></button>';
    }).join('');
    exSpots.querySelectorAll('.hotspot').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        const s = node.spots[+b.dataset.i]; if (exDone[s.id]) return;
        S.sfx('click');
        openRead('调查 · ' + s.label, s.lines).then(function () {
          exDone[s.id] = true; b.classList.add('done');
          if (s.flag) save.flags[s.flag] = true;
          if (s.clue) addClue(s.clue);
          if (s.meet) [].concat(s.meet).forEach(meetChar);
          exProgress(); exAfterDone();
        });
      });
    });
    exProgress();
  }

  /* ───────── 炼金手记 ───────── */
  const CHAR_INFO = {
    lin: { n: '林昭', r: '三足屋的新主人', d: '16岁。师父失踪后，一个人守着停业的老炼金屋。手比脑子快，鼻子比手更快——闻一闻试剂，大概就知道它想干什么。' },
    sui: { n: '小燧', r: '炉心火灵 · 搭档', d: '从倒扣的烧杯里醒来的火灵。嘴贫、怕冷、爱抢话。记忆缺了一大块，只记得师父封存它那晚说的半句话："别让第七页落到霜手里。"' },
    gu: { n: '顾伯', r: '铜锈巷的老铜匠', d: '打了一辈子铜。铜像变绿那晚，他第一个发现铜绿"在长"。嘴上嫌炼金术花哨，关键时刻总会把压箱底的材料塞给你。' },
    bai: { n: '白岚', r: '净炉会的霜使', d: '追查被抹去的「回燃术」的检定官。她亲眼见过失控的炉火夺走什么，所以坚信有些火该被永远封住。冷静、守规矩，但从不撒谎。' },
    shen: { n: '沈砚', r: '林昭的师父 · 三足屋前主人', d: '失踪前把第七页从手记里撕走，只给林昭留下半句话："若炉心灭，别用你自己的……"' },
    rui: { n: '阿蕊', r: '白垩村的年轻窑工', d: '石灰窑哑了以后，她守着冷窑不肯走。' }
  };
  let nbTab = 'notes';
  function noteCard(id) {
    const r = (S.REACTIONS || []).filter(function (x) { return x.id === id; })[0]; if (!r) return '';
    return '<div class="nb-note"><div class="h"><b>' + esc(r.title) + '</b><span class="tag">亲手完成</span></div><div class="eq">' + esc(r.eq) + '</div><div class="b">' + esc(r.b) + '</div><details><summary>给高一的你（反应原理与考点）</summary><div class="a">' + esc(r.a) + '</div></details></div>';
  }
  function renderNbBody() {
    const body = $('nb-body'); if (!body) return;
    if (nbTab === 'notes') {
      if (!save.notes.length) { body.innerHTML = '<div class="nb-empty">手记的「反应」页还是空的。<br>当你在剧情里亲手完成第一个反应，它会被自动记在这里——<br>初中能看懂的说明，和留级给高一的进阶提示都在。</div>'; return; }
      body.innerHTML = save.notes.slice().reverse().map(noteCard).join('');
    } else if (nbTab === 'clues') {
      if (!save.clues.length) { body.innerHTML = '<div class="nb-empty">还没有记下任何线索。<br>在场景里多看看、多问问。</div>'; return; }
      body.innerHTML = save.clues.map(function (c) { return '<div class="nb-clue"><div class="ic">' + (c.ic || '◆') + '</div><div><b>' + esc(c.t) + '</b><p>' + esc(c.d) + '</p></div></div>'; }).join('');
    } else if (nbTab === 'chars') {
      const ids = ['lin', 'sui', 'gu', 'bai', 'shen'].filter(function (id) { return save.chars.indexOf(id) >= 0; });
      if (!ids.length) { body.innerHTML = '<div class="nb-empty">还没遇见什么人。</div>'; return; }
      body.innerHTML = '<div class="nb-chars">' + ids.map(function (id) {
        const c = CHAR_INFO[id];
        return '<div class="nb-char"><div class="ava">' + S.avatar(id) + '</div><div><b>' + esc(c.n) + '</b><span>' + esc(c.r) + '</span><p>' + esc(c.d) + '</p></div></div>';
      }).join('') + '</div>';
    } else {
      const sp = save.settings.speed == null ? 1 : save.settings.speed;
      body.innerHTML = '<div class="nb-set">' +
        '<div class="nb-row"><div class="lb">音效</div><div class="seg" data-k="sound"><button data-v="1" class="' + (save.settings.sound ? 'on' : '') + '">开</button><button data-v="0" class="' + (!save.settings.sound ? 'on' : '') + '">关</button></div></div>' +
        '<div class="nb-row"><div class="lb">文字速度</div><div class="seg" data-k="speed"><button data-v="0" class="' + (sp === 0 ? 'on' : '') + '">慢</button><button data-v="1" class="' + (sp === 1 ? 'on' : '') + '">中</button><button data-v="2" class="' + (sp === 2 ? 'on' : '') + '">快</button></div></div>' +
        '<div class="nb-row"><div class="lb">回到开头</div><button class="danger" id="nb-title">保存并回到主界面</button></div>' +
        '<div class="nb-row"><div class="lb">重新开始</div><button class="danger" id="nb-reset">抹掉存档，重新开始</button></div>' +
        '<div style="margin-top:18px;font-size:12.5px;line-height:1.9;color:rgba(246,239,226,.42)">进度会在每一步自动保存。旧版《元素炼金屋》的存档不会影响这个故事。</div>' +
        '</div>';
      body.querySelectorAll('.seg').forEach(function (seg) {
        seg.querySelectorAll('button').forEach(function (b) {
          b.addEventListener('click', function () {
            const k = seg.dataset.k, v = +b.dataset.v;
            if (k === 'sound') { save.settings.sound = !!v; tb.sound.textContent = '音效 ' + (v ? '开' : '关'); tb.sound.classList.toggle('off', !v); if (v) S.sfx('click'); }
            else save.settings.speed = v;
            persist(); seg.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
          });
        });
      });
      $('nb-title').addEventListener('click', function () { persist(); location.reload(); });
      let armed = false;
      $('nb-reset').addEventListener('click', function () {
        if (!armed) { armed = true; this.textContent = '再点一次：确定抹掉存档'; return; }
        resetAndRestart();
      });
    }
  }
  function resetAndRestart() {
    localStorage.removeItem(SAVE_KEY); save = freshSave(); persist();
    $('modal-layer').classList.remove('show'); $('modal-layer').innerHTML = '';
    setMode('boot'); $('end-layer').classList.remove('show'); $('resume-layer').classList.remove('show'); $('route-layer').classList.remove('show');
    startNew();
  }
  function openNotebook(tab) {
    if (tab) nbTab = tab;
    const ml = $('modal-layer');
    ml.innerHTML = '<div class="nb" role="dialog" aria-label="炼金手记"><div class="nb-top"><div class="mark">记</div><div class="ttl">炼金手记</div><div class="sub">反应 · 线索 · 人物 · 设置</div><button class="x" id="nb-x" aria-label="关闭">✕</button></div>' +
      '<div class="nb-tabs">' + [['notes', '反应'], ['clues', '线索'], ['chars', '人物'], ['set', '设置']].map(function (t) { return '<button class="nb-tab ' + (nbTab === t[0] ? 'on' : '') + '" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div><div class="nb-body" id="nb-body"></div></div>';
    ml.classList.add('show'); S.sfx('click');
    ml.querySelectorAll('.nb-tab').forEach(function (b) { b.addEventListener('click', function () { nbTab = b.dataset.t; ml.querySelectorAll('.nb-tab').forEach(function (x) { x.classList.toggle('on', x === b); }); renderNbBody(); S.sfx('click'); }); });
    $('nb-x').addEventListener('click', closeNotebook);
    ml.onclick = function (e) { if (e.target === ml) closeNotebook(); };
    renderNbBody();
  }
  function closeNotebook() { const ml = $('modal-layer'); ml.classList.remove('show'); ml.innerHTML = ''; ml.onclick = null; }

  /* ───────── 主界面 / 结束卡 ───────── */
  function showResume() {
    const c = curCh() || { chip: '序章', title: '烧杯里的火' };
    const rl = $('resume-layer');
    rl.innerHTML = '<div class="rs-inner"><div class="rs-logo">元素<i>炼金屋</i></div><div class="rs-sub">被 撕 去 的 第 七 页</div>' +
      '<div class="rs-tag">师父失踪的第三十七天，炉膛冷了，镇上所有的炉灯也一盏盏灭了。<br>直到一只倒扣的烧杯，自己动了一下。</div>' +
      '<div class="rs-btns"><button class="rs-big" id="rs-continue">继续故事</button><button class="rs-small" id="rs-new">新的旅程</button></div>' +
      '<div style="margin-top:16px;font-size:13px;letter-spacing:.14em;color:rgba(246,239,226,.5)">上次停在：' + esc(c.chip) + ' · ' + esc(c.title) + '</div></div>';
    rl.classList.add('show'); setBg('title'); setMode('resume');
    $('rs-continue').addEventListener('click', function () {
      S.sfx('choose'); rl.classList.remove('show');
      updateTopbar(); runNode();
    });
    $('rs-new').addEventListener('click', function () {
      S.sfx('choose'); rl.classList.remove('show'); save = freshSave(); persist(); startNew();
    });
  }
  function showEnd(node) {
    setMode('end'); setBg(node.bg || 'to_be'); tb.route.style.display = 'none';
    const el = $('end-layer');
    el.innerHTML = '<div class="end-inner"><div class="end-kicker">' + esc(node.kicker || 'CHAPTER COMPLETE') + '</div><div class="end-title">' + esc(node.title || '第一章 完') + '</div>' +
      '<div class="end-next"><div class="nk">' + esc(node.nextKicker || '下一章') + '</div><div class="nt">' + esc(node.nextTitle || '') + '</div><div class="nd">' + (node.nextDesc || '') + '</div></div>' +
      '<div class="end-btns"><button class="btn-gold" id="end-book">翻阅炼金手记</button><button class="btn-ghost" id="end-home">回到主界面</button></div>' +
      '<div class="end-note">' + esc(node.note || '') + '</div></div>';
    el.classList.add('show');
    $('end-book').addEventListener('click', function () { openNotebook('notes'); });
    $('end-home').addEventListener('click', function () { persist(); location.reload(); });
  }

  /* ───────── 节点调度 ───────── */
  function runNode() {
    hideBattleChrome(false);
    const c = curCh();
    if (!c) { setMode('boot'); return; }
    let node = c.nodes[save.idx];
    if (!node) { advanceNode(); return; }
    updateTopbar();
    if (node.t !== 'battle') tb.route.style.display = (c.route && c.route.length) ? '' : 'none';
    if (node.t === 'title') { showCard(node, function () { advanceNode(); }); }
    else if (node.t === 'route') { setMode('route'); showRoute(true); }
    else if (node.t === 'vn') {
      setMode('vn'); if (node.bg) setBg(node.bg);
      pts = [];
      playLines(node.lines, { resetStage: true }).then(function () { advanceNode(); });
    }
    else if (node.t === 'choice') { if (node.bg) setBg(node.bg); playChoice(node).then(function () { advanceNode(); }); }
    else if (node.t === 'explore') { renderExplore(node); }
    else if (node.t === 'battle') {
      setMode('battle'); tb.route.style.display = 'none';
      if (node.bg) setBg(node.bg);
      if (S.battle && S.battle.start) S.battle.start(node, function () { advanceNode(); });
    }
    else if (node.t === 'end') { showEnd(node); }
    else { advanceNode(); }
  }
  S.runNode = runNode; S.advanceNode = advanceNode;
  function hideBattleChrome(inBattle) { tb.route.style.display = inBattle ? 'none' : ''; }
  S.hideBattleChrome = hideBattleChrome;

  function startNew() {
    setMode('boot');
    const st = $('stamp');
    st.innerHTML = '<div class="st"><div class="a">元素<i>炼金屋</i></div><div class="b">被撕去的第七页 · 序章</div></div>';
    st.classList.add('on'); setBg('title');
    setTimeout(function () { st.classList.remove('on'); st.innerHTML = ''; }, 2500);
    updateTopbar();
    setTimeout(function () { runNode(); }, 1500);
  }

  /* ───────── 输入 ───────── */
  function setupInput() {
    $('vn-layer').addEventListener('click', function (e) { if (app.dataset.mode === 'vn') { S.sfx('click'); advanceVn(); } });
    $('card-layer').addEventListener('click', function () { if (cardNext) cardNext(); });
    exRead.addEventListener('click', function (e) { e.stopPropagation(); readAdvance(); });
    tb.route.addEventListener('click', function () { if (app.dataset.mode !== 'battle' && app.dataset.mode !== 'card' && app.dataset.mode !== 'resume' && app.dataset.mode !== 'end') { S.sfx('click'); showRoute(false); } });
    tb.book.addEventListener('click', function () { S.sfx('click'); openNotebook(); });
    tb.menu.addEventListener('click', function () { S.sfx('click'); openNotebook('set'); });
    tb.sound.addEventListener('click', function () { save.settings.sound = !save.settings.sound; persist(); updateTopbar(); if (save.settings.sound) S.sfx('click'); });
    document.addEventListener('keydown', function (e) {
      const mode = app.dataset.mode;
      const modal = $('modal-layer').classList.contains('show');
      if (e.key === 'Escape') { if (modal) closeNotebook(); else if (routeClose && mode !== 'route') routeClose(); return; }
      if (modal) return;
      if (e.key === ' ' || e.key === 'Enter') {
        if (mode === 'card' && cardNext) { e.preventDefault(); cardNext(); return; }
        if (mode === 'resume') { const b = $('rs-continue'); if (b) { e.preventDefault(); b.click(); } return; }
        if (mode === 'vn') { e.preventDefault(); S.sfx('click'); advanceVn(); return; }
        if (mode === 'explore' && exRead.classList.contains('on')) { e.preventDefault(); readAdvance(); return; }
        if (mode === 'route') { const b = $('rt-go') || $('rt-close'); if (b) { e.preventDefault(); b.click(); } return; }
      }
      if (mode === 'choice' && vnChoiceMode && /^[1-9]$/.test(e.key)) { const i = +e.key - 1; if (S._choicePick && i < S._choiceCount) S._choicePick(i); }
    });
  }

  /* ───────── 启动 ───────── */
  function boot() {
    setupInput();
    const had = loadSave();
    if (had && (had.idx > 0 || had.ch !== 'p')) { save = had; showResume(); }
    else { save = had || freshSave(); startNew(); }
  }
  S.state = function () { return { ch: save.ch, idx: save.idx, flags: JSON.parse(JSON.stringify(save.flags)), notes: save.notes.slice(), clues: save.clues.slice(), chars: save.chars.slice() }; };
  S.openNotebook = openNotebook;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
