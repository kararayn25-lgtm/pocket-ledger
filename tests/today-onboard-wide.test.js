const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const D=process.argv[2],root=D+'/root';let F=0;const ok=(c,m)=>{if(!c)F++;console.log((c?'PASS ':'FAIL ')+m)};
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html':'text/javascript'});r.end(d)})}).listen(8798);
const U8='http://localhost:8798/';
(async()=>{const b=await chromium.launch();
/* onboarding on a fresh install */
let c=await b.newContext({viewport:{width:390,height:844}});await c.addInitScript(()=>{window.__onbTest=1});let p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(U8);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1000);
ok(await p.evaluate(()=>!!$('onb')),'onboarding shows on first run');
await p.selectOption('#obL','en');await p.waitForTimeout(200);ok(await p.evaluate(()=>S.settings.lang==='en'&&/Welcome/.test($('onb').innerText)),'language picked in step 1');
for(let i=0;i<3;i++){await p.click('[data-ob="next"]');await p.waitForTimeout(150)}
ok(await p.evaluate(()=>!!document.querySelector('[data-ob="pin"]')),'last step offers a passcode');await p.click('[data-ob="next"]');await p.waitForTimeout(400);
ok(await p.evaluate(()=>!$('onb')&&M.onb===1),'onboarding closes and is remembered');await p.reload();await p.waitForTimeout(900);ok(await p.evaluate(()=>!$('onb')),'not shown again');
/* Today */
await p.evaluate(()=>{const a=S.accounts[0].id,c=S.categories.exp;const ds=n=>ymd(new Date(Date.now()-n*864e5));for(let n=1;n<40;n++)S.tx.push({id:'q'+n,type:'exp',date:ds(n),amount:5000,accountId:a,catId:c[0].id,note:n%2?'صمون':'قهوة',desc:'',ts:Date.now()-n*864e5,cur:'IQD'});
  S.tx.push({id:'t1',type:'exp',date:todayS(),amount:2500,accountId:a,catId:c[0].id,note:'قهوة',desc:'',ts:Date.now(),cur:'IQD'});S.recurring.push({id:'r1',active:true,freq:'monthly',next:ds(-2),tpl:{type:'exp',amount:30000,catId:c[2].id,note:'Internet',accountId:a,cur:'IQD'}});save();U.tab='tx';U.sub='today';render()});
await p.waitForTimeout(500);
let st=await p.evaluate(()=>({on:!!document.querySelector('[data-sub="today"].on'),big:document.querySelector('.tdbig').textContent,quick:document.querySelectorAll('[data-tdq]').length,coming:/Internet/.test(document.querySelector('main').innerText),rows:document.querySelectorAll('main .txrow').length,usual:/usual/i.test(document.querySelector('.tdhero').innerText)}));
ok(st.on&&/2,500/.test(st.big)&&st.quick===2&&st.coming&&st.rows===1&&st.usual,'Today: spent, usual day, quick add, coming up, today’s list '+JSON.stringify(st));
await p.click('[data-tdq="0"]');await p.waitForTimeout(500);st=await p.evaluate(()=>({open:$('ov').classList.contains('show'),note:($('tNote')||{}).value}));ok(st.open&&st.note,'quick add opens a filled form '+JSON.stringify(st));await p.evaluate(()=>closeModal());
await p.evaluate(()=>{S.budgets[S.categories.exp[0].id]=150000;save();render()});await p.waitForTimeout(300);ok(await p.evaluate(()=>/spend today/i.test(document.querySelector('.tdhero').innerText)),'with a budget: what you can spend today');
ok(errs.length===0,'no errors '+JSON.stringify(errs.slice(0,3)));await c.close();
/* wide screen: two panes */
c=await b.newContext({viewport:{width:1280,height:800}});p=await c.newPage();await p.goto(U8);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(700);
await p.evaluate(()=>{const a=S.accounts[0].id;for(let n=0;n<8;n++)S.tx.push({id:'w'+n,type:'exp',date:todayS(),amount:1000+n,accountId:a,catId:S.categories.exp[0].id,note:'w'+n,desc:'',ts:Date.now()-n,cur:'IQD'});save();U.sub='daily';render()});await p.waitForTimeout(400);
await p.click('main .txrow');await p.waitForTimeout(500);let r1=await p.evaluate(()=>{const m=$('modal').getBoundingClientRect(),a=document.querySelector('main .txrow').getBoundingClientRect();return {mw:Math.round(m.width),mh:Math.round(m.height),overlap:a.right>m.left&&a.left<m.right,note:$('tNote').value}});
ok(r1.mw>=400&&r1.mw<=520&&r1.mh>=790&&!r1.overlap,'form opens as a side panel beside the list '+JSON.stringify(r1));
const rows=await p.$$('main .txrow');await rows[2].click();await p.waitForTimeout(500);st=await p.evaluate(()=>$('tNote').value);ok(st!==r1.note,'tapping another row with the panel open switches it ('+st+')');await c.close();
/* Android extras: Material You, nav bar, widget line, quick notification, voice from widget */
c=await b.newContext({viewport:{width:390,height:844}});await c.addInitScript(()=>{window.__c=[];window.AndroidBridge={setBarColor(){},setReminders(){},bioAvailable:()=>false,setWidgetData:j=>{window.__w=JSON.parse(j)},sysColors:()=>'#3f6d2a,#2a4d1c,#8fd16f,#6fb04f',
  setNavBar:(h,l)=>window.__c.push(['nav',h,l]),setQuickNotif:(on,...a)=>{window.__qn=on;window.__c.push(['qn',on,...a])},getQuickNotif:()=>!!window.__qn,notifAllowed:()=>true,hasVoice2:()=>true,voiceStart:()=>{window.__vs=1},voiceCancel(){},voiceStop(){},getLaunchAction:()=>''}});
p=await c.newPage();const e3=[];p.on('pageerror',e=>e3.push(e.message));await p.goto(U8);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
st=await p.evaluate(()=>{S.settings.accent='you';save();applyTheme();return {acc:getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(),nav:__c.filter(x=>x[0]==='nav').pop()}});ok(st.acc==='#3f6d2a'&&st.nav&&st.nav[1]==='#ffffff'&&st.nav[2]===true,'Material You accent + matching nav bar '+JSON.stringify(st));
await p.evaluate(()=>{U.tab='more';render()});await p.waitForTimeout(300);ok(await p.evaluate(()=>!!document.querySelector('.swatch[data-accent="you"]')),'“Phone colours” swatch in settings');
st=await p.evaluate(()=>{const t=$('sQn');t.checked=true;t.dispatchEvent(new Event('change'));return __c.filter(x=>x[0]==='qn').pop()});ok(st&&st[1]===true&&st.length===7,'quick-add notification switch → phone '+JSON.stringify(st));
await p.evaluate(()=>{S.tx.push({id:'x',type:'exp',date:todayS(),amount:7000,accountId:S.accounts[0].id,catId:S.categories.exp[0].id,note:'',desc:'',ts:Date.now(),cur:'IQD'});S.budgets[S.categories.exp[0].id]=70000;save()});await p.waitForTimeout(900);
st=await p.evaluate(()=>window.__w);ok(st&&st.pct===10&&/7,000/.test(st.l3),'widget gets today + budget bar '+JSON.stringify(st&&{l3:st.l3,v3:st.v3,pct:st.pct}));
await p.evaluate(()=>runAction('add_voice'));await p.waitForTimeout(1000);ok(await p.evaluate(()=>!!$('vov')&&window.__vs===1),'widget 🎤 opens the form and starts listening');
ok(e3.length===0,'no errors (phone) '+JSON.stringify(e3.slice(0,3)));
await b.close();srv.close();console.log(F?'FAILED '+F:'ALL PASS')})().catch(e=>{console.log('Error',e);process.exit(1)});
