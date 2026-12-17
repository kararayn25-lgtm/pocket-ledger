const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const D=process.argv[2],root=D+'/root';let F=0;const ok=(c,m)=>{if(!c)F++;console.log((c?'PASS ':'FAIL ')+m)};
const W=+(process.env.W||390),LANG=process.env.LANG2||'ar',TH=process.env.TH||'dark';
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html':f.endsWith('.js')?'text/javascript':'application/octet-stream'});r.end(d)})}).listen(8794);
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:W,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('http://localhost:8794/');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(600);
await p.evaluate(([lang,th])=>{S.settings.lang=lang;S.settings.theme=th;const c=S.categories.exp,ci=S.categories.inc;const acc=S.accounts[0].id;const d=new Date();let n=0;
 const ds=mb=>{const x=new Date(d.getFullYear(),d.getMonth()-mb,5);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-05'};
 const add=(type,note,amt,cat,mb,shop)=>S.tx.push({id:'x'+(n++),type,date:ds(mb),amount:amt,accountId:acc,catId:cat,note,desc:'',ts:Date.now()-mb*30*864e5,cur:'IQD',...(shop?{shop}:{})});
 for(let mb=0;mb<5;mb++){add('inc','راتب',900000,ci[0].id,mb);add('exp','بقالة',150000+mb*20000,c[0].id,mb,'أسواق الهدى');add('exp','بنزين',60000,c[1].id,mb);add('exp','مسواك للبيت',35000,c[2].id,mb,'كارفور')}
 save();render()},[LANG,TH]);
/* ---------- 1. bars ---------- */
await p.tap('[data-tab="stats"]');await p.waitForTimeout(1000);
console.log('   toast:',await p.evaluate(()=>document.querySelector('.toast.show')?.innerText));await p.evaluate(()=>document.querySelectorAll('.toast').forEach(x=>x.style.display='none'));
const gs=await p.$$('svg.bars.live .bg');ok(gs.length===6,'6 month groups are tappable ('+gs.length+')');
await p.evaluate(()=>document.querySelector('svg.bars').scrollIntoView({block:'center'}));await p.waitForTimeout(300);
let bb=await gs[4].boundingBox();console.log("   bb",JSON.stringify(bb),await p.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y);return e.tagName+" "+e.getAttribute("class")+" "+innerHeight},[bb.x+bb.width/2,bb.y+bb.height*0.6]));await p.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height*0.6);await p.waitForTimeout(700);
let st=await p.evaluate(()=>({sel:document.querySelector('svg.bars').classList.contains('sel'),on:[...document.querySelectorAll('.bg.on')].map(x=>x.dataset.bk).join(),show:$('barDet').classList.contains('show'),txt:$('barDet').innerText.replace(/\s+/g,' ')}));
console.log('  ',JSON.stringify(st));ok(st.sel&&st.on==='4'&&st.show,'tap month → lit, others dim, details fade in');ok(/900,000/.test(st.txt)&&/%/.test(st.txt),'details show income and rate');
await p.screenshot({path:D+'/bars-open.png'});
bb=await gs[5].boundingBox();await p.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height*0.6);await p.waitForTimeout(600);
st=await p.evaluate(()=>[...document.querySelectorAll('.bg.on')].map(x=>x.dataset.bk).join());ok(st==='5','tap another month switches ('+st+')');
{const h=await (await p.$('svg.bars')).evaluateHandle(x=>x.closest('.card').querySelector('.legend'));const hb=await h.boundingBox();await p.touchscreen.tap(hb.x+hb.width-8,hb.y+hb.height/2)}console.log('   modal?',await p.evaluate(()=>!!document.querySelector('.modal.show,.ov.show')));await p.waitForTimeout(600);
st=await p.evaluate(()=>({sel:document.querySelector('svg.bars').classList.contains('sel'),show:$('barDet').classList.contains('show')}));ok(!st.sel&&!st.show,'tap elsewhere → fades out');
await p.evaluate(()=>document.querySelector('svg.bars').scrollIntoView({block:'center'}));await p.waitForTimeout(300);bb=await gs[3].boundingBox();console.log("   bb3",JSON.stringify(bb),await p.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y);return e.tagName+" "+e.getAttribute("class")+" "+scrollY},[bb.x+bb.width/2,bb.y+bb.height*0.6]));await p.touchscreen.tap(bb.x+bb.width/2,bb.y+bb.height*0.6);await p.waitForTimeout(600);await p.screenshot({path:D+'/bars-open2.png'});
console.log('   s3',await p.evaluate(()=>[scrollY,$('barDet').className,document.querySelector('svg.bars').getBoundingClientRect().top]));await p.tap('#barDet .dndo');await p.waitForTimeout(600);
st=await p.evaluate(()=>{const d=new Date();const x=new Date(d.getFullYear(),d.getMonth()-2,1);return {tab:U.tab,ok:U.m===x.getMonth()&&U.y===x.getFullYear()}});ok(st.tab==='tx'&&st.ok,'"open month" goes to that month '+JSON.stringify(st));
/* ---------- 2. shop ---------- */
ok(await p.evaluate(()=>/أسواق الهدى|كارفور/.test($('main').innerText)),'shop shows in transaction rows');
await p.evaluate(()=>{txForm({type:'exp',its:[{name:'نارت مخلل خيار 600غ',qty:1,price:2500,total:2500},{name:'خبز صمون',qty:2,price:500,total:1000}],_itsEdited:1})});await p.waitForTimeout(500);
ok(!!(await p.$('#tShop')),'shop field in expense form');
await p.fill('#tAmt','3500');await p.fill('#tNote','مسواك للبيت');await p.tap('#tShop');await p.type('#tShop','كار',{delay:40});await p.waitForTimeout(500);
st=await p.evaluate(()=>[...document.querySelectorAll('.acbox [data-aci]')].map(x=>x.innerText.replace(/\s+/g,' ')).join('|'));ok(/كارفور/.test(st),'past shops suggested: '+st);
await p.screenshot({path:D+'/shop-ac.png'});
await p.tap('.acbox [data-aci]');await p.waitForTimeout(300);ok(await p.evaluate(()=>$('tShop').value==='كارفور'),'pick suggestion fills shop');
await p.tap('#tSave');await p.waitForTimeout(600);
st=await p.evaluate(()=>{const t=S.tx[S.tx.length-1];const pr=S.prices.filter(r=>r.tx===t.id);return {shop:t.shop,note:t.note,ps:pr.map(r=>r.shop).join()}});console.log('  ',JSON.stringify(st));
ok(st.shop==='كارفور'&&st.note==='مسواك للبيت','tx saved with shop and note separately');ok(st.ps==='كارفور,كارفور','price history shop = shop, not the note');
st=await p.evaluate(()=>{U.tab='tx';U.search='كارفور';render();return document.querySelectorAll('[data-edit]').length});ok(st>=6,'search finds by shop ('+st+')');
st=await p.evaluate(()=>{const r=txRows()[0];return Object.keys(r).includes(T('x_shop'))});ok(st,'Excel export has a Shop column');
/* edit shop later → price history follows */
await p.evaluate(()=>{U.search=null;const t=S.tx[S.tx.length-1];txForm(JSON.parse(JSON.stringify(t)))});await p.waitForTimeout(400);await p.fill('#tShop','أسواق الهدى');await p.tap('#tSave');await p.waitForTimeout(500);
st=await p.evaluate(()=>{const t=S.tx[S.tx.length-1];return S.prices.filter(r=>r.tx===t.id).map(r=>r.shop).join()});ok(st==='أسواق الهدى,أسواق الهدى','changing the shop updates price history ('+st+')');
/* ---------- 3. items apart ---------- */
st=await p.evaluate(()=>{const a=pKey('نارت مخلل خيار 600غ'),b=pKey('نارت مخلل خيار زيرو لايت قليل الملح 600غ');return {sim:pSim(b,a),find:(pFind('نارت مخلل خيار زيرو لايت قليل الملح 600غ')||{}).k||null,same:pSim(pKey('نارت مخلل خيار 600 غ'),a),ocr:pSim(pKey('نارت مخلل خبار'),a)}});console.log('  ',JSON.stringify(st));
ok(st.sim<.66&&st.find===null,'zero-light pickle no longer matches the plain one');ok(st.same===1&&st.ocr>=.66,'same item / small misread still matches');
st=await p.evaluate(()=>[['حليب المراعي','حليب المراعي شوكولاته'],['بيبسي','بيبسي دايت'],['رز بسمتي','رز بسمتي محمود'],['جبن كيري','جبنه كيري'],['لبن','لبن كامل الدسم']].map(([a,b])=>a+'~'+b+'='+pSim(pKey(b),pKey(a)).toFixed(2)).join(' | '));console.log('   ',st);
/* old wrong merge gets split once */
st=await p.evaluate(()=>{const k=pKey('نارت مخلل خيار 600غ');S.prices=S.prices.concat([{id:'o1',k,name:'نارت مخلل خيار 600غ',q:1,p:2500,d:'2026-10-01',shop:'',cur:'IQD',tx:''},{id:'o2',k,name:'نارت مخلل خيار زيرو لايت قليل الملح 600غ',q:1,p:3250,d:'2026-11-01',shop:'مسواك للبيت',cur:'IQD',tx:''}]);
  delete S.settings.pSplit45;migrate();const g=pGroups();return {n:g.filter(x=>/نارت/.test(x.name)).length,flag:S.settings.pSplit45,no:(S.pNoMerge||[]).length}});ok(st.n===2&&st.flag===1,'old wrong merge split by migration '+JSON.stringify(st));
