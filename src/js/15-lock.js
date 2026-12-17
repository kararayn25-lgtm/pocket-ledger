/* ================= Passcode ================= */
function sha256(str) {
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98,
    0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
    0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8,
    0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
    0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819,
    0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
    0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7,
    0xc67178f2
  ];
  const b = new TextEncoder().encode(str);
  const l = b.length;
  const n = ((l + 9 + 63) >> 6) << 6;
  const m = new Uint8Array(n);
  m.set(b);
  m[l] = 0x80;
  const dv = new DataView(m.buffer);
  dv.setUint32(n - 4, l * 8);
  dv.setUint32(n - 8, Math.floor(l / 0x20000000));
  let H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const w = new Array(64);
  const r = (x, k) => (x >>> k) | (x << (32 - k));
  for (let o = 0; o < n; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ (w[i - 15] >>> 3),
        s1 = r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }
    let [a, bb, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0,
        t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & bb) ^ (a & c) ^ (bb & c))) | 0;
      h = g;
      g = f;
      f = e;
      e = (d + t1) | 0;
      d = c;
      c = bb;
      bb = a;
      a = (t1 + t2) | 0;
    }
    H = H.map((v, i) => (v + [a, bb, c, d, e, f, g, h][i]) | 0);
  }
  return H.map(v => (v >>> 0).toString(16).padStart(8, '0')).join('');
}
const hash = s => sha256('pl-salt:' + s);
const pinLen = () => M.pinLen || 4;
const pinNext = () => (pinNewLen === 4 ? 6 : pinNewLen === 6 ? 8 : 4);
const hasPin = () => !!(M.enc || (S && S.settings.pinHash));
let pinBuf = '',
  pinMode = null,
  pinFirst = '',
  pinCb = null,
  pinNewLen = 6,
  lockTimer = null,
  pinBusy = false;
