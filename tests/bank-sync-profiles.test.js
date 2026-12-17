const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const D=process.argv[2],root=D+'/root';let F=0;const ok=(c,m)=>{if(!c)F++;console.log((c?'PASS ':'FAIL ')+m)};
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html':'text/javascript'});r.end(d)})}).listen(8799);
const U8='http://localhost:8799/';
const fresh=async(b,init)=>{const c=await b.newContext({viewport:{width:390,height:844}});if(init)await c.addInitScript(init);const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(U8);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);return {c,p}};
(async()=>{const b=await chromium.launch();
/* 1. parser — made-up messages in the shapes Iraqi banks and card apps use */
let {c,p}=await fresh(b);
const cases=await p.evaluate(()=>{const M=[
  ['تم خصم مبلغ 25,000 IQD من بطاقتك المنتهية ب 4821 لدى كارفور بغداد بتاريخ 2026-12-15. الرصيد المتاح 310,500 IQD','exp',25000,'IQD','كارفور بغداد','4821'],
  ['Purchase of USD 13.50 at AMAZON MKTPLACE with card ****1234 on 14/12/2026. Avail bal USD 220.10','exp',13.5,'USD','AMAZON MKTPLACE','1234'],
  ['تم إيداع ١٥٠٬٠٠٠ د.ع في حسابك. الرصيد: ٤٠٠٬٠٠٠ د.ع','inc',150000,'IQD','',''],
  ['Your account was credited with IQD 1,200,000 salary','inc',1200000,'IQD','',''],
  ['سحب نقدي 100,000 دينار من الصراف','exp',100000,'IQD','',''],
  ['رمز التحقق الخاص بك هو 482913 لعملية بقيمة 50,000 IQD','none'],
  ['Hello, your parcel is on the way','none']];
  return M.map(([t,ty,a,cu,m,cd])=>{const r=parseBankMsg(t,Date.now());return {t:t.slice(0,30),ok:ty==='none'?r===null:!!r&&r.type===ty&&r.amount===a&&r.cur===cu&&(!m||r.merchant===m)&&(!cd||r.card===cd),r}})});
cases.forEach(x=>ok(x.ok,'parse: '+x.t+' → '+JSON.stringify(x.r&&{a:x.r.amount,c:x.r.cur,t:x.r.type,m:x.r.merchant,cd:x.r.card,d:x.r.date})));
ok(cases[0].ok&&cases[0].r.date==='2026-12-15'&&cases[0].r.balance===310500,'date and balance from the message');
/* 2. queue from the phone bridge → review → add */
await c.close();({c,p}=await fresh(b,()=>{window.__q=[{id:'com.bank:1',pkg:'com.bank',app:'My Bank',t:Date.now(),text:'تم خصم مبلغ 18,750 IQD لدى مطعم الريف'},{id:'com.bank:2',pkg:'com.bank',app:'My Bank',t:Date.now(),text:'Your OTP is 1234'},{id:'com.shop:3',pkg:'com.shop',app:'Shop',t:Date.now(),text:'Paid IQD 5,000 at Kiosk'}];
  window.AndroidBridge={setBarColor(){},setReminders(){},setWidgetData(){},bioAvailable:()=>false,bankAccess:()=>true,openBankAccess(){},bankPull:()=>{const q=JSON.stringify(window.__q);window.__q=[];return q},getLaunchAction:()=>''}}));
await p.waitForTimeout(1500);
let st=await p.evaluate(()=>({n:bankPending().length,banner:!!document.querySelector('[data-tdbank]')}));ok(st.n===2&&st.banner,'bridge messages queued (OTP dropped) and shown on Today '+JSON.stringify(st));
await p.click('[data-tdbank]');await p.waitForTimeout(400);ok(await p.evaluate(()=>document.querySelectorAll('.bkq').length===2),'review list');
await p.evaluate(()=>document.querySelector('[data-bkmute="com.shop"]').click());await p.waitForTimeout(300);st=await p.evaluate(()=>({n:bankPending().length,mute:S.settings.bankMute}));ok(st.n===1&&st.mute.includes('com.shop'),'ignore an app '+JSON.stringify(st));
await p.evaluate(()=>document.querySelector('[data-bkadd]').click());await p.waitForTimeout(700);
st=await p.evaluate(()=>({amt:$('tAmt').value,note:$('tNote').value,shop:($('tShop')||{}).value}));ok(/18,?750/.test(st.amt)&&st.note==='مطعم الريف','Add opens a filled expense form '+JSON.stringify(st));
await p.evaluate(()=>{$('tSave')?$('tSave').click():document.querySelector('#modal .btn:not(.ghost)').click()});await p.waitForTimeout(500);
st=await p.evaluate(()=>{const n=bankPush([{id:'x9',t:Date.now(),text:'تم خصم مبلغ 18,750 IQD لدى مطعم الريف '}]);const q=bankQueue().find(q=>q.id==='x9');return {n,tx:S.tx.length,dup:q&&q.dup}});ok(st.tx===1&&st.n===1&&!!st.dup,'saved; same payment again is flagged “already added” '+JSON.stringify(st));
await p.evaluate(()=>{U.tab='more';render()});await p.waitForTimeout(300);ok(await p.evaluate(()=>/🏦/.test(document.querySelector('[data-sec="bank"]').innerText)),'settings card');
ok(p.errs.length===0,'no errors '+JSON.stringify(p.errs.slice(0,2)));await c.close();
/* 3. sync: two devices through one encrypted file */
const A=await fresh(b),B=await fresh(b);
await A.p.evaluate(async()=>{const a=S.accounts[0].id,ce=S.categories.exp[0].id;for(let i=0;i<3;i++)S.tx.push({id:'a'+i,type:'exp',date:todayS(),amount:1000+i,accountId:a,catId:ce,note:'A'+i,desc:'',ts:Date.now()-i,cur:'IQD'});save();
  window.__ok=await syncEnable('correct horse');window.__f=await syncPack();S.sync.base=syncIds(S);save()});
let file=await A.p.evaluate(()=>({ok:__ok,f:__f}));ok(file.ok&&!/"A0"|"A1"/.test(file.f)&&/walletti-sync/.test(file.f),'sync file is encrypted');
st=await B.p.evaluate(async f=>{const salt=JSON.parse(f).salt,iter=JSON.parse(f).iter;let wrong=false;try{await syncUnpack(f,await syncDerive('bad password',salt,iter))}catch(e){wrong=true}
  S.sync={on:true,k:await syncDerive('correct horse',salt,iter),salt,iter,dev:'B',base:null};const a=S.accounts[0].id;S.tx.push({id:'b1',type:'exp',date:todayS(),amount:777,accountId:a,catId:S.categories.exp[0].id,note:'B1',desc:'',ts:Date.now(),cur:'IQD'});
  const r=await syncApply(f);return {wrong,r,n:S.tx.length,ids:S.tx.map(t=>t.id).sort().join()}},file.f);
ok(st.wrong&&st.n===4&&st.ids==='a0,a1,a2,b1','B merges A’s file (wrong password refused) '+JSON.stringify(st));
const fB=await B.p.evaluate(async()=>{S.tx=S.tx.filter(t=>t.id!=='a1');const t=S.tx.find(t=>t.id==='a0');t.amount=5555;t.mt=Date.now();save();return await syncPack()});
st=await A.p.evaluate(async f=>{const r=await syncApply(f);return {r,ids:S.tx.map(t=>t.id).sort().join(),a0:S.tx.find(t=>t.id==='a0').amount}},fB);
ok(st.ids==='a0,a2,b1'&&st.a0===5555&&st.r.del===1&&st.r.add===1,'A gets B’s new, deleted and edited items '+JSON.stringify(st));
ok(A.p.errs.length+B.p.errs.length===0,'no errors (sync)');await A.c.close();await B.c.close();
/* 4. profiles */
({c,p}=await fresh(b));
await p.evaluate(()=>{const a=S.accounts[0].id;S.tx.push({id:'pp',type:'exp',date:todayS(),amount:9000,accountId:a,catId:S.categories.exp[0].id,note:'personal',desc:'',ts:Date.now(),cur:'IQD'});save();U.tab='more';render()});await p.waitForTimeout(300);
await p.evaluate(()=>$('prfAdd').click());await p.waitForTimeout(300);await p.fill('#prfN','المؤسسة');await p.evaluate(()=>$('prfGo').click());await p.waitForTimeout(900);
st=await p.evaluate(()=>({prof:M.prof!=='main',n:S.tx.length,chip:($('prfChip')||{}).textContent}));ok(st.prof&&st.n===0&&st.chip==='🏛️','new profile starts empty, header chip '+JSON.stringify(st));
await p.evaluate(()=>{const a=S.accounts[0].id;S.tx.push({id:'ff',type:'inc',date:todayS(),amount:50000,accountId:a,catId:S.categories.inc[0].id,note:'donation',desc:'',ts:Date.now(),cur:'IQD'});save()});await p.waitForTimeout(400);
await p.reload();await p.waitForTimeout(1000);st=await p.evaluate(()=>({n:S.tx.length,note:S.tx[0]&&S.tx[0].note}));ok(st.n===1&&st.note==='donation','reload stays in the profile '+JSON.stringify(st));
await p.click('#prfChip');await p.waitForTimeout(900);st=await p.evaluate(()=>({prof:M.prof,note:S.tx.map(t=>t.note).join()}));ok(st.prof==='main'&&st.note==='personal','chip switches back to personal '+JSON.stringify(st));
ok(p.errs.length===0,'no errors (profiles) '+JSON.stringify(p.errs.slice(0,2)));
await b.close();srv.close();console.log(F?'FAILED '+F:'ALL PASS')})().catch(e=>{console.log('Error',e);process.exit(1)});
