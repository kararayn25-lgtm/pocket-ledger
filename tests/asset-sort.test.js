const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const D=process.argv[2],root=D+'/root';let F=0;const ok=(c,m)=>{if(!c)F++;console.log((c?'PASS ':'FAIL ')+m)};
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html':'text/javascript'});r.end(d)})}).listen(8803);
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8803/');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
/* made-up demo assets */
await p.evaluate(()=>{S.settings.lang='en';const a1=S.accounts[0].id;S.accounts.push({id:'ac2',name:'Savings',type:'bank',cur:MAIN(),open:0});
  S.assets=[{id:'x1',kind:'land',name:'Plot A',cost:50e6,value:80e6,buy:'2020-01-01',accId:a1,khUse:'unused',khSrc:'n'},
   {id:'x2',kind:'car',name:'Car B',cost:30e6,value:20e6,buy:'2023-05-01',accId:'ac2',khUse:'used'},
   {id:'x3',kind:'prop',name:'House C',cost:100e6,value:110e6,buy:'2018-03-01',khUse:'used'},
   {id:'x4',kind:'inv',name:'Shares D',value:5e6,buy:'2024-02-01',accId:a1,khUse:'unused',khSrc:'k'},
   {id:'x5',kind:'land',name:'Plot E',cost:10e6,value:40e6,buy:'2022-07-01',accId:'ac2',khUse:'unused',khSrc:'k'}];
  U.tab='accounts';U.accSub='assets';save();render()});
