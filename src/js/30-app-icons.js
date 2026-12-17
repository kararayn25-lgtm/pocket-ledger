/* ================= Boot ================= */
/* Walletti app icons: 10 motifs × 20 palettes = 100 (index 0 = the original icon) */
var PLI = (function () {
  var P = [
    // [from, to, glyph, accent, accent2]
    ['#338ced', '#1757ac', '#ffffff', '#00b894', '#f47230'], // 0 ocean (original)
    ['#2fd3a6', '#0b8f74', '#ffffff', '#0b6b57', '#ffd166'], // 1 mint
    ['#ffb347', '#f0592a', '#ffffff', '#b8361a', '#ffe08a'], // 2 sunset
    ['#ff7eb3', '#c2185b', '#ffffff', '#7a0f3a', '#ffd166'], // 3 berry
    ['#9b7bff', '#5b3cc4', '#ffffff', '#ffd86b', '#ff8fb8'], // 4 violet
    ['#5fbf72', '#1f7a3a', '#ffffff', '#145a28', '#ffd166'], // 5 forest
    ['#ffc3a0', '#ff7a6b', '#ffffff', '#c24a3e', '#ffd166'], // 6 peach
    ['#2b3a67', '#0f1730', '#f4f6ff', '#5ad1ff', '#ffcf5a'], // 7 midnight
    ['#8e9aaf', '#4b5568', '#ffffff', '#ffd166', '#2f3746'], // 8 slate
    ['#f6d365', '#e0a526', '#3d2b00', '#ffffff', '#7a5200'], // 9 gold
    ['#fbc2eb', '#a18cd1', '#ffffff', '#5c3f96', '#ff8fb8'], // 10 lilac
    ['#48e0e4', '#1e8fbf', '#ffffff', '#0e5e80', '#ffd166'], // 11 aqua
    ['#f5f1e8', '#e4dccb', '#2e3a4f', '#e07a4f', '#3f8f7a'], // 12 cream
    ['#1d976c', '#0d4d3a', '#eafff5', '#93f9b9', '#ffd36b'], // 13 emerald
    ['#ff5f6d', '#b3122e', '#ffffff', '#7d0a1e', '#ffc371'], // 14 crimson
    ['#a1c4fd', '#5d8bf4', '#ffffff', '#2a55c9', '#ffb86b'], // 15 sky
    ['#b5c26a', '#6b7a2a', '#ffffff', '#46511a', '#ffd166'], // 16 olive
    ['#8e2de2', '#4a00e0', '#ffffff', '#ff9ff3', '#ffd166'], // 17 plum
    ['#3a3d46', '#16181d', '#f2f2f2', '#00d1a0', '#ff8a3d'], // 18 graphite
    ['#ffe7ba', '#ffb88c', '#5a2d0c', '#ffffff', '#d9662b'] // 19 apricot
  ];
  var PN = {
    en: [
      'Ocean',
      'Mint',
      'Sunset',
      'Berry',
      'Violet',
      'Forest',
      'Peach',
      'Midnight',
      'Slate',
      'Gold',
      'Lilac',
      'Aqua',
      'Cream',
      'Emerald',
      'Crimson',
      'Sky',
      'Olive',
      'Plum',
      'Graphite',
      'Apricot'
    ],
    ar: [
      'محيط',
      'نعناع',
      'غروب',
      'توت',
      'بنفسجي',
      'غابة',
      'خوخي',
      'منتصف الليل',
      'رمادي',
      'ذهبي',
      'ليلكي',
      'فيروزي',
      'كريمي',
      'زمرّدي',
      'قرمزي',
      'سماوي',
      'زيتوني',
      'برقوقي',
      'فحمي',
      'مشمشي'
    ]
  };
  var MN = {
    en: ['Wallet', 'Coins', 'Donut', 'Growth', 'Ledger', 'Receipt', 'Sprout', 'Basket', 'Safe', 'Sparkle'],
    ar: ['محفظة', 'عملات', 'دائرة', 'نمو', 'دفتر', 'وصل', 'بذرة', 'سلة', 'خزنة', 'لمعة']
  };
  /* motifs drawn in a 192 box, inside 46..146 */
  var M = [
    function (g, a, b) {
      return (
        '<rect x="42" y="58" width="108" height="80" rx="14" fill="' +
        g +
        '"/><rect x="42" y="72" width="108" height="14" fill="' +
        a +
        '"/><circle cx="126" cy="112" r="10" fill="' +
        b +
        '"/><rect x="56" y="106" width="40" height="7" rx="3.5" fill="' +
        a +
        '" opacity=".55"/><rect x="56" y="118" width="26" height="7" rx="3.5" fill="' +
        a +
        '" opacity=".55"/>'
      );
    },
    function (g, a, b) {
      return (
        '<ellipse cx="78" cy="126" rx="30" ry="10" fill="' +
        g +
        '" opacity=".75"/><rect x="48" y="104" width="60" height="22" fill="' +
        g +
        '" opacity=".75"/><ellipse cx="78" cy="104" rx="30" ry="10" fill="' +
        g +
        '"/><rect x="48" y="86" width="60" height="18" fill="' +
        g +
        '" opacity=".9"/><ellipse cx="78" cy="86" rx="30" ry="10" fill="' +
        g +
        '"/><circle cx="120" cy="82" r="26" fill="' +
        a +
        '"/><circle cx="120" cy="82" r="26" fill="none" stroke="' +
        g +
        '" stroke-width="5"/><circle cx="120" cy="82" r="13" fill="none" stroke="' +
        b +
        '" stroke-width="5"/>'
      );
    },
    function (g, a, b) {
      return (
        '<circle cx="96" cy="96" r="44" fill="none" stroke="' +
        g +
        '" stroke-width="22" stroke-dasharray="160 400" transform="rotate(-90 96 96)"/><circle cx="96" cy="96" r="44" fill="none" stroke="' +
        a +
        '" stroke-width="22" stroke-dasharray="70 400" stroke-dashoffset="-166" transform="rotate(-90 96 96)"/><circle cx="96" cy="96" r="44" fill="none" stroke="' +
        b +
        '" stroke-width="22" stroke-dasharray="34 400" stroke-dashoffset="-242" transform="rotate(-90 96 96)"/>'
      );
    },
    function (g, a, b) {
      return (
        '<rect x="48" y="110" width="20" height="32" rx="6" fill="' +
        g +
        '" opacity=".7"/><rect x="76" y="92" width="20" height="50" rx="6" fill="' +
        g +
        '" opacity=".85"/><rect x="104" y="72" width="20" height="70" rx="6" fill="' +
        g +
        '"/><path d="M48 92 L80 70 L100 80 L138 50" fill="none" stroke="' +
        a +
        '" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M124 48 h16 v16" fill="none" stroke="' +
        a +
        '" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>'
      );
    },
    function (g, a, b) {
      return (
        '<path d="M56 50 h70 a10 10 0 0 1 10 10 v80 a6 6 0 0 1-6 6 h-74 a12 12 0 0 1-12-12 v-72 a12 12 0 0 1 12-12 z" fill="' +
        g +
        '"/><rect x="44" y="124" width="92" height="10" fill="' +
        a +
        '" opacity=".5"/><rect x="62" y="68" width="52" height="8" rx="4" fill="' +
        a +
        '"/><rect x="62" y="84" width="38" height="8" rx="4" fill="' +
        a +
        '" opacity=".6"/><path d="M114 50 v34 l9-7 9 7 v-34z" fill="' +
        b +
        '"/>'
      );
    },
    function (g, a, b) {
      return (
        '<path d="M58 44 h76 v100 l-9.5-8 -9.5 8 -9.5-8 -9.5 8 -9.5-8 -9.5 8 -9.5-8 -9.5 8z" fill="' +
        g +
        '"/><rect x="70" y="62" width="52" height="8" rx="4" fill="' +
        a +
        '"/><rect x="70" y="80" width="36" height="7" rx="3.5" fill="' +
        a +
        '" opacity=".55"/><rect x="70" y="94" width="44" height="7" rx="3.5" fill="' +
        a +
        '" opacity=".55"/><rect x="70" y="112" width="52" height="9" rx="4.5" fill="' +
        b +
        '"/>'
      );
    },
    function (g, a, b) {
      return (
        '<circle cx="96" cy="118" r="28" fill="' +
        g +
        '"/><circle cx="96" cy="118" r="17" fill="none" stroke="' +
        a +
        '" stroke-width="5"/><path d="M96 90 V70" stroke="' +
        g +
        '" stroke-width="7" stroke-linecap="round"/><path d="M96 74 C96 54 112 44 136 46 C136 68 120 78 96 74z" fill="' +
        a +
        '"/><path d="M96 80 C96 64 84 56 62 58 C62 76 76 84 96 80z" fill="' +
        b +
        '"/>'
      );
    },
    function (g, a, b) {
      return (
        '<path d="M66 82 L84 50 M126 82 L108 50" stroke="' +
        g +
        '" stroke-width="8" stroke-linecap="round"/><path d="M42 80 h108 a4 4 0 0 1 4 5 l-12 50 a10 10 0 0 1-10 8 h-72 a10 10 0 0 1-10-8 l-12-50 a4 4 0 0 1 4-5z" fill="' +
        g +
        '"/><path d="M76 98 v26 M96 98 v26 M116 98 v26" stroke="' +
        a +
        '" stroke-width="7" stroke-linecap="round"/><circle cx="148" cy="66" r="10" fill="' +
        b +
        '"/>'
      );
    },
    function (g, a, b) {
      return (
        '<rect x="46" y="50" width="100" height="92" rx="18" fill="' +
        g +
        '"/><circle cx="96" cy="96" r="26" fill="none" stroke="' +
        a +
        '" stroke-width="8"/><circle cx="96" cy="96" r="8" fill="' +
        b +
        '"/><path d="M96 70 v8 M96 114 v8 M70 96 h8 M114 96 h8" stroke="' +
        a +
        '" stroke-width="6" stroke-linecap="round"/><rect x="138" y="70" width="10" height="16" rx="4" fill="' +
        a +
        '"/><rect x="138" y="106" width="10" height="16" rx="4" fill="' +
        a +
        '"/>'
      );
    },
    function (g, a, b) {
      return (
        '<path d="M90 42 C94 74 104 84 136 90 C104 96 94 106 90 140 C86 106 76 96 44 90 C76 84 86 74 90 42z" fill="' +
        g +
        '"/><path d="M138 44 C139 54 142 57 152 58 C142 59 139 62 138 72 C137 62 134 59 124 58 C134 57 137 54 138 44z" fill="' +
        a +
        '"/><circle cx="140" cy="130" r="8" fill="' +
        b +
        '"/>'
      );
    }
  ];
  /* background patterns in a 192 box (full bleed) */
  function bg(p, v, id) {
    var c =
      '<defs><linearGradient id="' +
      id +
      '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' +
      p[0] +
      '"/><stop offset="1" stop-color="' +
      p[1] +
      '"/></linearGradient></defs><rect width="192" height="192" fill="url(#' +
      id +
      ')"/>';
    var w = '#ffffff';
    if (v === 1)
      c +=
        '<circle cx="170" cy="176" r="70" fill="none" stroke="' +
        w +
        '" stroke-opacity=".14" stroke-width="16"/><circle cx="170" cy="176" r="34" fill="' +
        w +
        '" fill-opacity=".08"/>';
    else if (v === 2)
      c +=
        '<path d="M-20 70 L70 -20 M-20 130 L130 -20 M-20 190 L190 -20 M40 210 L210 40" stroke="' +
        w +
        '" stroke-opacity=".08" stroke-width="18"/>';
    else if (v === 3) {
      for (var y = 22; y < 192; y += 28)
        for (var x = 22; x < 192; x += 28)
          c += '<circle cx="' + x + '" cy="' + y + '" r="3" fill="' + w + '" fill-opacity=".12"/>';
    } else if (v === 4)
      c +=
        '<path d="M0 150 C40 130 80 170 120 150 S170 130 192 140 V192 H0z" fill="' +
        w +
        '" fill-opacity=".12"/><path d="M0 168 C50 150 90 186 140 166 S180 156 192 160 V192 H0z" fill="' +
        w +
        '" fill-opacity=".1"/>';
    else c += '<circle cx="40" cy="30" r="90" fill="' + w + '" fill-opacity=".14"/>';
    return c;
  }
  function spec(i) {
    if (i === 0) return {p: 0, m: 0, v: 0};
    var m = i % 10,
      r = Math.floor(i / 10);
    return {p: (r * 2 + m + (r > 4 ? 1 : 0)) % 20, m: m, v: (r + m) % 5};
  }
  function glyph(s) {
    var p = P[s.p];
    return M[s.m](p[2], p[3], p[4]);
  }
  /* kind: 'icon' (rounded square), 'bg' / 'fg' (Android adaptive layers), 'square' (iOS: full bleed) */
  function svg(i, kind, id) {
    var s = spec(i),
      p = P[s.p];
    id = id || 'pg' + i;
    if (kind === 'bg')
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192">' + bg(p, s.v, id) + '</svg>';
    if (kind === 'fg')
      return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"><g transform="translate(96 96) scale(.72) translate(-96 -96)">' +
        glyph(s) +
        '</g></svg>'
      );
    if (kind === 'square')
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192">' + bg(p, s.v, id) + glyph(s) + '</svg>';
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192"><defs><clipPath id="' +
      id +
      'c"><rect x="8" y="8" width="176" height="176" rx="42"/></clipPath></defs><g clip-path="url(#' +
      id +
      'c)">' +
      bg(p, s.v, id) +
      '</g>' +
      glyph(s) +
      '</svg>'
    );
  }
  function name(i, l) {
    var s = spec(i);
    l = l === 'ar' ? 'ar' : 'en';
    return MN[l][s.m] + ' · ' + PN[l][s.p];
  }
  return {N: 100, svg: svg, spec: spec, name: name, MN: MN};
})();

