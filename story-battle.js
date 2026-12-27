/* 元素炼金屋 · 实验对决引擎（剧情关卡专用：选试剂 → 选条件 → 开始反应 → 现象演出） */
(function () {
  const S = window.STORY = window.STORY || {};
  const layer = document.getElementById('battle-layer');
  const MAT = S.MAT, OPS = S.OPS;

  const BEAKER = '<svg viewBox="0 0 200 200" aria-hidden="true">' +
    '<defs><clipPath id="bkClip"><path d="M52 44 L52 156 C52 172 64 180 80 180 L120 180 C136 180 148 172 148 156 L148 44 Z"/></clipPath>' +
    '<linearGradient id="bkGlass" x1="0" x2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".14"/><stop offset=".3" stop-color="#ffffff" stop-opacity=".025"/><stop offset=".82" stop-color="#ffffff" stop-opacity=".02"/><stop offset="1" stop-color="#ffffff" stop-opacity=".12"/></linearGradient></defs>' +
    '<ellipse cx="100" cy="182" rx="62" ry="7" fill="#000" opacity=".35"/>' +
    '<path d="M52 44 L52 156 C52 172 64 180 80 180 L120 180 C136 180 148 172 148 156 L148 44 Z" fill="url(#bkGlass)"/>' +
    '<g clip-path="url(#bkClip)">' +
    '<rect class="bk-liq" x="52" y="122" width="96" height="58" style="fill:var(--liq, rgba(150,200,235,.22))"/>' +
    '<ellipse class="bk-solid" cx="100" cy="120" rx="30" ry="12" style="fill:var(--solid, #4fae86)"/>' +
    '<ellipse class="bk-solid" cx="100" cy="111" rx="19" ry="8" style="fill:var(--solid, #4fae86); filter:brightness(1.18)"/>' +
    '</g>' +
    '<path d="M52 44 L52 156 C52 172 64 180 80 180 L120 180 C136 180 148 172 148 156 L148 44" fill="none" stroke="rgba(220,240,255,.55)" stroke-width="3.2"/>' +
    '<path d="M44 44 H60 M140 44 H156" stroke="rgba(224,242,255,.7)" stroke-width="4.5" stroke-linecap="round"/>' +
    '<path d="M65 72 L65 128" stroke="#fff" opacity=".22" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M148 92 h8 M148 112 h8 M148 132 h8" stroke="rgba(220,240,255,.4)" stroke-width="2"/>' +
    '</svg>';

  const NO_RXN = ['烧杯里静悄悄的，什么也没发生。', '它们好像对彼此没什么兴趣。', '液面晃了一下，然后又归于平静。'];
  /* 未命中的专属评语必须按「实际选中的试剂」确定性取句，禁止随机抽。
     missMap 的值可以是字符串，也可以是按条件索引的对象 { ''/heat/ignite/...: '...' }。 */
  function pickMiss(p, sel, op) {
    const map = p.missMap || {};
    const resolve = function (v) {
      if (!v) return '';
      if (typeof v === 'string') return v;
      return v[op] || v[''] || v.default || '';
    };
    if (sel.length === 1) {
      const hit = resolve(map[sel[0]]);
      if (hit) return hit;
      const d = resolve(p.missDefault);
      return d || ('把' + namesOf(sel) + '倒进去了，烧杯里静悄悄的，什么也没发生。');
    }
    if (sel.length > 1) {
      const key = sel.slice().sort().join('+');
      const combo = resolve(map[key]);
      if (combo) return combo;
      const base = resolve(p.missMulti || p.missDefault);
      if (base) return base.replace('{sel}', namesOf(sel));
      return '把' + namesOf(sel) + '一起倒进去了，烧杯里静悄悄的，什么也没发生。';
    }
    const d = resolve(p.missDefault);
    return d || '烧杯里静悄悄的，什么也没发生。';
  }
  const ENDURE = { '': '常温', heat: '加热', ignite: '点燃', highT: '高温', catalyst: '催化剂' };

  let cur = null; // 当前战斗状态

  function $(id) { return layer.querySelector('#' + id); }
  function fxHTML(stage, fx, rxn) {
    const parts = stage.querySelector('.q-parts'); parts.innerHTML = '';
    const add = function (cls, style) { const i = document.createElement('i'); if (cls) i.className = cls; i.style.cssText = style; parts.appendChild(i); };
    let n = 0;
    if (fx === 'blueflame') {
      for (let k = 0; k < 8; k++) add('drop', 'left:' + (36 + Math.random() * 28) + '%;top:' + (26 + Math.random() * 10) + '%;--x:' + (Math.random() * 80 - 40).toFixed(0) + 'px;--dl:' + (k * 0.12).toFixed(2) + 's');
    } else if (fx === 'whiteglare') {
      for (let k = 0; k < 14; k++) add('', 'width:16px;height:16px;background:rgba(255,252,240,.85);box-shadow:0 0 14px #fff;--a:' + (k * 25.7) + 'deg;--d:' + (90 + Math.random() * 90).toFixed(0) + 'px;--dy:-30px;animation:sparkOut 1.1s ease-out forwards');
    } else if (fx === 'spark') {
      for (let k = 0; k < 26; k++) add('', 'width:' + (3 + Math.random() * 3).toFixed(1) + 'px;height:' + (3 + Math.random() * 3).toFixed(1) + 'px;background:#ffd36b;box-shadow:0 0 8px #ffb347;--a:' + (Math.random() * 360).toFixed(0) + 'deg;--d:' + (70 + Math.random() * 120).toFixed(0) + 'px;--dy:' + (20 + Math.random() * 30).toFixed(0) + 'px;animation-delay:' + (Math.random() * 0.18).toFixed(2) + 's');
    } else if (fx === 'dissolve') {
      for (let k = 0; k < 12; k++) add('', 'left:' + (38 + Math.random() * 24) + '%;top:' + (58 + Math.random() * 12) + '%;--x:' + (Math.random() * 36 - 18).toFixed(0) + 'px;--up:' + (-(40 + Math.random() * 44)).toFixed(0) + 'px;--dl:' + (k * 0.11).toFixed(2) + 's');
    } else if (fx === 'decompose') {
      for (let k = 0; k < 7; k++) add('drop', 'left:' + (36 + Math.random() * 28) + '%;top:' + (22 + Math.random() * 12) + '%;--x:' + (Math.random() * 60 - 30).toFixed(0) + 'px;--dl:' + (0.2 + k * 0.14).toFixed(2) + 's');
      for (let k = 0; k < 10; k++) add('gas', 'left:' + (38 + Math.random() * 24) + '%;top:' + (56 + Math.random() * 12) + '%;--x:' + (Math.random() * 34 - 17).toFixed(0) + 'px;--up:' + (-(36 + Math.random() * 40)).toFixed(0) + 'px;--dl:' + (k * 0.1).toFixed(2) + 's');
    } else if (fx === 'reduce') {
      for (let k = 0; k < 8; k++) add('drop', 'left:' + (36 + Math.random() * 28) + '%;top:' + (22 + Math.random() * 12) + '%;--x:' + (Math.random() * 60 - 30).toFixed(0) + 'px;--dl:' + (0.15 + k * 0.13).toFixed(2) + 's');
    }
    return n;
  }

  function setFoeSvg(id, st, animate) {
    const box = $('b-foesvg'); if (!box) return;
    box.innerHTML = S.foeSVG(id, st);
    const foe = $('b-foe');
    if (animate) { foe.classList.remove('enter'); void foe.offsetWidth; foe.classList.add('enter'); }
  }
  function setPips() {
    const p = cur.phase, pips = $('b-pips');
    let h = '';
    cur.node.phases.forEach(function (ph, i) { h += '<i class="' + (i < cur.pi ? 'hit' : (i === cur.pi ? 'on' : '')) + '"></i>'; });
    pips.innerHTML = h;
    $('b-phase').textContent = cur.node.phases.length > 1 ? ('阶段 ' + (cur.pi + 1) + ' / ' + cur.node.phases.length + ' · ' + (p.name || '')) : (p.name || '');
  }
  function setQuip(html, warn) {
    const q = $('b-quip'); if (!q) return;
    q.classList.toggle('warn', !!warn);
    $('b-qt').innerHTML = html;
    q.style.animation = 'none'; void q.offsetWidth; q.style.animation = 'cardIn .28s ease both';
  }
  function toast(msg, bad) {
    const t = $('b-toast'); if (!t) return;
    t.textContent = msg; t.className = 'b-toast on' + (bad ? ' bad' : '');
    clearTimeout(cur._tt); cur._tt = setTimeout(function () { t.className = 'b-toast'; }, 1900);
  }
  function banner(kicker, title, line) {
    const b = $('b-banner'); if (!b) return;
    b.innerHTML = '<div class="k">' + kicker + '</div><div class="t">' + title + '</div>' + (line ? '<div class="l">' + line + '</div>' : '');
    b.classList.remove('on'); void b.offsetWidth; b.classList.add('on');
    S.sfx('banner');
  }

  /* ───────── 阶段渲染 ───────── */
  function renderPhase(pi, first) {
    const node = cur.node, p = node.phases[pi];
    cur.pi = pi; cur.phase = p; cur.hp = p.hp || 1; cur.sel = []; cur.op = null; cur.miss = 0; cur.busy = false; cur.guideStep = p.guide ? 1 : 0;
    const stage = $('b-stage');
    stage.className = 'q-stage';
    stage.dataset.fx = '';
    stage.style.setProperty('--solid', (MAT[p.sample] && MAT[p.sample].col) || '#4fae86');
    stage.style.setProperty('--liq', p.liq || 'rgba(150,200,235,.22)');
    $('b-foesvg').innerHTML = S.foeSVG(node.foeKey, p.foeState || (node.foeStates && node.foeStates[pi]) || 'intact');
    const foe = $('b-foe'); foe.classList.remove('hit', 'enter');
    setPips();
    $('b-tag').innerHTML = '<b>待处理</b>　' + (MAT[p.sample] ? (MAT[p.sample].n + '　<em>' + MAT[p.sample].f + '　' + (p.sampleNote || MAT[p.sample].kind) + '</em>') : (p.sampleName || ''));
    $('b-fxlabel').textContent = '';
    stage.querySelector('.q-parts').innerHTML = '';
    renderControls();
    const hasMulti = node.phases.length > 1;
    if (!first || hasMulti) banner(hasMulti ? ('第 ' + (pi + 1) + ' 阶段') : '实验开始', p.name || node.foe, p.line || '');
    // 小燧开场白
    setTimeout(function () {
      if (!cur || cur.pi !== pi) return;
      if (cur.miss > 0) return; // 玩家已动手试错：别用开场白盖掉反馈
      const intro = p.intro || p.quipIntro;
      if (intro) setQuip(intro);
      if (p.guide) updateGuide(true);
    }, first ? 350 : 1150);
  }

  function renderControls() {
    const p = cur.phase;
    const hand = $('b-hand');
    hand.innerHTML = (p.hand || []).map(function (k) {
      const m = MAT[k]; if (!m) return '';
      const on = cur.sel.indexOf(k) >= 0;
      return '<button class="rcard' + (on ? ' sel' : '') + '" data-k="' + k + '" style="--c:' + m.col + '" aria-pressed="' + on + '"><span class="fm">' + m.f + '</span><span class="nm">' + m.n + '</span><span class="kd">' + m.kind + '</span></button>';
    }).join('');
    const ops = p.ops || ['', 'heat', 'ignite'];
    $('b-ops').innerHTML = ops.map(function (o) {
      const d = OPS[o] || { n: o, icon: '·' };
      return '<button class="opbtn' + (cur.op === o ? ' sel' : '') + '" data-op="' + o + '" title="' + (d.tip || '') + '"><span class="ic">' + d.icon + '</span>' + d.short + '</button>';
    }).join('') + '<button class="go-btn' + (cur.op == null ? ' wait' : '') + '" id="b-go">开始反应</button>';
  }
  function refreshSel() {
    const p = cur.phase;
    layer.querySelectorAll('.rcard').forEach(function (b) { const on = cur.sel.indexOf(b.dataset.k) >= 0; b.classList.toggle('sel', on); b.setAttribute('aria-pressed', on); });
    layer.querySelectorAll('.opbtn').forEach(function (b) { b.classList.toggle('sel', b.dataset.op === cur.op); });
    const go = $('b-go'); if (go) go.classList.toggle('wait', cur.op == null);
    layer.querySelectorAll('.cue').forEach(function (x) { x.classList.remove('cue'); });
    if (cur.guideStep && cur.phase.guide) updateGuide(false);
  }
  function updateGuide(entering) {
    const p = cur.phase, g = p.guide; if (!g) return;
    const stage = cur.guideStep;
    layer.querySelectorAll('.cue').forEach(function (x) { x.classList.remove('cue'); });
    const cardEl = layer.querySelector('.rcard[data-k="' + g.card + '"]');
    const opEl = layer.querySelector('.opbtn[data-op="' + g.op + '"]');
    const goEl = $('b-go');
    cur.guideStep = 1;
    if (cur.sel.indexOf(g.card) < 0) {
      if (cardEl) cardEl.classList.add('cue');
      if (entering || true) setQuip('<b>小燧：</b>' + (g.s1 || '先选试剂——点一下发光的卡片，把它放进烧杯。'));
    } else if (cur.op !== g.op) {
      if (opEl) opEl.classList.add('cue');
      setQuip('<b>小燧：</b>' + (g.s2 || '试剂对了。再选条件——点一下会发光的那一个。'));
    } else {
      if (goEl) goEl.classList.add('cue');
      setQuip('<b>小燧：</b>' + (g.s3 || '好，按「开始反应」——别眨眼。'));
    }
  }

  /* ───────── 判定与演出 ───────── */
  function namesOf(arr) { return arr.map(function (k) { return MAT[k] ? MAT[k].n : k; }).join(' + '); }
  function playFx(rxn) {
    const stage = $('b-stage'); const fx = rxn.fx || 'ok';
    stage.classList.remove('firing'); void stage.offsetWidth;
    stage.dataset.fx = fx; stage.classList.add('firing');
    $('b-fxlabel').textContent = rxn.title || '';
    fxHTML(stage, fx, rxn);
    if (fx === 'blueflame' || fx === 'decompose') S.sfx('flame'); else if (fx === 'whiteglare') { S.sfx('boom'); S.sfx('flame'); } else if (fx === 'spark') { S.sfx('spark'); S.sfx('flame'); } else if (fx === 'candle') S.sfx('ok'); else S.sfx('ok');
    if (fx === 'dissolve') { stage.classList.add(rxn.id === 'r_patina_h2so4' ? 'liq-blue' : 'liq-green', 'hide-solid'); }
    if (fx === 'decompose') stage.classList.add('become-black');
    if (fx === 'reduce') stage.classList.add('become-red');
    if (fx === 'candle') stage.classList.add('settled');
    if (fx === 'blueflame') stage.classList.add('liq-clear');
    if (fx === 'whiteglare' || fx === 'spark') { stage.classList.add('shake'); setTimeout(function () { stage.classList.remove('shake'); }, 560); }
  }
  function endFx(keepCandle) {
    const stage = $('b-stage');
    stage.classList.remove('firing', 'shake');
    if (keepCandle) return; // 保留烛焰
    stage.dataset.fx = '';
    stage.querySelector('.q-parts').innerHTML = '';
  }
  function resetStageBase() {
    const stage = $('b-stage'); const p = cur.phase;
    stage.className = 'q-stage';
    stage.dataset.fx = '';
    stage.style.setProperty('--solid', (MAT[p.sample] && MAT[p.sample].col) || '#4fae86');
    stage.style.setProperty('--liq', p.liq || 'rgba(150,200,235,.22)');
    stage.querySelector('.q-parts').innerHTML = '';
  }

  function targetRxn(p) {
    // 取第一个目标反应，用来做提示高亮
    const needs = p.need || [];
    for (let i = 0; i < needs.length; i++) {
      const r = (S.REACTIONS || []).filter(function (x) { return x.id === needs[i]; })[0];
      if (r) return r;
    }
    return null;
  }
  function showHint(n) {
    const p = cur.phase, hs = p.hints || [];
    const msg = hs[Math.min(n, hs.length) - 1] || '再想想，题目里一定有线索。';
    setQuip('<b>小燧：</b>' + msg);
    layer.querySelectorAll('.cue').forEach(function (x) { x.classList.remove('cue'); });
    const r = targetRxn(p);
    if (!r) return;
    if (n >= 2) {
      r.r.forEach(function (k) { if (k === p.sample) return; const el = layer.querySelector('.rcard[data-k="' + k + '"]'); if (el) el.classList.add('cue'); });
    }
    if (n >= 3) {
      const op = (r.c || [''])[0]; const oe = layer.querySelector('.opbtn[data-op="' + op + '"]'); if (oe) oe.classList.add('cue');
      if (cur.op === op) { const g = $('b-go'); if (g) g.classList.add('cue'); }
    }
  }
  function miss(kind, rxn, extraQuip) {
    cur.miss++;
    if (cur.phase.guide) {
      // 教学阶段不计数、不惩罚，只温柔提示
      cur.guideStep = 1;
      S.sfx('fail'); toast(kind === 'cond' ? '好像还差一点条件……' : '咦，没有反应。看看小燧的提示。', true);
      refreshSel();
      return;
    }
    if (kind === 'cond') { S.sfx('fail'); toast('反应物对了，条件好像不对……', true); }
    else if (kind === 'none') { S.sfx('fail'); toast('没有明显现象……', true); }
    else { S.sfx('fail'); toast('有反应，但不是现在要的那一步。', true); }
    if (extraQuip) setQuip('<b>小燧：</b>' + extraQuip, true);
    if (extraQuip && cur.miss === 1 && (cur.phase.hints || []).length) {
      // 先用针对性评语，第二次起上梯度提示
      setTimeout(function () { if (cur && !cur.busy && cur.miss === 1) { const q = $('b-qt'); if (q) q.insertAdjacentHTML('beforeend', '<br><span style="opacity:.72;color:#d9edf8">（还卡着的话，点右上角「要提示」或再试一次。）</span>'); } }, 20);
    } else {
      showHint(cur.miss);
    }
  }

  function submit() {
    if (!cur || cur.busy) return;
    const p = cur.phase;
    if (cur.guideStep && p.guide) {
      const g = p.guide;
      if (cur.sel.indexOf(g.card) < 0) { toast('先点一下发光的试剂卡片：' + (MAT[g.card] ? MAT[g.card].n : ''), true); updateGuide(false); S.sfx('fail'); return; }
      if (cur.op !== g.op) { toast('条件还没选对——点一下发光的条件。', true); updateGuide(false); S.sfx('fail'); return; }
    }
    if (cur.op == null) { toast('先选条件：在常温、加热、点燃里挑一个。', true); const o = layer.querySelector('.opbtn'); if (o) { o.classList.add('cue'); setTimeout(function () { if (o) o.classList.remove('cue'); }, 1600); } S.sfx('fail'); return; }
    const rArr = [p.sample].concat(cur.sel);
    const cArr = [cur.op];
    const rxn = S.findRxn(rArr, cArr);
    cur.busy = true;
    $('b-ctrl').classList.add('busy');
    const unlock = function () { if (!cur) return; cur.busy = false; const cc = $('b-ctrl'); if (cc) cc.classList.remove('busy'); };

    if (rxn && (p.need || []).indexOf(rxn.id) >= 0) {
      /* ── 命中 ── */
      S.sfx('click');
      playFx(rxn);
      $('b-foe').classList.add('hit');
      cur.hp--;
      setPips();
      S.addNote(rxn.id);
      setQuip('<b>小燧：</b>' + (rxn.ph + '。' + (p.hit || '')), false);
      setTimeout(function () { $('b-foe').classList.remove('hit'); }, 600);
      setTimeout(function () {
        if (!cur) return;
        if (cur.hp > 0) {
          endFx(false); resetStageBase(); unlock(); refreshSel();
          return;
        }
        // 阶段击破
        if (cur.pi >= cur.node.phases.length - 1) { victory(); return; }
        cur.busy = true; // keep locked during transition
        setTimeout(function () {
          if (!cur) return;
          const nextI = cur.pi + 1;
          renderPhase(nextI, false);
          const cc = $('b-ctrl'); if (cc) cc.classList.remove('busy');
        }, 700);
      }, 1500);
      return;
    }

    /* ── 未命中 ── */
    setTimeout(function () {
      if (!cur) return;
      if (rxn) {
        // 真实反应，但此刻不需要
        playFx(rxn);
        const sideMsg = (p.side && p.side[rxn.id]) || p.sideDefault || ('这个反应确实发生了，但不是现在要的那一步。' + (p.hintSide || ''));
        setTimeout(function () { endFx(false); setTimeout(resetStageBase, 300); }, 1000);
        miss('side', rxn, sideMsg + '（' + rxn.ph + '）');
        setTimeout(function () { unlock(); refreshSel(); }, 950);
      } else if (S.pairKnown(rArr)) {
        const condMsg = (p.condMiss && p.condMiss[rArr.slice().sort().join('+')]) || p.condMissDefault || '反应物选对了，可条件还差一点——它们现在还不肯动。';
        miss('cond', null, condMsg);
        setTimeout(function () { unlock(); refreshSel(); }, 220);
      } else {
        const msg = cur.sel.length === 0
          ? ('只是' + (OPS[cur.op] ? OPS[cur.op].n : '处理') + '了一下' + (MAT[p.sample] ? MAT[p.sample].n : '它') + '，什么也没发生。')
          : pickMiss(p, cur.sel, cur.op);
        miss('none', null, msg);
        setTimeout(function () { unlock(); refreshSel(); }, 220);
      }
    }, 260);
  }

  function victory() {
    const node = cur.node;
    $('b-vt').textContent = node.winTitle || '反应完成';
    $('b-vs').textContent = node.winSub || '';
    $('b-vic').classList.add('on');
    S.sfx('big');
    const fs = node.foeKey;
    setTimeout(function () { const box = $('b-foesvg'); if (box && fs) box.innerHTML = S.foeSVG(fs, 'done'); }, 500);
    const done = cur.done;
    setTimeout(function () { endFx(true); }, 1700);
    setTimeout(function () {
      const v = $('b-vic'); if (v) v.classList.remove('on');
      const d = done; cur = null; layer.innerHTML = '';
      if (d) d();
    }, 2400);
  }

  /* ───────── 事件委托 ───────── */
  layer.addEventListener('click', function (e) {
    if (!cur) return;
    const card = e.target.closest('.rcard');
    if (card) {
      if (cur.busy) return;
      const k = card.dataset.k, i = cur.sel.indexOf(k);
      if (i >= 0) cur.sel.splice(i, 1);
      else {
        if (cur.sel.length >= 2) { toast('一次最多加两种试剂。先点掉一个再换。'); S.sfx('fail'); return; }
        cur.sel.push(k);
      }
      S.sfx('click');
      layer.querySelectorAll('.cue').forEach(function (x) { x.classList.remove('cue'); });
      refreshSel();
      if (cur.guideStep && cur.phase.guide) updateGuide(false);
      return;
    }
    const op = e.target.closest('.opbtn');
    if (op) {
      if (cur.busy) return;
      cur.op = op.dataset.op; S.sfx('click');
      layer.querySelectorAll('.cue').forEach(function (x) { x.classList.remove('cue'); });
      refreshSel();
      if (cur.guideStep && cur.phase.guide) updateGuide(false);
      return;
    }
    if (e.target.closest('#b-go')) { S.sfx('click'); submit(); return; }
    if (e.target.closest('#b-hint')) {
      if (cur.busy) return;
      S.sfx('click'); cur.miss++; showHint(cur.miss);
      layer.querySelectorAll('.cue').forEach(function (x) { x.classList.remove('cue'); });
      const r = targetRxn(cur.phase);
      if (r) {
        if (cur.miss >= 2) r.r.forEach(function (k) { if (k !== cur.phase.sample) { const el = layer.querySelector('.rcard[data-k="' + k + '"]'); if (el) el.classList.add('cue'); } });
        if (cur.miss >= 3) { const oe = layer.querySelector('.opbtn[data-op="' + (r.c || [''])[0] + '"]'); if (oe) oe.classList.add('cue'); }
      }
      return;
    }
  });

  /* ───────── 启动 ───────── */
  S.battle = {
    start: function (node, done) {
      layer.innerHTML =
        '<div class="b-wrap">' +
        '<div class="b-head"><span class="foe-nm">' + node.foe + '</span><span class="phase-chip" id="b-phase"></span><span class="pips" id="b-pips"></span>' +
        '<span style="margin-left:auto;font-size:12.5px;letter-spacing:.14em;color:rgba(246,239,226,.55);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:38%">' + (node.sub || '') + '</span></div>' +
        '<div class="b-arena">' +
        '<div class="b-foe" id="b-foe"><div class="foe-shadow"></div><div class="foe-svg" id="b-foesvg"></div></div>' +
        '<div class="b-lab">' +
        '<div class="q-stage" id="b-stage" data-fx="">' +
        '<div class="q-sample-tag" id="b-tag"></div><div class="q-fxlabel" id="b-fxlabel"></div>' +
        '<div class="bench"></div><div class="beaker">' + BEAKER + '</div>' +
        '<div class="q-glow"></div><div class="q-flames"><i></i><i></i><i></i></div><div class="q-parts"></div><div class="q-flash"></div>' +
        '</div>' +
        '<div class="b-quip" id="b-quip"><div class="av">' + S.avatar('sui') + '</div><div class="qt" id="b-qt"></div><button class="tb-btn" id="b-hint" style="margin-left:auto;flex:none;height:32px;padding:0 10px;font-size:12.5px">要提示</button></div>' +
        '</div></div>' +
        '<div class="b-controls" id="b-ctrl">' +
        '<div class="b-panel"><div class="plabel">试剂</div><div class="b-hand" id="b-hand"></div></div>' +
        '<div class="b-panel"><div class="plabel">条件</div><div class="b-ops" id="b-ops"></div></div>' +
        '</div>' +
        '<div class="b-banner" id="b-banner"></div><div class="b-toast" id="b-toast"></div>' +
        '<div class="b-victory" id="b-vic"><div class="vcard"><div class="vt" id="b-vt"></div><div class="vs" id="b-vs"></div></div></div>' +
        '</div>';
      cur = { node: node, done: done, pi: 0, hp: 1, sel: [], op: null, miss: 0, busy: false, guideStep: 0 };
      renderPhase(0, true);
      S.sfx('banner');
    },
    /* 供测试读取 */
    info: function () { return cur ? { pi: cur.pi, hp: cur.hp, sel: cur.sel.slice(), op: cur.op, miss: cur.miss, busy: cur.busy } : null; },
    pickMiss: pickMiss
  };
})();
