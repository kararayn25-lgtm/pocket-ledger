const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const D=process.argv[2],root=D+'/root';let F=0;const ok=(c,m)=>{if(!c)F++;console.log((c?'PASS ':'FAIL ')+m)};
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html':'text/javascript'});r.end(d)})}).listen(8796);
const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const U8='http://localhost:8796/';
/* 1. an old install: data in localStorage moves into IndexedDB */
await p.goto(U8);await p.waitForTimeout(500);
const legacy=await p.evaluate(()=>{const d=defaults();d.tx.push({id:'old1',type:'exp',date:todayS(),amount:1234,accountId:d.accounts[0].id,catId:d.categories.exp[0].id,note:'قديم',desc:'',ts:Date.now(),cur:'IQD'});return JSON.stringify(d)});
await p.evaluate(async s=>{localStorage.clear();localStorage.setItem(KEY,s);await DS.clear().catch(()=>{});localStorage.setItem(KEY,s)},legacy);
await p.reload();await p.waitForTimeout(800);
let st=await p.evaluate(()=>({n:S.tx.filter(t=>t.id==='old1').length,where:DS.where,ls:localStorage.getItem(KEY),mark:localStorage.getItem(DS.MARK)}));
ok(st.n===1&&st.where==='idb'&&st.ls===null&&st.mark==='idb','legacy localStorage data migrated to IndexedDB '+JSON.stringify({...st,ls:!!st.ls}));
/* 2. more than localStorage can hold (~5 MB) */
await p.evaluate(()=>{const acc=S.accounts[0].id,c=S.categories.exp[0].id;const big='x'.repeat(700);for(let i=0;i<9000;i++)S.tx.push({id:'b'+i,type:'exp',date:ymd(new Date(Date.now()-(i%900)*864e5)),amount:1000+i,accountId:acc,catId:c,note:'n'+i+big,desc:'',ts:Date.now()-i,cur:'IQD'});save()});
await p.waitForTimeout(1500);await p.reload();await p.waitForTimeout(1500);
st=await p.evaluate(()=>({n:S.tx.length,size:DS.get().length}));ok(st.n===9001&&st.size>6e6,'6+ MB of data saved and reloaded '+JSON.stringify(st));
/* 3. lazy list: daily view draws only the first part, more on scroll */
await p.evaluate(()=>{U.tab='tx';U.sub='daily';U.month=null;render()});await p.waitForTimeout(600);
const t0=await p.evaluate(()=>{const a=performance.now();render();return performance.now()-a});
st=await p.evaluate(()=>({rows:document.querySelectorAll('main .txrow').length,more:!!$('lazyMore')}));
console.log('   render ms',Math.round(t0),JSON.stringify(st));
if(st.more){ok(st.rows<300,'only the first rows drawn ('+st.rows+')');await p.evaluate(()=>$('lazyMore').scrollIntoView());await p.waitForTimeout(700);
 const r2=await p.evaluate(()=>document.querySelectorAll('main .txrow').length);ok(r2>st.rows,'scrolling draws more ('+r2+')');
 const all=await p.evaluate(()=>{lazyFlush();return document.querySelectorAll('main .txrow').length});ok(all>=r2,'flush draws all of the month ('+all+')')}