/* manual separate */
st=await p.evaluate(()=>{const k=pKey('رز بسمتي');S.prices.push({id:'r1',k,name:'رز بسمتي',q:1,p:9000,d:'2026-10-01',cur:'IQD',tx:''},{id:'r2',k,name:'رز بسمتي محمود',q:1,p:12000,d:'2026-11-01',cur:'IQD',tx:''});save();priceItem(k);return document.querySelectorAll('[data-psep]').length});ok(st===1,'price sheet lists names with a separate button');
await p.screenshot({path:D+'/sep-sheet.png',fullPage:false});
await p.evaluate(()=>{const b=document.querySelector('[data-psep]');b.scrollIntoView({block:'center'})});await p.waitForTimeout(200);await p.screenshot({path:D+'/sep-btn.png'});
await p.tap('[data-psep]');await p.waitForTimeout(500);
st=await p.evaluate(()=>{const g=pGroups().filter(x=>/رز بسمتي/.test(x.name));return {n:g.length,f1:(pFind('رز بسمتي محمود')||{}).k,f2:(pFind('رز بسمتي')||{}).k,k2:pKey('رز بسمتي محمود'),k1:pKey('رز بسمتي'),f3:(pFind('رز بسمتي محمود 5كغ')||{}).k}});console.log('  ',JSON.stringify(st));
ok(st.n===2&&st.f1===st.k2&&st.f2===st.k1&&st.f3===st.k2,'manual separate: two items, each new purchase goes to its own');
/* manual merge back still works */
await p.evaluate(()=>{priceItem(pKey('رز بسمتي محمود'))});await p.waitForTimeout(300);await p.selectOption('#pMerge',await p.evaluate(()=>pKey('رز بسمتي')));await p.tap('#pSave');await p.waitForTimeout(400);
st=await p.evaluate(()=>({n:pGroups().filter(x=>/رز بسمتي/.test(x.name)).length,no:(S.pNoMerge||[]).includes(pNoK(pKey('رز بسمتي'),pKey('رز بسمتي محمود')))}));ok(st.n===1&&!st.no,'merge again still works '+JSON.stringify(st));
/* scan fills shop not note: simulate the code path */
ok(await p.evaluate(()=>!/t\.note=r\.merchant/.test(document.documentElement.innerHTML)),'scan no longer writes merchant into the note');
ok(!errs.length,'no errors '+errs.join('|'));console.log(F?F+' FAILED':'ALL PASS');await b.close();srv.close()})();
