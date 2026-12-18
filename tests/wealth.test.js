/* v6.7 · Accounts: Overview · Cash (per person) · Assets · Khums, editable sub-tabs — made-up demo data only */
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const D=process.argv[2],root=D+'/root';let F=0;const ok=(c,m)=>{if(!c)F++;console.log((c?'PASS ':'FAIL ')+m)};
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html':'text/javascript'});r.end(d)})}).listen(8805);
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8805/');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.evaluate(()=>{S.settings.lang='en';S.settings.mainCur='IQD';const g=S.groups[0].id;
 S.khP=[{id:'me',me:1,name:'',heads:{}},{id:'w1',name:'Zainab'}];
 S.accounts=[{id:'a1',name:'Wallet',groupId:g,cur:'IQD',initial:1000000},{id:'a2',name:'Her bank',groupId:g,cur:'IQD',initial:500000,khOwner:'w1'},{id:'a3',name:'Visa',groupId:g,cur:'IQD',initial:-200000},{id:'a4',name:'Hidden',groupId:g,cur:'IQD',initial:9e6,hidden:true}];
 S.assets=[{id:'x1',kind:'land',name:'Plot',cost:3e6,value:4e6},{id:'x2',kind:'cash',name:'Dollars',qty:100,cur:'IQD',khOwner:'w1'}];
 S.tx=[{id:'t1',type:'inc',date:todayS(),amount:300000,accountId:'a1',catId:S.categories.inc[0].id,cur:'IQD',ts:1},{id:'t2',type:'exp',date:todayS(),amount:120000,accountId:'a2',catId:S.categories.exp[0].id,cur:'IQD',ts:2}];
 U.tab='accounts';U.accSub=null;U.acctView=null;save();render()});await p.waitForTimeout(300);
