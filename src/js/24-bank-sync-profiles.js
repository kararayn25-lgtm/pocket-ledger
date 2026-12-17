/* ================= item 18: bank messages → review queue ================= */
Object.assign(I18N.en, {
  bkT: 'Bank messages',
  bkRev: '{0} bank messages to review',
  bkRevT: 'Review bank messages',
  bkAdd: 'Add',
  bkIgn: 'Ignore',
  bkIgnAll: 'Ignore all',
  bkPaste: 'Paste a message',
  bkPastePh: 'Paste the SMS or notification text here',
  bkRead: 'Read',
  bkNone: 'No messages waiting.',
  bkDup: 'Looks already added',
  bkAcc: 'Allow notification access',
  bkAccOn: 'Reading bank notifications: on',
  bkAccH:
    'Walletti keeps only notifications that look like a payment or deposit, on this phone, for you to review. Turn it on for Walletti in the list that opens.',
  bkWebH: 'Copy a bank SMS and paste it here: the amount, shop and date are filled in for you.',
  bkBad: 'No amount found in this message',
  bkMute: 'Ignore this app',
  bkMuted: 'Messages from {0} will be ignored',
  bkCard: 'card'
});
Object.assign(I18N.ar, {
  bkT: 'رسائل المصرف',
  bkRev: '{0} رسائل مصرفية للمراجعة',
  bkRevT: 'مراجعة رسائل المصرف',
  bkAdd: 'إضافة',
  bkIgn: 'تجاهل',
  bkIgnAll: 'تجاهل الكل',
  bkPaste: 'لصق رسالة',
  bkPastePh: 'الصق نص الرسالة أو الإشعار هنا',
  bkRead: 'قراءة',
  bkNone: 'لا رسائل بانتظار المراجعة.',
  bkDup: 'يبدو أنها مضافة سابقاً',
  bkAcc: 'السماح بقراءة الإشعارات',
  bkAccOn: 'قراءة إشعارات المصرف: مفعّلة',
  bkAccH:
    'يحتفظ واليتي فقط بالإشعارات التي تبدو دفعاً أو إيداعاً، على هذا الهاتف، لتراجعها. فعّل واليتي في القائمة التي ستفتح.',
  bkWebH: 'انسخ رسالة المصرف والصقها هنا: يُملأ المبلغ والمحل والتاريخ تلقائياً.',
  bkBad: 'لم أجد مبلغاً في هذه الرسالة',
  bkMute: 'تجاهل هذا التطبيق',
  bkMuted: 'ستُتجاهل رسائل {0}',
  bkCard: 'بطاقة'
});
function parseBankMsg(text, when) {
  const t = rcDig(String(text || '')).replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '');
  if (/(otp|رمز التحقق|رمز التفعيل|كلمة المرور|verification code|one[- ]time)/i.test(t)) return null;
  const CUR = '(IQD|USD|EUR|د\\.?\\s?ع|دينار|دولار|\\$|€)',
    NUM = '(\\d{1,3}(?:,\\d{3})+(?:\\.\\d{1,2})?|\\d+(?:\\.\\d{1,2})?)';
  const curOf = c => (/usd|\$|دولار/i.test(c) ? 'USD' : /eur|€/i.test(c) ? 'EUR' : 'IQD');
  const BAL = /(رصيد|الرصيد|balance|bal\.?|avail|المتاح|limit|الحد)\W{0,3}[^\d\n]{0,14}$/i;
  const cs = [];
  for (const m of t.matchAll(new RegExp(NUM + '\\s*' + CUR + '|' + CUR + '\\s*' + NUM, 'gi'))) {
    const n = m[1] || m[4],
      c = m[2] || m[3];
    const v = +String(n).replace(/,/g, '');
    if (!(v > 0)) continue;
    cs.push({v, cur: curOf(c), bal: BAL.test(t.slice(Math.max(0, m.index - 26), m.index)), i: m.index});
  }
  const DEB = /(خصم|سحب|شراء|دفع|مدفوع|صادر|تسديد|debited|debit|purchase|spent|paid|payment|withdraw|pos\b|charged)/i,
    CRE = /(ايداع|إيداع|استلام|وارد|أضيف|اضافة|إضافة|credited|received|deposit|refund|استرجاع|راتب|salary|incoming)/i;
  let amt = cs.find(x => !x.bal);
  if (!amt) {
    const m =
      t.match(new RegExp(DEB.source + '[^\\d\\n]{0,25}' + NUM, 'i')) ||
      t.match(new RegExp(CRE.source + '[^\\d\\n]{0,25}' + NUM, 'i'));
    if (m) amt = {v: +m[2].replace(/,/g, ''), cur: 'IQD'};
  }
  if (!amt || !(amt.v > 0)) return null;
  const d = t.search(DEB),
    c = t.search(CRE);
  let type = d >= 0 && (c < 0 || d <= c) ? 'exp' : c >= 0 ? 'inc' : 'exp';
  let merchant = '';
  const mm = t.match(
    /(?:\bat\b|\bfrom\b|\bto\b|لدى|عند|في متجر|من متجر|merchant\s*:?|التاجر\s*:?)\s+([^\n,.;:()\d]{2,40})/i
  );
  if (mm)
    merchant = mm[1]
      .replace(/\s+(on|with|via|using|card|بتاريخ|بمبلغ|بطاقة|الساعة|في تاريخ)(?=\s|$).*$/i, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 40);
  const cd = t.match(/(?:\*{2,}|x{2,}|ending(?: in)?|المنتهية\s*(?:ب|بـ)?|بطاقة\s*(?:رقم)?)\s*(\d{4})\b/i);
  const bal = cs.find(x => x.bal);
  let date = '';
  const dm =
    t.match(/\b(20\d{2})[-\/.](\d{1,2})[-\/.](\d{1,2})\b/) ||
    t.match(/\b(\d{1,2})[-\/.](\d{1,2})[-\/.](20\d{2}|\d{2})\b/);
  if (dm) {
    const a = dm[1].length === 4 ? [+dm[1], +dm[2], +dm[3]] : [+dm[3] < 100 ? 2000 + +dm[3] : +dm[3], +dm[2], +dm[1]];
    const x = new Date(a[0], a[1] - 1, a[2]);
    if (x.getMonth() === a[1] - 1 && x <= new Date() && Date.now() - x < 400 * 864e5) date = ymd(x);
  }
  if (!date) date = ymd(when ? new Date(when) : new Date());
  return {
    amount: amt.v,
    cur: amt.cur,
    type,
    merchant,
    card: cd ? cd[1] : '',
    balance: bal ? bal.v : null,
    date,
    sure: d >= 0 || c >= 0
  };
}
function bankDup(p) {
  return S.tx.find(
    t =>
      t.type === p.type &&
      Math.abs(conv(t.amount, txCur(t)) - conv(p.amount, p.cur)) < 0.01 &&
      Math.abs(parseD(t.date) - parseD(p.date)) <= 864e5 * 1.5
  );
}
function bankQueue() {
  S.bankQ = S.bankQ || [];
  return S.bankQ;
}
function bankPending() {
  return bankQueue().filter(q => q.st === 'new');
}
function bankPush(items) {
  const Q = bankQueue(),
    mute = S.settings.bankMute || [];
  let n = 0;
  for (const it of items) {
    if (!it || !it.text || mute.includes(it.pkg)) continue;
    if (Q.some(q => q.id === it.id || (q.text === it.text && Math.abs((q.t || 0) - (it.t || 0)) < 6e5))) continue;
    const p = parseBankMsg(it.text, it.t);
    if (!p) continue;
    const dup = bankDup(p);
    Q.push({
      id: it.id || 'm' + uid(),
      t: it.t || Date.now(),
      app: it.app || '',
      pkg: it.pkg || '',
      text: String(it.text).slice(0, 600),
      p,
      st: 'new',
      dup: dup ? dup.id : ''
    });
    n++;
  }
  const cut = Date.now() - 60 * 864e5;
  S.bankQ = Q.filter(q => q.st === 'new' || q.t > cut).slice(-300);
  return n;
}
function bankPull() {
  const ab = AB();
  if (!S || !ab || !ab.bankPull) return 0;
  let a = [];
  try {
    a = JSON.parse(ab.bankPull() || '[]');
  } catch (e) {}
  if (!a.length) return 0;
  const n = bankPush(a);
  if (n) {
    save();
    if (U.tab === 'tx' && U.sub === 'today') render();
  }
  return n;
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible')
    try {
      bankPull();
    } catch (e) {
      logErr('bank', e);
    }
});
function bankTx(q) {
  const p = q.p;
  const t = {
    type: p.type,
    amount: String(p.amount),
    cur: p.cur,
    date: p.date,
    note: p.merchant || '',
    shop: p.type === 'exp' ? p.merchant || '' : '',
    desc: '',
    accountId: (S.accounts.find(a => !a.hidden && !a.loanId && (a.cur || 'IQD') === p.cur) || S.accounts[0]).id
  };
  try {
    const g = guessCat(p.type, {merchant: p.merchant, text: q.text});
    if (g) {
      t.catId = g.catId;
      t.sub = g.sub || '';
    }
  } catch (e) {}
  return t;
}
function bankReview() {
  const L = bankPending();
  openModal(`<h2>🏦 ${T('bkRevT')}<button class="iconbtn" data-close>✕</button></h2>
   <details class="wbox"${L.length ? '' : ' open'}><summary><b>📋 ${T('bkPaste')}</b></summary><textarea class="i" id="bkTxt" rows="3" placeholder="${T('bkPastePh')}" style="margin-top:8px"></textarea><button class="btn sm" id="bkGo2" style="margin-top:6px">${T('bkRead')}</button></details>
   <div class="list" style="margin-top:10px">${
     L.length
       ? L.map(q => {
           const p = q.p;
           return `<div class="li bkq" style="display:block"><div class="row" style="flex-wrap:nowrap;gap:10px"><div class="ic">${p.type === 'inc' ? '💰' : '💳'}</div><div class="grow"><b class="${p.type === 'inc' ? 'inc' : 'exp'}">${fmt(p.amount, p.cur)}</b>${p.merchant ? ' · ' + esc(p.merchant) : ''}
     <div class="muted">${esc(q.app || '')} · ${fdate(p.date)}${p.card ? ' · ' + T('bkCard') + ' •' + esc(p.card) : ''}${q.dup ? ` · <span class="badge">${T('bkDup')}</span>` : ''}</div></div></div>
     <div class="muted" dir="auto" style="font-size:12px;margin:6px 0;white-space:pre-wrap;max-height:3.2em;overflow:hidden">${esc(q.text)}</div>
     <div class="row"><button class="btn sm" data-bkadd="${esc(q.id)}">＋ ${T('bkAdd')}</button><button class="btn ghost sm" data-bkign="${esc(q.id)}">${T('bkIgn')}</button>${q.pkg ? `<button class="btn ghost sm" data-bkmute="${esc(q.pkg)}" data-app="${esc(q.app)}">${T('bkMute')}</button>` : ''}</div></div>`;
         }).join('')
       : `<div class="empty">${T('bkNone')}</div>`
   }</div>
   ${L.length > 1 ? `<button class="btn ghost danger sm" id="bkIgnAll" style="margin-top:10px">${T('bkIgnAll')}</button>` : ''}`);
  const fq = id => bankQueue().find(q => q.id === id);
  $('bkGo2').onclick = () => {
    const v = $('bkTxt').value.trim();
    if (!v) return;
    const n = bankPush([{id: 'p' + uid(), t: Date.now(), app: '', text: v}]);
    if (!n) {
      toast(T('bkBad'));
      return;
    }
    save();
    bankReview();
  };
  $('modal')
    .querySelectorAll('[data-bkadd]')
    .forEach(
      b =>
        (b.onclick = () => {
          const q = fq(b.dataset.bkadd);
          if (!q) return;
          q.st = 'added';
          save();
          closeModal();
          setTimeout(() => txForm(bankTx(q)), 220);
        })
    );
  $('modal')
    .querySelectorAll('[data-bkign]')
    .forEach(
      b =>
        (b.onclick = () => {
          const q = fq(b.dataset.bkign);
          if (q) q.st = 'ignored';
          save();
          bankReview();
          render();
        })
    );
  $('modal')
    .querySelectorAll('[data-bkmute]')
    .forEach(
      b =>
        (b.onclick = () => {
          const k = b.dataset.bkmute;
          S.settings.bankMute = [...new Set([...(S.settings.bankMute || []), k])];
          bankQueue().forEach(q => {
            if (q.pkg === k && q.st === 'new') q.st = 'ignored';
          });
          save();
          toast(T('bkMuted', b.dataset.app || k));
          bankReview();
          render();
        })
    );
  if ($('bkIgnAll'))
    $('bkIgnAll').onclick = () => {
      bankPending().forEach(q => (q.st = 'ignored'));
      save();
      closeModal();
      render();
    };
}
function bankCardHTML() {
  const ab = AB();
  const n = bankPending().length;
  const and = !!(ab && ab.bankAccess);
  const on =
    and &&
    (() => {
      try {
        return ab.bankAccess();
      } catch (e) {
        return false;
      }
    })();
  return `<div class="card" data-sec="bank"><h3>🏦 ${T('bkT')}</h3><div style="padding:10px 14px 14px"><div class="muted" style="margin-bottom:10px">${and ? (on ? T('bkAccOn') : T('bkAccH')) : T('bkWebH')}</div>
   <div class="row">${and && !on ? `<button class="btn sm" id="bkAccB">${T('bkAcc')}</button>` : ''}<button class="btn ${and && !on ? 'ghost ' : ''}sm" id="bkRevB">${n ? T('bkRev', n) : T('bkPaste')}</button></div></div></div>`;
}
function bankBind() {
  if ($('bkAccB'))
    $('bkAccB').onclick = () => {
      try {
        suppressLock();
        AB().openBankAccess();
      } catch (e) {}
    };
  if ($('bkRevB')) $('bkRevB').onclick = bankReview;
}