await p.waitForTimeout(300);
ok(await p.evaluate(()=>$('asSP').hidden&&!!$('asSBtn')),'group/sort hidden behind the Sort button');await p.click('#asSBtn');await p.waitForTimeout(150);ok(await p.evaluate(()=>!$('asSP').hidden&&U.asSOpen===true&&$('asSBtn').getAttribute('aria-expanded')==='true'),'Sort button shows group/sort');
const names=()=>p.evaluate(()=>[...document.querySelectorAll('.asgrp')].map(g=>[g.querySelector('h3 span').innerText.trim(),[...g.querySelectorAll('[data-asset]')].map(r=>r.dataset.asset).join(',')]));
ok(await p.evaluate(()=>!!document.querySelector('.assort')&&document.querySelectorAll('[data-asgb]').length===6&&document.querySelectorAll('[data-assb]').length===6),'sort bar: 6 groupings, 6 sorts');
let g=await names();ok(g.length===4&&g.find(x=>x[1]==='x1,x5'),'default: by type, land sorted by value high→low '+JSON.stringify(g));
await p.click('[data-assb="gl"]');await p.waitForTimeout(200);g=await names();ok(g.find(x=>x[1]==='x1,x5'),'gain/loss: tie on +30M → by name '+JSON.stringify(g));
await p.click('[data-asgb="none"]');await p.waitForTimeout(200);g=await names();ok(g.length===1&&g[0][1]==='x1,x5,x3,x2,x4','no grouping, by gain/loss ↓, no-cost last '+JSON.stringify(g));
await p.click('[data-assb="gl"]');await p.waitForTimeout(200);g=await names();ok(g[0][1]==='x2,x3,x1,x5,x4','tap again → low→high, no-cost still last '+JSON.stringify(g));
await p.click('[data-assb="glp"]');await p.waitForTimeout(200);g=await names();ok(g[0][1]==='x5,x1,x3,x2,x4','gain %: 300%, 60%, 10%, −33% '+JSON.stringify(g));
await p.click('[data-assb="name"]');await p.waitForTimeout(200);g=await names();ok(g[0][1]==='x2,x3,x1,x5,x4','name A→Z '+JSON.stringify(g));
await p.click('[data-assb="date"]');await p.waitForTimeout(200);g=await names();ok(g[0][1]==='x4,x2,x5,x1,x3','date newest first '+JSON.stringify(g));
await p.click('[data-assb="cost"]');await p.waitForTimeout(200);g=await names();ok(g[0][1]==='x3,x1,x2,x5,x4','cost high→low '+JSON.stringify(g));
await p.click('[data-asgb="acc"]');await p.waitForTimeout(200);g=await names();ok(g.length===3&&/Not linked/.test(g[2][0])&&g[1][1]==='x2,x5'&&/Savings/.test(g[1][0]),'by account, unlinked last '+JSON.stringify(g));
await p.click('[data-asgb="gl"]');await p.waitForTimeout(200);g=await names();ok(g.length===3&&/Gain/.test(g[0][0])&&/Loss/.test(g[1][0])&&g[1][1]==='x2'&&g[2][1]==='x4','by gain / loss / no cost '+JSON.stringify(g));
await p.click('[data-asgb="khst"]');await p.waitForTimeout(200);g=await names();ok(g.length>=3&&g.some(x=>x[1].split(',').sort().join()==='x2,x3'),'by khums status: used together '+JSON.stringify(g));
await p.evaluate(()=>{S.khP=[{id:'me',me:1,name:'',heads:{}},{id:'w1',name:'Zainab'}];S.assets.find(a=>a.id==='x3').khOwner='w1';render()});
await p.click('[data-asgb="owner"]');await p.waitForTimeout(200);g=await names();ok(g.length===2&&g.some(x=>/Zainab/.test(x[0])&&x[1]==='x3'),'by owner (family member) '+JSON.stringify(g));
await p.click('#asDir');await p.waitForTimeout(200);
ok(await p.evaluate(()=>S.settings.asSort.g==='owner'&&S.settings.asSort.s==='cost'&&S.settings.asSort.d==='a'),'choice saved');
await p.reload();await p.waitForTimeout(800);await p.evaluate(()=>{U.tab='accounts';U.accSub='assets';U.asSOpen=true;render()});await p.waitForTimeout(300);
ok(await p.evaluate(()=>document.querySelector('[data-asgb="owner"]').classList.contains('on')&&document.querySelector('[data-assb="cost"]').classList.contains('on')),'choice kept after reload');
await p.evaluate(()=>{S.settings.lang='ar';render()});await p.waitForTimeout(200);ok(await p.evaluate(()=>/الترتيب حسب/.test($('main').innerText)&&/التجميع حسب/.test($('main').innerText)),'Arabic labels');
await p.click('[data-asset="x3"]');await p.waitForTimeout(300);ok(await p.evaluate(()=>!!document.querySelector('.sheet,.modal,#sheet')),'tapping a row still opens the asset');
/* v6.3 · bugs found by the linter */
ok(await p.evaluate(()=>{S.settings.lang='ar';const a=T('stOver'),b=T('stOverSp','5');S.settings.lang='en';return a==='متأخر'&&/صرفت أكثر/.test(b)&&T('stOver')==='Overdue'}),'loan "overdue" label is no longer the over-spending sentence');
ok(await p.evaluate(()=>{const s=spark([1,3,2]);return /width="110"/.test(s)&&!/NaN/.test(s)&&!/NaN/.test(nwSpark([1,2],300,40))}),'price sparkline and net-worth sparkline each draw correctly');
/* v6.4 · extension points: a broken hook is reported but the screen still draws */
{const r=await p.evaluate(()=>{hook('accounts:after',()=>{throw new Error('test-hook')});U.tab='accounts';U.accSub='accounts';U.acctView=null;render();const ok1=!!$('main').querySelector('.hero');HOOKS['accounts:after'].pop();
  const subs=[...document.querySelectorAll('[data-asub]')].map(b=>b.dataset.asub).join();U.tab='budget';U.budSub='budget';render();const bs=[...document.querySelectorAll('[data-bsub]')].map(b=>b.dataset.bsub).join();return {ok1,subs,bs,sb:SUBS.budget.join()}});
 await p.waitForTimeout(100);const he=errs.findIndex(e=>/test-hook/.test(e));if(he>=0)errs.splice(he,1);
 ok(r.ok1&&he>=0,'a failing hook is reported, the Accounts screen still draws');
 ok(r.subs==='overview,accounts,assets,khums'&&r.bs==='budget,env,bills,goals'&&r.sb===r.bs,'sub-tabs come from the registry, in order '+JSON.stringify(r));}
