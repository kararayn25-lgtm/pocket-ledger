const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const D=process.argv[2],root=D+'/root';let F=0;const ok=(c,m)=>{if(!c)F++;console.log((c?'PASS ':'FAIL ')+m)};
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html':'text/javascript'});r.end(d)})}).listen(8802);
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
await p.goto('http://localhost:8802/');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);
await p.evaluate(()=>{window.confirm=()=>true;S.settings.lang='ar';S.settings.gold={price:500000,unit:'mq',cur:'IQD'};save()});
/* Hijri calendar */
let st=await p.evaluate(()=>{const h=toH('2026-02-18');const g=gFromH(h.y,h.m,h.d);const h2=toH('2025-03-01');const r=[];for(const ds of ['2024-07-07','2025-06-26','2026-06-16','2027-01-08']){const x=toH(ds);r.push(gFromH(x.y,x.m,x.d)===ds)}return {h,g,h2,r,cal:!!HCAL}});
ok(st.h.y===1447&&st.h.m===9&&st.g==='2026-02-18'&&st.r.every(Boolean),'Hijri ⇄ Gregorian round trip '+JSON.stringify(st));
/* setup */
await p.evaluate(()=>{U.tab='accounts';U.accSub='khums';render()});await p.waitForTimeout(300);
ok(await p.evaluate(()=>document.querySelectorAll('[data-asub]').length===4&&!!$('ksGo')),'Khums sub-tab with setup card');
await p.selectOption('#ksD','15');await p.selectOption('#ksM','9');await p.fill('#ksB','1000000');await p.waitForTimeout(100);
st=await p.evaluate(()=>({g:$('ksG').value,h:$('ksH').textContent}));ok(/^\d{4}-\d\d-\d\d$/.test(st.g)&&/رمضان/.test(st.h),'next year head suggested '+JSON.stringify(st));
await p.evaluate(()=>$('ksGo').click());await p.waitForTimeout(300);
st=await p.evaluate(()=>{const p=khPer('me');return {hd:p.hd,hm:p.hm,base:p.base,heads:p.heads,hero:!!document.querySelector('.khhero')}});ok(st.hd===15&&st.hm===9&&st.base===1000000&&st.hero,'setup saved '+JSON.stringify(st));
/* seed: accounts (mine + wife), assets, a debt */
await p.evaluate(()=>{const a0=S.accounts[0];a0.initial=10000000;a0.cur='IQD';const w={id:'wacc',name:'حساب زوجتي',groupId:a0.groupId,initial:3000000,cur:'IQD',khOwner:'wife'};S.accounts.push(w);
  S.khP.push({id:'wife',name:'زوجتي',heads:{},mt:1});
  const y=new Date().getFullYear();S.assets=[{id:'g1',kind:'gold',name:'ليرات',qty:2,unit:'mq',karat:21,cost:900000,costCur:'IQD',buy:(y-2)+'-01-01'},{id:'c1',kind:'car',name:'سيارة',cost:20000000,costCur:'IQD',buy:(y-3)+'-01-01',dep:10},{id:'k1',kind:'land',name:'أرض',cost:30000000,costCur:'IQD',value:36000000,khSt:'khumsed',buy:(y-5)+'-01-01'},{id:'w1',kind:'gold',name:'سوار',qty:10,unit:'g',karat:21,accId:'wacc'}];
  S.loans.push({id:'ln1',name:'سلفة',kind:'borrowed',principal:2000000,cur:'IQD',accountId:'lacc',start:todayS(),first:todayS(),date:todayS(),rate:0,term:10,freq:'monthly'});S.accounts.push({id:'lacc',name:'سلفة',groupId:(S.groups.find(g=>g.type==='loan')||S.groups[0]).id,initial:-2000000,cur:'IQD',loanId:'ln1'});save();render()});
