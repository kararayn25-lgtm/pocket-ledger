/* v6.9 · asset attachments — made-up images only */
const {chromium} = require('playwright');
const http = require('http'),
  fs = require('fs'),
  path = require('path');
const D = process.argv[2],
  root = D + '/root';
let F = 0;
const ok = (c, m) => {
  if (!c) F++;
  console.log((c ? 'PASS ' : 'FAIL ') + m);
};
const srv = http
  .createServer((q, r) => {
    let f = path.join(root, decodeURIComponent(q.url.split('?')[0]));
    if (f.endsWith('/')) f += 'index.html';
    fs.readFile(f, (e, d) => {
      if (e) {
        r.writeHead(404);
        return r.end();
      }
      r.writeHead(200, {'Content-Type': f.endsWith('.html') ? 'text/html' : 'text/javascript'});
      r.end(d);
    });
  })
  .listen(8807);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({viewport: {width: 390, height: 844}});
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8807/');
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.waitForTimeout(800);
  /* two plain coloured squares drawn in the page */
  const img = async c =>
    Buffer.from(
      await p.evaluate(c => {
        const k = document.createElement('canvas');
        k.width = k.height = 300;
        const x = k.getContext('2d');
        x.fillStyle = c;
        x.fillRect(0, 0, 300, 300);
        return k.toDataURL('image/png').split(',')[1];
      }, c),
      'base64'
    );
  const red = {name: 'r.png', mimeType: 'image/png', buffer: await img('#c33')},
    blue = {name: 'b.png', mimeType: 'image/png', buffer: await img('#33c')};
  await p.evaluate(() => {
    S.settings.lang = 'en';
    S.assets = [];
    U.tab = 'accounts';
    U.accSub = 'assets';
    save();
    render();
    assetForm();
  });
  await p.waitForTimeout(400);
  ok(
    await p.evaluate(() => !!$('atF') && $('atK').querySelector('.on').dataset.atkn === 'rcpt'),
    'form: attachments box, first type = receipt'
  );
  await p.fill('#asN', 'Ring');
  await p.click('[data-ak="other"]');
  await p.fill('#asV', '500000');
  await p.setInputFiles('#atIn', [red]);
  await p.waitForTimeout(700);
  ok(
    await p.evaluate(() => $('atTh').querySelectorAll('.atth').length === 1 && /Receipt/.test($('atTh').innerText)),
    'receipt photo added'
  );
  ok(await p.evaluate(() => $('atK').querySelector('.on').dataset.atkn === 'item'), 'next type moves to "the item"');
  await p.setInputFiles('#atIn', [blue]);
  await p.waitForTimeout(700);
  ok(
    await p.evaluate(() => [...$('atTh').querySelectorAll('img')].every(i => i.src.startsWith('data:image'))),
    'thumbnails show the images'
  );
  await p.click('#atTh [data-atk="1"]');
  await p.waitForTimeout(150);
  ok(
    await p.evaluate(() => /Document/.test($('atTh').querySelectorAll('.atk')[1].innerText)),
    'tapping the label changes the type'
  );
  await p.click('#asSave');
  await p.waitForTimeout(400);
  let a = await p.evaluate(() => JSON.stringify(S.assets[0].att.map(x => x.k)));
  ok(a === '["rcpt","doc"]', 'saved with types ' + a);
  ok(await p.evaluate(async () => !!(await photoGet(S.assets[0].att[0].id))), 'photo stored on the device');
  ok(
    await p.evaluate(() => /📎2/.test(document.querySelector('[data-asset]').innerText)),
    '📎2 badge on the asset row'
  );
  /* details sheet */
  await p.evaluate(() => assetView(S.assets[0].id));
  await p.waitForTimeout(600);
  ok(
    await p.evaluate(
      () => $('atV').querySelectorAll('img[src^="data:image"]').length === 2 && !$('atV').querySelector('[data-atdel]')
    ),
    'details: both photos, no delete there'
  );
  await p.click('#atV .atth img');
  await p.waitForTimeout(200);
  ok(
    await p.evaluate(() => $('viewer').classList.contains('show') && $('viewerImg').src.startsWith('data:image')),
    'tapping opens the full photo'
  );
  await p.evaluate(() => $('viewer').classList.remove('show'));
  await p.setInputFiles('#atVIn', [red]);
  await p.waitForTimeout(800);
  ok(
    await p.evaluate(
      () =>
        S.assets[0].att.length === 3 &&
        $('atV').querySelectorAll('.atth').length === 3 &&
        S.assets[0].att[2].k === 'item'
    ),
    'adding from the details sheet saves right away'
  );
  await p.evaluate(() => closeModal());
  await p.waitForTimeout(250);
  /* edit: remove one */
  await p.evaluate(() => {
    S.settings.confirm = false;
    assetForm(S.assets[0].id);
  });
  await p.waitForTimeout(500);
  ok(await p.evaluate(() => $('atTh').querySelectorAll('.atth').length === 3), 'edit form shows saved photos');
  await p.click('#atTh [data-atdel="2"]');
  await p.click('#asSave');
  await p.waitForTimeout(300);
  ok(await p.evaluate(() => S.assets[0].att.length === 2), 'removed one photo');
  /* cancel does not change */
  await p.evaluate(() => assetForm(S.assets[0].id));
  await p.waitForTimeout(300);
  await p.click('#atTh [data-atdel="0"]');
  await p.evaluate(() => closeModal());
  await p.waitForTimeout(250);
  ok(await p.evaluate(() => S.assets[0].att.length === 2), 'closing without saving keeps photos');
  /* purchase-transfer photos show read-only */
  await p.evaluate(async () => {
    const id = await photoPut(document.createElement('canvas').toDataURL());
    S.tx.push({
      id: 'ft',
      type: 'tr',
      date: todayS(),
      amount: 1,
      accountId: S.accounts[0].id,
      assetId: S.assets[0].id,
      photos: [id],
      cur: MAIN(),
      ts: 1
    });
    S.assets[0].fundTx = 'ft';
    save();
    assetView(S.assets[0].id);
  });
  await p.waitForTimeout(500);
  ok(
    await p.evaluate(() => $('atV').querySelectorAll('.atth').length === 3 && /purchase/.test($('atV').innerText)),
    'purchase transaction photo shown with them'
  );
  await p.evaluate(() => closeModal());
  /* backup + start-up clean-up keep them; orphans go */
  ok(
    await p.evaluate(async () => {
      const o = JSON.parse(await buildBackup(null));
      return S.assets[0].att.every(x => o.photos[x.id]);
    }),
    'backup includes the asset photos'
  );
  const kept = await p.evaluate(async () => {
    const orphan = await photoPut('data:image/png;base64,AA');
    await migratePhotos();
    const k = await IDB.keys();
    return [S.assets[0].att.every(x => k.includes(x.id)), !k.includes(orphan)];
  });
  ok(kept[0] && kept[1], 'clean-up keeps asset photos, removes unused ones ' + kept);
  /* Arabic */
  await p.evaluate(() => {
    S.settings.lang = 'ar';
    render();
    assetView(S.assets[0].id);
  });
  await p.waitForTimeout(500);
  ok(
    await p.evaluate(() => /المرفقات/.test($('modal').innerText) && /إيصال/.test($('modal').innerText)),
    'Arabic labels'
  );
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways overflow');
  ok(errs.length === 0, 'no page errors ' + errs.join(' | '));
  await b.close();
  srv.close();
  console.log(F ? F + ' FAILED' : 'ALL PASS');
  process.exit(F ? 1 : 0);
})();
