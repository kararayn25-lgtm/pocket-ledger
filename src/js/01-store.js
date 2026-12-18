/* ================= Storage & model ================= */
const KEY = 'pocketLedger.v1';
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad2 = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
const parseD = s => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
const todayS = () => ymd(new Date());
const daysBetween = (a, b) => Math.round((parseD(b) - parseD(a)) / 864e5);
const esc = s =>
  String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
const DEF_GROUPS = [
  ['g_cash', 'gCash', '💵', 'normal'],
  ['g_bank', 'gBank', '🏦', 'normal'],
  ['g_card', 'gCard', '💳', 'card'],
  ['g_sav', 'gSavings', '🐷', 'normal'],
  ['g_inv', 'gInvest', '📈', 'normal'],
  ['g_loan', 'gLoans', '🤝', 'loan'],
  ['g_other', 'gOther', '📦', 'normal']
];
const OLD_GROUP = {
  Cash: 'g_cash',
  Bank: 'g_bank',
  Card: 'g_card',
  Savings: 'g_sav',
  Investment: 'g_inv',
  Loan: 'g_loan',
  Other: 'g_other'
};
const DEF_CATS = {
  exp: [
    ['🍔', 'cFood', ['Groceries', 'Restaurants', 'Snacks']],
    ['🚗', 'cTransport', ['Fuel', 'Taxi', 'Maintenance']],
    ['🏠', 'cHousing', ['Rent', 'Electricity', 'Water', 'Internet']],
    ['🛍️', 'cShopping', ['Clothes', 'Electronics']],
    ['💊', 'cHealth', ['Pharmacy', 'Doctor', 'Lab']],
    ['🎓', 'cEdu', ['Books', 'Courses']],
    ['🎉', 'cFun', []],
    ['👨‍👩‍👧', 'cFamily', []],
    ['🎁', 'cGifts', []],
    ['📱', 'cPhone', []],
    ['💼', 'cWork', []],
    ['❓', 'cOther', []]
  ],
  inc: [
    ['💰', 'cSalary', []],
    ['🩺', 'cClinic', []],
    ['🎁', 'cBonus', []],
    ['📈', 'cInvest', []],
    ['🔁', 'cRefund', []],
    ['❓', 'cOther', []]
  ]
};
function defaults() {
  const C = ([icon, key, subs]) => ({id: uid(), icon, key, name: I18N.en[key], subs: subs.slice()});
  return {
    settings: {
      main: 'IQD',
      rates: {USD: 1310, EUR: 1420},
      symbolAfter: true,
      theme: 'auto',
      accent: 'blue',
      lang: (navigator.language || '').startsWith('ar') ? 'ar' : 'en',
      pinHash: null,
      weekStart: 6,
      monthStart: 1,
      carryOver: false
    },
    groups: DEF_GROUPS.map(([id, key, icon, type]) => ({id, key, name: I18N.en[key], icon, type})),
    accounts: [
      ['aCash', 'g_cash'],
      ['aBank', 'g_bank'],
      ['aCard', 'g_card'],
      ['aSav', 'g_sav']
    ].map(([key, g]) => ({
      id: uid(),
      key,
      name: I18N.en[key],
      groupId: g,
      initial: 0,
      hidden: false,
      limit: 0,
      cur: 'IQD'
    })),
    categories: {exp: DEF_CATS.exp.map(C), inc: DEF_CATS.inc.map(C)},
    tx: [],
    budgets: {},
    recurring: [],
    templates: [],
    loans: []
  };
}
function migrate() {
  try {
    if (S.prices && S.prices.length && !(S.settings && S.settings.pSplit45)) {
      pSplitOld();
    }
  } catch (e) {
    console.warn('pSplit', e);
  }
  const d = defaults();
  S.settings = Object.assign(d.settings, {lang: S.settings && S.settings.lang ? S.settings.lang : 'en'}, S.settings);
  ['tx', 'recurring', 'templates', 'loans', 'goals'].forEach(k => (S[k] = S[k] || []));
  S.budgets = S.budgets || {};
  S.settings.pSplit45 = 1;
  if (!S.settings.main) {
    const c = String(S.settings.currency || 'IQD').trim();
    S.settings.main = /^(usd|\$)$/i.test(c) ? 'USD' : /^(eur|€)$/i.test(c) ? 'EUR' : 'IQD';
  }
  S.settings.rates = Object.assign({USD: 1310, EUR: 1420}, S.settings.rates || {});
  S.accounts.forEach(a => {
    if (!a.cur) a.cur = S.settings.main;
  });
  stampCur();
  S.loans.forEach(l => {
    if (!l.cur) l.cur = acc(l.accountId)?.cur || S.settings.main;
  });
  if (!S.groups) S.groups = d.groups;
  if (!S.groups.some(g => g.type === 'loan')) S.groups.push(d.groups.find(g => g.type === 'loan'));
  const enKey = (val, keys) => keys.find(k => I18N.en[k] === val);
  S.accounts.forEach(a => {
    if (!a.groupId) {
      a.groupId = OLD_GROUP[a.group] || 'g_other';
      delete a.group;
    }
    if (!S.groups.some(g => g.id === a.groupId)) a.groupId = S.groups[0].id;
    if (!a.key && !a.loanId) {
      const k = enKey(a.name, ['aCash', 'aBank', 'aCard', 'aSav']);
      if (k) a.key = k;
    }
  });
  ['exp', 'inc'].forEach(ty =>
    S.categories[ty].forEach(c => {
      if (!c.key) {
        const k = enKey(c.name, DEF_CATS[ty].map(x => x[1]).concat(['cLoanInt']));
        if (k) c.key = k;
      }
    })
  );
}
const APPV = '6.9';
/* ---------- data store: IndexedDB (no 5 MB limit), localStorage only as a fallback ----------
   A small marker in localStorage says the data lives in IndexedDB; clearing site data removes both together. */
