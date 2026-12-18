/* ================= Asset attachments: photos of the receipt, the item, documents =================
   a.att = [{id, k, d}] — id is a key in the on-device photo store (IDB, encrypted with the passcode like
   receipt photos), k the type (ATK), d the day it was added. Photos of the transfer that paid for the asset
   (a.fundTx) are shown with them, read-only. Hooks: assetForm:fields/bind/save, assetView:body/bind (26). */
Object.assign(I18N.en, {
  atT: 'Attachments',
  atAdd: 'Add photo',
  atHint: 'Photos stay on this device only (encrypted with your passcode if it is on) and go into backups.',
  atType: 'Type for new photos',
  atTap: 'Tap the label on a photo to change its type.',
  atRcpt: 'Receipt',
  atItem: 'The item',
  atDoc: 'Document',
  atOth: 'Other',
  atFund: 'From the purchase transaction',
  atNone: 'No photos yet',
  atAdded: 'Photo added',
  atDelQ: 'Remove this photo?'
});
Object.assign(I18N.ar, {
  atT: 'المرفقات',
  atAdd: 'إضافة صورة',
  atHint: 'الصور تبقى على هذا الجهاز فقط (مشفّرة برمز القفل إن كان مفعّلاً) وتدخل في النسخة الاحتياطية.',
  atType: 'نوع الصور الجديدة',
  atTap: 'اضغط على عنوان الصورة لتغيير نوعها.',
  atRcpt: 'إيصال',
  atItem: 'صورة الأصل',
  atDoc: 'مستند',
  atOth: 'أخرى',
  atFund: 'من معاملة الشراء',
  atNone: 'لا توجد صور بعد',
  atAdded: 'أُضيفت الصورة',
  atDelQ: 'حذف هذه الصورة؟'
});
const ATK = {rcpt: ['🧾', 'atRcpt'], item: ['🖼️', 'atItem'], doc: ['📑', 'atDoc'], oth: ['📎', 'atOth']};
const ATKS = Object.keys(ATK);
const asAtt = a => (a && Array.isArray(a.att) ? a.att : []);
/* photos of the transfer that bought it */
function asFundPh(a) {
  const t = a && a.fundTx && S.tx.find(x => x.id === a.fundTx);
  return t ? t.photos || [] : [];
}
const asAttN = a => asAtt(a).length + asFundPh(a).length;
/* every photo id that data still uses — the start-up clean-up keeps these */
function photoIdsUsed() {
  return new Set([...S.tx.flatMap(t => t.photos || []), ...(S.assets || []).flatMap(a => asAtt(a).map(x => x.id))]);
}
/* the next type: a receipt first, then the item */
const atNextK = l => (l.some(x => x.k === 'rcpt') ? 'item' : 'rcpt');
async function atPick(files, k) {
  const out = [];
  for (const f of files) {
    try {
      const d = await shrinkImage(f, 1600);
      out.push({id: await photoPut(d), k, d: todayS()});
    } catch (err) {
      toast('⚠️ ' + err);
    }
  }
  return out;
}
function atThumbs(l, edit, fund) {
  const th = (x, i) =>
    `<div class="thumb atth" data-ph="${x.id}"><img alt="${esc(T(ATK[x.k] ? ATK[x.k][1] : 'atOth'))}"><button type="button" class="atk" data-atk="${i}">${(ATK[x.k] || ATK.oth)[0]} ${T((ATK[x.k] || ATK.oth)[1])}</button>${edit ? `<button type="button" class="x" data-atdel="${i}" aria-label="✕">✕</button>` : ''}</div>`;
  const f = (fund || []).map(
    id => `<div class="thumb atth" data-ph="${id}"><img alt=""><span class="atk ro">💸</span></div>`
  );
  return `<div class="thumbs">${l.map(th).join('')}${f.join('')}</div>${f.length ? `<div class="muted" style="font-size:12px;margin-top:4px">💸 ${T('atFund')}</div>` : ''}`;
}
async function atLoad(el) {
  if (!el) return;
  for (const b of el.querySelectorAll('[data-ph]')) {
    const src = await photoGet(b.dataset.ph);
    const im = b.querySelector('img');
    if (im && src) im.src = src;
  }
}
/* taps inside a thumbs box: the label cycles the type, ✕ removes, the photo opens */
function atBind(el, l, ch) {
  el.onclick = e => {
    const k = e.target.closest('[data-atk]');
    if (k) {
      const x = l[+k.dataset.atk];
      x.k = ATKS[(ATKS.indexOf(x.k) + 1) % ATKS.length];
      haptic('light');
      return ch();
    }
    const d = e.target.closest('[data-atdel]');
    if (d) {
      if (GS().confirm && !confirm(T('atDelQ'))) return;
      l.splice(+d.dataset.atdel, 1);
      return ch();
    }
    const th = e.target.closest('[data-ph]');
    if (th && th.querySelector('img').src) viewPhoto(th.querySelector('img').src);
  };
}
const atAddBtn = id =>
  `<label class="btn ghost sm atadd">📷 ${T('atAdd')}<input type="file" accept="image/*" id="${id}" multiple hidden></label>`;