function showLock(mode, msg, cb) {
  pinMode = mode;
  if (mode === 'set1') pinNewLen = M.pinLen || 6;
  pinCb = cb || null;
  pinBuf = '';
  $('lockMsg').textContent = msg;
  $('lockSub').textContent = '';
  $('lock').classList.add('show');
  drawDots();
  drawLockAlt();
  if (mode === 'unlock') {
    checkLockout();
    if (M.bio && bioReady() && !lockedOut())
      setTimeout(() => {
        try {
          AndroidBridge.bioUnlock();
        } catch (e) {}
      }, 300);
  }
}
const bioReady = () => !!(window.AndroidBridge && AndroidBridge.bioAvailable && AndroidBridge.bioAvailable());
function curLen() {
  return pinMode === 'set1' || pinMode === 'set2' ? pinNewLen : pinLen();
}
function drawDots() {
  $('dots').innerHTML = Array.from(
    {length: curLen()},
    (_, i) => `<i class="${i < pinBuf.length ? 'f' : ''}"></i>`
  ).join('');
}
function drawLockAlt() {
  let h = '';
  if (pinMode === 'set1') h += `<button class="btn ghost sm" id="pinLenBtn">${T('useN', pinNext())}</button>`;
  if (pinMode === 'unlock' && M.bio && bioReady())
    h += `<button class="btn ghost sm" id="bioBtn">${T('fingerprint')}</button>`;
  if (pinMode && pinMode !== 'unlock') h += `<button class="btn ghost sm" id="pinCancel">${T('cancel')}</button>`;
  $('lockAlt').innerHTML = h;
  if ($('pinLenBtn'))
    $('pinLenBtn').onclick = () => {
      pinNewLen = pinNext();
      pinBuf = '';
      drawDots();
      drawLockAlt();
    };
  if ($('bioBtn'))
    $('bioBtn').onclick = () => {
      try {
        AndroidBridge.bioUnlock();
      } catch (e) {}
    };
  if ($('pinCancel'))
    $('pinCancel').onclick = () => {
      $('lock').classList.remove('show');
      pinMode = null;
    };
}
function lockedOut() {
  return (M.lockUntil || 0) > Date.now();
}
function checkLockout() {
  clearInterval(lockTimer);
  if (!lockedOut()) return;
  const tick = () => {
    const sec = Math.ceil((M.lockUntil - Date.now()) / 1000);
    if (sec <= 0) {
      clearInterval(lockTimer);
      $('lockSub').textContent = '';
      return;
    }
    $('lockSub').textContent = T('tooMany', sec);
  };
  tick();
  lockTimer = setInterval(tick, 1000);
}
function unlockOK() {
  M.fails = 0;
  M.lockUntil = 0;
  saveMeta();
  $('lock').classList.remove('show');
  pinMode = null;
  if (pendingAction && S) {
    const a = pendingAction;
    pendingAction = null;
    setTimeout(() => runAction(a), 60);
  }
}
function unlockFail() {
  M.fails = (M.fails || 0) + 1;
  if (M.fails >= 5) M.lockUntil = Date.now() + Math.min(900000, 30000 * Math.pow(2, M.fails - 5));
  saveMeta();
  $('lockMsg').textContent = T('wrongPin');
  pinBuf = '';
  $('dots').classList.add('shake');
  setTimeout(() => {
    $('dots').classList.remove('shake');
    drawDots();
  }, 350);
  checkLockout();
}
async function checkPin(pin) {
  if (M.enc) {
    try {
      const key = await deriveKey(pin, M.enc.salt, M.enc.iter);
      const d = JSON.parse(DS.get());
      const txt = await decStr(d, key);
      return {key, txt};
    } catch (e) {
      return false;
    }
  }
  return S && S.settings.pinHash && S.settings.pinHash === hash(pin) ? {} : false;
}
async function pinEntered(pin) {
  if (pinMode === 'unlock' || pinMode === 'verify') {
    if (pinMode === 'unlock' && lockedOut()) {
      pinBuf = '';
      drawDots();
      return;
    }
    pinBusy = true;
    $('lockSub').textContent = '…';
    const r = await checkPin(pin);
    pinBusy = false;
    $('lockSub').textContent = '';
    if (!r) {
      if (pinMode === 'unlock') unlockFail();
      else {
        $('lockMsg').textContent = T('wrongPin');
        pinBuf = '';
        drawDots();
      }
      return;
    }
    if (pinMode === 'unlock') {
      try {
        if (M.bio && window.AndroidBridge && AndroidBridge.bioUpgrade) AndroidBridge.bioUpgrade(pin);
      } catch (e) {}
      if (!S && r.txt) {
        S = JSON.parse(r.txt);
        CK = r.key;
        migrate();
        unlockOK();
        await startApp();
        keyUpgrade(pin);
        return;
      }
      if (r.key && !CK) CK = r.key;
      unlockOK();
      return;
    }
    const cb = pinCb;
    $('lock').classList.remove('show');
    pinMode = null;
    cb && cb(pin, r);
    return;
  }
  if (pinMode === 'set1') {
    pinFirst = pin;
    pinMode = 'set2';
    pinBuf = '';
    $('lockMsg').textContent = T('confirmPin');
    drawDots();
    drawLockAlt();
    return;
  }
  if (pinMode === 'set2') {
    if (pin === pinFirst) {
      const cb = pinCb;
      $('lock').classList.remove('show');
      pinMode = null;
      cb && cb(pin);
    } else {
      pinMode = 'set1';
      pinBuf = '';
      $('lockMsg').textContent = T('pinMismatch');
      drawDots();
      drawLockAlt();
    }
  }
}
$('pad').innerHTML = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '']
  .map(k => `<button data-k="${k}" ${k === '' ? 'style="visibility:hidden"' : ''}>${k}</button>`)
  .join('');