ok(!errs.length,'no page errors '+errs.join('|'));
/* v6.2 · search & filter */
await p.evaluate(()=>closeModal());await p.waitForTimeout(400);
await p.evaluate(()=>{S.settings.lang='en';S.settings.asSort={g:'none',s:'name',d:'a'};S.assets.find(a=>a.id==='x1').notes='near the river';S.assets.find(a=>a.id==='x2').ref='BGD-4471';U.tab='accounts';U.accSub='assets';render()});await p.waitForTimeout(300);
const ids=()=>p.evaluate(()=>[...document.querySelectorAll('#asList [data-asset]')].map(r=>r.dataset.asset).join(','));
ok(await p.evaluate(()=>!!$('asQ')&&document.querySelectorAll('[data-asf]').length>=4&&$('asFc').hidden),'search box + filters, count hidden when nothing set');
await p.fill('#asQ','river');await p.waitForTimeout(300);ok(await ids()==='x1'&&await p.evaluate(()=>document.activeElement.id==='asQ'&&!$('asFc').hidden&&/1 of 5/.test($('asFcT').textContent)),'search notes "river" → Plot A, focus kept, "1 of 5"');
await p.fill('#asQ','4471');await p.waitForTimeout(300);ok(await ids()==='x2','search by number (plate) → Car B');
await p.fill('#asQ','savings');await p.waitForTimeout(300);ok(await ids()==='x2,x5','search by account name → 2');
await p.fill('#asQ','');await p.waitForTimeout(300);
ok(await p.evaluate(()=>$('asFP').hidden&&!!$('asFBtn')&&$('asFN').hidden),'filters hidden behind the Filter button');await p.click('#asFBtn');await p.waitForTimeout(200);ok(await p.evaluate(()=>!$('asFP').hidden),'Filter button shows the filters');
await p.selectOption('#asFKind','land');await p.waitForTimeout(200);ok(await ids()==='x1,x5','filter type = land');
await p.selectOption('#asFAcc','ac2');await p.waitForTimeout(200);ok(await ids()==='x5','+ account = Savings → Plot E only');
ok(await p.evaluate(()=>$('asFN').textContent==='2'&&!$('asFN').hidden),'badge shows 2 active filters');await p.click('#asFBtn');await p.waitForTimeout(200);ok(await p.evaluate(()=>$('asFP').hidden)&&await ids()==='x5','closing the panel keeps the filters working');await p.click('#asFBtn');await p.waitForTimeout(200);
await p.selectOption('#asFAcc','');await p.selectOption('#asFKind','');await p.selectOption('#asFGl','l');await p.waitForTimeout(200);ok(await ids()==='x2','filter loss → Car B');
await p.selectOption('#asFGl','n');await p.waitForTimeout(200);ok(await ids()==='x4','filter no purchase cost → Shares D');
await p.selectOption('#asFGl','');await p.selectOption('#asFKh','used');await p.waitForTimeout(200);ok(await ids()==='x2,x3','filter khums = used');
await p.selectOption('#asFOwn','w1');await p.waitForTimeout(200);ok(await ids()==='x3','+ owner = Zainab');
await p.selectOption('#asFKh','unused');await p.waitForTimeout(200);ok(await p.evaluate(()=>/No assets match/.test($('asList').innerText)),'no match → message');
await p.click('#asList [data-asfclr]');await p.waitForTimeout(300);ok(await ids()==='x2,x3,x1,x5,x4'&&await p.evaluate(()=>$('asQ').value===''&&$('asFc').hidden&&$('asFP').hidden),'clear → all back, panel closed');
await p.fill('#asQ','plot');await p.waitForTimeout(300);await p.click('[data-asgb="kind"]');await p.waitForTimeout(300);ok(await ids()==='x1,x5'&&await p.evaluate(()=>$('asQ').value==='plot'),'search kept when changing grouping');
await p.evaluate(()=>{S.settings.lang='ar';render()});await p.waitForTimeout(200);await p.fill('#asQ','ارض');await p.waitForTimeout(300);ok(/x1/.test(await ids())&&/x5/.test(await ids()),'Arabic: type name, hamza-insensitive (ارض → أرض)');
await p.evaluate(()=>{U.asF=null;S.settings.lang='en';render()});
/* touch swipe on an asset row (real touch events, phone emulation) */
{const c2=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const q=await c2.newPage();await q.goto('http://localhost:8803/');await q.evaluate(()=>localStorage.clear());await q.reload();await q.waitForTimeout(800);
 await q.evaluate(()=>{S.assets=[{id:'x1',kind:'land',name:'Plot',cost:5e6,value:8e6}];U.tab='accounts';U.accSub='assets';save();render()});await q.waitForTimeout(400);
 const r=await q.evaluate(()=>{const e=document.querySelector('main .li[data-asset]');e.scrollIntoView({block:'center'});const b=e.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2,ta:getComputedStyle(e).touchAction}});
 const s=await c2.newCDPSession(q);const T=(type,x)=>s.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y:r.y}]});
 await T('touchStart',r.x);for(let i=1;i<=12;i++){await T('touchMove',r.x-i*12);await q.waitForTimeout(16)}await T('touchEnd');await q.waitForTimeout(400);
 ok(r.ta==='pan-y'&&await q.evaluate(()=>!!document.querySelector('.swact')),'finger swipe on an asset opens its actions ('+r.ta+')');await c2.close()}