/* 1 · four sub-tabs, Overview first */
ok(await p.evaluate(()=>[...document.querySelectorAll('[data-asub]')].map(b=>b.dataset.asub).join()==='overview,accounts,assets,khums'),'four sub-tabs: overview, cash, assets, khums');
ok(await p.evaluate(()=>/Overview/.test($('subtabs').innerText)&&/Cash/.test($('subtabs').innerText)),'labels Overview / Cash');
let d=await p.evaluate(()=>{const x=wData('');return [x.cashT,x.assT,x.lentT,x.liabT,x.gross,x.net]});
ok(JSON.stringify(d)==='[1680000,4000100,0,200000,5680100,5480100]','numbers: cash 1,680,000 (after this month) · assets · liabilities 200,000 · net '+d);
ok(await p.evaluate(()=>+document.querySelector('.hero [data-wx="net"] .big').dataset.count===wData('').net),'hero = net worth');
/* 2 · every number opens its details */
const keys=await p.evaluate(()=>[...new Set([...$('main').querySelectorAll('[data-wx]')].map(e=>e.dataset.wx))]);
let bad=[];for(const k of keys){await p.evaluate(k=>{closeModal();wx(k,'')},k);await p.waitForTimeout(80);const okk=await p.evaluate(()=>$('ov').classList.contains('show')&&!!$('modal').querySelector('.wbig')&&!/NaN|undefined/.test($('modal').innerText));if(!okk)bad.push(k)}
ok(keys.length>=12&&!bad.length,'all '+keys.length+' tappable numbers open a details sheet '+keys.join(' ')+(bad.length?' BAD '+bad:''));
await p.evaluate(()=>{closeModal();wx('liab','')});ok(await p.evaluate(()=>/Visa/.test($('modal').innerText)&&!/Hidden/.test($('modal').innerText)),'liabilities sheet lists the card debt, not hidden accounts');
await p.evaluate(()=>{closeModal();wx('debt','')});ok(await p.evaluate(()=>/÷/.test($('modal').innerText)&&/%/.test($('modal').querySelector('.wbig').innerText)),'ratio sheet shows the formula and a percentage');
await p.evaluate(()=>{closeModal();wx('person:w1','')});ok(await p.evaluate(()=>/Her bank/.test($('modal').innerText)&&/Dollars/.test($('modal').innerText)&&!/Wallet/.test($('modal').innerText)),'person sheet: only her cash and assets');
await p.click('#modal [data-wacc="a2"]');await p.waitForTimeout(250);ok(await p.evaluate(()=>U.acctView==='a2'),'tapping an account row opens the account');
/* 3 · Cash tab per person */
await p.evaluate(()=>{U.acctView=null;U.accSub='accounts';U.acWho='';render()});await p.waitForTimeout(250);
ok(await p.evaluate(()=>[...document.querySelectorAll('[data-acwho]')].map(b=>b.dataset.acwho).join()===',me,w1'&&!!$('wCashM')),'cash tab: All · Me · Zainab + this-month card');
await p.click('[data-acwho="w1"]');await p.waitForTimeout(250);
ok(await p.evaluate(()=>{const ids=[...document.querySelectorAll('main [data-acct]')].map(e=>e.dataset.acct).join();return ids==='a2'&&/Zainab/.test(document.querySelector('.hero').innerText)&&+document.querySelector('.hero .big').dataset.count===380000}),'Zainab: only her account, her cash 380,000');
await p.evaluate(()=>explain('nw'));await p.waitForTimeout(200);ok(await p.evaluate(()=>/Her bank/.test($('modal').innerText)&&!/Wallet/.test($('modal').innerText)&&!/Plot/.test($('modal').innerText)),'explanation follows the person and shows cash only');
await p.evaluate(()=>closeModal());
await p.click('#wCashM [data-cwx="mout"]');await p.waitForTimeout(700);ok(await p.evaluate(()=>/120,000/.test($('modal').querySelector('.wbig').innerText)),'her spending this month');await p.evaluate(()=>closeModal());
/* 4 · rename and reorder the sub-tabs */
await p.evaluate(()=>{U.acWho='';U.accSub='overview';render()});await p.waitForTimeout(200);
await p.click('#wTabs');await p.waitForTimeout(200);
await p.fill('#modal [data-wtn="1"]','My money');await p.click('#modal [data-wtm="3|-1"]');await p.waitForTimeout(150);
ok(await p.evaluate(()=>$('modal').querySelector('[data-wtn="1"]').value==='My money'),'typed name kept while moving');
await p.click('#wtSave');await p.waitForTimeout(250);
ok(await p.evaluate(()=>[...document.querySelectorAll('[data-asub]')].map(b=>b.dataset.asub).join()==='overview,accounts,khums,assets'&&/My money/.test($('subtabs').innerText)),'new order and name show in the bar');
await p.reload();await p.waitForTimeout(800);await p.evaluate(()=>{U.tab='accounts';U.accSub=null;render()});await p.waitForTimeout(250);
ok(await p.evaluate(()=>/My money/.test($('subtabs').innerText)&&S.settings.subCfg.accounts.order[2]==='khums'),'kept after reload');
await p.dispatchEvent('#subtabs [data-asub="assets"]','contextmenu');await p.waitForTimeout(250);ok(await p.evaluate(()=>!!$('wtSave')),'long-press a sub-tab opens the editor');
await p.click('#wtReset');await p.waitForTimeout(250);ok(await p.evaluate(()=>[...document.querySelectorAll('[data-asub]')].map(b=>b.dataset.asub).join()==='overview,accounts,assets,khums'&&!/My money/.test($('subtabs').innerText)),'Default restores names and order');
/* 5 · Arabic + no overflow */
await p.evaluate(()=>{S.settings.lang='ar';U.accSub='overview';render()});await p.waitForTimeout(300);
ok(await p.evaluate(()=>/الكلي/.test($('subtabs').innerText)&&/النقد/.test($('subtabs').innerText)&&/صافي الثروة/.test($('main').innerText)),'Arabic labels');
ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'no sideways overflow at 390px');
ok(errs.length===0,'no page errors '+errs.join(' | '));
await b.close();srv.close();console.log(F?F+' FAILED':'ALL PASS');process.exit(F?1:0)})();