/* ================= item 19: encrypted sync through one file in a shared folder ================= */
Object.assign(I18N.en, {
  syT: 'Sync between devices',
  syH: 'Both devices use the same folder (Google Drive, OneDrive or Syncthing folder chosen under Backup) and the same sync password. The file is encrypted; nobody can read it without the password.',
  syHWeb:
    'Export the sync file to iCloud Drive / Files, then import it on the other device (and back). The file is encrypted with your sync password.',
  syPw: 'Sync password',
  syPw2: 'Repeat password',
  syOn: 'Turn on sync',
  syOff: 'Turn off',
  syNow: 'Sync now',
  syLast: 'Last sync: {0}',
  syNever: 'never',
  syDone: 'Synced: {0} new, {1} removed',
  syWrong: 'Wrong sync password for the file in this folder',
  syNoFolder: 'Choose a backup folder first (Backup › Automatic backup folder)',
  syExp: 'Export sync file',
  syImp: 'Import sync file',
  syShort: 'Use at least 8 characters',
  syBad: 'This is not a Walletti sync file'
});
Object.assign(I18N.ar, {
  syT: 'المزامنة بين الأجهزة',
  syH: 'يستخدم الجهازان المجلد نفسه (Google Drive أو OneDrive أو مجلد Syncthing يُختار من النسخ الاحتياطي) وكلمة مرور المزامنة نفسها. الملف مشفّر ولا يُقرأ بدون كلمة المرور.',
  syHWeb:
    'صدّر ملف المزامنة إلى iCloud Drive / الملفات، ثم استورده في الجهاز الآخر (وبالعكس). الملف مشفّر بكلمة مرور المزامنة.',
  syPw: 'كلمة مرور المزامنة',
  syPw2: 'أعد كلمة المرور',
  syOn: 'تفعيل المزامنة',
  syOff: 'إيقاف',
  syNow: 'زامن الآن',
  syLast: 'آخر مزامنة: {0}',
  syNever: 'أبداً',
  syDone: 'تمت المزامنة: {0} جديد، {1} محذوف',
  syWrong: 'كلمة مرور المزامنة خاطئة لملف هذا المجلد',
  syNoFolder: 'اختر مجلد النسخ الاحتياطي أولاً (النسخ الاحتياطي › مجلد النسخ التلقائي)',
  syExp: 'تصدير ملف المزامنة',
  syImp: 'استيراد ملف المزامنة',
  syShort: 'استخدم 8 أحرف على الأقل',
  syBad: 'هذا ليس ملف مزامنة واليتي'
});
const SYNC_FILE = 'walletti-sync.wlt';
const SYNC_ARR = ['tx', 'accounts', 'loans', 'recurring', 'templates', 'prices', 'groups', 'goals'];
const SYNC_LOCAL = ['settings', 'sync', 'bankQ']; /* stay on this device */
async function syncDerive(pass, salt, iter) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    {name: 'PBKDF2', salt: ub64(salt), iterations: iter, hash: 'SHA-256'},
    base,
    256
  );
  return b64(new Uint8Array(bits));
}
const syncKey = k => crypto.subtle.importKey('raw', ub64(k), 'AES-GCM', false, ['encrypt', 'decrypt']);
const syncFolder = () => {
  const ab = AB();
  try {
    return !!(ab && ab.folderRead && ab.hasBackupFolder && ab.hasBackupFolder());
  } catch (e) {
    return false;
  }
};
function syncPayload() {
  const o = {};
  for (const k in S) if (!SYNC_LOCAL.includes(k)) o[k] = S[k];
  return o;
}
function syncIds(o) {
  const b = {};
  for (const k of SYNC_ARR) b[k] = (o[k] || []).map(x => x.id);
  b.cat_exp = ((o.categories || {}).exp || []).map(x => x.id);
  b.cat_inc = ((o.categories || {}).inc || []).map(x => x.id);
  return b;
}
/* three-way merge per list: kept on both → newer edit wins; missing on one side → deleted there if it was there at the last sync, else new */
function syncMergeArr(L, R, base, st) {
  L = L || [];
  R = R || [];
  const B = base ? new Set(base) : null;
  const rm = new Map(R.map(x => [x.id, x])),
    lm = new Map(L.map(x => [x.id, x]));
  const out = [];
  const tm = x => x.mt || x.ts || 0;
  for (const l of L) {
    const r = rm.get(l.id);
    if (r) {
      out.push(tm(r) > tm(l) ? r : l);
    } else if (B && B.has(l.id)) {
      st.del++;
    } else out.push(l);
  }
  for (const r of R) {
    if (lm.has(r.id)) continue;
    if (B && B.has(r.id)) {
      continue;
    }
    out.push(r);
    st.add++;
  }
  return out;
}
function syncMerge(R) {
  const base = (S.sync || {}).base || null,
    st = {add: 0, del: 0};
  const L = S;
  for (const k of SYNC_ARR)
    if (L[k] || R[k]) L[k] = syncMergeArr(L[k], R[k], base && base[k], k === 'tx' ? st : {add: 0, del: 0});
  if (R.categories) {
    L.categories = L.categories || {exp: [], inc: []};
    for (const ty of ['exp', 'inc'])
      L.categories[ty] = syncMergeArr(L.categories[ty], R.categories[ty], base && base['cat_' + ty], {add: 0, del: 0});
  }
  for (const k in R) {
    if (SYNC_ARR.includes(k) || k === 'categories' || SYNC_LOCAL.includes(k)) continue;
    const v = R[k];
    if (v && typeof v === 'object' && !Array.isArray(v)) L[k] = Object.assign({}, v, L[k] || {});
    else if (L[k] === undefined) L[k] = v;
  }
  return st;
}
async function syncPack() {
  const s = S.sync;
  const key = await syncKey(s.k);
  const o = await encStr(JSON.stringify({dev: s.dev, t: Date.now(), data: syncPayload()}), key);
  return JSON.stringify({app: 'walletti-sync', v: 1, salt: s.salt, iter: s.iter, iv: o.iv, ct: o.ct});
}
async function syncUnpack(txt, k) {
  const f = JSON.parse(txt);
  if (f.app !== 'walletti-sync') throw new Error('bad');
  const key = await syncKey(k);
  return JSON.parse(await decStr(f, key));
}
async function syncApply(txt) {
  let st = {add: 0, del: 0};
  if (txt) {
    const r = await syncUnpack(txt, S.sync.k);
    if (r && r.data) st = syncMerge(r.data);
  }
  migrate();
  S.sync.base = syncIds(S);
  S.sync.last = Date.now();
  syncQuiet = true;
  try {
    save();
  } finally {
    syncQuiet = false;
  }
  return st;
}
let syncBusy = false;
async function syncNow(quiet) {
  if (syncBusy || !S || !S.sync || !S.sync.on) return;
  if (!syncFolder()) {
    if (!quiet) toast(T('syNoFolder'));
    return;
  }
  syncBusy = true;
  try {
    const txt = AB().folderRead(SYNC_FILE);
    const st = await syncApply(txt);
    const r = AB().folderWrite(SYNC_FILE, await syncPack());
    if (r !== 'ok') throw new Error(r);
    if (!quiet || st.add || st.del) {
      toast(T('syDone', st.add, st.del));
      render();
    }
  } catch (e) {
    logErr('sync', e);
    if (!quiet) toast(/operation|decrypt/i.test(String((e && e.name) || e)) ? T('syWrong') : T('storageErr'));
  } finally {
    syncBusy = false;
  }
}
let syncT = null,
  syncQuiet = false;
