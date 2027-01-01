/* v6.8 · compare months and years — made-up demo data only */
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const D=process.argv[2],root=D+'/root';let F=0;const ok=(c,m)=>{if(!c)F++;console.log((c?'PASS ':'FAIL ')+m)};
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html':'text/javascript'});r.end(d)})}).listen(8806);
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8806/');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
/* months: m0 = this month, m1 = last month, m2 = the one before; y1 = last year */
const K=await p.evaluate(()=>{S.settings.lang='en';S.settings.mainCur='IQD';const g=S.groups[0].id;
 const m0=pCurKey('m'),m1=pPrev('m',m0),m2=pPrev('m',m1),y0=pCurKey('y'),y1=pPrev('y',y0);
 const d=k=>pRange('m',k)[0];const ic=S.categories.inc[0].id,ec=S.categories.exp[0].id;
 S.khP=[{id:'me',me:1,name:'',heads:{}},{id:'w1',name:'Zainab'}];
 S.accounts=[{id:'a1',name:'Wallet',groupId:g,cur:'IQD',initial:1000000},{id:'a2',name:'Her bank',groupId:g,cur:'IQD',initial:0,khOwner:'w1'}];
 S.tx=[{id:'t0',type:'inc',date:y1+'-03-10',amount:200000,accountId:'a1',catId:ic,cur:'IQD',ts:1},
  {id:'t1',type:'inc',date:d(m2),amount:500000,accountId:'a1',catId:ic,cur:'IQD',ts:2},
  {id:'t2',type:'exp',date:d(m1),amount:200000,accountId:'a1',catId:ec,cur:'IQD',ts:3},
  {id:'t3',type:'inc',date:d(m0),amount:300000,accountId:'a2',catId:ic,cur:'IQD',ts:4},
  {id:'t4',type:'exp',date:d(m0),amount:50000,accountId:'a1',catId:ec,cur:'IQD',ts:5}];
 S.assets=[{id:'x1',kind:'land',name:'Plot',value:4000000,buy:y1+'-01-01'},{id:'x2',kind:'other',name:'Ring',value:1000000,buy:d(m0)}];
 S.wSnap={};U.cmp=null;U.tab='stats';U.statSub='compare';U.acctView=null;save();render();return {m0,m1,m2,y0,y1}});