$('pad').onclick = e => {
  const k = e.target.dataset.k;
  if (k === undefined || k === '' || pinBusy) return;
  if (k === '⌫') {
    pinBuf = pinBuf.slice(0, -1);
    drawDots();
    return;
  }
  if (pinBuf.length < curLen()) pinBuf += k;
  drawDots();
  if (pinBuf.length === curLen()) pinEntered(pinBuf);
};
document.addEventListener('keydown', e => {
  if (!$('lock').classList.contains('show')) return;
  if (/^\d$/.test(e.key)) $('pad').querySelector(`[data-k="${e.key}"]`).click();
  if (e.key === 'Backspace') $('pad').querySelector('[data-k="⌫"]').click();
});
window.onBioPin = pin => {
  if (pinMode === 'unlock' && pin) {
    pinBuf = pin;
    drawDots();
    pinEntered(pin);
  }
};
/* security actions */
async function recryptPhotos(fromKey, toKey) {
  for (const k of await IDB.keys()) {
    const v = await IDB.get(k);
    let txt = null;
    try {
      txt = typeof v === 'string' ? v : fromKey ? await decStr(v, fromKey) : null;
    } catch (e) {}
    if (txt == null) continue;
    await IDB.put(k, toKey ? await encStr(txt, toKey) : txt);
  }
}
async function setEncryption(on, pin) {
  if (on) {
    const salt = newSalt();
    const key = await deriveKey(pin, salt, ITER);
    await recryptPhotos(null, key);
    CK = key;
    M.enc = {salt, iter: ITER};
    M.pinLen = pin.length;
    delete S.settings.pinHash;
    saveMeta();
    save();
  } else {
    await recryptPhotos(CK, null);
    CK = null;
    M.enc = null;
    S.settings.pinHash = hash(pin);
    M.pinLen = pin.length;
    saveMeta();
    save();
  }
}
/* data encrypted with fewer PBKDF2 rounds (older versions) gets the stronger key, quietly, after a good unlock */
function keyUpgrade(pin) {
  if (!(M.enc && (M.enc.iter || 0) < ITER && CK)) return;
  setTimeout(async () => {
    try {
      await rekey(pin);
      save();
    } catch (e) {
      logErr('rekey', e);
    }
  }, 1500);
}
async function rekey(pin) {
  const salt = newSalt();
  const key = await deriveKey(pin, salt, ITER);
  await recryptPhotos(CK, key);
  CK = key;
  M.enc = {salt, iter: ITER};
  saveMeta();
}
function bioOff() {
  M.bio = false;
  saveMeta();
  try {
    window.AndroidBridge && AndroidBridge.bioClear && AndroidBridge.bioClear();
  } catch (e) {}
}
window.onBioEnrolled = ok => {
  M.bio = !!ok;
  saveMeta();
  bioLabels();
  if (U.tab === 'more') render();
  if (ok && window.__faceCheck) {
    const k = bioKindNow();
    if (k !== 'face' && k !== 'both') {
      toast(T('faceNo'));
      window.__faceCheck = false;
      return;
    }
  }
  window.__faceCheck = false;
  toast(ok ? T('bioOn') : T('bioFail'));
};
function securityHTML() {
  const on = hasPin();
  const al = M.autoLock ?? 0;
  return `<div class="switch"><div><b>${T('passcode')}</b><div class="muted">${on ? '•'.repeat(pinLen()) : T('autoNone')}</div></div><div class="row">${on ? `<button class="btn ghost sm" id="pinChange">${T('changePinB')}</button><button class="btn ghost sm" id="pinRemove">${T('removePin')}</button>` : `<button class="btn sm" id="pinSetB">${T('setPin')}</button>`}</div></div>
  <div class="switch"><div><b>${T('encrypt')}</b><div class="muted">${hasSubtle() ? T('encHint') : T('noCrypto')}</div></div><label class="tg"><input type="checkbox" id="encT" ${M.enc ? 'checked' : ''} ${hasSubtle() ? '' : 'disabled'}><span></span></label></div>
  ${bioReady() ? `<div class="switch"><div><b>${T('bioL')}</b></div><label class="tg"><input type="checkbox" id="bioT" ${M.bio ? 'checked' : ''} ${on ? '' : 'disabled'}><span></span></label></div>${faceRowHTML(on)}` : ''}
  ${secAvail() ? `<div class="switch"><div><b>${T('secL')}</b><div class="muted">${T(window.__IOS ? 'secHi' : 'secH')}</div></div><label class="tg"><input type="checkbox" id="secT" ${secOn() ? 'checked' : ''}><span></span></label></div>` : ''}
  <div class="switch"><div><b>${T('autoLock')}</b></div><select class="i" id="alSel" style="width:auto" ${on ? '' : 'disabled'}>${[
    [0, 'alImm'],
    [1, 'al1'],
    [5, 'al5'],
    [15, 'al15'],
    [-1, 'alNever']
  ]
    .map(([v, k]) => `<option value="${v}" ${al == v ? 'selected' : ''}>${T(k)}</option>`)
    .join('')}</select></div>`;
}
function bindSecurity() {
  if ($('pinSetB'))
    $('pinSetB').onclick = () =>
      showLock('set1', T('newPin'), pin => {
        S.settings.pinHash = hash(pin);
        M.pinLen = pin.length;
        saveMeta();
        save();
        render();
        toast(T('pinSet'));
      });
  if ($('pinChange'))
    $('pinChange').onclick = () =>
      showLock('verify', T('enterCurPin'), () =>
        showLock('set1', T('newPin'), async pin => {
          M.pinLen = pin.length;
          if (M.enc) await rekey(pin);
          else S.settings.pinHash = hash(pin);
          if (M.bio) bioOff();
          saveMeta();
          save();
          render();
          toast(T('pinSet'));
        })
      );
  if ($('pinRemove'))
    $('pinRemove').onclick = () =>
      showLock('verify', T('enterCurPin'), async pin => {
        if (M.enc) await setEncryption(false, pin);
        delete S.settings.pinHash;
        delete M.pinLen;
        bioOff();
        saveMeta();
        save();
        render();
        toast(T('pinRemoved'));
      });
  $('encT').onchange = e => {
    const on = e.target.checked;
    e.target.checked = !on;
    if (on) {
      const go = pin =>
        setEncryption(true, pin).then(() => {
          render();
          toast(T('encOn'));
        });
      if (S.settings.pinHash) showLock('verify', T('enterCurPin'), go);
      else showLock('set1', T('newPin'), go);
    } else
      showLock('verify', T('enterCurPin'), pin =>
        setEncryption(false, pin).then(() => {
          render();
          toast(T('encOff'));
        })
      );
  };
  if ($('faceT'))
    $('faceT').onchange = e => {
      const want = e.target.checked;
      try {
        AndroidBridge.bioFaceWanted(want);
      } catch (x) {}
      if (!M.bio) {
        render();
        toast(T(want ? 'faceOnLater' : 'saved'));
        return;
      }
      showLock('verify', T('enterCurPin'), pin => {
        window.__faceCheck = want;
        try {
          AndroidBridge.bioEnroll(pin);
        } catch (err) {
          toast(T('bioFail'));
        }
      });
    };
  if ($('bioT'))
    $('bioT').onchange = e => {
      const on = e.target.checked;
      e.target.checked = !on;
      if (!on) {
        bioOff();
        render();
        return;
      }
      showLock('verify', T('enterCurPin'), pin => {
        try {
          AndroidBridge.bioEnroll(pin);
        } catch (err) {
          toast(T('bioFail'));
        }
      });
    };
  $('alSel').onchange = e => {
    M.autoLock = +e.target.value;
    saveMeta();
  };
  if ($('secT'))
    $('secT').onchange = e => {
      try {
        AndroidBridge.setSecure(e.target.checked);
      } catch (x) {}
      toast(T(e.target.checked ? 'secOn' : 'secOff'));
    };
}
/* auto-lock when the app goes to background */
let hiddenAt = 0,
  suppressUntil = 0;