function syncSoon() {
  if (syncQuiet) return;
  if (!(S && S.sync && S.sync.on && syncFolder())) return;
  clearTimeout(syncT);
  syncT = setTimeout(() => syncNow(true), 20000);
}
async function syncEnable(pass) {
  if (pass.length < 8) {
    toast(T('syShort'));
    return false;
  }
  let salt = newSalt(),
    iter = ITER;
  let remote = '';
  if (syncFolder()) {
    try {
      remote = AB().folderRead(SYNC_FILE);
    } catch (e) {}
  }
  if (remote) {
    try {
      const f = JSON.parse(remote);
      salt = f.salt;
      iter = f.iter || ITER;
    } catch (e) {}
  }
  const k = await syncDerive(pass, salt, iter);
  if (remote) {
    try {
      await syncUnpack(remote, k);
    } catch (e) {
      toast(T('syWrong'));
      return false;
    }
  }
  S.sync = {on: true, k, salt, iter, dev: uid(), base: null, last: 0};
  save();
  if (syncFolder()) await syncNow();
  return true;
}
function syncCardHTML() {
  const s = S.sync || {},
    and = !!(AB() && AB().folderRead);
  return `<div class="card" data-sec="sync"><h3>🔄 ${T('syT')}</h3><div style="padding:10px 14px 14px"><div class="muted" style="margin-bottom:10px">${and ? T('syH') : T('syHWeb')}</div>
   ${
     s.on
       ? `<div class="muted" style="margin-bottom:8px">${T('syLast', s.last ? new Date(s.last).toLocaleString() : T('syNever'))}</div><div class="row">${and ? `<button class="btn sm" id="syNow">${T('syNow')}</button>` : ''}${!and ? `<button class="btn sm" id="syExp">${T('syExp')}</button><label class="btn ghost sm" style="cursor:pointer">${T('syImp')}<input type="file" id="syImp" hidden></label>` : ''}<button class="btn ghost sm" id="syOff">${T('syOff')}</button></div>`
       : `<div class="grid2"><label class="f"><span>${T('syPw')}</span><input class="i" type="password" id="syP1" autocomplete="new-password"></label><label class="f"><span>${T('syPw2')}</span><input class="i" type="password" id="syP2" autocomplete="new-password"></label></div><button class="btn sm" id="syOn">${T('syOn')}</button>`
   }</div></div>`;
}
function syncBind() {
  if ($('syOn'))
    $('syOn').onclick = async () => {
      const a = $('syP1').value,
        b = $('syP2').value;
      if (a !== b) return toast(T('pwMismatch'));
      if (!hasSubtle()) return toast(T('noCrypto'));
      $('syOn').disabled = true;
      if (await syncEnable(a)) render();
      else $('syOn').disabled = false;
    };
  if ($('syNow')) $('syNow').onclick = () => syncNow(false);
  if ($('syOff'))
    $('syOff').onclick = () => {
      delete S.sync;
      save();
      render();
    };
  if ($('syExp'))
    $('syExp').onclick = async () => {
      download(SYNC_FILE, await syncPack(), 'application/octet-stream');
      S.sync.base = syncIds(S);
      S.sync.last = Date.now();
      syncQuiet = true;
      save();
      syncQuiet = false;
      render();
    };
  if ($('syImp'))
    $('syImp').onchange = e => {
      const f = e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = async () => {
        try {
          const st = await syncApply(String(r.result));
          toast(T('syDone', st.add, st.del));
          render();
        } catch (x) {
          toast(/decrypt|operation/i.test(String(x && x.name)) ? T('syWrong') : T('syBad'));
        }
      };
      r.readAsText(f);
      e.target.value = '';
    };
}