else ok(true,'month short enough to draw at once ('+st.rows+')');
/* 4. pGroups memo: same result object reused until save */
st=await p.evaluate(()=>{S.prices=[{id:'q1',k:pKey('حليب'),name:'حليب المراعي',q:1,p:1750,d:todayS(),shop:'كارفور',cur:'IQD',tx:''}];save();const a=pGroups(),b=pGroups();const same=a[0]===b[0];S.prices.push({id:'q2',k:pKey('بيض'),name:'بيض 30',q:1,p:6500,d:todayS(),shop:'الهدى',cur:'IQD',tx:''});const c=pGroups();save();return {same,len:c.length}});
ok(st.same&&st.len===2,'price groups cached and refreshed on change '+JSON.stringify(st));
/* 5. price form: item + shop suggestions */
await p.evaluate(()=>{U.tab='stats';U.statSub='prices';render();priceForm(null,null)});await p.waitForTimeout(400);
await p.focus('#pfN');await p.keyboard.type('حلي');await p.waitForTimeout(500);
st=await p.evaluate(()=>[...document.querySelectorAll('.acbox .aco')].map(x=>x.innerText.replace(/\s+/g,' ')));ok(st.length&&/حليب المراعي/.test(st[0]),'item suggestion while typing '+JSON.stringify(st));
await p.evaluate(()=>document.querySelector('.acbox .aco').click());await p.waitForTimeout(200);
st=await p.evaluate(()=>({n:$('pfN').value,s:$('pfS').value,ph:$('pfP').placeholder}));ok(st.n==='حليب المراعي'&&st.s==='كارفور'&&/1750/.test(st.ph),'pick fills name, usual shop, last price hint '+JSON.stringify(st));
await p.fill('#pfS','');await p.focus('#pfS');await p.keyboard.type('اله');await p.waitForTimeout(500);
st=await p.evaluate(()=>[...document.querySelectorAll('.acbox .aco')].map(x=>x.innerText.replace(/\s+/g,' ')));ok(st.some(x=>/الهدى/.test(x)),'shop suggestion '+JSON.stringify(st));
await p.evaluate(()=>{document.querySelector('.acbox .aco').click();$('pfP').value='1800';$('pfSave').click()});await p.waitForTimeout(300);
st=await p.evaluate(()=>{const g=pGroups().find(g=>g.name==='حليب المراعي');return g?g.l.length:0});ok(st===2,'saved into the picked item’s history ('+st+')');
/* 6. error log */
await p.evaluate(()=>{setTimeout(()=>{throw new Error('boom-test')},0)});await p.waitForTimeout(200);
st=await p.evaluate(()=>{U.tab='more';render();const n=elCount();errLogView();return {n,txt:document.querySelector('.modal')?document.querySelector('.modal').innerText:document.body.innerText}});
ok(st.n>=1&&/boom-test/.test(st.txt),'uncaught error logged and shown');await p.evaluate(()=>closeModal());
/* 7. encrypted data in IndexedDB: lock, unlock */
await p.evaluate(async()=>{S.tx=S.tx.slice(0,50);await setEncryption(true,'1357');await saveChain});await p.waitForTimeout(800);
st=await p.evaluate(()=>{const d=JSON.parse(DS.get());return {enc:d.enc,ls:localStorage.getItem(KEY)}});ok(st.enc===1&&st.ls===null,'encrypted payload stored in IndexedDB');
await p.reload();await p.waitForTimeout(900);
st=await p.evaluate(()=>({lock:$('lock').classList.contains('show'),S:!!S}));ok(st.lock&&!st.S,'reload → locked');
await p.evaluate(()=>pinEntered('1357'));await p.waitForTimeout(1500);
st=await p.evaluate(()=>({lock:$('lock').classList.contains('show'),n:S&&S.tx.length}));ok(!st.lock&&st.n===50,'unlock decrypts from IndexedDB '+JSON.stringify(st));
/* 8. wipe clears IndexedDB too */
await p.evaluate(async()=>{await DS.clear();localStorage.removeItem(MKEY)});await p.reload();await p.waitForTimeout(800);
st=await p.evaluate(()=>({n:S.tx.length,lock:$('lock').classList.contains('show')}));ok(st.n===0&&!st.lock,'after clear: fresh start');
ok(errs.filter(e=>!/boom-test/.test(e)).length===0,'no page errors '+JSON.stringify(errs.slice(0,3)));
await b.close();srv.close();console.log(F?'FAILED '+F:'ALL PASS')})().catch(e=>{console.log('Error',e);process.exit(1)});
