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
  /* early in a month (and on 1 January) "this month / this year" would be empty */if(td.getDate()<5){add(D(0),(I[0]||{}).id,1500000,'راتب',null,'inc');add(D(0),food.id,7250,'غداء','مطعم الريف')}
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
/* 21 · assets sub-tab, net worth */
await p.evaluate(()=>{U.tab='accounts';U.accSub='assets';render()});await p.waitForTimeout(300);ok(await p.evaluate(()=>!!$('asNew')&&!!$('rtCard')&&document.querySelectorAll('[data-asub]').length===4),'Assets sub-tab with rates card');
await p.evaluate(()=>$('asNew').click());await p.waitForTimeout(300);await p.fill('#asN','سوار');await p.fill('#asW','10');await p.fill('#asC','900000');await p.evaluate(()=>$('asSave').click());await p.waitForTimeout(800);
ok(await p.evaluate(()=>!!$('rtV')),'gold price asked after adding gold');await p.fill('#rtV','500000');await p.evaluate(()=>$('rtSave').click());await p.waitForTimeout(400);
st=await p.evaluate(()=>({v:assetVal(S.assets[0]),t:$('main').innerText.includes('سوار'),gl:!!document.querySelector('.asgl.up')}));ok(Math.round(st.v)===1000000&&st.t&&st.gl,'10 g 21k at 500,000/mithqal = 1,000,000, gain shown '+JSON.stringify(st));
await p.evaluate(()=>{U.accSub='accounts';render()});await p.waitForTimeout(200);
st=await p.evaluate(()=>{const b=document.querySelector('.hero [data-explain="nw"] .big');const c=+b.dataset.count;U.accSub='overview';render();const o=+document.querySelector('.hero [data-wx="net"] .big').dataset.count;return {c,o,an:accNet()}});ok(Math.round(st.c-st.an)===0&&Math.round(st.o-st.an)===1000000,'Cash tab hero = cash only; Overview net worth includes assets '+JSON.stringify(st));
/* car with depreciation, property manual value, sale */
st=await p.evaluate(()=>{const y=new Date().getFullYear()-2;S.assets.push({id:'car1',kind:'car',name:'Car',cost:20000000,costCur:'IQD',cur:'IQD',buy:y+todayS().slice(4),dep:10});S.assets.push({id:'h1',kind:'prop',name:'House',cost:100000000,costCur:'IQD',cur:'IQD',value:150000000});save();
  return {car:Math.round(assetVal(S.assets[1])/1000),h:assetVal(S.assets[2])}});ok(Math.abs(st.car-16200)<60&&st.h===150000000,'car depreciates 10%/yr, house uses current value '+JSON.stringify(st));
await p.evaluate(()=>{U.accSub='assets';render();assetView('car1')});await p.waitForTimeout(300);ok(await p.evaluate(()=>/Car/.test($('modal').innerText)&&!!$('avSell')),'asset details sheet');
await p.evaluate(()=>$('avSell').click());await p.waitForTimeout(400);await p.fill('#slA','17000000');await p.selectOption('#slAcc',{index:1});await p.evaluate(()=>$('slSave').click());await p.waitForTimeout(400);
st=await p.evaluate(()=>({sold:!!S.assets.find(a=>a.id==='car1').sold,inc:S.tx.some(t=>t.type==='inc'&&t.amount===17000000),tot:assetsTotal()}));ok(st.sold&&st.inc&&st.tot===151000000,'sell: leaves net worth, income added '+JSON.stringify(st));
/* explain "net worth" lists the assets; explain "net" no longer shows 0 */
st=await p.evaluate(()=>{explain('nw');const t=$('modal').innerText;closeModal();setSummary(totals(S.tx),null,S.tx,null);explain('net');const rows=[...$('modal').querySelectorAll('.xrow b.inc,.xrow b.exp')].map(b=>b.textContent);closeModal();return {nw:/سوار/.test(t),rows}});
ok(st.nw&&st.rows.length>0&&!st.rows.some(r=>/^\D*0\D*$/.test(r.replace(/[\u2066\u2069]/g,''))),'net popup has real amounts; net worth popup lists assets '+JSON.stringify(st.rows.slice(0,3)));
/* rates: auto with a stubbed network */
st=await p.evaluate(async()=>{window.fetch=async u=>({ok:true,json:async()=>/er-api/.test(u)?{rates:{IQD:1310,EUR:0.9}}:{price:/XAU/.test(u)?3110.35:31.1035}});
  S.settings.rateAuto={USD:{on:true,adj:10},gold:{on:true,adj:0},silver:{on:true,adj:0}};const ok=await ratesUpdate(true);return {ok,usd:S.settings.rates.USD,g:S.settings.gold,s:S.settings.silver}});