await p.waitForTimeout(300);
st=await p.evaluate(()=>{const c=khCalc(khPer('me'),todayS(),ymd(new Date(parseD(todayS()).getTime()-100*864e5)));return {cash:c.cash,cp:c.cashPart,as:c.asL.map(x=>[x.id,x.st,Math.round(x.due)]),debt:c.debtL.map(x=>[x.n,x.v,x.on]),due:c.due,tax:c.taxable}});
/* cash 10M − 1M khumsed = 9M; gold 2 mq unused = 1,000,000 due on whole; car used = 0; land khumsed 36M−30M = 6M; wife’s bracelet not mine */
ok(st.cash===10000000&&st.cp===9000000&&JSON.stringify(st.as)==='[["g1","unused",1000000],["c1","used",0],["k1","khumsed",6000000]]'&&st.tax===16000000&&st.due===3200000,'calculation: cash surplus + unused gold (full) + khumsed land (increase), car exempt '+JSON.stringify(st));
ok(st.debt.length===1&&st.debt[0][1]===2000000&&!st.debt[0][2],'borrowed loan listed, off by default');
await p.evaluate(()=>render());await p.waitForTimeout(200);await p.evaluate(()=>document.querySelector('[data-khd="ln1"]').click());await p.waitForTimeout(300);
st=await p.evaluate(()=>khCalc(khPer('me'),todayS(),ymd(new Date(parseD(todayS()).getTime()-100*864e5))).due);ok(st===2800000,'deducting the debt: (16M − 2M) × 20% = 2.8M '+st);
st=await p.evaluate(()=>document.querySelector('.khhero .big').dataset.count);ok(+st===2800000,'hero shows the due '+st);
/* asset status chips */
await p.evaluate(()=>document.querySelector('[data-khas="c1"] [data-u="unused"]').click());await p.waitForTimeout(300);
st=await p.evaluate(()=>({s:khSt(S.assets.find(a=>a.id==='c1')),on:document.querySelector('[data-khas="c1"] [data-u="unused"]').classList.contains('on')}));ok(st.s==='unused'&&st.on,'tap a status chip changes it');
await p.evaluate(()=>{document.querySelector('[data-khas="c1"] [data-u="used"]').click()});await p.waitForTimeout(300);
/* v5.8 · "bought with": khumsed / un-khumsed / mixed */
st=await p.evaluate(()=>{const y0=ymd(new Date(parseD(todayS()).getTime()-100*864e5));const before=khCalc(khPer('me'),todayS(),y0);
  S.assets.push({id:'m1',kind:'other',name:'مختلط',cost:2000000,costCur:'IQD',cur:'IQD',value:2200000,buy:todayS(),khUse:'unused',khSrc:'m',khPart:1500000});const c=khCalc(khPer('me'),todayS(),y0);const x=c.asL.find(z=>z.id==='m1');
  const r={st:x.st,b:x.b,due:x.due,buy:c.buyL.map(z=>z.v),dBase:before.baseEff-c.baseEff};S.assets=S.assets.filter(z=>z.id!=='m1');return r});