await p.waitForTimeout(300);
/* 1 · exact balances at the end of each month */
let v=await p.evaluate(K=>[wData('',pEnd('m',K.m2)).cashT,wData('',pEnd('m',K.m1)).cashT,wData('').cashT],K);
ok(JSON.stringify(v)==='[1700000,1500000,1750000]','cash at end of each month is exact '+v);
v=await p.evaluate(K=>{const a=wAssetsAt(pEnd('m',K.m2));return [a.est,a.list.map(x=>x.id).join()]},K);ok(v[0]===true&&v[1]==='x1','before any snapshot: estimated, the ring bought later is not counted '+v);
/* 2 · the bar and default comparison: this month vs last month */
ok(await p.evaluate(K=>!!$('wCmp')&&$('cmpA').value===K.m0&&$('cmpB').value===K.m1,K),'bar: this month vs last month by default');
v=await p.evaluate(()=>document.querySelector('.hero .wchg').innerText);ok(/▲/.test(v)&&/250,000/.test(v),'hero shows the change vs last month '+v);
ok(await p.evaluate(()=>document.querySelectorAll('.wkpis .wk .wdl').length===4),'all 4 tiles show their change');
ok(await p.evaluate(()=>[...document.querySelectorAll('main .li .wend .wdl')].length>=3),'people, groups and asset types show their change');
/* 3 · every number with comparison on */
const keys=await p.evaluate(()=>[...new Set([...$('main').querySelectorAll('[data-wx]')].map(e=>e.dataset.wx))]);
let bad=[];for(const k of keys){await p.evaluate(k=>{closeModal();wx(k,'')},k);await p.waitForTimeout(60);if(!(await p.evaluate(()=>$('ov').classList.contains('show')&&!/NaN|undefined|Infinity/.test($('modal').innerText))))bad.push(k)}
ok(!bad.length,'all '+keys.length+' details sheets open with the comparison '+(bad.length?'BAD '+bad:''));
await p.evaluate(()=>{closeModal();wx('cash','')});ok(await p.evaluate(()=>/was/.test($('modal').innerText)&&!!$('modal').querySelector('.wbigc')),'details sheet: total then + each row then');
await p.evaluate(()=>{closeModal();wx('mout','')});ok(await p.evaluate(()=>/was/.test($('modal').innerText)&&/200,000/.test($('modal').innerText)),'spending sheet compares the categories with last month');
await p.evaluate(()=>closeModal());
/* 4 · pick another month to view */
await p.selectOption('#cmpA',K.m1);await p.waitForTimeout(250);
ok(await p.evaluate(()=>+document.querySelector('.hero .big').dataset.count)===await p.evaluate(K=>wData('',pEnd('m',K.m1)).net,K),'viewing last month: hero = net worth at its end');
ok(await p.evaluate(K=>$('cmpB').value===K.m2,K),'and it is compared with the month before');
await p.selectOption('#cmpB','');await p.waitForTimeout(250);ok(await p.evaluate(()=>![...document.querySelectorAll('main .wdl')].some(e=>!e.closest('.card').querySelector('[data-wx="trend"]'))),'no comparison → no change badges');
/* 5 · yearly */
await p.click('[data-cmpt="y"]');await p.waitForTimeout(250);
ok(await p.evaluate(K=>$('cmpA').value===K.y0&&$('cmpB').value===K.y1,K),'yearly: this year vs last year');
v=await p.evaluate(K=>{const sum=y=>S.tx.filter(t=>t.type==='inc'&&t.date.startsWith(y)).reduce((s,t)=>s+t.amount,0);return [wFlow(null,'y',K.y1).incT,sum(K.y1),wFlow(null,'y',K.y0).incT,sum(K.y0)]},K);ok(v[0]===v[1]&&v[2]===v[3]&&v[2]>0,'yearly income per year '+v);
/* 6 · the table */
await p.click('#cmpTabB');await p.waitForTimeout(250);ok(await p.evaluate(()=>document.querySelectorAll('#modal .wtab tbody tr').length>=2),'table: one row per year');
await p.click('#modal [data-tbt="m"]');await p.waitForTimeout(250);ok(await p.evaluate(()=>document.querySelectorAll('#modal .wtab tbody tr').length>=3&&/≈/.test($('modal').innerText)),'table by month, estimated values marked ≈');
await p.click(`#modal [data-cmprow="${K.m2}"]`);await p.waitForTimeout(250);ok(await p.evaluate(K=>U.cmp.a===K.m2&&!$('ov').classList.contains('show'),K),'tapping a row opens that month');
/* 7 · the Accounts tab shows today's figures only: no bar, no badges */
for(const sub of ['overview','accounts','assets']){await p.evaluate(([K,sub])=>{U.cmp={t:'m',a:K.m1,b:K.m2};U.tab='accounts';U.accSub=sub;U.acWho='';render()},[K,sub]);await p.waitForTimeout(300);
ok(await p.evaluate(()=>!$('wCmp')&&![...document.querySelectorAll('main .wdl')].some(e=>!(e.closest('.card')&&e.closest('.card').querySelector('[data-wx="trend"]')))),'accounts › '+sub+': no comparison')}
await p.evaluate(()=>{U.accSub='accounts';render()});await p.waitForTimeout(250);
v=await p.evaluate(()=>[...document.querySelectorAll('main .li[data-acct]')].map(r=>r.dataset.acct+':'+r.querySelector('b.inc,b.exp').innerText.replace(/[^\d-]/g,'')).join());
ok(/a1:1450000/.test(v),'cash tab: today’s balances '+v);
await p.evaluate(()=>{U.accSub='overview';render()});await p.waitForTimeout(800);
ok(await p.evaluate(()=>+document.querySelector('.hero .big').dataset.count===wData('').net&&!$('wTabs')===false),'overview: today’s net worth, tab editor button still there');
await p.evaluate(()=>wx('cash',''));await p.waitForTimeout(150);ok(await p.evaluate(()=>!/was /.test($('modal').innerText)),'accounts details sheet: no "was"');await p.evaluate(()=>closeModal());
/* 8 · Statistics › Compare: assets compared per asset */
await p.evaluate(K=>{U.tab='stats';U.statSub='compare';U.cmp={t:'m',a:K.m0,b:K.m1};S.wSnap[K.m1]={x1:3500000};render()},K);await p.waitForTimeout(400);
ok(await p.evaluate(()=>!!$('wCmp')&&!$('wTabs')&&/Compare/.test($('subtabs').innerText)&&$('subtabs').querySelector('.on').dataset.ssub==='compare'),'statistics › compare: bar there, no accounts tab editor');
await p.evaluate(()=>wx('assets',''));await p.waitForTimeout(150);
v=await p.evaluate(()=>$('modal').innerText);ok(/was/.test(v)&&/3,500,000/.test(v),'assets sheet: each asset with its value then');await p.evaluate(()=>closeModal());
/* 9 · Arabic + width */
await p.evaluate(()=>{S.settings.lang='ar';render()});await p.waitForTimeout(300);
ok(await p.evaluate(()=>/مقارنة مع/.test($('wCmp').innerText)&&/شهري/.test($('wCmp').innerText)),'Arabic labels');
ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'no sideways overflow');
ok(errs.length===0,'no page errors '+errs.join(' | '));
await b.close();srv.close();console.log(F?F+' FAILED':'ALL PASS');process.exit(F?1:0)})();