ok(st.ok&&st.usd===1441&&Math.round(st.g.price)===438&&st.g.unit==='mq'&&st.g.cur==='USD'&&Math.round(st.s.price)===1,'auto rates: USD +10% = 1441, gold 21k/mithqal from XAU '+JSON.stringify(st));
st=await p.evaluate(async()=>{window.fetch=async()=>{throw new Error('offline')};const was=S.settings.rates.USD;const ok=await ratesUpdate(true);return {ok,keep:S.settings.rates.USD===was,err:!!S.settings.rateUpd.err}});ok(!st.ok&&st.keep&&st.err,'offline: keeps last prices '+JSON.stringify(st));
/* profiles reachable from More */
await p.evaluate(()=>{U.tab='more';U.moreSec=null;render()});await p.waitForTimeout(200);ok(await p.evaluate(()=>!!document.querySelector('[data-msec="prof"]')&&!!document.querySelector('[data-msec="bank"]')&&!!document.querySelector('[data-msec="sync"]')),'More has Profiles, Bank and Sync tiles');
await p.evaluate(()=>{document.querySelector('[data-msec="prof"]').click()});await p.waitForTimeout(300);ok(await p.evaluate(()=>getComputedStyle(document.querySelector('.card[data-sec="prof"]')).display!=='none'),'Profiles section opens');
/* haptic reaches the native bridge */
st=await p.evaluate(()=>{const n=[];window.AndroidBridge=Object.assign(window.AndroidBridge||{},{haptic:k=>n.push(k)});HAPT=0;haptic('light');return n});ok(st.join()==='light','haptic calls the native bridge '+JSON.stringify(st));await p.evaluate(()=>{delete window.AndroidBridge.haptic});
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
/* v5.5 · swipe an asset, owner account, transfer → buy an asset */
await p.evaluate(()=>{closeModal();U.tab='accounts';U.accSub='assets';U.acctView=null;render()});await p.waitForTimeout(400);
let bx=await p.evaluate(()=>{const e=document.querySelector(`main .li[data-asset="h1"]`);e.scrollIntoView({block:"center"});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}});
await p.mouse.move(bx.x,bx.y);await p.mouse.down();for(let i=1;i<=10;i++)await p.mouse.move(bx.x+i*12,bx.y);await p.mouse.up();await p.waitForTimeout(400);
st=await p.evaluate(()=>[...document.querySelectorAll('.swact')].map(b=>b.dataset.swa));ok(st.includes('edit')&&st.includes('upd'),'swipe on an asset shows its actions '+JSON.stringify(st));
await p.evaluate(()=>document.querySelector('.swact[data-swa="edit"]').click());await p.waitForTimeout(400);ok(await p.evaluate(()=>!!$('asOw')&&$('asN').value==='House'),'swipe › edit opens the asset with an owner field');
const acc1=await p.evaluate(()=>S.accounts.filter(x=>!x.loanId)[1].id);await p.selectOption('#asOw',acc1);await p.evaluate(()=>$('asSave').click());await p.waitForTimeout(400);
st=await p.evaluate(()=>({o:S.assets.find(a=>a.id==='h1').accId,row:/🏦/.test(document.querySelector('main .li[data-asset="h1"]').innerText)}));ok(st.o===acc1&&st.row,'asset belongs to an account '+JSON.stringify(st));
await p.evaluate(id=>{U.acctView=id;render()},acc1);await p.waitForTimeout(300);ok(await p.evaluate(()=>!!$('acAs')&&/House/.test($('acAs').innerText)),"account page lists the assets it owns");
await p.evaluate(()=>{U.acctView=null;render()});
bx=await p.evaluate(()=>{const e=document.querySelector(`main .li[data-asset="h1"]`);e.scrollIntoView({block:"center"});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}});
await p.mouse.move(bx.x,bx.y);await p.mouse.down();for(let i=1;i<=10;i++)await p.mouse.move(bx.x-i*12,bx.y);await p.mouse.up();await p.waitForTimeout(400);
st=await p.evaluate(()=>[...document.querySelectorAll('.swact')].map(b=>b.dataset.swa));ok(st.includes('del')&&st.includes('sell'),'swipe the other way: delete / sell '+JSON.stringify(st));
await p.evaluate(()=>document.querySelector('.swact[data-swa="del"]').click());await p.waitForTimeout(400);ok(await p.evaluate(()=>!S.assets.find(a=>a.id==='h1')),'swipe › delete removes it (with undo)');
await p.evaluate(()=>$('undoBtn')&&$('undoBtn').click());await p.waitForTimeout(400);ok(await p.evaluate(()=>!!S.assets.find(a=>a.id==='h1')),'undo brings it back');
const from=await p.evaluate(()=>S.accounts[0].id);const b0=await p.evaluate(id=>balance(id),from);
await p.evaluate(id=>txForm({type:'tr',accountId:id}),from);await p.waitForTimeout(400);
ok(await p.evaluate(()=>!!document.querySelector('#tTo option[value="__asset"]')),'transfer “to” lists Buy a new asset');
await p.fill('#tAmt','2000000');await p.fill('#tNote','ليرة ذهب');await p.selectOption('#tTo','__asset');await p.waitForTimeout(100);
ok(await p.evaluate(()=>$('tToCurRow').style.display==='none'),'currency row hides for an asset');
await p.evaluate(()=>$('tSave').click());await p.waitForTimeout(600);
st=await p.evaluate(()=>({c:$('asC')&&$('asC').value,n:$('asN')&&$('asN').value,o:$('asOw')&&$('asOw').value}));ok(st.c==='2000000'&&st.n==='ليرة ذهب'&&st.o===from,'asset form opens prefilled from the transfer '+JSON.stringify(st));
await p.fill('#asW','2.5');await p.evaluate(()=>$('asSave').click());await p.waitForTimeout(600);
st=await p.evaluate(f=>{const a=S.assets.find(x=>x.name==='ليرة ذهب');const t=S.tx.find(x=>x.assetId===(a&&a.id));return {a:!!a,t:!!t,to:t&&t.toAccountId,type:t&&t.type,fund:a&&a.fundTx===t.id,acc:a&&a.accId===f,row:t&&trToName(t)}},from);
const b1=await p.evaluate(id=>balance(id),from);
ok(st.a&&st.t&&!st.to&&st.type==='tr'&&st.fund&&st.acc&&/💎/.test(st.row)&&Math.round(b0-b1)===2000000,'transfer bought the asset: money left the account '+JSON.stringify(st)+' Δ'+(b0-b1));
await p.evaluate(()=>{const t=S.tx.find(x=>x.assetId);txForm(t)});await p.waitForTimeout(400);ok(await p.evaluate(()=>$('tTo').value.startsWith('as:')),'editing keeps the asset as the destination');
await p.fill('#tAmt','2100000');await p.evaluate(()=>$('tSave').click());await p.waitForTimeout(400);ok(await p.evaluate(()=>S.assets.find(x=>x.name==='ليرة ذهب').cost===2100000),'editing the transfer updates the purchase cost');
await p.evaluate(()=>{U.tab='tx';render()});await p.waitForTimeout(300);ok(await p.evaluate(()=>/💎/.test($('main').innerText)),'transactions list shows → 💎 asset');
st=await p.evaluate(()=>{iosTick();return !!$('iosH')&&!!$('iosH').querySelector('input[switch]')});ok(st,'iPhone haptic switch is set up');
/* v5.6 · tap the asset totals for the exact breakdown */
await p.evaluate(()=>{closeModal();U.tab='accounts';U.accSub='assets';U.acctView=null;render()});await p.waitForTimeout(300);
for(const k of ['tot','cost','gl']){await p.evaluate(k=>document.querySelector('#summary [data-asx="'+k+'"]').click(),k);await p.waitForTimeout(350);
  st=await p.evaluate(k=>{const m=$('modal');const big=m.querySelector('h2+div').textContent;const sum=document.querySelector('#summary [data-asx="'+k+'"] b').textContent;return {big,sum,rows:m.querySelectorAll('[data-xasset]').length,txt:m.innerText.slice(0,160)}},k);
  ok(st.big===st.sum&&st.rows>=2,'breakdown '+k+' matches the summary '+JSON.stringify(st));await p.evaluate(()=>closeModal());await p.waitForTimeout(250)}
st=await p.evaluate(()=>{asBreak('tot');const t=$('modal').innerText;closeModal();return t});ok(/×/.test(st)&&/%/.test(st),'value breakdown shows how gold is valued and shares');
await p.evaluate(()=>{document.querySelector('.hero [data-asx="tot"]').click()});await p.waitForTimeout(300);ok(await p.evaluate(()=>/💎/.test($('modal').innerText)),'hero Assets box opens the breakdown');
await p.evaluate(()=>{const r=$('modal').querySelector('[data-xasset]');r.click()});await p.waitForTimeout(500);ok(await p.evaluate(()=>!!$('avEdit')),'tapping an asset in the breakdown opens it');await p.evaluate(()=>closeModal());
/* sync keeps the new lists */
ok(await p.evaluate(()=>SYNC_ARR.includes('assets')&&SYNC_ARR.includes('challenges')),'assets and challenges sync');
ok(p.errs.length===0,'no errors '+JSON.stringify(p.errs.slice(0,3)));
await b.close();srv.close();console.log(F?'FAILED '+F:'ALL PASS')})().catch(e=>{console.log('Error',e);process.exit(1)});
