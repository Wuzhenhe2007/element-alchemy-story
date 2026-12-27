/* 元素炼金屋 · 原创角色立绘（SVG）与异变体造型 —— 全部手写路径，无外部素材 */
(function () {
  const S = window.STORY = window.STORY || {};
  const uid = (function () { let n = 0; return function (p) { n++; return p + n; }; })();

  /* ───────── 通用五官 ───────── */
  function eyes(mood, lx, rx, y, o) {
    o = o || {};
    const iris = o.iris || '#6b3d16', lid = o.lid || '#2a1a14', w = o.w || 9.5, h = o.h || 6.6;
    const brow = function (x, dir) {
      let d;
      if (mood === 'angry') d = 'M' + (x - 11 * dir) + ' ' + (y - 20) + ' L' + (x + 11 * dir) + ' ' + (y - 14);
      else if (mood === 'sad') d = 'M' + (x - 11 * dir) + ' ' + (y - 14) + ' Q' + x + ' ' + (y - 19) + ' ' + (x + 11 * dir) + ' ' + (y - 21);
      else if (mood === 'shock') d = 'M' + (x - 11) + ' ' + (y - 23) + ' Q' + x + ' ' + (y - 28) + ' ' + (x + 11) + ' ' + (y - 23);
      else if (mood === 'smug') d = (dir < 0 ? 'M' + (x - 11) + ' ' + (y - 18) + ' Q' + x + ' ' + (y - 22) + ' ' + (x + 11) + ' ' + (y - 19) : 'M' + (x - 11) + ' ' + (y - 21) + ' Q' + x + ' ' + (y - 23) + ' ' + (x + 11) + ' ' + (y - 17));
      else if (o.sharp) d = 'M' + (x + 11 * dir) + ' ' + (y - 14) + ' L' + (x - 11 * dir) + ' ' + (y - 18);
      else d = 'M' + (x - 11) + ' ' + (y - 17) + ' Q' + x + ' ' + (y - 22) + ' ' + (x + 11) + ' ' + (y - 17);
      return '<path d="' + d + '" fill="none" stroke="' + lid + '" stroke-width="' + (o.bw || 3.2) + '" stroke-linecap="round"/>';
    };
    let g = brow(lx, -1) + brow(rx, 1);
    // 眼白
    if (mood === 'happy') {
      g += '<path d="M' + (lx - w) + ' ' + y + ' Q' + lx + ' ' + (y - h - 3) + ' ' + (lx + w) + ' ' + y + '" fill="none" stroke="' + lid + '" stroke-width="3.6" stroke-linecap="round"/>';
      g += '<path d="M' + (rx - w) + ' ' + y + ' Q' + rx + ' ' + (y - h - 3) + ' ' + (rx + w) + ' ' + y + '" fill="none" stroke="' + lid + '" stroke-width="3.6" stroke-linecap="round"/>';
    } else {
      const big = mood === 'shock' ? 1.25 : 1;
      [lx, rx].forEach(function (x) {
        g += '<ellipse cx="' + x + '" cy="' + y + '" rx="' + (w * big) + '" ry="' + (h * big) + '" fill="#fffaf2"/>';
        g += '<circle cx="' + x + '" cy="' + (y + 0.6) + '" r="' + (5.4 * big) + '" fill="' + iris + '"/>';
        g += '<circle cx="' + x + '" cy="' + (y + 0.8) + '" r="' + (2.7 * big) + '" fill="#1a100c"/>';
        g += '<circle cx="' + (x + 2.2) + '" cy="' + (y - 2.2) + '" r="1.8" fill="#fff"/>';
        if (mood === 'smug') g += '<path d="M' + (x - w) + ' ' + (y - 2) + ' Q' + x + ' ' + (y - h - 2) + ' ' + (x + w) + ' ' + (y - 2) + '" fill="' + (o.skin || '#f0c6a4') + '" opacity=".9"/>';
      });
    }
    return g;
  }
  function mouth(mood, x, y, o) {
    o = o || {};
    const c = o.c || '#7a3a2c', f = o.f || '#7a2a22';
    if (mood === 'happy') return '<path d="M' + (x - 11) + ' ' + (y - 2) + ' Q' + x + ' ' + (y + 10) + ' ' + (x + 11) + ' ' + (y - 2) + ' Z" fill="' + f + '" stroke="' + c + '" stroke-width="2.2" stroke-linejoin="round"/>';
    if (mood === 'shock') return '<ellipse cx="' + x + '" cy="' + (y + 2) + '" rx="6.5" ry="8" fill="' + f + '" stroke="' + c + '" stroke-width="2"/>';
    if (mood === 'angry') return '<path d="M' + (x - 10) + ' ' + (y + 4) + ' Q' + x + ' ' + (y - 3) + ' ' + (x + 10) + ' ' + (y + 4) + '" fill="none" stroke="' + c + '" stroke-width="3" stroke-linecap="round"/>';
    if (mood === 'smug') return '<path d="M' + (x - 9) + ' ' + (y + 2) + ' Q' + x + ' ' + (y + 6) + ' ' + (x + 12) + ' ' + (y - 4) + '" fill="none" stroke="' + c + '" stroke-width="3" stroke-linecap="round"/>';
    if (mood === 'sad') return '<path d="M' + (x - 9) + ' ' + (y + 4) + ' Q' + x + ' ' + (y - 3) + ' ' + (x + 9) + ' ' + (y + 4) + '" fill="none" stroke="' + c + '" stroke-width="2.8" stroke-linecap="round"/>';
    return '<path d="M' + (x - 8) + ' ' + y + ' Q' + x + ' ' + (y + 5) + ' ' + (x + 8) + ' ' + y + '" fill="none" stroke="' + c + '" stroke-width="2.8" stroke-linecap="round"/>';
  }

  /* ───────── 小燧（炉心火灵） ───────── */
  function sui(mood) {
    const gid = uid('sg');
    let ey, mo;
    if (mood === 'happy') {
      ey = '<path d="M100 190 Q111 176 122 190" fill="none" stroke="#3a1408" stroke-width="4.5" stroke-linecap="round"/><path d="M142 190 Q153 176 164 190" fill="none" stroke="#3a1408" stroke-width="4.5" stroke-linecap="round"/>';
    } else if (mood === 'shock') {
      ey = '<ellipse cx="111" cy="187" rx="11" ry="13" fill="#fff8ea"/><circle cx="112" cy="189" r="6" fill="#3a1608"/><circle cx="114" cy="186" r="2" fill="#fff"/><ellipse cx="153" cy="187" rx="11" ry="13" fill="#fff8ea"/><circle cx="154" cy="189" r="6" fill="#3a1608"/><circle cx="156" cy="186" r="2" fill="#fff"/>';
    } else if (mood === 'smug') {
      ey = '<path d="M98 186 Q111 177 123 185" fill="none" stroke="#3a1408" stroke-width="5" stroke-linecap="round"/><ellipse cx="153" cy="186" rx="10" ry="9" fill="#fff8ea"/><circle cx="154" cy="187" r="5" fill="#3a1608"/><circle cx="156" cy="184" r="2" fill="#fff"/>';
    } else if (mood === 'angry') {
      ey = '<path d="M98 178 L122 186" stroke="#3a1408" stroke-width="4" stroke-linecap="round"/><path d="M166 178 L142 186" stroke="#3a1408" stroke-width="4" stroke-linecap="round"/><ellipse cx="111" cy="190" rx="9" ry="8" fill="#fff8ea"/><circle cx="112" cy="191" r="4.8" fill="#3a1608"/><ellipse cx="153" cy="190" rx="9" ry="8" fill="#fff8ea"/><circle cx="154" cy="191" r="4.8" fill="#3a1608"/>';
    } else if (mood === 'sad') {
      ey = '<ellipse cx="111" cy="190" rx="9" ry="9" fill="#fff8ea"/><circle cx="111" cy="192" r="5" fill="#3a1608"/><circle cx="113" cy="189" r="2" fill="#fff"/><ellipse cx="153" cy="190" rx="9" ry="9" fill="#fff8ea"/><circle cx="153" cy="192" r="5" fill="#3a1608"/><circle cx="155" cy="189" r="2" fill="#fff"/><path d="M98 180 Q110 172 122 178" fill="none" stroke="#3a1408" stroke-width="3.4" stroke-linecap="round"/><path d="M166 180 Q154 172 142 178" fill="none" stroke="#3a1408" stroke-width="3.4" stroke-linecap="round"/>';
    } else {
      ey = '<ellipse cx="111" cy="187" rx="10" ry="11" fill="#fff8ea"/><circle cx="112" cy="189" r="5.4" fill="#3a1608"/><circle cx="114" cy="186" r="2" fill="#fff"/><ellipse cx="153" cy="187" rx="10" ry="11" fill="#fff8ea"/><circle cx="154" cy="189" r="5.4" fill="#3a1608"/><circle cx="156" cy="186" r="2" fill="#fff"/>';
    }
    if (mood === 'happy') mo = '<path d="M120 205 Q132 222 144 205 Q132 211 120 205Z" fill="#7a2412" stroke="#3a1408" stroke-width="2.6" stroke-linejoin="round"/>';
    else if (mood === 'shock') mo = '<ellipse cx="132" cy="209" rx="6" ry="7.5" fill="#7a2412" stroke="#3a1408" stroke-width="2.4"/>';
    else if (mood === 'angry') mo = '<path d="M121 213 Q132 204 143 213" fill="none" stroke="#3a1408" stroke-width="3.4" stroke-linecap="round"/>';
    else if (mood === 'smug') mo = '<path d="M120 208 Q134 216 146 203" fill="none" stroke="#3a1408" stroke-width="3.4" stroke-linecap="round"/>';
    else if (mood === 'sad') mo = '<path d="M122 212 Q132 205 142 212" fill="none" stroke="#3a1408" stroke-width="3.2" stroke-linecap="round"/>';
    else mo = '<path d="M122 207 Q132 214 142 207" fill="none" stroke="#3a1408" stroke-width="3.2" stroke-linecap="round"/>';
    return '<svg viewBox="0 0 260 330" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="小燧">' +
      '<defs>' +
      '<radialGradient id="' + gid + 'a" cx="50%" cy="68%" r="62%"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".42" stop-color="#ffab3d"/><stop offset="1" stop-color="#e0461b"/></radialGradient>' +
      '<linearGradient id="' + gid + 'b" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff8a2a"/><stop offset="1" stop-color="#ffd866"/></linearGradient>' +
      '<radialGradient id="' + gid + 'c" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#8fe6ff" stop-opacity=".95"/><stop offset="1" stop-color="#8fe6ff" stop-opacity="0"/></radialGradient>' +
      '</defs>' +
      '<g>' +
      '<circle cx="46" cy="128" r="7" fill="#ffb347" opacity=".75"/><circle cx="214" cy="104" r="5" fill="#ffd27a" opacity=".7"/><circle cx="222" cy="176" r="4" fill="#ff8a2a" opacity=".7"/><circle cx="38" cy="196" r="4.5" fill="#ff9a3c" opacity=".65"/>' +
      '<path d="M132 22 C150 78 208 104 208 180 C208 240 176 282 132 282 C88 282 56 240 56 180 C56 134 84 106 96 70 C106 96 120 92 132 22Z" fill="url(#' + gid + 'a)"/>' +
      '<path d="M132 22 C140 52 124 66 112 88 C100 106 90 94 96 70 C112 78 122 56 132 22Z" fill="#ffd25e" opacity=".92"/>' +
      '<path d="M132 112 C152 142 178 158 178 200 C178 238 158 262 132 262 C106 262 86 238 86 200 C86 170 106 152 118 128 C122 144 128 140 132 112Z" fill="url(#' + gid + 'b)" opacity=".96"/>' +
      '<circle cx="132" cy="140" r="30" fill="url(#' + gid + 'c)"/>' +
      '<path d="M132 126 L140 140 L132 154 L124 140Z" fill="#bff2ff" opacity=".95"/><path d="M132 131 L136 140 L132 149 L128 140Z" fill="#fff"/>' +
      ey + mo +
      '<path d="M64 250 C54 262 46 276 44 292" stroke="#ff8a2a" stroke-width="9" fill="none" stroke-linecap="round" opacity=".55"/>' +
      '<path d="M200 250 C210 262 216 274 218 290" stroke="#ff8a2a" stroke-width="9" fill="none" stroke-linecap="round" opacity=".55"/>' +
      '</g></svg>';
  }

  /* ───────── 林昭 ───────── */
  function lin(mood) {
    return '<svg viewBox="0 0 260 330" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="林昭">' +
      '<defs><linearGradient id="linCoat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#77543f"/><stop offset="1" stop-color="#4a3226"/></linearGradient>' +
      '<linearGradient id="linScarf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a8f7d"/><stop offset="1" stop-color="#1f5a50"/></linearGradient></defs>' +
      /* 围巾尾 */
      '<path d="M150 190 C176 200 190 236 186 282 L160 286 C164 246 154 218 138 204Z" fill="#1c5349"/>' +
      /* 身体外套 */
      '<path d="M30 330 C34 268 66 222 104 206 L156 206 C196 222 228 268 232 330 Z" fill="url(#linCoat)"/>' +
      /* 衬衫领 */
      '<path d="M104 202 L130 232 L156 202 L148 192 L130 210 L112 192Z" fill="#efe2c8"/>' +
      /* 围裙 */
      '<path d="M94 330 L100 236 C110 226 122 222 130 222 C140 222 152 226 162 236 L168 330Z" fill="#8a5c38"/>' +
      '<path d="M100 238 L92 196 M162 238 L170 196" stroke="#6f4728" stroke-width="7" stroke-linecap="round"/>' +
      '<rect x="112" y="266" width="38" height="30" rx="4" fill="#6f4728" opacity=".8"/><path d="M120 276 h22 M120 284 h16" stroke="#d8b58a" stroke-width="2" opacity=".6"/>' +
      /* 围巾 */
      '<path d="M92 180 C104 198 156 198 168 180 C176 194 170 208 152 216 C138 222 122 222 108 216 C90 208 84 194 92 180Z" fill="url(#linScarf)"/>' +
      '<path d="M120 210 C136 224 158 224 170 210 L174 232 C156 240 134 238 122 230Z" fill="#2c7a6c"/>' +
      /* 护目镜（挂在脖子） */
      '<path d="M106 196 C120 208 140 208 154 196" fill="none" stroke="#2a2018" stroke-width="5"/>' +
      '<circle cx="116" cy="220" r="11" fill="#2d4c56" stroke="#c9a25a" stroke-width="3"/><circle cx="144" cy="220" r="11" fill="#2d4c56" stroke="#c9a25a" stroke-width="3"/>' +
      '<path d="M128 219 h4" stroke="#c9a25a" stroke-width="4"/>' +
      /* 脖子 */
      '<path d="M114 148 L146 148 L148 184 L112 184Z" fill="#e2b391"/>' +
      '<path d="M114 156 C124 166 136 166 146 156 L148 184 L112 184Z" fill="#d6a381" opacity=".7"/>' +
      /* 后发 */
      '<path d="M80 128 C66 78 96 36 132 36 C168 36 194 76 180 130 C178 108 172 94 162 86 C140 72 112 74 96 90 C88 100 84 114 80 128Z" fill="#33241f"/>' +
      /* 耳朵 */
      '<ellipse cx="88" cy="120" rx="8" ry="12" fill="#eec09e"/><ellipse cx="172" cy="120" rx="8" ry="12" fill="#eec09e"/>' +
      /* 脸 */
      '<path d="M92 96 C92 62 108 50 130 50 C152 50 168 62 168 96 C168 132 152 162 130 164 C108 162 92 132 92 96Z" fill="#f4cba9"/>' +
      '<path d="M152 140 C158 130 164 114 166 96 C166 128 152 158 132 162 C142 158 148 150 152 140Z" fill="#e7b694" opacity=".8"/>' +
      /* 腮红 */
      '<ellipse cx="103" cy="133" rx="6" ry="2.6" fill="#f09a7a" opacity=".14"/><ellipse cx="157" cy="133" rx="6" ry="2.6" fill="#f09a7a" opacity=".14"/>' +
      /* 刘海 */
      '<path d="M90 102 C92 74 110 54 132 54 C154 54 172 76 170 104 C164 90 158 84 150 80 L146 94 L138 78 L128 96 L122 80 L110 98 L104 84 C98 88 93 94 90 102Z" fill="#42302a"/>' +
      '<path d="M126 40 C114 20 142 10 148 28 C140 24 134 30 138 42Z" fill="#42302a"/>' +
      '<path d="M100 76 C108 62 122 54 138 54" fill="none" stroke="#5c453c" stroke-width="4" opacity=".6" stroke-linecap="round"/>' +
      '<path d="M91 100 L82 110 L93 114Z" fill="#3a2922"/><path d="M169 100 L178 110 L167 114Z" fill="#3a2922"/>' +
      '<path d="M96 158 L104 176 L112 160Z" fill="#3a2922" opacity=".0"/>' +
      eyes(mood, 112, 148, 114, { iris: '#7a4418', skin: '#f4cba9', w: 9.2, h: 5.4, sharp: true, bw: 4.2 }) +
      '<path d="M130 124 l-2 8 4 2" fill="none" stroke="#c98f6c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      mouth(mood === 'smile' ? 'normal' : mood, 130, 142, { c: '#8a4a34', f: '#7a2e22' }) +
      '</svg>';
  }

  /* ───────── 白岚 ───────── */
  function bai(mood) {
    return '<svg viewBox="0 0 260 330" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="白岚">' +
      '<defs><linearGradient id="baiCoat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b496e"/><stop offset="1" stop-color="#152538"/></linearGradient>' +
      '<linearGradient id="baiHair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f9fd"/><stop offset="1" stop-color="#bfd4e4"/></linearGradient></defs>' +
      /* 后发（短发） */
      '<path d="M78 150 C62 84 94 40 132 40 C172 40 200 84 182 152 C180 162 172 168 166 170 L108 174 C94 172 84 164 78 150Z" fill="#a9c1d3"/>' +
      /* 身体大衣 */
      '<path d="M26 330 C32 262 68 214 106 198 L154 198 C194 214 228 262 234 330 Z" fill="url(#baiCoat)"/>' +
      /* 高领 */
      '<path d="M100 206 L92 160 L116 172 L130 186 L144 172 L168 160 L160 206 C144 218 116 218 100 206Z" fill="#1c3350"/>' +
      '<path d="M92 160 L116 172 L130 186 L144 172 L168 160" fill="none" stroke="#9fd8f0" stroke-width="3.2" stroke-linejoin="round"/>' +
      /* 银扣与霜纹 */
      '<path d="M130 190 L130 330" stroke="#3f6288" stroke-width="3"/>' +
      '<circle cx="130" cy="228" r="6" fill="#dbeaf5" stroke="#8fbcd8" stroke-width="2"/><circle cx="130" cy="262" r="6" fill="#dbeaf5" stroke="#8fbcd8" stroke-width="2"/>' +
      '<path d="M106 250 l9 -14 9 14 -9 14z M146 250 l9 -14 9 14 -9 14z" fill="none" stroke="#8fd3f4" stroke-width="2.4" opacity=".85"/>' +
      /* 围巾/披肩一角 */
      '<path d="M184 214 C206 240 214 274 210 322 L188 322 C192 284 182 250 166 226Z" fill="#5f97b8"/>' +
      /* 脖子 */
      '<path d="M116 148 L144 148 L146 178 L114 178Z" fill="#e7c3ae"/>' +
      /* 耳 */
      '<ellipse cx="92" cy="118" rx="6" ry="10" fill="#efcdb9"/><ellipse cx="168" cy="118" rx="6" ry="10" fill="#efcdb9"/>' +
      '<circle cx="92" cy="130" r="3.4" fill="#8fd3f4"/>' +
      /* 脸 */
      '<path d="M94 96 C94 62 110 50 130 50 C150 50 166 62 166 96 C166 130 152 158 130 162 C108 158 94 130 94 96Z" fill="#f4d7c5"/>' +
      /* 侧发（右长刘海） */
      '<path d="M90 104 C92 72 112 52 134 52 C158 52 174 78 170 108 C166 92 158 82 148 76 C142 96 126 108 104 112 C98 110 94 108 90 104Z" fill="url(#baiHair)"/>' +
      '<path d="M102 100 C104 136 106 156 116 172 C104 162 94 140 92 110Z" fill="#dbe9f3"/>' +
      '<path d="M156 74 C168 86 172 104 170 126 C174 104 168 84 156 74Z" fill="#c6d9e8"/>' +
      /* 眉间碎发 */
      '<path d="M126 52 C118 40 140 34 146 48 C140 46 136 50 138 56Z" fill="#eef5fa"/>' +
      /* 淡腮红 */
      '<ellipse cx="108" cy="130" rx="7" ry="3.4" fill="#e79a9a" opacity=".3"/><ellipse cx="152" cy="130" rx="7" ry="3.4" fill="#e79a9a" opacity=".3"/>' +
      eyes(mood, 113, 147, 114, { iris: '#3f8fc0', skin: '#f4d7c5', lid: '#3a4a5c', w: 9, h: 6.2 }) +
      '<path d="M130 122 l-1.5 9 3 1.5" fill="none" stroke="#cf9d8c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
      mouth(mood, 130, 142, { c: '#a45a62', f: '#8a3a44' }) +
      '</svg>';
  }

  /* ───────── 顾伯（老铜匠） ───────── */
  function gu(mood) {
    return '<svg viewBox="0 0 260 330" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="顾伯">' +
      '<defs><linearGradient id="guApron" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5631"/><stop offset="1" stop-color="#5c361d"/></linearGradient></defs>' +
      /* 肩与身体（宽厚） */
      '<path d="M14 330 C18 266 58 218 100 206 L160 206 C204 218 242 266 246 330Z" fill="#a8946f"/>' +
      '<path d="M70 330 L78 238 C92 226 108 222 122 222 L138 222 C152 222 168 226 182 238 L190 330Z" fill="url(#guApron)"/>' +
      '<path d="M80 240 L68 200 M180 240 L192 200" stroke="#573620" stroke-width="9" stroke-linecap="round"/>' +
      '<rect x="106" y="270" width="48" height="34" rx="4" fill="#573620" opacity=".85"/><path d="M116 282 h28 M116 291 h20" stroke="#e0c092" stroke-width="2.4" opacity=".55"/>' +
      /* 脖子 */
      '<path d="M110 146 L150 146 L154 186 L106 186Z" fill="#d8a67f"/>' +
      /* 衣领 */
      '<path d="M96 206 L130 222 L164 206 L170 222 L130 240 L90 222Z" fill="#8f7c5a"/>' +
      /* 耳朵 */
      '<ellipse cx="82" cy="122" rx="9" ry="13" fill="#d8a67f"/><ellipse cx="178" cy="122" rx="9" ry="13" fill="#d8a67f"/>' +
      /* 脸 */
      '<path d="M84 100 C84 62 104 48 130 48 C156 48 176 62 176 100 C176 138 158 168 130 170 C102 168 84 138 84 100Z" fill="#e6b58d"/>' +
      '<path d="M84 100 C84 134 100 160 126 168 C104 158 92 132 92 96Z" fill="#d6a179" opacity=".7"/>' +
      /* 鬓角灰发 */
      '<path d="M82 108 C74 84 86 62 104 52 L108 64 C96 74 92 90 92 110Z" fill="#b9bec6"/><path d="M178 108 C186 84 174 62 156 52 L152 64 C164 74 168 90 168 110Z" fill="#b9bec6"/>' +
      /* 帽子 */
      '<path d="M78 76 C78 44 106 30 134 30 C164 30 188 48 186 76 C170 62 98 60 78 76Z" fill="#5c4a3a"/>' +
      '<path d="M72 78 C96 66 168 64 192 78 C186 88 156 80 132 80 C106 80 82 88 72 78Z" fill="#46372a"/>' +
      /* 浓眉 */
      '<path d="M96 104 Q112 94 126 102" fill="none" stroke="#aeb4bc" stroke-width="7" stroke-linecap="round"/><path d="M164 104 Q148 94 134 102" fill="none" stroke="#aeb4bc" stroke-width="7" stroke-linecap="round"/>' +
      /* 眼睛（藏在眉毛下，略小） */
      (mood === 'happy'
        ? '<path d="M102 122 Q112 112 122 122" fill="none" stroke="#3a2a20" stroke-width="3.8" stroke-linecap="round"/><path d="M138 122 Q148 112 158 122" fill="none" stroke="#3a2a20" stroke-width="3.8" stroke-linecap="round"/>'
        : '<ellipse cx="112" cy="121" rx="8" ry="6" fill="#fffaf2"/><circle cx="112" cy="122" r="4.4" fill="#4a3424"/><circle cx="114" cy="120" r="1.6" fill="#fff"/><ellipse cx="148" cy="121" rx="8" ry="6" fill="#fffaf2"/><circle cx="148" cy="122" r="4.4" fill="#4a3424"/><circle cx="150" cy="120" r="1.6" fill="#fff"/>') +
      /* 鼻 */
      '<path d="M130 122 C126 132 124 138 130 140 C136 138 134 132 130 122Z" fill="#d99a76" opacity=".8"/>' +
      /* 八字胡 */
      '<path d="M108 150 C118 140 142 140 152 150 C144 156 136 152 130 150 C124 152 116 156 108 150Z" fill="#c6ccd4"/>' +
      mouth(mood, 130, 156, { c: '#7a4a34', f: '#6a3226' }) +
      /* 胡茬/皱纹 */
      '<path d="M100 136 Q96 142 98 148 M160 136 Q164 142 162 148" fill="none" stroke="#c8946f" stroke-width="2" opacity=".6" stroke-linecap="round"/>' +
      '</svg>';
  }

  /* ───────── 沈砚（师父 · 记忆剪影） ───────── */
  function shen() {
    return '<svg viewBox="0 0 260 330" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="沈砚">' +
      '<defs><radialGradient id="shenGlow" cx="50%" cy="42%" r="52%"><stop offset="0" stop-color="#ffb866" stop-opacity=".55"/><stop offset="1" stop-color="#ffb866" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="shenRobe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2420"/><stop offset="1" stop-color="#1a0f0d"/></linearGradient></defs>' +
      '<circle cx="130" cy="150" r="130" fill="url(#shenGlow)"/>' +
      '<path d="M24 330 C30 260 66 214 104 200 L156 200 C196 214 232 260 238 330Z" fill="url(#shenRobe)"/>' +
      '<path d="M104 200 L130 252 L156 200 L150 190 L130 220 L110 190Z" fill="#2a1a16"/>' +
      /* 围巾/长袍领缘受光 */
      '<path d="M104 200 C116 214 144 214 156 200" fill="none" stroke="#e0994f" stroke-width="3" opacity=".75"/>' +
      '<path d="M30 318 C40 262 70 222 102 206" fill="none" stroke="#c97d3e" stroke-width="3" opacity=".5"/>' +
      /* 头（侧背影，戴宽檐帽） */
      '<path d="M108 150 L108 192 C116 200 144 200 152 192 L152 150Z" fill="#1c1210"/>' +
      '<ellipse cx="130" cy="126" rx="38" ry="42" fill="#1e1310"/>' +
      '<path d="M62 112 C86 96 174 96 198 112 C188 122 160 114 130 114 C100 114 74 124 62 112Z" fill="#140d0b"/>' +
      '<path d="M96 104 C96 72 112 58 130 58 C148 58 164 72 164 104 C150 94 110 94 96 104Z" fill="#1a100e"/>' +
      '<path d="M164 70 C176 88 178 112 172 140" fill="none" stroke="#e0994f" stroke-width="3" opacity=".7" stroke-linecap="round"/>' +
      /* 手记的微光 */
      '<rect x="152" y="236" width="44" height="56" rx="3" fill="#2e1d16" stroke="#f2a93b" stroke-width="2.4" transform="rotate(8 174 264)"/>' +
      '<path d="M162 252 l24 3 M160 262 l24 3 M158 272 l16 2" stroke="#f2c686" stroke-width="2.6" opacity=".75" transform="rotate(8 174 264)"/>' +
      '</svg>';
  }

  const DEF = { lin: lin, sui: sui, bai: bai, gu: gu, shen: shen };
  S.portrait = function (id, mood) { const f = DEF[id]; return f ? f(mood || 'normal') : ''; };
  S.avatar = function (id) {
    const inner = (S.portrait(id, 'normal') || '').replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    let vb = '74 34 112 112';
    if (id === 'sui') vb = '62 34 140 140';
    if (id === 'gu') vb = '70 30 120 120';
    if (id === 'shen') vb = '70 40 120 120';
    return '<svg viewBox="' + vb + '" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>';
  };

  /* ───────── 异变体（战斗舞台） ───────── */
  const FOES = {
    vine: function (st) {
      const dead = st === 'done';
      const o = dead ? .35 : 1;
      let vines = '';
      const pts = [[78, 250, 30, 300, -20, 190], [190, 262, 20, 310, 20, 180], [132, 210, -14, 300, 0, 150], [96, 200, 40, 250, 10, 120], [176, 196, -40, 250, -10, 126]];
      pts.forEach(function (p, i) {
        vines += '<path d="M' + p[0] + ' ' + p[1] + ' C' + (p[0] + p[2]) + ' ' + (p[1] - 60) + ' ' + (p[0] + p[4]) + ' ' + (p[1] - 110) + ' ' + (p[0] + p[4] * 1.4) + ' ' + (p[1] - 190) + '" fill="none" stroke="' + (i % 2 ? '#3d6b52' : '#2f5743') + '" stroke-width="15" stroke-linecap="round" opacity="' + o + '"/>';
        vines += '<path d="M' + p[0] + ' ' + p[1] + ' C' + (p[0] + p[2]) + ' ' + (p[1] - 60) + ' ' + (p[0] + p[4]) + ' ' + (p[1] - 110) + ' ' + (p[0] + p[4] * 1.4) + ' ' + (p[1] - 190) + '" fill="none" stroke="#7fd0a8" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 26" opacity="' + (dead ? .2 : .85) + '"/>';
      });
      let patches = '';
      [[92, 186], [168, 204], [130, 150], [112, 232], [152, 168], [82, 232], [182, 236]].forEach(function (c, i) {
        patches += '<path d="M' + c[0] + ' ' + (c[1] - 12) + ' l12 12 -12 12 -12 -12z" fill="' + (dead ? '#5b7a6c' : '#63c79c') + '" stroke="#2c5a48" stroke-width="2" opacity="' + (dead ? .3 : .95) + '"/>';
      });
      return '<svg viewBox="0 0 280 320" xmlns="http://www.w3.org/2000/svg">' +
        '<ellipse cx="140" cy="300" rx="76" ry="12" fill="#000" opacity=".28"/>' +
        '<g' + (dead ? ' transform="translate(0 18) scale(1 .92)"' : '') + '>' +
        vines + patches +
        (dead ? '' : '<path d="M126 128 C118 112 138 100 144 116 C138 112 134 118 138 126Z" fill="#8fe6c0"/>') +
        '</g></svg>';
    },
    grate: function (st) {
      const dead = st === 'done';
      let bars = '';
      for (let i = 0; i < 6; i++) bars += '<rect x="' + (52 + i * 30) + '" y="60" width="12" height="210" rx="5" fill="' + (i === 2 && dead ? '#6b4a36' : '#3a4250') + '"/>';
      const vines = '<path d="M44 250 C90 214 122 262 164 226 C196 198 222 232 238 214" fill="none" stroke="#3d6b52" stroke-width="12" stroke-linecap="round"/><path d="M50 198 C96 222 140 180 186 214 C208 230 226 206 238 196" fill="none" stroke="#2f5743" stroke-width="9" stroke-linecap="round"/>';
      return '<svg viewBox="0 0 280 320" xmlns="http://www.w3.org/2000/svg">' +
        '<ellipse cx="140" cy="296" rx="110" ry="13" fill="#000" opacity=".3"/>' +
        '<path d="M30 290 L30 40 C30 26 42 18 56 18 L224 18 C238 18 250 26 250 40 L250 290Z" fill="#12161f" stroke="#2a3140" stroke-width="5"/>' +
        '<path d="M48 282 L48 46 C48 38 54 34 62 34 L218 34 C226 34 232 38 232 46 L232 282Z" fill="#0a0d14"/>' +
        bars +
        '<rect x="34" y="92" width="212" height="14" rx="4" fill="#2c3340"/><rect x="34" y="214" width="212" height="14" rx="4" fill="#2c3340"/>' +
        vines +
        (dead
          ? '<path d="M118 150 L160 196 M160 150 L118 196" stroke="#ffb24a" stroke-width="9" stroke-linecap="round"/><circle cx="140" cy="172" r="26" fill="#ffb24a" opacity=".35"/>'
          : '<rect x="124" y="160" width="34" height="30" rx="4" fill="#8a6a3a" stroke="#e0b86a" stroke-width="3"/><circle cx="141" cy="174" r="5" fill="#2a1e10"/>') +
        '</svg>';
    },
    brood: function (st) {
      // st: '0' 铜绿外壳, '1' 氧化铜黑核, 'done'
      const isBlack = st === '1' || st === 'done';
      const outerOp = isBlack ? .2 : 1;
      return '<svg viewBox="0 0 360 380" xmlns="http://www.w3.org/2000/svg">' +
        '<defs><radialGradient id="brdHeart" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#ffd27a"/><stop offset=".5" stop-color="#ff8a3a"/><stop offset="1" stop-color="#a02f1c"/></radialGradient>' +
        '<radialGradient id="brdGreen" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#a6ecc8"/><stop offset=".55" stop-color="#4fae86"/><stop offset="1" stop-color="#1f5a48"/></radialGradient></defs>' +
        '<ellipse cx="180" cy="352" rx="120" ry="16" fill="#000" opacity=".32"/>' +
        /* 根系 */
        '<g fill="none" stroke="#2c5744" stroke-linecap="round">' +
        '<path d="M84 300 C50 320 40 342 30 356" stroke-width="14"/><path d="M276 300 C310 320 322 340 332 356" stroke-width="14"/>' +
        '<path d="M120 318 C104 336 96 344 88 356" stroke-width="10"/><path d="M240 318 C256 336 266 344 274 356" stroke-width="10"/>' +
        '<path d="M180 322 L180 358" stroke-width="12"/>' +
        '</g>' +
        /* 外圈铜绿壳（可剥落） */
        '<g opacity="' + outerOp + '" style="transition:opacity .6s">' +
        '<path d="M180 46 C236 46 286 96 286 168 C286 232 246 300 180 314 C114 300 74 232 74 168 C74 96 124 46 180 46Z" fill="url(#brdGreen)" stroke="#1f4f3d" stroke-width="5"/>' +
        '<path d="M110 130 C126 96 154 74 184 68" fill="none" stroke="#c9f5dd" stroke-width="8" stroke-linecap="round" opacity=".5"/>' +
        '<path d="M96 214 C104 244 122 270 148 288" fill="none" stroke="#2a6a54" stroke-width="8" stroke-linecap="round" opacity=".7"/>' +
        '<path d="M112 152 l14 14 -14 14 -14 -14z M232 120 l12 12 -12 12 -12 -12z M252 196 l12 12 -12 12 -12 -12z M124 236 l12 12 -12 12 -12 -12z" fill="#8fe6c0" stroke="#236450" stroke-width="2.5"/>' +
        '</g>' +
        /* 内芯 */
        (isBlack
          ? '<path d="M180 86 C226 86 262 124 262 178 C262 234 232 284 180 296 C128 284 98 234 98 178 C98 124 134 86 180 86Z" fill="' + (st === 'done' ? '#c4552c' : '#1b1b24') + '"/>' +
            (st === 'done' ? '<path d="M132 150 C150 128 182 122 206 136" fill="none" stroke="#ffb08a" stroke-width="7" stroke-linecap="round" opacity=".55"/>' : '<path d="M130 148 C150 124 190 118 218 140" fill="none" stroke="#5a5a70" stroke-width="7" stroke-linecap="round" opacity=".7"/><path d="M118 210 C140 236 190 250 226 230" fill="none" stroke="#4a4a60" stroke-width="6" stroke-linecap="round" opacity=".6"/>')
          : '<path d="M180 112 C214 112 240 140 240 180 C240 222 216 258 180 268 C144 258 120 222 120 180 C120 140 146 112 180 112Z" fill="url(#brdHeart)" opacity=".92"/>' +
            '<path d="M180 142 C172 154 166 164 166 176 C166 190 172 202 180 204 C188 202 194 190 194 176 C194 164 188 154 180 142Z" fill="#fff0c4" opacity=".8"/>') +
        /* 顶部卷须 */
        '<g' + (st === 'done' ? ' opacity=".25"' : '') + '>' +
        '<path d="M180 46 C170 24 188 10 200 22 C190 22 186 30 190 40" fill="none" stroke="#3d6b52" stroke-width="9" stroke-linecap="round"/>' +
        '<path d="M122 78 C102 58 108 36 126 38 C116 46 116 58 130 68" fill="none" stroke="#3d6b52" stroke-width="8" stroke-linecap="round"/>' +
        '<path d="M238 78 C258 58 252 36 234 38 C244 46 244 58 230 68" fill="none" stroke="#3d6b52" stroke-width="8" stroke-linecap="round"/>' +
        '</g>' +
        '</svg>';
    },
    guardian: function (st) {
      // st: '0' 霜雾护罩, '1' 冰封炉心, '2' 长明, 'done' 全亮
      const frost = st === '0' || st === '1';
      const warm = st === '2' || st === 'done';
      const coreFill = warm ? '#ffb347' : (st === '1' ? '#7fc8ee' : '#89d6f2');
      return '<svg viewBox="0 0 360 430" xmlns="http://www.w3.org/2000/svg">' +
        '<defs><linearGradient id="gdBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8c7a5e"/><stop offset=".45" stop-color="#5d6b62"/><stop offset="1" stop-color="#3c4a44"/></linearGradient>' +
        '<radialGradient id="gdCore" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff8dc"/><stop offset=".45" stop-color="' + coreFill + '"/><stop offset="1" stop-color="' + coreFill + '" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="gdFrost" cx="50%" cy="46%" r="52%"><stop offset="0" stop-color="#dff4ff" stop-opacity=".55"/><stop offset="1" stop-color="#dff4ff" stop-opacity="0"/></radialGradient></defs>' +
        '<ellipse cx="180" cy="408" rx="132" ry="18" fill="#000" opacity=".35"/>' +
        (st === '0' ? '<circle cx="180" cy="200" r="180" fill="url(#gdFrost)"/>' : '') +
        /* 披风轮廓 */
        '<path d="M64 404 C64 320 92 250 132 232 L228 232 C268 250 296 320 296 404Z" fill="#3a3630"/>' +
        /* 躯干铠甲 */
        '<path d="M104 404 L112 244 C136 226 224 226 248 244 L256 404Z" fill="url(#gdBody)" stroke="#2c342f" stroke-width="5"/>' +
        /* 肩甲 */
        '<path d="M58 262 C64 228 96 210 128 226 L122 268 C100 262 78 274 66 294Z" fill="#6f6652" stroke="#2c342f" stroke-width="5"/>' +
        '<path d="M302 262 C296 228 264 210 232 226 L238 268 C260 262 282 274 294 294Z" fill="#6f6652" stroke="#2c342f" stroke-width="5"/>' +
        /* 铜绿斑块 */
        '<path d="M70 280 C86 270 102 274 112 286 C100 300 82 302 68 296Z" fill="#4fae86" opacity=".8"/>' +
        '<path d="M126 330 C150 316 176 322 190 340 C168 352 140 350 124 344Z" fill="#4fae86" opacity=".55"/>' +
        '<path d="M236 300 C250 292 268 296 282 310 C268 322 250 320 238 314Z" fill="#4fae86" opacity=".7"/>' +
        /* 胸口炉心 */
        '<circle cx="180" cy="292" r="70" fill="url(#gdCore)" opacity="' + (warm ? '.95' : '.5') + '"/>' +
        '<circle cx="180" cy="292" r="30" fill="#12161a" stroke="#c9a25a" stroke-width="6"/>' +
        (warm
          ? '<path d="M180 268 C190 282 198 290 198 300 C198 312 190 322 180 322 C170 322 162 312 162 300 C162 290 170 282 180 268Z" fill="#ffcf5a"/><path d="M180 288 C186 296 189 300 189 305 C189 311 185 316 180 316 C175 316 171 311 171 305 C171 300 174 296 180 288Z" fill="#fff3c4"/>'
          : '<path d="M180 272 L192 292 L180 312 L168 292Z" fill="' + (st === '1' ? '#8fd3f4' : '#bde8fa') + '"/><path d="M180 280 L186 292 L180 304 L174 292Z" fill="#fff"/>') +
        /* 炉心裂纹 */
        '<path d="M150 292 L132 282 M210 292 L228 284 M180 262 L180 246" stroke="' + (warm ? '#ffb347' : '#8fd3f4') + '" stroke-width="5" stroke-linecap="round" opacity="' + (st === '0' ? '.3' : '.85') + '"/>' +
        /* 头盔 */
        '<path d="M124 176 L124 120 C124 82 148 54 180 54 C212 54 236 82 236 120 L236 176 C224 196 200 204 180 204 C160 204 136 196 124 176Z" fill="#6f6652" stroke="#2c342f" stroke-width="5"/>' +
        '<path d="M180 54 C186 36 206 30 214 40 C202 40 196 48 198 62Z" fill="#4fae86" opacity=".9"/>' +
        '<path d="M140 118 L220 118 L212 132 L148 132Z" fill="#0a0d10"/>' +
        (warm
          ? '<rect x="152" y="120" width="12" height="5" fill="#ffd27a"/><rect x="196" y="120" width="12" height="5" fill="#ffd27a"/>'
          : '<rect x="152" y="120" width="12" height="5" fill="#8fd3f4"/><rect x="196" y="120" width="12" height="5" fill="#8fd3f4"/>') +
        '<path d="M180 132 L180 178 M156 160 L204 160" stroke="#2c342f" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M128 150 C130 176 142 194 162 202" fill="none" stroke="#4fae86" stroke-width="6" opacity=".75" stroke-linecap="round"/>' +
        /* 霜之钉（白岚的霜纹铜牌） */
        (st === '0'
          ? '<g opacity=".95"><path d="M180 84 L198 138 L180 168 L162 138Z" fill="#bfeaff" stroke="#eef9ff" stroke-width="4"/><path d="M180 96 L180 156 M168 138 L192 138" stroke="#fff" stroke-width="3"/></g>' +
            '<g fill="#dff4ff" opacity=".8"><path d="M84 150 l8 16 -8 16 -8 -16z"/><path d="M282 120 l7 14 -7 14 -7 -14z"/><path d="M58 336 l7 14 -7 14 -7 -14z"/><path d="M304 330 l7 14 -7 14 -7 -14z"/></g>'
          : '') +
        (st === '1'
          ? '<g opacity=".9"><path d="M136 330 l9 18 -9 18 -9 -18z M224 330 l9 18 -9 18 -9 -18z M180 372 l8 16 -8 16 -8 -16z" fill="#bfeaff"/></g>'
          : '') +
        '</svg>';
    }
    ,
    furnace: function (st) {
      const lit = st === 'done';
      return '<svg viewBox="0 0 360 400" xmlns="http://www.w3.org/2000/svg">' +
        '<defs><radialGradient id="furGlow" cx="50%" cy="62%" r="55%"><stop offset="0" stop-color="#ffe1a0"/><stop offset=".45" stop-color="#ff9a3c"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient></defs>' +
        '<ellipse cx="180" cy="372" rx="140" ry="16" fill="#000" opacity=".32"/>' +
        '<path d="M150 128 V52 C150 34 166 24 186 24 C206 24 222 34 222 52 V128Z" fill="#3a332e" stroke="#181310" stroke-width="6"/>' +
        '<path d="M78 372 V246 C78 168 122 112 180 112 C238 112 282 168 282 246 V372Z" fill="#3b342f" stroke="#181310" stroke-width="6"/>' +
        '<path d="M104 206 C130 184 230 184 256 206" fill="none" stroke="#c9a25a" stroke-width="5" opacity=".75"/>' +
        '<path d="M180 132 l14 22 h-28z" fill="none" stroke="#c9a25a" stroke-width="4"/>' +
        '<path d="M118 372 V290 C118 244 146 214 180 214 C214 214 242 244 242 290 V372Z" fill="#0b0907" stroke="#181310" stroke-width="6"/>' +
        (lit
          ? '<path d="M180 250 C196 276 212 292 212 316 C212 342 198 360 180 360 C162 360 148 342 148 316 C148 292 164 276 180 250Z" fill="#ffb347"/><path d="M180 282 C190 298 198 308 198 322 C198 342 190 354 180 354 C170 354 162 342 162 322 C162 308 170 298 180 282Z" fill="#ffe9b0"/><circle cx="180" cy="312" r="110" fill="url(#furGlow)" opacity=".55"/>'
          : '<path d="M128 356 C146 336 214 336 232 356 C214 368 146 368 128 356Z" fill="#4a443f"/><path d="M150 340 C160 318 200 318 210 340" fill="none" stroke="#6b635c" stroke-width="5" stroke-linecap="round"/><circle cx="180" cy="334" r="5" fill="#8a8179"/>') +
        '<path d="M92 372 h30 l-6 20 h-18z M238 372 h30 l-6 20 h-18z" fill="#181310"/>' +
        '</svg>';
    }
  };
  S.foeSVG = function (id, st) { const f = FOES[id]; return f ? f(String(st)) : ''; };
})();