function suppressLock() {
  suppressUntil = Date.now() + 180000;
}
document.addEventListener(
  'click',
  e => {
    const t = e.target;
    if (
      t.matches &&
      (t.matches('input[type=file]') || (t.closest('label') && t.closest('label').querySelector('input[type=file]')))
    )
      suppressLock();
  },
  true
);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    hiddenAt = Date.now();
    return;
  }
  if (Date.now() < suppressUntil) {
    suppressUntil = 0;
    return;
  }
  if (!S || !hasPin() || $('lock').classList.contains('show')) return;
  const m = M.autoLock ?? 0;
  if (m < 0) return;
  if (Date.now() - hiddenAt >= m * 60000) {
    closeModal();
    showLock('unlock', T('enterPin'));
  }
});

const secAvail = () => !!(window.AndroidBridge && AndroidBridge.setSecure);
const secOn = () => {
  try {
    return !!AndroidBridge.getSecure();
  } catch (e) {
    return false;
  }
};
Object.assign(I18N.en, {
  useN: 'Use {0} digits',
  secL: 'Hide in Recents',
  secH: 'The app preview is blank in Recents and screenshots are blocked.',
  secHi: 'The app is blurred in the app switcher.',
  secOn: 'Hidden in Recents',
  secOff: 'Visible in Recents'
});
Object.assign(I18N.ar, {
  useN: 'استخدام {0} أرقام',
  secL: 'الإخفاء من التطبيقات الأخيرة',
  secH: 'تظهر معاينة التطبيق فارغة في قائمة التطبيقات الأخيرة، وتُمنع لقطات الشاشة.',
  secHi: 'يظهر التطبيق مموّهاً في مبدّل التطبيقات.',
  secOn: 'مخفي من التطبيقات الأخيرة',
  secOff: 'ظاهر في التطبيقات الأخيرة'
});

