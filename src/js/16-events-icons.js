/* ================= Modal & events ================= */
let closeT = null;
function openModal(h, keep) {
  clearTimeout(closeT);
  $('ov').classList.remove('closing');
  $('modal').style.transform = '';
  const st = $('modal').scrollTop;
  $('modal').innerHTML = h;
  $('ov').classList.add('show');
  $('modal').scrollTop = keep ? st : 0;
}
/* typed text follows its own language: Arabic right-to-left, English left-to-right */
const NV = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
function fmtTyped(v) {
  v = String(v ?? '')
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
    .replace(/٫/g, '.')
    .replace(/[,٬]/g, '');
  return v.replace(/(\d+)(\.\d*)?/g, (m, i, d) => i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (d || ''));
}
function moneyInput(el) {
  if (el._money) return;
  el._money = 1;
  Object.defineProperty(el, 'value', {
    configurable: true,
    get() {
      return NV.get.call(this).replace(/,/g, '');
    },
    set(v) {
      NV.set.call(this, fmtTyped(v));
    }
  });
  NV.set.call(el, fmtTyped(NV.get.call(el)));
  el.addEventListener('input', () => {
    const old = NV.get.call(el);
    const pos = el.selectionStart ?? old.length;
    const keep = old.slice(0, pos).replace(/[^\d.]/g, '').length;
    const nv = fmtTyped(old);
    if (nv === old) return;
    NV.set.call(el, nv);
    let k = 0,
      p = 0;
    while (p < nv.length && k < keep) {
      if (/[\d.]/.test(nv[p])) k++;
      p++;
    }
    try {
      el.setSelectionRange(p, p);
    } catch (e) {}
  });
}
/* ---- simple line icons in place of emoji in buttons, tabs and menus (category icons stay yours) ---- */
const ICM = {
  '📒': 'wallet',
  '📊': 'chart-pie',
  '🏦': 'landmark',
  '🤝': 'handshake',
  '🎯': 'target',
  '⚙️': 'settings',
  '📋': 'list',
  '🗓️': 'calendar',
  '📆': 'calendar-range',
  '🗃️': 'calendar-days',
  '📝': 'notebook-pen',
  '🍩': 'chart-pie',
  '📑': 'file-text',
  '🔮': 'trending-up',
  '💡': 'lightbulb',
  '🛒': 'shopping-cart',
  '🧺': 'shopping-basket',
  '🏁': 'flag',
  '⏳': 'hourglass',
  '✅': 'circle-check',
  '💳': 'credit-card',
  '📈': 'chart-line',
  '📉': 'trending-down',
  '🔍': 'search',
  '🔎': 'search',
  '🌓': 'sun-moon',
  '✕': 'x',
  '✏️': 'pencil',
  '📄': 'copy',
  '🗑️': 'trash',
  '👁️': 'eye-off',
  '➕': 'plus',
  '＋': 'plus',
  '💱': 'arrow-left-right',
  '↕️': 'arrow-up-down',
  '☑️': 'square-check',
  '✔️': 'check',
  '🗂️': 'folders',
  '💾': 'save',
  '⭐': 'star',
  '🎙️': 'mic',
  '⚡': 'zap',
  '📸': 'camera',
  '📷': 'image-plus',
  '🖼️': 'image',
  '🔁': 'repeat',
  '🏷️': 'tag',
  '🧾': 'receipt',
  '💰': 'banknote',
  '🔒': 'lock',
  '🔓': 'lock-open',
  '🔔': 'bell',
  '📥': 'download',
  '📤': 'upload',
  '⬇️': 'download',
  '⬆️': 'upload',
  '🖨️': 'printer',
  '🎨': 'palette',
  '✂️': 'scissors',
  '🔗': 'link',
  '🏪': 'store',
  '☰': 'menu',
  '↩️': 'undo-2',
  '🛡️': 'shield-check',
  '🔦': 'flashlight',
  '📗': 'arrow-down-to-line',
  '✨': 'sparkles',
  '📂': 'folder-open',
  '👆': 'pointer',
  '🔐': 'lock-keyhole',
  '⤴': 'check',
  '📖': 'book-open',
  '🔄': 'refresh-cw',
  '💎': 'gem',
  '🕌': 'moon-star',
  '✉️': 'mail'
};
for (const k in CATIC.map) if (!ICM[k]) ICM[k] = CATIC.map[k];
const ICRX = new RegExp(
  '^\\s*(' +
    Object.keys(ICM)
      .map(k => k.replace(/\uFE0F/g, ''))
      .sort((a, b) => b.length - a.length)
      .map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
      .join('|') +
    ')\uFE0F?\\s*'
);
const ICSEL = '.tile i,button,.e,.si,.mact i,.qab i,.swact b,.sic,label.btn,summary b,.seg button,.ic,.acic,.ci';
const ICCAT = '.ic,.acic,.ci';
const icName = e => {
  e = String(e || '').trim();
  return ICM[e] || ICM[e + '\uFE0F'] || ICM[e.replace(/\uFE0F/g, '')] || '';
};
/* a category icon inside text: becomes a line icon in its colour (see iconize) */
const ci = (e, col) => `<span class="ci" style="${col ? chipBg(col) : ''}">${esc(e || '')}</span>`;
/* inside an svg chart: the line icon drawn directly, emoji as text otherwise */
const ciSvg = (e, cx, cy, col) => {
  const n = icEmoji() ? '' : icName(e);
  return n && ICP[n]
    ? `<svg x="${cx - 11}" y="${cy - 14}" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="${col || 'currentColor'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICP[n]}</svg>`
    : `<text x="${cx}" y="${cy + 6}" text-anchor="middle" font-size="16">${esc(e)}</text>`;
};
const icEmoji = () => !!(typeof S !== 'undefined' && S && S.settings && S.settings.icStyle === 'emoji');
const ICNO = '.chip,[data-cicon],[data-gicon],[data-gi],.noic';
/* Icons from Lucide (https://lucide.dev)
ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---

The following Lucide icons are derived from the Feather project:

airplay, alert-circle, alert-octagon, alert-triangle, aperture, arrow-down-circle, arrow-down-left, arrow-down-right, arrow-down, arrow-left-circle, arrow-left, arrow-right-circle, arrow-right, arrow-up-circle, arrow-up-left, arrow-up-right, arrow-up, at-sign, calendar, cast, check, chevron-down, chevron-left, chevron-right, chevron-up, chevrons-down, chevrons-left, chevrons-right, chevrons-up, circle, clipboard, clock, code, columns, command, compass, corner-down-left, corner-down-right, corner-left-down, corner-left-up, corner-right-down, corner-right-up, corner-up-left, corner-up-right, crosshair, database, divide-circle, divide-square, dollar-sign, download, external-link, feather, frown, hash, headphones, help-circle, info, italic, key, layout, life-buoy, link-2, link, loader, lock, log-in, log-out, maximize, meh, minimize, minimize-2, minus-circle, minus-square, minus, monitor, moon, more-horizontal, more-vertical, move, music, navigation-2, navigation, octagon, pause-circle, percent, plus-circle, plus-square, plus, power, radio, rss, search, server, share, shopping-bag, sidebar, smartphone, smile, square, table-2, tablet, target, terminal, trash-2, trash, triangle, tv, type, upload, x-circle, x-octagon, x-square, x, zoom-in, zoom-out

The MIT License (MIT) (for the icons listed above)

Copyright (c) 2013-present Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
const ICP = {
  pointer:
    '<path d="M22 14a8 8 0 0 1-8 8"/> <path d="M18 11v-1a2 2 0 0 0-2-2 2 2 0 0 0-2 2"/> <path d="M14 10V9a2 2 0 0 0-2-2 2 2 0 0 0-2 2v1"/> <path d="M10 9.5V4a2 2 0 0 0-2-2 2 2 0 0 0-2 2v10"/> <path d="M18 11a2 2 0 1 1 4 0v3a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>',
  'lock-keyhole':
    '<circle cx="12" cy="16" r="1"/> <rect x="3" y="10" width="18" height="12" rx="2"/> <path d="M7 10V7a5 5 0 0 1 10 0v3"/>',
  'arrow-down-to-line': '<path d="M12 17V3"/> <path d="m6 11 6 6 6-6"/> <path d="M19 21H5"/>',
  'arrow-left-right': '<path d="M8 3 4 7l4 4"/> <path d="M4 7h16"/> <path d="m16 21 4-4-4-4"/> <path d="M20 17H4"/>',
  'arrow-up-down': '<path d="m21 16-4 4-4-4"/> <path d="M17 20V4"/> <path d="m3 8 4-4 4 4"/> <path d="M7 4v16"/>',
  banknote:
    '<rect width="20" height="12" x="2" y="6" rx="2"/> <circle cx="12" cy="12" r="2"/> <path d="M6 12h.01M18 12h.01"/>',
  bell: '<path d="M10.268 21a2 2 0 0 0 3.464 0"/> <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
  calendar:
    '<path d="M8 2v3"/> <path d="M16 2v3"/> <rect x="3" y="3" width="18" height="18" rx="2"/> <path d="M3 9h18"/>',
  'calendar-days':
    '<path d="M8 2v3"/> <path d="M16 2v3"/> <rect x="3" y="3" width="18" height="18" rx="2"/> <path d="M3 9h18"/> <path d="M8 13h.01"/> <path d="M12 13h.01"/> <path d="M16 13h.01"/> <path d="M8 17h.01"/> <path d="M12 17h.01"/> <path d="M16 17h.01"/>',
  'calendar-range':
    '<rect x="3" y="3" width="18" height="18" rx="2"/> <path d="M16 2v3"/> <path d="M3 9h18"/> <path d="M8 2v3"/> <path d="M17 13h-6"/> <path d="M13 17H7"/> <path d="M7 13h.01"/> <path d="M17 17h.01"/>',
  camera:
    '<path d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z"/> <circle cx="12" cy="13" r="3"/>',
  'chart-line': '<path d="M3 3v16a2 2 0 0 0 2 2h16"/> <path d="m19 9-5 5-4-4-3 3"/>',
  'chart-pie':
    '<path d="M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z"/> <path d="M21.21 15.89A10 10 0 1 1 8 2.83"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  'circle-check': '<circle cx="12" cy="12" r="10"/> <path d="m16 9-5.5 5.5L8 12"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/> <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  'credit-card':
    '<rect width="20" height="14" x="2" y="5" rx="2"/> <line x1="2" x2="22" y1="10" y2="10"/> <path d="M6 14h2"/>',
  download: '<path d="M12 15V3"/> <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/> <path d="m7 10 5 5 5-5"/>',
  'eye-off':
    '<path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.8 10.8 0 0 1-1.444 2.49"/> <path d="M14.084 14.158a3 3 0 0 1-4.242-4.242"/> <path d="M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143"/> <path d="m2 2 20 20"/>',
  'file-text':
    '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"/> <path d="M14 2v5a1 1 0 0 0 1 1h5"/> <path d="M10 9H8"/> <path d="M16 13H8"/> <path d="M16 17H8"/>',
  flag: '<path d="M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528"/>',
  flashlight:
    '<path d="M12 13v1"/> <path d="M17 2a1 1 0 0 1 1 1v4a3 3 0 0 1-.6 1.8l-.6.8A4 4 0 0 0 16 12v8a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-8a4 4 0 0 0-.8-2.4l-.6-.8A3 3 0 0 1 6 7V3a1 1 0 0 1 1-1z"/> <path d="M6 6h12"/>',
  'folder-open':
    '<path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"/>',
  folders:
    '<path d="M20 5a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h2.5a1.5 1.5 0 0 1 1.2.6l.6.8a1.5 1.5 0 0 0 1.2.6z"/> <path d="M3 8.268a2 2 0 0 0-1 1.738V19a2 2 0 0 0 2 2h11a2 2 0 0 0 1.732-1"/>',
  handshake:
    '<path d="m11 17 2 2a1 1 0 1 0 3-3"/> <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/> <path d="m21 3 1 11h-2"/> <path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3"/> <path d="M3 4h8"/>',
  hourglass:
    '<path d="M5 22h14"/> <path d="M5 2h14"/> <path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"/> <path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2"/>',
  image:
    '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/> <circle cx="9" cy="9" r="2"/> <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
  'image-plus':
    '<path d="M16 5h6"/> <path d="M19 2v6"/> <path d="M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5"/> <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/> <circle cx="9" cy="9" r="2"/>',
  landmark:
    '<path d="M10 18v-7"/> <path d="M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z"/> <path d="M14 18v-7"/> <path d="M18 18v-7"/> <path d="M3 22h18"/> <path d="M6 18v-7"/>',
  lightbulb:
    '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/> <path d="M9 18h6"/> <path d="M10 22h4"/>',
  link: '<path d="m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13"/> <path d="m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11"/> <path d="m9 15 6-6"/>',
  list: '<path d="M3 5h.01"/> <path d="M3 12h.01"/> <path d="M3 19h.01"/> <path d="M8 5h13"/> <path d="M8 12h13"/> <path d="M8 19h13"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/> <path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  'lock-open': '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/> <path d="M7 11V7a5 5 0 0 1 9.9-1"/>',
  menu: '<path d="M4 5h16"/> <path d="M4 12h16"/> <path d="M4 19h16"/>',
  mic: '<path d="M12 19v3"/> <path d="M19 10v2a7 7 0 0 1-14 0v-2"/> <rect x="9" y="2" width="6" height="13" rx="3"/>',
  'notebook-pen':
    '<path d="M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4"/> <path d="M2 6h4"/> <path d="M2 10h4"/> <path d="M2 14h4"/> <path d="M2 18h4"/> <path d="M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z"/>',
  palette:
    '<path d="M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z"/> <circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/> <circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/> <circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/> <circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/>',
  pencil:
    '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/> <path d="m15 5 4 4"/>',
  plus: '<path d="M5 12h14"/> <path d="M12 5v14"/>',
  printer:
    '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/> <path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/> <rect x="6" y="14" width="12" height="8" rx="1"/>',
  receipt:
    '<path d="M12 17V7"/> <path d="M16 8h-6a2 2 0 0 0 0 4h4a2 2 0 0 1 0 4H8"/> <path d="M4 3a1 1 0 0 1 1-1 1.3 1.3 0 0 1 .7.2l.933.6a1.3 1.3 0 0 0 1.4 0l.934-.6a1.3 1.3 0 0 1 1.4 0l.933.6a1.3 1.3 0 0 0 1.4 0l.933-.6a1.3 1.3 0 0 1 1.4 0l.934.6a1.3 1.3 0 0 0 1.4 0l.933-.6A1.3 1.3 0 0 1 19 2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1 1.3 1.3 0 0 1-.7-.2l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.934.6a1.3 1.3 0 0 1-1.4 0l-.933-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-1.4 0l-.934-.6a1.3 1.3 0 0 0-1.4 0l-.933.6a1.3 1.3 0 0 1-.7.2 1 1 0 0 1-1-1z"/>',
  repeat:
    '<path d="m17 2 4 4-4 4"/> <path d="M3 11v-1a4 4 0 0 1 4-4h14"/> <path d="m7 22-4-4 4-4"/> <path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  save: '<path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/> <path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"/> <path d="M7 3v4a1 1 0 0 0 1 1h7"/>',
  scissors:
    '<circle cx="6" cy="6" r="3"/> <path d="M8.12 8.12 12 12"/> <path d="M20 4 8.12 15.88"/> <circle cx="6" cy="18" r="3"/> <path d="M14.8 14.8 20 20"/>',
  search: '<path d="m21 21-4.34-4.34"/> <circle cx="11" cy="11" r="8"/>',
  settings:
    '<path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"/> <circle cx="12" cy="12" r="3"/>',
  'shield-check':
    '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/> <path d="m9 12 2 2 4-4"/>',
  'shopping-cart':
    '<path d="m2.05 2.05 1.099-.028a1 1 0 0 1 1.008.815l2.69 14.347A1 1 0 0 0 7.83 18H18"/> <path d="M4.563 5h16.435a1 1 0 0 1 .981 1.204l-1.026 6.226A2 2 0 0 1 18.962 14H6.25"/> <circle cx="18" cy="20" r="2"/> <circle cx="8" cy="20" r="2"/>',
  sparkles:
    '<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/> <path d="M20 2v4"/> <path d="M22 4h-4"/> <circle cx="4" cy="20" r="2"/>',
  'square-check': '<rect width="18" height="18" x="3" y="3" rx="2"/> <path d="m16 9-5.5 5.5L8 12"/>',
  star: '<path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z"/>',
  store:
    '<path d="M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5"/> <path d="M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244"/> <path d="M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05"/>',
  'sun-moon':
    '<path d="M12 2v2"/> <path d="M14.837 16.385a6 6 0 1 1-7.223-7.222c.624-.147.97.66.715 1.248a4 4 0 0 0 5.26 5.259c.589-.255 1.396.09 1.248.715"/> <path d="M16 12a4 4 0 0 0-4-4"/> <path d="m19 5-1.256 1.256"/> <path d="M20 12h2"/>',
  tag: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/> <circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
  target: '<circle cx="12" cy="12" r="10"/> <circle cx="12" cy="12" r="6"/> <circle cx="12" cy="12" r="2"/>',
  trash:
    '<path d="M10 11v6"/> <path d="M14 11v6"/> <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/> <path d="M3 6h18"/> <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  'trending-down': '<path d="M16 17h6v-6"/> <path d="m22 17-8.5-8.5-5 5L2 7"/>',
  'trending-up': '<path d="M16 7h6v6"/> <path d="m22 7-8.5 8.5-5-5L2 17"/>',
  'undo-2': '<path d="M9 14 4 9l5-5"/> <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"/>',
  upload: '<path d="M12 3v12"/> <path d="m17 8-5-5-5 5"/> <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>',
  wallet:
    '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/> <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  x: '<path d="M18 6 6 18"/> <path d="m6 6 12 12"/>',
  zap: '<path d="M15.914 4a1.5 1.5 0 0 0-2.474-1.561l-9 9A1.5 1.5 0 0 0 5.5 14h4.002a.5.5 0 0 1 .471.666L8.086 20a1.5 1.5 0 0 0 2.475 1.56l9-9A1.5 1.5 0 0 0 18.5 10h-3.997a.5.5 0 0 1-.472-.667z"/>'
};
Object.assign(ICP, {
  'refresh-cw':
    '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  'shopping-basket':
    '<path d="m15 11-1 9"/><path d="m19 11-4-7"/><path d="M2 11h20"/><path d="m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4"/><path d="M4.5 15.5h15"/><path d="m5 11 4-7"/><path d="m9 11 1 9"/>',
  'share-2':
    '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>',
  'bell-off':
    '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M17 17H4a1 1 0 0 1-.74-1.673C4.59 13.956 6 12.499 6 8a6 6 0 0 1 .258-1.742"/><path d="m2 2 20 20"/><path d="M8.668 3.01A6 6 0 0 1 18 8c0 2.687.77 4.653 1.707 6.05"/>',
  'calendar-clock':
    '<path d="M16 2v3"/><path d="M17 15.5v1.7l1 .625"/><path d="M21 8.936V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.935"/><path d="M3 9h9.873"/><path d="M8 2v3"/><circle cx="17" cy="17" r="5"/>'
});
for (const k in CATIC.icons) if (!ICP[k]) ICP[k] = CATIC.icons[k];
for (const k in ICP)
  ICP[k] = ICP[k].replace(/<(path|circle|rect|line|polyline|ellipse|polygon)\b/g, '<$1 pathLength="1"');
const ICC = {
  wallet: '--s1',
  'shopping-basket': '--s6',
  'share-2': '--s1',
  'bell-off': '--s8',
  'calendar-clock': '--s7',
  'chart-pie': '--s2',
  landmark: '--s3',
  handshake: '--s4',
  target: '--s8',
  settings: '--s7',
  list: '--s1',
  calendar: '--s3',
  'calendar-range': '--s2',
  'calendar-days': '--s7',
  'notebook-pen': '--s4',
  'file-text': '--s1',
  'trending-up': '--s3',
  'trending-down': '--s8',
  lightbulb: '--s4',
  'shopping-cart': '--s2',
  flag: '--s6',
  hourglass: '--s7',
  'circle-check': '--s6',
  'credit-card': '--s7',
  'chart-line': '--s1',
  search: '--s1',
  'sun-moon': '--s4',
  pencil: '--s1',
  copy: '--s7',
  trash: '--s8',
  'eye-off': '--s2',
  plus: '--s3',
  'arrow-left-right': '--s7',
  'arrow-up-down': '--s5',
  'square-check': '--s1',
  folders: '--s4',
  save: '--s6',
  star: '--s4',
  mic: '--s8',
  zap: '--s4',
  camera: '--s1',
  'image-plus': '--s3',
  repeat: '--s3',
  tag: '--s5',
  receipt: '--s4',
  bell: '--s2',
  printer: '--s7',
  palette: '--s1',
  pointer: '--s7',
  'lock-keyhole': '--s8'
};
const icSvg = n =>
  `<svg class="lic" style="--ic:var(${ICC[n] || '--accent'})" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICP[n] || ''}</svg>`;
function iconize(root) {
  if (!root || !root.querySelectorAll) return;
  const els = [...(root.matches && root.matches(ICSEL) ? [root] : []), ...root.querySelectorAll(ICSEL)];
  const emo = icEmoji();
  for (const el of els) {
    if (el.closest(ICNO)) continue;
    const isCat = el.matches(ICCAT);
    if (isCat && emo) continue;
    const tn = [...el.childNodes].find(n => (n.nodeType === 3 && n.nodeValue.trim()) || n.nodeType === 1);
    if (!tn || tn.nodeType !== 3) continue;
    const m = tn.nodeValue.match(ICRX);
    if (!m) continue;
    const n = ICM[m[1]] || ICM[m[1] + '\uFE0F'];
    if (!n) continue;
    const rest = tn.nodeValue.slice(m[0].length);
    const sp = document.createElement('span');
    sp.className = 'icw';
    sp.innerHTML = icSvg(n);
    const sv = sp.firstChild;
    if (isCat) {
      const cm = (el.getAttribute('style') || '').match(/color-mix\(in srgb,\s*(.+?)\s+\d+%/);
      sv.style.setProperty('--ic', cm ? cm[1] : 'var(--text)');
      sv.classList.add('cic');
    }
    el.insertBefore(sv, tn);
    if (rest) {
      tn.nodeValue = rest;
      if (el.childNodes.length > 2 || rest.trim()) el.classList.add('hasic');
    } else tn.remove();
  }
}
function autoDir(r) {
  if (!r || !r.querySelectorAll) return;
  r.querySelectorAll('input[data-money]').forEach(moneyInput);
  r.querySelectorAll('input:not([type]),input[type=text],input[type=search],textarea').forEach(el => {
    if (el.inputMode !== 'decimal' && el.inputMode !== 'numeric' && !el.dir) el.dir = 'auto';
  });
}
new MutationObserver(ms => {
  for (const m of ms)
    for (const n of m.addedNodes) {
      if (n.nodeType === 1) {
        if (n.matches && n.matches('input,textarea')) autoDir(n.parentNode);
        else autoDir(n);
        iconize(n);
      } else if (n.nodeType === 3 && n.parentElement) iconize(n.parentElement);
    }
}).observe(document.body, {childList: true, subtree: true});
iconize(document.body);
function closeModal() {
  const ov = $('ov');
  if (!ov.classList.contains('show')) return;
  if (document.documentElement.dataset.motion === 'off') {
    ov.classList.remove('show');
    $('modal').innerHTML = '';
    return;
  }
  ov.classList.add('closing');
  clearTimeout(closeT);
  closeT = setTimeout(() => {
    ov.classList.remove('show', 'closing');
    $('modal').innerHTML = '';
    $('modal').style.transform = '';
  }, 190);
}
(() => {
  let y0 = null,
    dy = 0;
  const m = $('modal');
  m.addEventListener(
    'touchstart',
    e => {
      y0 = m.scrollTop <= 0 && !e.target.closest('input,textarea,select,.cal') ? e.touches[0].clientY : null;
      dy = 0;
    },
    {passive: true}
  );
  m.addEventListener(
    'touchmove',
    e => {
      if (y0 === null) return;
      dy = e.touches[0].clientY - y0;
      if (dy > 0) {
        m.style.transition = 'none';
        m.style.transform = `translateY(${dy}px)`;
      }
    },
    {passive: true}
  );
  m.addEventListener('touchend', () => {
    if (y0 === null) return;
    m.style.transition = 'transform .25s var(--ease)';
    if (dy > 110) {
      closeModal();
    } else m.style.transform = '';
    y0 = null;
    setTimeout(() => (m.style.transition = ''), 260);
  });
})();
$('ov').addEventListener('click', e => {
  if (e.target === $('ov') || e.target.closest('[data-close]')) closeModal();
});
$('viewer').onclick = () => $('viewer').classList.remove('show');
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('ov').classList.contains('show')) closeModal();
});
$('prev').onclick = () => shift(-1);
$('next').onclick = () => shift(1);
$('fab').onclick = () => {
  const f = $('fab');
  f.classList.remove('spin');
  void f.offsetWidth;
  f.classList.add('spin');
  haptic('light');
  if (U.tab === 'loans') return loanForm();
  txForm(null);
};
$('themeBtn').onclick = () => {
  const cur =
    S.settings.theme === 'auto'
      ? matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      : S.settings.theme;
  S.settings.theme = cur === 'dark' ? 'light' : 'dark';
  save();
  render();
};
$('langBtn').onclick = () => {
  S.settings.lang = L() === 'ar' ? 'en' : 'ar';
  save();
  render();
};
$('searchBtn').onclick = () => {
  U.tab = 'tx';
  U.search = U.search === null ? '' : null;
  render();
};
let sx = null;
$('main').addEventListener(
  'touchstart',
  e => {
    sx = S && GS().swipe && e.target.closest(SW_SEL) ? null : e.touches[0].clientX;
  },
  {passive: true}
);
$('main').addEventListener('touchend', e => {
  if (sx === null) return;
  const dx = e.changedTouches[0].clientX - sx;
  sx = null;
  if (
    Math.abs(dx) > 80 &&
    $('mnav').style.visibility !== 'hidden' &&
    ['tx', 'stats', 'budget'].includes(U.tab) &&
    U.search === null
  ) {
    const fwd = L() === 'ar' ? dx > 0 : dx < 0;
    shift(fwd ? 1 : -1);
  }
});
document.body.addEventListener('click', e => {
  const g = k => e.target.closest(`[data-${k}]`);
  let el;
  if ((el = g('tab'))) {
    if (U.tab !== el.dataset.tab) haptic('light');
    if (U.selKind) selEnd();
    U.moreSec = null;
    U.tab = el.dataset.tab;
    U.reorder = false;
    U.acctView = null;
    U.loanView = null;
    if (U.tab !== 'tx') U.search = null;
    render();
    window.scrollTo(0, 0);
  } else if ((el = g('sub'))) {
    U.sub = el.dataset.sub;
    U.selDay = null;
    render();
  } else if ((el = g('stype'))) {
    U.statType = el.dataset.stype;
    render();
  } else if ((el = g('ssub'))) {
    U.statSub = el.dataset.ssub;
    render();
  } else if ((el = g('bsub'))) {
    U.budSub = el.dataset.bsub;
    render();
  } else if ((el = g('asub'))) {
    U.accSub = el.dataset.asub;
    haptic('light');
    render();
  } else if ((el = g('rpp'))) {
    U.rp.preset = el.dataset.rpp;
    render();
  } else if ((el = g('fch'))) {
    U.fcH = +el.dataset.fch;
    render();
  } else if ((el = g('goal'))) goalForm(S.goals.find(x => x.id === el.dataset.goal));
  else if ((el = g('gadd'))) goalMoney(el.dataset.gadd, 1);
  else if ((el = g('gsub'))) goalMoney(el.dataset.gsub, -1);
  else if ((el = g('srange'))) {
    U.statRange = el.dataset.srange;
    render();
  } else if ((el = g('lfilter'))) {
    U.loanFilter = el.dataset.lfilter;
    render();
  } else if ((el = g('lsub'))) {
    U.loanSub = el.dataset.lsub;
    render();
  } else if ((el = g('loanpay'))) payForm(el.dataset.loanpay);
  else if ((el = g('loan'))) {
    U.loanView = el.dataset.loan;
    U.loanSub = 'schedule';
    render();
    window.scrollTo(0, 0);
  } else if ((el = g('edit'))) {
    const t = S.tx.find(x => x.id === el.dataset.edit);
    if (t) txForm(JSON.parse(JSON.stringify(t)));
  } else if ((el = g('day'))) {
    U.selDay = U.selDay === el.dataset.day ? null : el.dataset.day;
    render();
  } else if ((el = g('gomonth'))) {
    U.m = +el.dataset.gomonth;
    U.sub = 'daily';
    render();
  } else if ((el = g('amove'))) {
    const [id, d] = el.dataset.amove.split('|');
    const a = acc(id);
    const l = S.accounts.filter(x => x.groupId === a.groupId);
    const k = l.indexOf(a),
      o = l[k + +d];
    if (o) {
      const i1 = S.accounts.indexOf(a),
        i2 = S.accounts.indexOf(o);
      S.accounts[i1] = o;
      S.accounts[i2] = a;
      save();
      render();
    }
  } else if ((el = g('explain'))) {
    haptic('light');
    explain(el.dataset.explain);
  } else if ((el = g('xcat'))) {
    const [ty, id] = el.dataset.xcat.split('|');
    const c = cat(ty, id);
    closeModal();
    U.tab = 'tx';
    U.acctView = null;
    U.sf = {
      type: ty,
      acc: EXPL.acc || '',
      from: EXPL.range ? EXPL.range[0] : '',
      to: EXPL.range ? EXPL.range[1] : '',
      min: '',
      max: '',
      tag: ''
    };
    U.search = c ? nm(c) : '';
    render();
  } else if ((el = g('acct'))) {
    closeModal();
    U.tab = 'accounts';
    U.loanView = null;
    U.acctView = el.dataset.acct;
    render();
    window.scrollTo(0, 0);
  } else if ((el = g('bud'))) budgetForm(el.dataset.bud);
  else if ((el = e.target.closest('.swatch[data-accent]'))) {
    S.settings.accent = el.dataset.accent;
    save();
    render();
  } else if ((el = g('catdrill'))) {
    const c = cat(U.statType, el.dataset.catdrill);
    const [a, b] = curRange();
    U.tab = 'tx';
    U.sf = {type: U.statType, acc: '', from: a, to: b, min: '', max: ''};
    U.search = c ? nm(c) : '';
    render();
  } else if ((el = g('rtog'))) {
    const r = S.recurring.find(x => x.id === el.dataset.rtog);
    r.active = !r.active;
    save();
    if (r.active) runRecurring();
    render();
  } else if ((el = g('redit'))) recForm(S.recurring.find(x => x.id === el.dataset.redit));
  else if ((el = g('tuse'))) {
    const tp = S.templates.find(x => x.id === el.dataset.tuse);
    txForm(JSON.parse(JSON.stringify(tp.tpl)));
  } else if ((el = g('tdel'))) {
    const id = el.dataset.tdel;
    undoable(() => {
      S.templates = S.templates.filter(x => x.id !== id);
    });
  } else if ((el = g('cats'))) catManager(el.dataset.cats);
  else if ((el = g('bkn'))) backupModal();
});
const tip = $('tip');
document.addEventListener('pointermove', e => {
  const el = e.target.closest && e.target.closest('[data-tip]');
  if (!el) {
    tip.style.display = 'none';
    return;
  }
  tip.textContent = el.dataset.tip;
  tip.style.display = 'block';
  const w = tip.offsetWidth;
  tip.style.left = Math.max(6, Math.min(innerWidth - w - 6, e.clientX - w / 2)) + 'px';
  tip.style.top = e.clientY - 42 + 'px';
});
document.addEventListener('pointerdown', e => {
  if (!(e.target.closest && e.target.closest('[data-tip]'))) tip.style.display = 'none';
});
window.androidBack = function () {
  if (CAM) {
    CAM.result = {files: []};
    camClose();
    return true;
  }
  if (RCV) {
    RCV.close();
    return true;
  }
  if ($('lock').classList.contains('show')) {
    if (pinMode && pinMode !== 'unlock') {
      $('lock').classList.remove('show');
      pinMode = null;
    }
    return true;
  }
  if ($('viewer').classList.contains('show')) {
    $('viewer').classList.remove('show');
    return true;
  }
  if ($('ov').classList.contains('show')) {
    closeModal();
    return true;
  }
  if (OPEN) {
    closeSw(OPEN);
    OPEN = null;
    return true;
  }
  if (U.selKind) {
    selEnd();
    return true;
  }
  if (U.tab === 'more' && U.moreSec) {
    U.moreSec = null;
    render();
    return true;
  }
  if (U.search !== null) {
    U.search = null;
    render();
    return true;
  }
  if (U.acctView) {
    U.acctView = null;
    render();
    return true;
  }
  if (U.loanView) {
    U.loanView = null;
    render();
    return true;
  }
  if (U.tab !== 'tx') {
    U.tab = 'tx';
    render();
    return true;
  }
  return false;
};

/* ================= More hub ================= */
const MSECS = [
  ['appear', '🎨', 'appearance', '--s1'],
  ['prof', '🗂️', 'prfT', '--s3'],
  ['gest', '👆', 'gestT', '--s7'],
  ['rec', '🔁', 'recurring', '--s3'],
  ['tpl', '⭐', 'templates', '--s4'],
  ['cats', '🏷️', 'categories', '--s5'],
  ['set', '⚙️', 'settings', '--sOther'],
  ['sec', '🔐', 'security', '--s8'],
  ['rem', '🔔', 'remT', '--s2'],
  ['rcpt', '🧾', 'rcSecT', '--s4'],
  ['bk', '💾', 'backup', '--s6'],
  ['bank', '🏦', 'bkT', '--s2'],
  ['sync', '🔄', 'syT', '--s7']
];
const stripEm = x => String(x).replace(/^[^\p{L}\p{N}]+/u, '');
function moreTiles() {
  const has = k => k !== 'rem' || !!remindersHTML();
  return `<div class="tiles" id="moreTiles">${MSECS.filter(([k]) => has(k))
    .map(
      ([k, ic, l, c], i) =>
        `<button class="tile" data-msec="${k}" style="--c:var(${c});animation-delay:${i * 35}ms"><i>${ic}</i><span>${stripEm(T(l))}</span></button>`
    )
    .join('')}</div>`;
}
function moreView() {
  const sec = window.__T_MOREALL ? '*' : U.moreSec;
  const m = $('main');
  m.querySelectorAll('[data-msec]').forEach(
    b =>
      (b.onclick = () => {
        U.moreSec = b.dataset.msec;
        haptic('light');
        render();
        window.scrollTo(0, 0);
      })
  );
  if (sec === '*') return;
  m.querySelectorAll('.card[data-sec]').forEach(c => (c.style.display = c.dataset.sec === sec ? '' : 'none'));
  $('moreTiles').style.display = sec ? 'none' : '';
  if (sec) {
    const d = MSECS.find(x => x[0] === sec);
    const c = m.querySelector(`.card[data-sec="${sec}"]`);
    if (c) {
      const h = c.querySelector('h3');
      if (h && h.firstChild && h.firstChild.nodeType === 3)
        h.firstChild.textContent = stripEm(h.firstChild.textContent);
    }
    $('title').innerHTML =
      `<button class="iconbtn secback" id="secBack" aria-label="${T('back')}">${L() === 'ar' ? '›' : '‹'}</button>${d ? d[1] + ' ' + esc(stripEm(T(d[2]))) : ''}`;
    $('secBack').onclick = () => {
      U.moreSec = null;
      render();
    };
  }
}