/* v6.6 · a sub-tab per family member */
await p.evaluate(()=>{closeModal();S.settings.lang='en';S.khP=[{id:'me',me:1,name:'',heads:{}},{id:'w1',name:'Zainab'}];S.assets.forEach(a=>delete a.khOwner);S.assets.find(a=>a.id==='x3').khOwner='w1';S.accounts.find(a=>a.id==='ac2').khOwner='w1';U.tab='accounts';U.accSub='assets';U.acctView=null;U.asWho='';U.asF=null;render()});await p.waitForTimeout(300);
let w=await p.evaluate(()=>[...document.querySelectorAll('[data-aswho]')].map(b=>b.dataset.aswho+':'+b.querySelector('small').innerText).join());ok(w===':5,me:2,w1:3','person bar: All 5 · Me 2 · Zainab 3 (own + linked to her account) '+w);
await p.click('[data-aswho="w1"]');await p.waitForTimeout(300);
w=await p.evaluate(()=>({rows:[...document.querySelectorAll('#asList [data-asset]')].map(r=>r.dataset.asset).sort().join(),tot:$('summary').querySelector('b').innerText,lbl:document.querySelector('.hero .lbl').innerText,fx:fmt(assetsScope().filter(a=>!a.excl).reduce((s,a)=>s+assetVal(a),0))}));
ok(w.rows==='x2,x3,x5'&&/Zainab/.test(w.lbl)&&w.tot===w.fx,'Zainab tab: only her assets, her totals, her net worth '+JSON.stringify(w));
await p.click('#asNew');await p.waitForTimeout(300);ok(await p.evaluate(()=>!!$('asKhO')&&$('asKhO').value==='w1'),'new asset from her tab is hers by default');
await p.evaluate(()=>closeModal());
await p.click('[data-asx="tot"]');await p.waitForTimeout(300);ok(await p.evaluate(()=>!/Plot A/.test($('modal').innerText)&&/House C/.test($('modal').innerText)),'breakdown follows the tab');await p.evaluate(()=>closeModal());
await p.click('[data-aswho=""]');await p.waitForTimeout(300);ok(await p.evaluate(()=>document.querySelectorAll('#asList [data-asset]').length===5),'All tab shows everyone');
ok(await p.evaluate(()=>{U.asWho='w1';U.accSub='khums';render();const n=assetsScope().length;U.accSub='assets';render();return n===5}),'other screens (khums) are not limited by the tab');
await b.close();srv.close();console.log(F?'FAILED '+F:'ALL PASS')})().catch(e=>{console.log('Error',e);process.exit(1)});
