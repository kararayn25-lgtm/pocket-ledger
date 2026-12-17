const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const D=process.argv[2],root=D+'/root';let F=0;const ok=(c,m)=>{if(!c)F++;console.log((c?'PASS ':'FAIL ')+m)};
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html':'text/javascript'});r.end(d)})}).listen(8797);
(async()=>{const b=await chromium.launch();
/* web: name, a11y, icons, passcode lengths, key upgrade */
const ctx=await b.newContext({viewport:{width:390,height:844}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8797/');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(700);
let st=await p.evaluate(()=>{S.settings.lang='en';save();render();return {title:document.title,app:T('app'),ar:I18N.ar.app}});ok(st.title==='Walletti'&&st.ar==='واليتي','renamed to Walletti / واليتي');
st=await p.evaluate(()=>{const a=S.accounts[0].id;S.tx.push({id:'z1',type:'exp',date:todayS(),amount:5000,accountId:a,catId:S.categories.exp[0].id,note:'',desc:'',ts:Date.now(),cur:'IQD'});save();render();return 1});await p.waitForTimeout(400);
st=await p.evaluate(()=>({svg:!!document.querySelector('main .txrow .ic svg.cic'),col:(document.querySelector('main .txrow .ic svg.cic')||{style:{getPropertyValue:()=>''}}).style.getPropertyValue('--ic')}));ok(st.svg&&st.col,'category shows a line icon in its colour '+JSON.stringify(st));
st=await p.evaluate(()=>{S.settings.icStyle='emoji';save();render();return 1});await p.waitForTimeout(300);
st=await p.evaluate(()=>{const ic=document.querySelector('main .txrow .ic');return {svg:!!ic.querySelector('svg'),txt:ic.textContent.trim()}});ok(!st.svg&&st.txt==='🍔','"Emoji" style keeps the emoji');
await p.evaluate(()=>{S.settings.icStyle='line';save();render()});
st=await p.evaluate(()=>({fab:$('fab').getAttribute('aria-label'),prev:$('prev').getAttribute('aria-label'),toast:$('toast').getAttribute('aria-live'),tabs:document.querySelectorAll('#tabs [role=tab]').length,sel:document.querySelectorAll('#tabs [aria-selected=true]').length}));
ok(st.fab&&st.prev&&st.toast==='polite'&&st.tabs>=5&&st.sel===1,'screen-reader names and roles '+JSON.stringify(st));
st=await p.evaluate(()=>{U.tab='stats';render();return 1});await p.waitForTimeout(300);st=await p.evaluate(()=>document.querySelectorAll('#tabs [aria-selected=true]').length===1&&document.querySelector('#tabs [aria-selected=true]').dataset.tab==='stats');ok(st,'aria-selected follows the tab');
/* passcode lengths 4 → 6 → 8 */
st=await p.evaluate(()=>{showLock('set1','x',()=>{});const L=[curLen()];$('pinLenBtn').click();L.push(curLen());$('pinLenBtn').click();L.push(curLen());$('pinLenBtn').click();L.push(curLen());return L});ok(st.join()==='6,8,4,6','passcode length cycles 6→8→4 '+st);
await p.evaluate(()=>{$('lock').classList.remove('show');pinMode=null});
/* old encryption (few rounds) is re-keyed after unlock */
await p.evaluate(async()=>{const salt=newSalt();CK=await deriveKey('12345678',salt,1000);M.enc={salt,iter:1000};M.pinLen=8;saveMeta();save();await saveChain});await p.waitForTimeout(500);
await p.reload();await p.waitForTimeout(800);ok(await p.evaluate(()=>$('lock').classList.contains('show')&&curLen()===8),'locked with 8-digit pad');
await p.evaluate(()=>pinEntered('12345678'));await p.waitForTimeout(6000);
st=await p.evaluate(()=>({iter:M.enc.iter,n:S.tx.length}));ok(st.iter===600000&&st.n===1,'key upgraded to 600k rounds '+JSON.stringify(st));
await p.reload();await p.waitForTimeout(800);await p.evaluate(()=>pinEntered('12345678'));await p.waitForTimeout(2500);
st=await p.evaluate(()=>({lock:$('lock').classList.contains('show'),n:S&&S.tx.length}));ok(!st.lock&&st.n===1,'unlocks with the new key '+JSON.stringify(st));
/* receipt date written as a terminal timestamp */
st=await p.evaluate(()=>{const d=new Date(Date.now()-3*864e5);const s=ymd(d).replace(/-/g,'');return {got:parseReceipt('Total 25,000\n'+s+'164716181405 Lu',[]).date,want:ymd(d)}});ok(st.got===st.want,'date from 20YYMMDDhhmmss run '+JSON.stringify(st));
ok(errs.length===0,'no page errors (web) '+JSON.stringify(errs.slice(0,3)));await ctx.close();
/* fake phone bridge: privacy switch + Apple-Vision fallback */
const c2=await b.newContext({viewport:{width:390,height:844}});await c2.addInitScript(()=>{window.__sec=false;window.AndroidBridge={setBarColor(){},setWidgetData(){},setReminders(){},bioAvailable:()=>false,
  setSecure:v=>{window.__sec=!!v},bioAvailable:()=>true,bioKind:()=>'fp',bioInfo:()=>JSON.stringify({sdk:34,maker:'Xiaomi',faceHw:false,fp:true,weak:0,strong:0,wanted:window.__fw||false,mode:'strong'}),bioFaceWanted:v=>{window.__fw=v},getSecure:()=>window.__sec,ocrNative:(id,b64)=>setTimeout(()=>window.onNativeOcr(id,'MARKET\nTotal 31,500\n2026-01-05'),50)}});
const q=await c2.newPage();const e2=[];q.on('pageerror',e=>e2.push(e.message));await q.goto('http://localhost:8797/');await q.evaluate(()=>localStorage.clear());await q.reload();await q.waitForTimeout(700);
await q.evaluate(()=>{U.tab='more';render()});await q.waitForTimeout(300);
st=await q.evaluate(()=>{const t=$('secT');if(!t)return null;t.checked=true;t.dispatchEvent(new Event('change'));return window.__sec});ok(st===true,'"Hide in Recents" switch calls the phone');
st=await q.evaluate(()=>{const t=$('faceT');return t?{txt:t.closest('.switch').innerText.replace(/\s+/g,' '),dis:t.disabled}:null});ok(st&&/Xiaomi/.test(st.txt)&&st.dis,'face-unlock row with phone details (off until a passcode is set) '+JSON.stringify(st));
st=await q.evaluate(async()=>{scanOne=async()=>({amount:0,date:'',merchant:'',conf:40,ms:1,view:null,t1:'',text:''});const c=document.createElement('canvas');c.width=c.height=8;const bl=await new Promise(r=>c.toBlob(r,'image/jpeg'));
  const r=await scanFiles([new File([bl],'x.jpg',{type:'image/jpeg'})],'one');return {a:r.amount,d:r.date,v:r.vision}});
ok(st.a===31500&&st.d==='2026-01-05'&&st.v===1,'native reader fills missing total/date '+JSON.stringify(st));
ok(e2.length===0,'no page errors (phone) '+JSON.stringify(e2.slice(0,3)));
await b.close();srv.close();console.log(F?'FAILED '+F:'ALL PASS')})().catch(e=>{console.log('Error',e);process.exit(1)});