/* ---------- the asset form ---------- */
let AF = null;
hook('assetForm:fields', a => {
  return `<div class="f atbox" id="atF"><span class="muted" style="font-weight:600">📎 ${T('atT')}</span>
   <div class="muted" style="font-size:12.5px;margin:6px 0 4px">${T('atType')}</div><div class="chips" id="atK">${ATKS.map(k => `<span class="chip" data-atkn="${k}">${ATK[k][0]} ${T(ATK[k][1])}</span>`).join('')}</div>
   <div id="atTh"></div>${atAddBtn('atIn')}<div class="muted" style="font-size:12px;margin-top:6px">${T('atHint')}</div></div>`;
});
hook('assetForm:bind', a => {
  AF = {l: JSON.parse(JSON.stringify(asAtt(a))), k: ''};
  AF.k = atNextK(AF.l);
  const draw = () => {
    $('atK')
      .querySelectorAll('[data-atkn]')
      .forEach(c => c.classList.toggle('on', c.dataset.atkn === AF.k));
    $('atTh').innerHTML = AF.l.length || asFundPh(a).length ? atThumbs(AF.l, 1, asFundPh(a)) : '';
    if (AF.l.length)
      $('atTh').insertAdjacentHTML('beforeend', `<div class="muted" style="font-size:12px">${T('atTap')}</div>`);
    atLoad($('atTh'));
  };
  $('atK').onclick = e => {
    const c = e.target.closest('[data-atkn]');
    if (!c) return;
    AF.k = c.dataset.atkn;
    draw();
  };
  atBind($('atTh'), AF.l, draw);
  $('atIn').onchange = async e => {
    const fs = [...e.target.files];
    e.target.value = '';
    AF.l.push(...(await atPick(fs, AF.k)));
    AF.k = AF.k === 'rcpt' ? atNextK(AF.l) : AF.k;
    draw();
  };
  draw();
});
hook('assetForm:save', o => {
  if (!AF) return;
  if (AF.l.length) o.att = AF.l;
  else delete o.att;
  AF = null;
});

/* ---------- the details sheet ---------- */
function atViewHTML(a) {
  const l = asAtt(a),
    f = asFundPh(a);
  return `<h3 style="margin:14px 0 4px;font-size:15px">📎 ${T('atT')}${l.length + f.length ? ` · ${l.length + f.length}` : ''}</h3>
   <div id="atV">${l.length + f.length ? atThumbs(l, 0, f) : `<div class="muted">${T('atNone')}</div>`}</div>${atAddBtn('atVIn')}`;
}
hook('assetView:body', a => `<div id="atVW">${atViewHTML(a)}</div>`);
hook('assetView:bind', a => {
  const bind = () => {
    if (!$('atVW')) return;
    a.att = asAtt(a);
    atBind($('atV'), a.att, () => {
      a.mt = Date.now();
      if (!a.att.length) delete a.att;
      save();
      redraw();
    });
    $('atVIn').onchange = async e => {
      const fs = [...e.target.files];
      e.target.value = '';
      const add = await atPick(fs, atNextK(asAtt(a)));
      if (!add.length) return;
      a.att = [...asAtt(a), ...add];
      a.mt = Date.now();
      save();
      toast(T('atAdded'));
      redraw();
      render();
    };
    atLoad($('atV'));
  };
  const redraw = () => {
    if (!$('atVW')) return;
    $('atVW').innerHTML = atViewHTML(a);
    bind();
  };
  bind();
});
