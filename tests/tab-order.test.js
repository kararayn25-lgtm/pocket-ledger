/* v7.1 · Settings › Tabs order: bottom tabs and sub-tabs */
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const D=process.argv[2],root=D+'/root';let F=0;const ok=(c,m)=>{if(!c)F++;console.log((c?'PASS ':'FAIL ')+m)};
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html':'text/javascript'});r.end(d)})}).listen(8808);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8808/');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
const tabs=()=>p.evaluate(()=>[...document.querySelectorAll('#tabs [data-tab]')].map(b=>b.dataset.tab).join());
await p.evaluate(()=>{S.settings.lang='en';U.tab='more';U.moreSec='appear';render()});await p.waitForTimeout(300);
ok(await tabs()==='tx,stats,accounts,loans,budget,more','default bottom tabs');
ok(await p.evaluate(()=>!!$('sTabsO')),'Settings has "Tabs order"');
await p.click('#sTabsO');await p.waitForTimeout(300);
ok(await p.evaluate(()=>$('modal').querySelectorAll('.torow').length===6&&$('modal').querySelectorAll('[data-tosub]').length===6),'editor: 6 tabs, 6 sub-tab lists (loans has two)');
/* move Accounts before Statistics */
await p.click('[data-tom="2|-1"]');await p.waitForTimeout(250);
ok(await tabs()==='tx,accounts,stats,loans,budget,more','▲ puts Accounts before Statistics — bar updates at once');
await p.click('[data-tom="0|1"]');await p.waitForTimeout(250);
ok(await tabs()==='accounts,tx,stats,loans,budget,more','▼ puts Transactions after Accounts');
ok(await p.evaluate(()=>JSON.stringify(S.settings.tabOrder)==='["accounts","tx","stats","loans","budget","more"]'),'order saved');
/* Statistics sub-tabs: Compare first */
await p.click('[data-tosub="stats"]');await p.waitForTimeout(500);
ok(await p.evaluate(()=>$('modal').querySelectorAll('[data-wtn]').length===7),'stats sub-tab editor: 7 sub-tabs');
await p.click('[data-wtm="2|-1"]');await p.waitForTimeout(150);await p.click('[data-wtm="1|-1"]');await p.waitForTimeout(150);
await p.click('#wtSave');await p.waitForTimeout(700);
ok(await p.evaluate(()=>!!$('modal').querySelector('.torow')&&$('ov').classList.contains('show')),'saving returns to Tabs order');
ok(await p.evaluate(()=>/Compare · .*Categories/.test($('modal').querySelector('[data-tosub="stats"]').innerText)),'the list shows the new order');
await p.evaluate(()=>{closeModal();U.tab='stats';U.statSub='cats';render()});await p.waitForTimeout(300);
ok(await p.evaluate(()=>[...$('subtabs').querySelectorAll('[data-ssub]')].map(b=>b.dataset.ssub).slice(0,3).join()==='compare,cats,insights'),'Statistics sub-tabs follow the order');
ok(await p.evaluate(()=>SUBS.stats[0]==='compare'&&SUBS.stats.length===7),'swipe order follows too');
/* Transactions: rename + move, via long-press */
await p.evaluate(()=>{U.tab='tx';U.sub='daily';render()});await p.waitForTimeout(300);
await p.dispatchEvent('#subtabs [data-sub="notes"]','contextmenu');await p.waitForTimeout(400);
ok(await p.evaluate(()=>$('modal').querySelectorAll('[data-wtn]').length===6),'long-press a Transactions sub-tab opens its editor');
await p.fill('[data-wtn="5"]','My notes');await p.click('[data-wtm="5|-1"]');await p.waitForTimeout(150);await p.click('#wtSave');await p.waitForTimeout(400);
let v=await p.evaluate(()=>[...$('subtabs').querySelectorAll('[data-sub]')].map(b=>b.dataset.sub+':'+b.innerText.trim()).slice(4).join());
ok(/notes:.*My notes/.test(v)&&/monthly/.test(v.split(',')[1]),'renamed and moved before Monthly '+v);
ok(await p.evaluate(()=>!$('ov').classList.contains('show')),'opened from the tab, it just closes');
/* loans: both lists */
await p.evaluate(()=>{U.tab='loans';U.loanView=null;render()});await p.waitForTimeout(300);
ok(await p.evaluate(()=>[...$('subtabs').querySelectorAll('[data-lfilter]')].length===2),'loans sub-tabs still there');
/* reset */
await p.evaluate(()=>tabsOrderEditor());await p.waitForTimeout(300);await p.click('#toReset');await p.waitForTimeout(300);
ok(await tabs()==='tx,stats,accounts,loans,budget,more'&&await p.evaluate(()=>SUBS.stats[0]==='cats'&&!(S.settings.subCfg.tx||{}).names&&!(S.settings.subCfg.tx||{}).order),'reset: default order and names');
/* Arabic + other tabs still work */
await p.evaluate(()=>{closeModal();S.settings.lang='ar';U.tab='more';render();tabsOrderEditor()});await p.waitForTimeout(300);
ok(await p.evaluate(()=>/ترتيب التبويبات/.test($('modal').innerText)&&/داخل القرض/.test($('modal').innerText)),'Arabic labels');
ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'no sideways overflow');
ok(errs.length===0,'no page errors '+errs.join(' | '));
await b.close();srv.close();console.log(F?F+' FAILED':'ALL PASS');process.exit(F?1:0)})();