const DS = {
  db: null,
  raw: null,
  where: 'ls',
  k: 'main',
  lsk() {
    return this.k === 'main' ? KEY : KEY + ':' + this.k;
  },
  MARK: 'pocketLedger.where',
  chain: Promise.resolve(),
  open() {
    if (this.db) return Promise.resolve(this.db);
    if (!window.indexedDB) return Promise.reject('no');
    return new Promise((res, rej) => {
      let r;
      try {
        r = indexedDB.open('walletData', 1);
      } catch (e) {
        return rej(e);
      }
      r.onupgradeneeded = () => r.result.createObjectStore('kv');
      r.onsuccess = () => {
        this.db = r.result;
        res(this.db);
      };
      r.onerror = () => rej(r.error);
      r.onblocked = () => rej('blocked');
    });
  },
  q(mode, fn) {
    return this.open().then(
      db =>
        new Promise((res, rej) => {
          const tx = db.transaction('kv', mode);
          const x = fn(tx.objectStore('kv'));
          tx.oncomplete = () => res(x && x.result);
          tx.onerror = () => rej(tx.error);
          tx.onabort = () => rej(tx.error);
        })
    );
  },
  async load() {
    const ls = localStorage.getItem(KEY);
    try {
      if (localStorage.getItem(this.MARK) === 'idb') {
        const v = await this.q('readonly', st => st.get('main'));
        if (typeof v === 'string') {
          this.raw = v;
          this.where = 'idb';
          return v;
        }
      } else {
        const old = await this.q('readonly', st => st.get('main'));
        if (typeof old === 'string') await this.q('readwrite', st => st.put(old, 'orphan.' + Date.now()));
      }
      /* move what localStorage had into IndexedDB, check it reads back, then free localStorage */
      if (ls) {
        await this.q('readwrite', st => st.put(ls, 'main'));
        const back = await this.q('readonly', st => st.get('main'));
        if (back === ls) {
          localStorage.setItem(this.MARK, 'idb');
          localStorage.removeItem(KEY);
          this.where = 'idb';
        }
      } else {
        localStorage.setItem(this.MARK, 'idb');
        this.where = 'idb';
      }
    } catch (e) {
      this.where = 'ls';
      logErr('store', e);
    }
    try {
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
    } catch (e) {}
    this.raw = ls;
    return ls;
  },
  get() {
    return this.raw;
  },
  set(str) {
    this.raw = str;
    const k = this.k;
    if (this.where === 'idb') {
      this.chain = this.chain
        .then(() => this.q('readwrite', st => st.put(str, k)))
        .catch(e => {
          logErr('save', e);
          try {
            localStorage.setItem(this.lsk(), str);
            localStorage.removeItem(this.MARK);
            this.where = 'ls';
          } catch (e2) {
            toast(T('storageErr'));
          }
        });
      return;
    }
    try {
      localStorage.setItem(this.lsk(), str);
    } catch (e) {
      toast(T('storageErr'));
    }
  },
  /* another profile's data (item 20) */
  async loadK(k) {
    await this.chain.catch(() => {});
    if (this.where === 'idb') {
      try {
        const v = await this.q('readonly', st => st.get(k));
        return typeof v === 'string' ? v : null;
      } catch (e) {}
    }
    return localStorage.getItem(k === 'main' ? KEY : KEY + ':' + k);
  },
  async delK(k) {
    if (k === 'main') return;
    try {
      await this.q('readwrite', st => st.delete(k));
    } catch (e) {}
    localStorage.removeItem(KEY + ':' + k);
  },
  async clear() {
    this.raw = null;
    localStorage.removeItem(KEY);
    for (const p of M.profiles || []) localStorage.removeItem(KEY + ':p:' + p.id);
    try {
      await this.q('readwrite', st => st.clear());
    } catch (e) {}
  },
  async usage() {
    try {
      const e = await navigator.storage.estimate();
      return e.usage || 0;
    } catch (e) {
      return 0;
    }
  }
};
/* ---------- local error log: stays on the device, you can export it from Settings ---------- */
const ELOG = 'pocketLedger.errors';
function logErr(where, e) {
  try {
    const l = JSON.parse(localStorage.getItem(ELOG) || '[]');
    const m = String((e && (e.stack || e.message)) || e).slice(0, 600);
    if (l.length && l[l.length - 1].m === m) {
      l[l.length - 1].n = (l[l.length - 1].n || 1) + 1;
      l[l.length - 1].t = Date.now();
    } else l.push({t: Date.now(), w: String(where).slice(0, 40), m, v: APPV});
    localStorage.setItem(ELOG, JSON.stringify(l.slice(-60)));
  } catch (x) {}
}
window.addEventListener('error', e => logErr('error', e.error || e.message));
window.addEventListener('unhandledrejection', e => logErr('promise', e.reason));
const MKEY = 'pocketLedger.meta';
function loadMeta() {
  try {
    M = JSON.parse(localStorage.getItem(MKEY)) || {};
  } catch (e) {
    M = {};
  }
}
function saveMeta() {
  try {
    localStorage.setItem(MKEY, JSON.stringify(M));
  } catch (e) {}
}
let saveChain = Promise.resolve();
function save() {
  if (!S) return;
  try {
    stampCur();
  } catch (e) {}
  M.lang = S.settings.lang;
  M.theme = S.settings.theme;
  M.accent = S.settings.accent;
  M.uiSize = S.settings.uiSize;
  M.motion = S.settings.motion;
  M.tabLabels = S.settings.tabLabels;
  saveMeta();
  if (M.enc) {
    if (!CK) return;
    const snap = JSON.stringify(S);
    saveChain = saveChain
      .then(() => encStr(snap))
      .then(o => DS.set(JSON.stringify({enc: 1, iv: o.iv, ct: o.ct})))
      .catch(e => {
        logErr('enc', e);
        toast(T('storageErr'));
      });
  } else DS.set(JSON.stringify(S));
  pMemo = null;
  afterSave();
}
let afterSaveT = null;
function afterSave() {
  try {
    syncSoon();
  } catch (e) {}
  clearTimeout(afterSaveT);
  afterSaveT = setTimeout(() => {
    try {
      nativeSync();
    } catch (e) {}
  }, 400);
}
const AB = () => window.AndroidBridge || null;
function buildReminders() {
  const rs = S.settings.remind || {};
  if (rs.on === false) return [];
  const before = rs.before ?? 1;
  const hide = hasPin();
  const today = todayS();
  const end = ymd(new Date(parseD(today).getTime() + 45 * 864e5));
  const out = [];
  const push = (id, date, label, amt, cur) => {
    const txt = hide ? label : `${label} · ${plain(fmt(amt, cur))}`;
    if (date >= today && date <= end) out.push({id, date, title: T('nDueToday'), text: txt});
    if (before > 0) {
      const d0 = ymd(new Date(parseD(date).getTime() - before * 864e5));
      if (d0 >= today && d0 <= end) out.push({id: id + 'b', date: d0, title: T('nDueIn', before), text: txt});
    }
  };
  for (const Ln of S.loans) {
    if (Ln.closed) continue;
    const st = loanState(Ln);
    if (st.done || !st.next) continue;
    let i = st.paidCount,
      row = st.next,
      k = 0;
    while (row && row.date <= end && k++ < 4) {
      push('L' + Ln.id + '_' + i, row.date, '🤝 ' + Ln.name, row.pay, Ln.cur || MAIN());
      i++;
      row = st.sched[i];
    }
  }
  for (const r of S.recurring) {
    if (!r.active || r.tpl.type === 'inc') continue;
    let d = r.next,
      k = 0;
    const t = r.tpl;
    const c = t.type !== 'tr' && cat(t.type, t.catId);
    while (d <= end && (!r.end || d <= r.end) && k++ < 8) {
      push('R' + r.id + '_' + d, d, '🔁 ' + (t.note || (c ? nm(c) : T('transfer'))), +t.amount, accCur(t.accountId));
      d = addPeriod(d, r.freq);
    }
  }
  warrReminders((id, date, label) => {
    if (date >= today && date <= end) out.push({id, date, title: T('nWarrT'), text: label});
  });
  runHooks('reminders', out, today, end);
  return out.sort((a, b) => (a.date < b.date ? -1 : 1)).slice(0, 64);
}
function nativeSync() {
  const ab = AB();
  if (!ab || !S) return;
  try {
    if (ab.setReminders) ab.setReminders(JSON.stringify(buildReminders()), T('nChan'), T('nPub'));
  } catch (e) {}
  try {
    if (ab.setWidgetData) {
      const [a, b] = monthRange(now.getFullYear(), now.getMonth());
      const tt = totals(txIn(a, b));
      const hide = hasPin();
      ab.setWidgetData(
        JSON.stringify({
          title:
            ((M.profiles || []).length ? profCur().icon + ' ' + profCur().name : T('app')) + ' · ' + MS(now.getMonth()),
          l1: T('spentM'),
          v1: hide ? '•••••' : plain(fmt(tt.exp)),
          l2: T('netM'),
          v2: hide ? '•••••' : plain(fmt(tt.net)),
          bExp: '− ' + T('expenseS'),
          bInc: '+ ' + T('incomeS'),
          rtl: L() === 'ar',
          lock: hide,
          sTd: T('tdSpent'),
          ...widgetExtra(tt, hide)
        })
      );
    }
  } catch (e) {}
  try {
    if (ab.setBioText) ab.setBioText(T('bioL'), T('cancel'));
  } catch (e) {}
  try {
    if (!nativeSync.qn && ab.getQuickNotif && ab.getQuickNotif()) {
      nativeSync.qn = 1;
      quickNotif(true);
    }
  } catch (e) {}
}
/* widget, 3rd line: today's spending, or how much of the month's budget is used */
function widgetExtra(tt, hide) {
  const r = widgetExtra0(tt, hide);
  if (!hide) {
    const td = todayS();
    r.td = plain(
      fmt(S.tx.filter(t => t.date === td && t.type === 'exp').reduce((a, t) => a + conv(t.amount, txCur(t)), 0))
    );
  } else r.td = '•••••';
  return r;
}
function widgetExtra0(tt, hide) {
  const td = todayS();
  const sp = S.tx.filter(t => t.date === td && t.type === 'exp').reduce((a, t) => a + conv(t.amount, txCur(t)), 0);
  let bt = 0;
  for (const k in S.budgets) bt += +S.budgets[k] || 0;
  if (hide) return {l3: T('tdSpent'), v3: '•••••', pct: -1};
  if (bt > 0) {
    const ids = new Set(Object.keys(S.budgets));
    const [a, b] = monthRange(now.getFullYear(), now.getMonth());
    const used = txIn(a, b)
      .filter(t => t.type === 'exp' && ids.has(t.catId))
      .reduce((x, t) => x + conv(t.amount, txCur(t)), 0);
    const p = Math.round((used / bt) * 100);
    return {l3: T('wBud', plain(fmt(sp))), v3: p + '%', pct: p};
  }
  return {l3: T('tdSpent'), v3: plain(fmt(sp)), pct: -1};
}
let pendingAction = null;
function runAction(a) {
  if (!a || a === 'open') return;
  if (!S || $('lock').classList.contains('show')) {
    pendingAction = a;
    return;
  }
  closeModal();
  U.tab = 'tx';
  U.search = null;
  U.acctView = null;
  U.loanView = null;
  render();
  txForm({type: a === 'add_inc' ? 'inc' : 'exp'});
  if (a === 'add_voice')
    setTimeout(() => {
      const m = $('tMic');
      if (m) m.click();
    }, 450);
}
window.onLaunchAction = a => setTimeout(() => runAction(a), 350);
window.onBioInvalid = () => {
  bioOff();
  toast(T('bioInv'));
  drawLockAlt();
};
function remindersHTML() {
  const ab = AB();
  if (!ab || !ab.setReminders) return '';
  const rs = S.settings.remind || {};
  const on = rs.on !== false;
  const blocked = ab.notifAllowed && !ab.notifAllowed();
  return `<div class="card" data-sec="rem"><h3>${T('remT')}</h3><div style="padding:6px 14px 12px">
   <div class="switch"><div><b>${T('remOn')}</b></div><label class="tg"><input type="checkbox" id="remOn" ${on ? 'checked' : ''}><span></span></label></div>
   ${on && blocked ? `<div class="banner crit" id="remAsk" style="cursor:pointer;margin:6px 0">${T('remBlocked')}</div>` : ''}
   <div class="switch"><div><b>${T('remBefore')}</b></div><select class="i" id="remB" style="width:auto" ${on ? '' : 'disabled'}>${[0, 1, 2, 3, 7].map(n => `<option value="${n}" ${(rs.before ?? 1) == n ? 'selected' : ''}>${n ? T('remDays', n) : T('remSame')}</option>`).join('')}</select></div>
   <div class="row" style="margin-top:6px"><button class="btn ghost sm" id="remTest">${T('remTest')}</button></div>
   <div class="muted" style="margin-top:8px">${T('remHint')}</div></div></div>`;
}
function bindReminders() {
  if (!$('remOn')) return;
  const rs = (S.settings.remind = S.settings.remind || {on: true, before: 1});
  $('remOn').onchange = e => {
    rs.on = e.target.checked;
    save();
    render();
  };
  $('remB').onchange = e => {
    rs.before = +e.target.value;
    save();
  };
  if ($('remAsk')) $('remAsk').onclick = () => AB().askNotif();
  $('remTest').onclick = () => {
    const ab = AB();
    if (ab.notifAllowed && !ab.notifAllowed()) {
      ab.askNotif();
      return;
    }
    ab.testNotif(T('nTest'), T('remHint'));
  };
}
/* ---------- crypto (AES-256-GCM, PBKDF2-SHA256) ---------- */
const ITER = 600000; /* PBKDF2-SHA256, OWASP 2023 level; older data is re-keyed after the next unlock */
const hasSubtle = () => !!(window.crypto && crypto.subtle && window.isSecureContext !== false);
const b64 = u8 => {
  let s = '';
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return btoa(s);
};
const ub64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const newSalt = () => b64(crypto.getRandomValues(new Uint8Array(16)));
async function deriveKey(pass, saltB64, iter) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    {name: 'PBKDF2', salt: ub64(saltB64), iterations: iter || ITER, hash: 'SHA-256'},
    base,
    {name: 'AES-GCM', length: 256},
    false,
    ['encrypt', 'decrypt']
  );
}
async function encStr(str, key) {
  key = key || CK;
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({name: 'AES-GCM', iv}, key, new TextEncoder().encode(str));
  return {iv: b64(iv), ct: b64(new Uint8Array(ct))};
}
async function decStr(o, key) {
  key = key || CK;
  const pt = await crypto.subtle.decrypt({name: 'AES-GCM', iv: ub64(o.iv)}, key, ub64(o.ct));
  return new TextDecoder().decode(pt);
}
/* ---------- photo store: IndexedDB, falls back to localStorage ---------- */
const LSP = 'pocketLedger.ph.';
const IDB = {
  db: null,
  bad: false,
  open() {
    if (this.db) return Promise.resolve(this.db);
    if (this.bad || !window.indexedDB) return Promise.reject('no');
    return new Promise((res, rej) => {
      let r;
      try {
        r = indexedDB.open('pocketLedgerFiles', 1);
      } catch (e) {
        this.bad = true;
        return rej(e);
      }
      r.onupgradeneeded = () => r.result.createObjectStore('photos');
      r.onsuccess = () => {
        this.db = r.result;
        res(this.db);
      };
      r.onerror = () => {
        this.bad = true;
        rej(r.error);
      };
    });
  },
  req(mode, fn) {
    return this.open().then(
      db =>
        new Promise((res, rej) => {
          const tx = db.transaction('photos', mode);
          const q = fn(tx.objectStore('photos'));
          tx.oncomplete = () => res(q && q.result);
          tx.onerror = () => rej(tx.error);
        })
    );
  },
  async get(k) {
    try {
      return await this.req('readonly', s => s.get(k));
    } catch (e) {
      const v = localStorage.getItem(LSP + k);
      return v && v[0] === '{' ? JSON.parse(v) : v;
    }
  },
  async put(k, v) {
    try {
      return await this.req('readwrite', s => s.put(v, k));
    } catch (e) {
      localStorage.setItem(LSP + k, typeof v === 'string' ? v : JSON.stringify(v));
    }
  },
  async del(k) {
    try {
      await this.req('readwrite', s => s.delete(k));
    } catch (e) {}
    localStorage.removeItem(LSP + k);
  },
  async keys() {
    let a = [];
    try {
      a = await this.req('readonly', s => s.getAllKeys());
    } catch (e) {}
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(LSP)) a.push(k.slice(LSP.length));
    }
    return [...new Set(a)];
  },
  async clear() {
    for (const k of await this.keys()) await this.del(k);
  }
};
async function photoPut(dataUrl) {
  const id = 'ph_' + uid();
  await IDB.put(id, M.enc && CK ? await encStr(dataUrl) : dataUrl);
  return id;
}
async function photoGet(id) {
  const v = await IDB.get(id);
  if (!v) return null;
  if (typeof v === 'string') return v;
  try {
    return CK ? await decStr(v) : null;
  } catch (e) {
    return null;
  }
}
async function migratePhotos() {
  let ch = false;
  for (const t of S.tx) {
    if (t.photo) {
      try {
        t.photos = [...(t.photos || []), await photoPut(t.photo)];
        delete t.photo;
        ch = true;
      } catch (e) {}
    }
  }
  if (ch) save();
  try {
    const used = typeof photoIdsUsed === 'function' ? photoIdsUsed() : new Set(S.tx.flatMap(t => t.photos || []));
    for (const k of await IDB.keys()) if (!used.has(k)) await IDB.del(k);
  } catch (e) {}
}
function viewPhoto(src) {
  if (!src) return;
  $('viewerImg').src = src;
  $('viewer').classList.add('show');
}