/* app icon: Android launcher aliases, iPhone alternate icons, browser tab icon */
function icCur() {
  try {
    const ab = window.AndroidBridge;
    if (ab && ab.getIcon) {
      const v = +ab.getIcon();
      if (v >= 0 && v < 100) return v;
    }
  } catch (e) {}
  return +(S.settings.icon || 0);
}
function icNative() {
  const ab = window.AndroidBridge;
  return !!(ab && ab.setIcon);
}
function icFavicon(n) {
  try {
    let l = document.querySelector('link[rel="icon"]');
    if (!l) {
      l = document.createElement('link');
      l.rel = 'icon';
      document.head.appendChild(l);
    }
    l.type = 'image/svg+xml';
    l.href = 'data:image/svg+xml,' + encodeURIComponent(PLI.svg(n, 'icon', 'fv'));
  } catch (e) {}
}
function icPicker() {
  const cur = icCur();
  let sel = cur,
    f = -1,
    fd = 0;
  const nat = icNative();
  const draw = () => {
    const ids = [...Array(PLI.N).keys()].filter(i => f < 0 || PLI.spec(i).m === f);
    openModal(
      `<h2>${T('icT')}<button class="iconbtn" data-close>✕</button></h2>
     <div class="icbig" id="icBig">${PLI.svg(sel, 'icon', 'ib')}<div class="grow"><b>${esc(PLI.name(sel, L()))}</b><small>#${sel}${sel === cur ? ' · ' + T('icNow') : ''}</small><div class="muted" style="margin-top:4px">${T('icSub', PLI.N)}</div></div></div>
     <div class="chips" style="margin-bottom:8px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;padding-bottom:2px"><span class="chip ${f < 0 ? 'on' : ''}" data-icf="-1">${T('icAll')}</span>${PLI.MN[L() === 'ar' ? 'ar' : 'en'].map((n, k) => `<span class="chip ${f === k ? 'on' : ''}" data-icf="${k}">${PLI.svg(PLI.spec(k === 0 ? 0 : k).m === k ? (k === 0 ? 0 : k) : k, 'icon', 'cf' + k).replace('<svg ', '<svg width="18" height="18" style="vertical-align:-4px;margin-inline-end:4px" ')}${esc(n)}</span>`).join('')}</div>
     <div class="icgrid" id="icGrid">${ids.map((i, j) => `<button type="button" class="noic ${i === sel ? 'on' : ''} ${i === cur ? 'cur' : ''}" data-ic="${i}" aria-label="${esc(PLI.name(i, L()))}" style="animation-delay:${Math.min(j, 30) * 0.012}s">${PLI.svg(i, 'icon', 'g' + i)}</button>`).join('')}</div>
     ${nat ? '' : `<div class="muted" style="margin:6px 2px">${T('icWeb')}</div>`}
     <div class="row fbar"><button class="btn grow" id="icOk">${T('icApply')}</button><button class="btn ghost" id="icRnd">${T('icRand')}</button></div>`,
      fd++ > 0
    );
    const pick = i => {
      sel = i;
      $('modal')
        .querySelectorAll('[data-ic]')
        .forEach(b => b.classList.toggle('on', +b.dataset.ic === i));
      $('icBig').innerHTML =
        `${PLI.svg(i, 'icon', 'ib' + i)}<div class="grow"><b>${esc(PLI.name(i, L()))}</b><small>#${i}${i === cur ? ' · ' + T('icNow') : ''}</small><div class="muted" style="margin-top:4px">${T('icSub', PLI.N)}</div></div>`;
      haptic('light');
    };
    $('icGrid').onclick = e => {
      const b = e.target.closest('[data-ic]');
      if (b) pick(+b.dataset.ic);
    };
    $('modal')
      .querySelectorAll('[data-icf]')
      .forEach(
        c =>
          (c.onclick = () => {
            f = +c.dataset.icf;
            draw();
          })
      );
    $('icRnd').onclick = () => {
      let i;
      do {
        i = Math.floor(Math.random() * PLI.N);
      } while (i === sel);
      if (f >= 0 && PLI.spec(i).m !== f) f = -1;
      draw();
      pick(i);
      const b = $('modal').querySelector(`[data-ic="${i}"]`);
      if (b) b.scrollIntoView({block: 'nearest', behavior: 'smooth'});
    };
    $('icOk').onclick = () => {
      S.settings.icon = sel;
      save();
      icFavicon(sel);
      let ok = true;
      if (nat) {
        try {
          ok = AndroidBridge.setIcon(sel) !== false;
        } catch (e) {
          ok = false;
        }
      }
      haptic('success');
      closeModal();
      render();
      toast(nat ? (ok ? T('icDone') : '⚠️ ' + T('icT')) : T('icWeb'));
    };
  };
  draw();
}
