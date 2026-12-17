async function startApp() {
  try {
    if (!icNative() && S.settings.icon) icFavicon(+S.settings.icon);
  } catch (e) {}
  await migratePhotos();
  runRecurring();
  if (S.settings.home === 'daily') U.sub = 'daily';
  render();
  setTimeout(() => {
    try {
      onboardIfNew();
    } catch (e) {
      logErr('onb', e);
    }
  }, 400);
  setTimeout(() => {
    try {
      bankPull();
      syncNow(true);
    } catch (e) {
      logErr('bank', e);
    }
  }, 1500);
  autoBackupIfDue();
  afterSave();
  try {
    const ab = AB();
    if (ab && ab.getLaunchAction) runAction(ab.getLaunchAction());
  } catch (e) {}
}
function webAppSetup() {
  // only when served over https (iPhone/Android "Add to Home Screen"); nothing happens for the offline file or the APK
  try {
    const bk = window.AndroidBridge && AndroidBridge.bioKind && AndroidBridge.bioKind();
    if (bk === 'face' || bk === 'both') {
      const b2 = bk === 'both';
      Object.assign(I18N.en, {
        bioL: b2 ? 'Unlock with face or fingerprint' : 'Unlock with your face',
        fingerprint: b2 ? 'Face / fingerprint' : 'Face unlock',
        bioOn: b2 ? 'Face and fingerprint unlock enabled' : 'Face unlock enabled',
        bioFail: 'Face unlock was not enabled',
        bioInv: 'Face or fingerprint data changed on this phone — turn it on again'
      });
      Object.assign(I18N.ar, {
        bioL: b2 ? 'الفتح ببصمة الوجه أو الإصبع' : 'الفتح ببصمة الوجه',
        fingerprint: b2 ? 'الوجه / البصمة' : 'بصمة الوجه',
        bioOn: b2 ? 'تم تفعيل الفتح بالوجه والبصمة' : 'تم تفعيل الفتح ببصمة الوجه',
        bioFail: 'لم يتم تفعيل بصمة الوجه',
        bioInv: 'تغيّرت بيانات الوجه أو البصمة في هذا الهاتف — فعّل الخاصية من جديد'
      });
    }
  } catch (e) {}
  if (window.__IOS) {
    Object.assign(I18N.en, {
      bioL: 'Unlock with Face ID / Touch ID',
      fingerprint: 'Face ID',
      bioOn: 'Face ID / Touch ID unlock enabled',
      bioFail: 'Face ID / Touch ID was not enabled'
    });
    Object.assign(I18N.ar, {
      bioL: 'الفتح بـ Face ID / بصمة الإصبع',
      fingerprint: 'Face ID',
      bioOn: 'تم تفعيل الفتح بـ Face ID',
      bioFail: 'لم يتم تفعيل Face ID'
    });
  }
  if (!/^https?:$/.test(location.protocol)) return;
  const l = document.createElement('link');
  l.rel = 'manifest';
  l.href = 'manifest.webmanifest';
  document.head.appendChild(l);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  try {
    navigator.storage && navigator.storage.persist && navigator.storage.persist();
  } catch (e) {}
}
async function boot() {
  webAppSetup();
  loadMeta();
  let d = null;
  try {
    let raw = await DS.load();
    if (M.prof && M.prof !== 'main' && (M.profiles || []).some(p => p.id === M.prof)) {
      DS.k = 'p:' + M.prof;
      raw = await DS.loadK(DS.k);
      DS.raw = raw;
    } else M.prof = 'main';
    d = JSON.parse(raw);
  } catch (e) {}
  if (d && d.enc) {
    S = null;
    applyTheme();
    showLock('unlock', T('enterPin'));
    return;
  }
  S = d && d.accounts ? d : defaults();
  migrate();
  if (!M.firstUse) M.firstUse = todayS();
  save();
  if (hasPin()) showLock('unlock', T('enterPin'));
  await startApp();
}
boot();