/* face unlock on phones that don't announce their face sensor (Xiaomi and others) */
const bioKindNow = () => {
  try {
    return AndroidBridge.bioKind();
  } catch (e) {
    return '';
  }
};
const bioInfo = () => {
  try {
    return JSON.parse(AndroidBridge.bioInfo());
  } catch (e) {
    return null;
  }
};
function faceRowHTML(on) {
  if (!(window.AndroidBridge && AndroidBridge.bioFaceWanted && AndroidBridge.bioInfo)) return '';
  const i = bioInfo();
  if (!i || i.sdk < 29) return '';
  const k = bioKindNow(),
    act = k === 'face' || k === 'both',
    yn = b => T(b ? 'yes' : 'no');
  const st = act ? T('faceAct') : i.wanted ? T('faceNotOffered') : '';
  return `<div class="switch"><div><b>${T('faceL')}</b><div class="muted">${st ? esc(st) + '<br>' : ''}<span dir="auto">${esc(i.maker)} · Android API ${i.sdk} · ${T('faceHwL')}: ${yn(i.faceHw)} · ${T('faceAppL')}: ${yn(i.weak === 0)}</span></div></div><label class="tg"><input type="checkbox" id="faceT" ${i.wanted || act ? 'checked' : ''} ${on ? '' : 'disabled'}><span></span></label></div>`;
}
function bioLabels() {
  const bk = bioKindNow();
  const f = bk === 'face',
    b2 = bk === 'both';
  if (f || b2) {
    Object.assign(I18N.en, {
      bioL: b2 ? 'Unlock with face or fingerprint' : 'Unlock with your face',
      fingerprint: b2 ? 'Face / fingerprint' : 'Face unlock'
    });
    Object.assign(I18N.ar, {
      bioL: b2 ? 'الفتح ببصمة الوجه أو الإصبع' : 'الفتح ببصمة الوجه',
      fingerprint: b2 ? 'الوجه / البصمة' : 'بصمة الوجه'
    });
  }
}
Object.assign(I18N.en, {
  faceL: 'Use face unlock',
  faceAct: 'Face unlock is on for this app.',
  faceNotOffered: 'The phone only offers fingerprint to apps right now.',
  faceHwL: 'face sensor reported',
  faceAppL: 'biometrics for apps',
  yes: 'yes',
  no: 'no',
  faceNo:
    'This phone does not let apps use its face unlock (many Xiaomi phones keep face for the lock screen only). Fingerprint still works.',
  faceOnLater: 'Face unlock will be used when you turn on biometric unlock.'
});
Object.assign(I18N.ar, {
  faceL: 'استخدام بصمة الوجه',
  faceAct: 'بصمة الوجه مفعّلة لهذا التطبيق.',
  faceNotOffered: 'الهاتف يتيح للتطبيقات بصمة الإصبع فقط حالياً.',
  faceHwL: 'مستشعر الوجه معلَن',
  faceAppL: 'البصمة للتطبيقات',
  yes: 'نعم',
  no: 'لا',
  faceNo:
    'هذا الهاتف لا يسمح للتطبيقات باستخدام بصمة الوجه (كثير من هواتف شاومي تحصرها بشاشة القفل). بصمة الإصبع ما زالت تعمل.',
  faceOnLater: 'ستُستخدم بصمة الوجه عند تفعيل الفتح بالبصمة.'
});