/* ================= item 20: profiles (personal / foundation …), each with its own data ================= */
Object.assign(I18N.en, {
  prfT: 'Profiles',
  prfH: 'Keep separate books — e.g. personal and the foundation. Each profile has its own accounts, transactions and budgets; the passcode and settings of this device are shared.',
  prfAdd: 'Add profile',
  prfName: 'Profile name',
  prfMain: 'Personal',
  prfDel: 'Delete profile',
  prfDelQ: 'Delete the profile “{0}” and all its data?',
  prfSw: 'Switched to {0}',
  prfRen: 'Rename'
});
Object.assign(I18N.ar, {
  prfT: 'الملفات الشخصية',
  prfH: 'احتفظ بدفاتر منفصلة — مثلاً الشخصي والمؤسسة. لكل ملف حساباته ومعاملاته وميزانياته؛ ورمز القفل وإعدادات الجهاز مشتركة.',
  prfAdd: 'إضافة ملف',
  prfName: 'اسم الملف',
  prfMain: 'الشخصي',
  prfDel: 'حذف الملف',
  prfDelQ: 'حذف الملف «{0}» وكل بياناته؟',
  prfSw: 'تم التبديل إلى {0}',
  prfRen: 'إعادة تسمية'
});
const PRF_IC = ['👤', '🏛️', '💼', '🏠', '🎓', '🤲', '🏥', '🚗'];
function profList() {
  const l = M.profiles || [];
  return [{id: 'main', name: M.mainName || T('prfMain'), icon: M.mainIcon || '👤'}, ...l];
}
const profCur = () => profList().find(p => p.id === (M.prof || 'main')) || profList()[0];
async function profSwitch(id) {
  if (id === (M.prof || 'main')) return;
  await saveChain.catch(() => {});
  await DS.chain.catch(() => {});
  const keep = S.settings;
  const k = id === 'main' ? 'main' : 'p:' + id;
  const raw = await DS.loadK(k);
  let d = null;
  try {
    d = raw ? JSON.parse(raw) : null;
    if (d && d.enc) {
      if (!CK) return;
      d = JSON.parse(await decStr(d));
    }
  } catch (e) {
    logErr('profile', e);
    toast(T('storageErr'));
    return;
  }
  DS.k = k;
  DS.raw = raw;
  M.prof = id;
  saveMeta();
  if (d && d.accounts) S = d;
  else {
    S = defaults();
    S.settings = Object.assign({}, S.settings, {
      lang: keep.lang,
      main: keep.main,
      rates: keep.rates,
      theme: keep.theme,
      accent: keep.accent
    });
  }
  if (keep.pinHash && !M.enc) S.settings.pinHash = keep.pinHash;
  migrate();
  save();
  U.tab = 'tx';
  U.sub = 'today';
  U.acctView = null;
  U.loanView = null;
  closeModal();
  render();
  toast(T('prfSw', profCur().name));
}
function profCardHTML() {
  const cur = M.prof || 'main';
  return `<div class="card" data-sec="prof"><h3>🗂️ ${T('prfT')}</h3><div class="muted" style="padding:8px 14px 0">${T('prfH')}</div><div class="list">${profList()
    .map(
      p => `<div class="li"><div class="ic">${esc(p.icon)}</div><div class="grow"><b>${esc(p.name)}</b>${p.id === cur ? ` <span class="badge">✓</span>` : ''}</div>
    ${p.id !== cur ? `<button class="btn sm" data-prfsw="${p.id}" aria-label="↪ ${esc(p.name || '')}">↪</button>` : ''}<button class="btn ghost sm" data-prfren="${p.id}" aria-label="${T('edit')}" title="${T('edit')}">✏️</button>${p.id !== 'main' && p.id !== cur ? `<button class="btn ghost sm danger" data-prfdel="${p.id}">🗑️</button>` : ''}</div>`
    )
    .join('')}</div>
   <div style="padding:10px 14px 14px"><button class="btn ghost sm" id="prfAdd">＋ ${T('prfAdd')}</button></div></div>`;
}
function profEdit(p) {
  const isNew = !p;
  p = p || {id: uid(), name: '', icon: '🏛️'};
  openModal(`<h2>${isNew ? '＋ ' + T('prfAdd') : '✏️ ' + T('prfRen')}<button class="iconbtn" data-close>✕</button></h2><label class="f"><span>${T('prfName')}</span><input class="i" id="prfN" value="${esc(p.name)}"></label>
   <div class="chips" style="margin:6px 0 12px">${PRF_IC.map(i => `<span class="chip ${p.icon === i ? 'on' : ''}" data-prfi="${i}">${i}</span>`).join('')}</div><button class="btn" id="prfGo" style="width:100%">${T('save')}</button>`);
  let ic = p.icon;
  $('modal')
    .querySelectorAll('[data-prfi]')
    .forEach(
      c =>
        (c.onclick = () => {
          ic = c.dataset.prfi;
          $('modal')
            .querySelectorAll('[data-prfi]')
            .forEach(x => x.classList.toggle('on', x === c));
        })
    );
  $('prfGo').onclick = () => {
    const n = $('prfN').value.trim() || T('unnamed');
    if (p.id === 'main') {
      M.mainName = n;
      M.mainIcon = ic;
    } else {
      M.profiles = M.profiles || [];
      const e = M.profiles.find(x => x.id === p.id);
      if (e) {
        e.name = n;
        e.icon = ic;
      } else M.profiles.push({id: p.id, name: n, icon: ic});
    }
    saveMeta();
    closeModal();
    if (isNew) profSwitch(p.id);
    else render();
  };
}
function profBind() {
  $('main')
    .querySelectorAll('[data-prfsw]')
    .forEach(b => (b.onclick = () => profSwitch(b.dataset.prfsw)));
  $('main')
    .querySelectorAll('[data-prfren]')
    .forEach(b => (b.onclick = () => profEdit(profList().find(p => p.id === b.dataset.prfren))));
  $('main')
    .querySelectorAll('[data-prfdel]')
    .forEach(
      b =>
        (b.onclick = async () => {
          const p = profList().find(x => x.id === b.dataset.prfdel);
          if (!p || !confirm(T('prfDelQ', p.name))) return;
          await DS.delK('p:' + p.id);
          M.profiles = (M.profiles || []).filter(x => x.id !== p.id);
          saveMeta();
          render();
        })
    );
  if ($('prfAdd')) $('prfAdd').onclick = () => profEdit(null);
}
/* the header shows which profile you are in, once there is more than one; tap it to switch */
function profChip() {
  const h = $('title');
  if (!h) return;
  let c = $('prfChip');
  if (profList().length < 2) {
    if (c) c.remove();
    return;
  }
  if (!c) {
    c = document.createElement('button');
    c.id = 'prfChip';
    c.className = 'prfchip noic';
    h.insertAdjacentElement('beforebegin', c);
    c.onclick = () => {
      const l = profList(),
        i = l.findIndex(p => p.id === (M.prof || 'main'));
      profSwitch(l[(i + 1) % l.length].id);
    };
  }
  const p = profCur();
  c.textContent = p.icon;
  c.title = p.name;
  c.setAttribute('aria-label', T('prfT') + ': ' + p.name);
}