ok(st.st==='mixed'&&st.b===1500000&&st.due===700000&&st.buy.join()==='1500000'&&st.dBase===1000000,'mixed: khums on the un-khumsed part + increase; the khumsed part leaves the khumsed pool '+JSON.stringify(st));
await p.evaluate(()=>render());await p.waitForTimeout(200);
await p.evaluate(()=>{window.prompt=()=>'400000';document.querySelector('[data-khas="g1"] [data-src="m"]').click()});await p.waitForTimeout(300);
st=await p.evaluate(()=>{const g=S.assets.find(a=>a.id==='g1');return {src:g.khSrc,part:g.khPart,st:khSt(g),due:khCalc(khPer('me'),todayS(),ymd(new Date(parseD(todayS()).getTime()-100*864e5))).asL.find(z=>z.id==='g1').due}});ok(st.src==='m'&&st.part===400000&&st.st==='mixed'&&st.due===600000,'tap "Mixed" asks the khumsed part '+JSON.stringify(st));
await p.evaluate(()=>{document.querySelector('[data-khas="g1"] [data-src="n"]').click()});await p.waitForTimeout(300);
st=await p.evaluate(()=>{const g=S.assets.find(a=>a.id==='g1');return [khSrc(g),g.khPart,khSt(g)]});ok(st[0]==='n'&&st[1]===undefined&&st[2]==='unused','back to un-khumsed '+JSON.stringify(st));
st=await p.evaluate(()=>{const x=khSuggest(S.accounts[0].id,500000),y=khSuggest(S.accounts[0].id,5000000);return [x,y]});ok(st[0].src==='k'&&st[1].src==='m'&&st[1].part===1000000,'transfer purchase suggests the source from your khumsed money '+JSON.stringify(st));
await p.evaluate(()=>assetForm(null,{tx:{id:'zz',type:'tr',amount:5000000,accountId:S.accounts[0].id,cur:'IQD',date:todayS()},amount:5000000,cur:'IQD',date:todayS(),accountId:S.accounts[0].id,note:'ذهب'}));await p.waitForTimeout(300);
st=await p.evaluate(()=>({m:document.querySelector('#asKsr [data-ksr="m"]').classList.contains('on'),u:document.querySelector('#asKs [data-ks="unused"]').classList.contains('on'),kp:$('asKp').value,hint:$('asKsg').textContent}));ok(st.m&&st.u&&st.kp==='1000000'&&/1,000,000|١٬٠٠٠٬٠٠٠/.test(st.hint),'asset form from a transfer: mixed + not used preselected '+JSON.stringify(st));
await p.evaluate(()=>closeModal());await p.waitForTimeout(250);
/* exempt income */
await p.evaluate(()=>{const ic=S.categories.inc[0];S.tx.push({id:'inh',type:'inc',date:todayS(),amount:500000,accountId:S.accounts[0].id,catId:ic.id,note:'إرث',ts:Date.now(),cur:'IQD',tags:['مخمس']});save();render()});await p.waitForTimeout(200);
st=await p.evaluate(()=>{const c=khCalc(khPer('me'),todayS(),ymd(new Date(parseD(todayS()).getTime()-100*864e5)));return {ex:c.exL.length,cp:c.cashPart}});ok(st.ex===1&&st.cp===9000000,'income tagged #مخمس is exempt '+JSON.stringify(st));
/* wife has her own year */
await p.evaluate(()=>document.querySelector('[data-khp="wife"]').click());await p.waitForTimeout(300);ok(await p.evaluate(()=>!!$('ksGo')&&/زوجتي/.test($('main').innerText)),'family member has their own setup');
await p.evaluate(()=>{const w=khPer('wife');Object.assign(w,{hd:1,hm:1,start:ymd(new Date(parseD(todayS()).getTime()-100*864e5)),base:0});save();render()});await p.waitForTimeout(200);
st=await p.evaluate(()=>{const c=khCalc(khPer('wife'),todayS(),ymd(new Date(parseD(todayS()).getTime()-100*864e5)));return {cash:c.cash,as:c.asL.map(x=>x.id)}});ok(st.cash===3000000&&st.as.join()==='w1','wife: her account and her bracelet only '+JSON.stringify(st));
/* close my year (head moved to yesterday) */
await p.evaluate(()=>{U.khP='me';const p=khPer('me');p.start=ymd(new Date(parseD(todayS()).getTime()-100*864e5));const cur=khCur(p);p.heads[cur.hy]=ymd(new Date(parseD(todayS()).getTime()-864e5));window.__hy=cur.hy;save();render()});const HY=await p.evaluate(()=>__hy);await p.waitForTimeout(300);
ok(await p.evaluate(()=>/منذ 1/.test($('khCd').innerText)),'overdue year head shows');
await p.evaluate(()=>$('khClose').click());await p.waitForTimeout(700);
st=await p.evaluate(()=>{const r=khYs()[0];const p=khPer('me');const g=S.assets.find(a=>a.id==='g1'),k=S.assets.find(a=>a.id==='k1');return {due:r&&r.due,hy:r&&r.hy,base:p.base,g:[khSt(g),g.khBase],k:[khSt(k),k.khBase],pay:!!$('kpSave')}});
/* cash on the head day excludes today’s 500k income: 10M; due = 2.8M; base = 10M − 2.8M − 2M debt = 5.2M */
ok(st.due===2800000&&st.base===5200000&&st.g[0]==='khumsed'&&st.g[1]===1000000&&st.k[1]===36000000&&st.pay,'closing: base and asset bases updated, pay sheet opens '+JSON.stringify(st));
await p.fill('#kpA','1000000');await p.evaluate(()=>document.querySelector('#kpS [data-s="imam"]').click());await p.fill('#kpA','1000000');await p.fill('#kpTo','الوكيل');await p.evaluate(()=>$('kpSave').click());await p.waitForTimeout(400);
st=await p.evaluate(()=>{const r=khYs()[0];const t=S.tx.find(x=>x.khPay===r.id);return {left:khLeftOf(r),cat:t&&nm(cat('exp',t.catId)),note:t&&t.note}});ok(st.left===1800000&&st.cat==='حقوق شرعية'&&/سهم الإمام/.test(st.note),'payment recorded as an expense, rest outstanding '+JSON.stringify(st));
/* next year: unpaid rest is kept out; gold price rises → only the increase */
st=await p.evaluate(()=>{S.settings.gold.price=600000;const p=khPer('me');const cur=khCur(p);const c=khCalc(p,todayS(),khWinA(p,cur.hy));return {hy:cur.hy,prev:c.prevOut,g:c.asL.find(x=>x.id==='g1').due,cp:c.cashPart}});
ok(st.hy===HY+1&&st.prev===1800000&&st.g===200000,'next year: outstanding khums deducted, gold taxed on its increase only '+JSON.stringify(st));
/* PDF */
st=await p.evaluate(()=>{window.print=()=>{};const r=khYs()[0];khReport(khPer('me'),r);const el=$('rcPrint');const o={on:document.body.classList.contains('printrc'),t:/كشف الخمس/.test(el.innerText)&&/سهم السادة/.test(el.innerText),rows:el.querySelectorAll('tr').length};document.body.classList.remove('printrc');return o});ok(st.on&&st.t&&st.rows>10,'khums PDF statement '+JSON.stringify(st));
/* reminders */
st=await p.evaluate(()=>{const p=khPer('me');const cur=khCur(p);p.heads[cur.hy]=ymd(new Date(parseD(todayS()).getTime()+7*864e5));const r=buildReminders().filter(x=>x.id[0]==='K');return r.map(x=>x.date===todayS()||x.date>todayS())});ok(st.length>=2,'reminders a week before and on the day '+JSON.stringify(st));
/* undo */
await p.evaluate(()=>{render()});await p.waitForTimeout(200);await p.evaluate(()=>document.querySelector('[data-khun]').click());await p.waitForTimeout(300);
st=await p.evaluate(()=>({n:khYs().length,base:khPer('me').base,g:S.assets.find(a=>a.id==='g1').khBase,tx:S.tx.some(t=>t.khPay)}));ok(st.n===0&&st.base===1000000&&!st.g&&!st.tx,'undo restores base, statuses and removes payments '+JSON.stringify(st));
/* account form has the owner; hero shows cash */
await p.evaluate(()=>acctForm(S.accounts[0]));await p.waitForTimeout(300);ok(await p.evaluate(()=>!!$('aKhO')&&$('aKhO').querySelectorAll('option').length===3),'account form: owner (me / wife / not mine)');
await p.selectOption('#aKhO','wife');await p.evaluate(()=>$('aSave').click());await p.waitForTimeout(300);ok(await p.evaluate(()=>S.accounts[0].khOwner==='wife'),'owner saved');
await p.evaluate(()=>{U.accSub='accounts';render()});await p.waitForTimeout(300);ok(await p.evaluate(()=>/مجموع النقد|نقد/.test(document.querySelector('.hero').innerText)),'Cash tab hero: cash (Arabic)');
await p.evaluate(()=>assetForm('g1'));await p.waitForTimeout(300);ok(await p.evaluate(()=>!!$('asKs')&&!!$('asKhO')),'asset form: khums status + owner');
await p.evaluate(()=>document.querySelector('#asKs [data-ks="used"]').click());await p.evaluate(()=>$('asSave').click());await p.waitForTimeout(300);ok(await p.evaluate(()=>S.assets.find(a=>a.id==='g1').khUse==='used'),'asset status saved from the form');
ok(await p.evaluate(()=>SYNC_ARR.includes('khP')&&SYNC_ARR.includes('khY')),'khums data syncs');
await p.evaluate(()=>{closeModal();S.settings.lang='en';U.accSub='khums';U.khP='me';render()});await p.waitForTimeout(300);await p.screenshot({path:D+'/khums-en.png',fullPage:true});
/* v5.9 · every account listed with a switch */
await p.evaluate(()=>{U.khP='me';render()});await p.waitForTimeout(300);
st=await p.evaluate(()=>({n:document.querySelectorAll('[data-khacc]').length,all:S.accounts.filter(a=>!a.loanId).length}));ok(st.n===st.all&&st.n>=3,'khums lists every account with a switch '+JSON.stringify(st));
const mine=await p.evaluate(()=>S.accounts.find(a=>!a.loanId&&accOwner(a)==='me').id);const c0=await p.evaluate(()=>khCalc(khPer('me'),todayS(),todayS()).cash);
await p.evaluate(id=>{const el=document.querySelector('[data-khacc="'+id+'"]');el.click()},mine);await p.waitForTimeout(300);
st=await p.evaluate(id=>({ex:acc(id).khEx,c:khCalc(khPer('me'),todayS(),todayS()).cash,off:document.querySelector('[data-khacc="'+id+'"]').closest('.khacc').classList.contains('off')}),mine);ok(st.ex===true&&st.off,'switching an account off leaves it out '+JSON.stringify(st)+' was '+c0);
await p.evaluate(()=>{const el=document.querySelector('[data-khacc="wacc"]');el.click()});await p.waitForTimeout(300);
st=await p.evaluate(()=>({o:accOwner(acc('wacc')),on:document.querySelector('[data-khacc="wacc"]').checked}));ok(st.o==='me'&&st.on,"switching on a family member's account moves it to you "+JSON.stringify(st));
await p.evaluate(()=>$('khAllOn').click());await p.waitForTimeout(300);ok(await p.evaluate(id=>!acc(id).khEx,mine),'“All” turns your accounts back on');
/* v6.0 · app guide in More */
await p.evaluate(()=>{S.settings.lang='ar';U.tab='accounts';U.accSub='khums';render()});await p.waitForTimeout(300);
await p.evaluate(()=>document.querySelector('[data-gdopen="khums"]').click());await p.waitForTimeout(500);
st=await p.evaluate(()=>({tab:U.tab,sec:U.moreSec,open:$('gd_khums').open,vis:getComputedStyle(document.querySelector('.card[data-sec="guide"]')).display!=='none',sis:/آية الله العظمى السيد علي الحسيني السيستاني \(دام ظله\)/.test($('gd_khums').innerText),n:document.querySelectorAll('.gdch').length}));
ok(st.tab==='more'&&st.sec==='guide'&&st.open&&st.vis&&st.sis&&st.n===8,'khums tab opens the guide at the khums chapter, with the full title '+JSON.stringify(st));
await p.fill('#gdQ','المهر');await p.waitForTimeout(200);st=await p.evaluate(()=>({shown:[...document.querySelectorAll('.gdch')].filter(d=>d.style.display!=='none').map(d=>d.dataset.gd),mark:document.querySelectorAll('mark.gdh').length}));ok(st.shown.includes('khums')&&st.shown.length<8&&st.mark>0,'search filters and highlights '+JSON.stringify(st));
await p.fill('#gdQ','zzzz');await p.waitForTimeout(150);ok(await p.evaluate(()=>$('gdEmpty').style.display===''),'nothing found message');
await p.fill('#gdQ','');await p.evaluate(()=>{$('gdQ').dispatchEvent(new Event('input'));$('gdAll').click()});ok(await p.evaluate(()=>[...document.querySelectorAll('.gdch')].every(d=>d.open)),'open all');
await p.evaluate(()=>document.querySelector('#gd_khums [data-gdgo]').click());await p.waitForTimeout(300);ok(await p.evaluate(()=>U.tab==='accounts'&&U.accSub==='khums'),'“Open it” jumps to the khums tab');
await p.evaluate(()=>{U.tab='more';U.moreSec=null;render()});await p.waitForTimeout(200);ok(await p.evaluate(()=>!!document.querySelector('[data-msec="guide"]')),'Guide tile in More');
await p.evaluate(()=>openGuide('privacy'));await p.waitForTimeout(400);await p.screenshot({path:D+'/guide-ar.png'});
ok(p.errs.length===0,'no errors '+JSON.stringify(p.errs.slice(0,3)));
await b.close();srv.close();console.log(F?'FAILED '+F:'ALL PASS')})().catch(e=>{console.log('Error',e);process.exit(1)});
