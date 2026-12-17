const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const D=process.argv[2],root=D+'/root';let F=0;const ok=(c,m)=>{if(!c)F++;console.log((c?'PASS ':'FAIL ')+m)};
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html':'text/javascript'});r.end(d)})}).listen(8800);
const U8='http://localhost:8800/';
const fresh=async(b,init)=>{const c=await b.newContext({viewport:{width:390,height:844}});if(init)await c.addInitScript(init);const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(U8);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);return {c,p}};
(async()=>{const b=await chromium.launch();let {c,p}=await fresh(b);
/* seed: three months of made-up data */
await p.evaluate(()=>{S.settings.lang='ar';const a=S.accounts[0].id,E=S.categories.exp,I=S.categories.inc;const food=E.find(c=>c.key==='c_food')||E[0],tr=E.find(c=>c.key==='c_transport')||E[1];window.__food=food.id;window.__tr=tr.id;
  const td=parseD(todayS());const D=n=>ymd(new Date(td.getTime()-n*864e5));let k=0;const add=(d,cat,amt,note,shop,type)=>S.tx.push({id:'s'+(k++),type:type||'exp',date:d,amount:amt,accountId:a,catId:cat,note:note||'',desc:'',shop,ts:Date.now()-k,cur:'IQD'});
  for(let i=1;i<=80;i+=2)add(D(i),food.id,7250,'غداء','مطعم الريف');for(let i=0;i<80;i+=5)add(D(i),tr.id,3000,'تكسي');
  for(let m=0;m<3;m++){add(D(m*30+2),(I[0]||{}).id,1500000,'راتب',null,'inc');add(D(m*30+4),E[3].id,25000,'Netflix')}
  S.budgets[food.id]=150000;S.budgets[tr.id]=30000;save();render()});
await p.waitForTimeout(400);
/* 24 · ask */
let st=await p.evaluate(()=>{const r=askRun('كم صرفت على الطعام الشهر الماضي');const r2=askRun('taxi last 30 days');const r3=askRun('الدخل هذه السنة');const r4=askRun('أكبر مصروف هذه السنة');const r5=askRun('xyzzy');
  const [a,b]=(()=>{const d=new Date();let y=d.getFullYear(),m=d.getMonth()-1;if(m<0){m=11;y--}return monthRange(y,m)})();
  const exp=S.tx.filter(t=>t.type==='exp'&&t.catId===__food&&t.date>=a&&t.date<=b).reduce((s,t)=>s+t.amount,0);
  return {food:r.sum,exp,cats:r.p.cats,l:r.p.P.l,taxi:r2.list.length,taxiCat:r2.p.cats.includes(__tr)||r2.on,inc:r3.p.type,incSum:r3.sum,max:r4.p.op,none:!!r5.none}});
ok(st.food===st.exp&&st.food>0&&st.cats.length===1,'ask: food last month = '+st.food+' '+JSON.stringify(st));
ok(st.taxi>0&&st.inc==='inc'&&st.incSum>0&&st.max==='max'&&st.none,'ask: taxi / income / biggest / nothing '+JSON.stringify(st));
await p.fill('#akQ','الطعام هذا الشهر');await p.click('#akGo');await p.waitForTimeout(200);ok(await p.evaluate(()=>/صرفت/.test($('akOut').innerText)&&$('akOut').querySelectorAll('.tx,.row,[data-id]').length>=0),'ask card on Today answers');
/* 21 · net worth */
await p.evaluate(()=>{U.tab='accounts';render()});await p.waitForTimeout(300);ok(await p.evaluate(()=>!!$('nwCard')),'net worth card in Accounts');
await p.evaluate(()=>$('nwAdd').click());await p.waitForTimeout(300);await p.fill('#asN','سوار');await p.fill('#asW','10');await p.evaluate(()=>$('asSave').click());await p.waitForTimeout(800);
ok(await p.evaluate(()=>!!$('gpP')),'gold price asked after adding gold');await p.fill('#gpP','500000');await p.evaluate(()=>$('gpSave').click());await p.waitForTimeout(400);
st=await p.evaluate(()=>({v:assetVal(S.assets[0]),t:$('nwCard').innerText.includes('سوار')}));ok(Math.round(st.v)===1000000&&st.t,'10 g of 21k at 500,000/mithqal = 1,000,000 '+JSON.stringify(st));
/* 26 · envelopes + round-up */
await p.evaluate(()=>{U.tab='budget';U.budSub='env';render()});await p.waitForTimeout(300);
st=await p.evaluate(()=>({n:document.querySelectorAll('.env').length,nav:getComputedStyle($('mnav')||document.body).display}));ok(st.n===2,'two envelopes '+JSON.stringify(st));
await p.evaluate(()=>{envMove(__food,__tr,10000)});await p.waitForTimeout(300);await p.evaluate(()=>$('emSave').click());await p.waitForTimeout(300);
st=await p.evaluate(()=>({f:envAdj(__food),t:envAdj(__tr)}));ok(st.f===-10000&&st.t===10000,'move 10,000 between envelopes '+JSON.stringify(st));
await p.evaluate(()=>{U.budSub='budget';render()});ok(await p.evaluate(()=>/40,000|٤٠٬٠٠٠|40٬000/.test($('main').innerText)),'budget tab uses the moved amount');
await p.evaluate(()=>{S.goals.push({id:'g1',name:'سفر',icon:'✈️',target:1000000,cur:'IQD',date:'',accountId:'',adds:[]});S.settings.ru={on:true,step:1000,goalId:'g1'};save()});
await p.evaluate(()=>txForm({type:'exp',catId:__food}));await p.waitForTimeout(500);await p.fill('#tAmt','7250');await p.evaluate(()=>$('tSave').click());await p.waitForTimeout(500);
st=await p.evaluate(()=>S.goals[0].adds);ok(st.length===1&&st[0].amount===750&&st[0].ru,'round-up 7,250 → 750 into the goal '+JSON.stringify(st));
/* 27 · bills */
await p.evaluate(()=>{const a=S.accounts[0].id;S.recurring.push({id:'r1',freq:'monthly',next:ymd(new Date(parseD(todayS()).getTime()+3*864e5)),end:'',active:true,tpl:{type:'exp',amount:40000,accountId:a,catId:S.categories.exp[2].id,note:'إنترنت',cur:'IQD'}});save();U.budSub='bills';render()});await p.waitForTimeout(300);
st=await p.evaluate(()=>({cells:document.querySelectorAll('.blc').length,net:/إنترنت/.test($('main').innerText),subs:/Netflix/.test($('main').innerText),d:billsData().list.length}));
ok(st.cells>=28&&st.net&&st.subs,'bills calendar: repeating + detected subscription '+JSON.stringify(st));
/* 29 · challenges + streaks */
await p.evaluate(()=>{U.budSub='goals';render()});await p.waitForTimeout(300);ok(await p.evaluate(()=>!!document.querySelector('.stk')&&!!$('chCard')),'streaks + challenges on Goals');
await p.evaluate(()=>$('chNew').click());await p.waitForTimeout(300);await p.fill('#chA','1000');await p.selectOption('#chG','g1');await p.evaluate(()=>$('chSave').click());await p.waitForTimeout(300);
await p.evaluate(()=>document.querySelector('[data-chw$=":3"]').click());await p.waitForTimeout(300);
st=await p.evaluate(()=>({t:S.challenges[0].ticks,adds:S.goals[0].adds.filter(x=>x.ch).map(x=>x.amount),sk:streaks()}));ok(st.t.join()==='3'&&st.adds.join()==='3000'&&st.sk.log>=1,'52-week: week 3 saves 3,000 into the goal '+JSON.stringify(st));
await p.evaluate(()=>document.querySelector('[data-chw$=":3"]').click());await p.waitForTimeout(300);ok(await p.evaluate(()=>S.goals[0].adds.filter(x=>x.ch).length===0),'untick takes it back');
/* 25 · monthly report */
st=await p.evaluate(()=>{const d=new Date();let y=d.getFullYear(),m=d.getMonth()-1;if(m<0){m=11;y--}window.print=()=>{};monthReport(y,m);const el=$('rcPrint');return {on:document.body.classList.contains('printrc'),h:el.querySelectorAll('h3').length,svg:el.querySelectorAll('rect').length,txt:el.innerText.slice(0,80)}});
ok(st.on&&st.h>=5&&st.svg>=28,'monthly report built for print '+JSON.stringify(st));
await p.pdf({path:D+'/monthly.pdf'}).catch(()=>{});ok(fs.existsSync(D+'/monthly.pdf')&&fs.statSync(D+'/monthly.pdf').size>20000,'PDF renders');
await p.evaluate(()=>document.body.classList.remove('printrc'));
await p.evaluate(()=>{U.tab='stats';U.statSub='report';render()});await p.waitForTimeout(300);ok(await p.evaluate(()=>!!$('mrPrint')),'report tab has the monthly PDF button');
/* sync keeps the new lists */
ok(await p.evaluate(()=>SYNC_ARR.includes('assets')&&SYNC_ARR.includes('challenges')),'assets and challenges sync');
ok(p.errs.length===0,'no errors '+JSON.stringify(p.errs.slice(0,3)));
await b.close();srv.close();console.log(F?'FAILED '+F:'ALL PASS')})().catch(e=>{console.log('Error',e);process.exit(1)});
