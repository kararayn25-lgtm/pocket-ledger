const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const D=process.argv[2],root=D+'/root';let F=0;const ok=(c,m)=>{if(!c)F++;console.log((c?'PASS ':'FAIL ')+m)};
const W=+(process.env.W||390),LANG=process.env.LANG2||'ar',TH=process.env.TH||'dark',TAG=process.env.TAG||'';
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html':f.endsWith('.js')?'text/javascript':'application/octet-stream'});r.end(d)})}).listen(8795);
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:W,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true,permissions:['clipboard-read','clipboard-write']});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('http://localhost:8795/');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(600);
await p.evaluate(([lang,th])=>{S.settings.lang=lang;S.settings.theme=th;const acc=S.accounts[0].id,c=S.categories.exp;let n=0;const T0=parseD(todayS()).getTime();const ds=a=>ymd(new Date(T0-a*864e5));
 S.prices=[];const P=(name,p,shop,ago,q)=>S.prices.push({id:'p'+(n++),k:pKey(name),name,q:q||1,p,d:ds(ago),shop,cur:'IQD',tx:''});
 // Friday trips: find days-ago of last Fridays
 const fr=[];for(let a=0;a<100;a++){if(parseD(ds(a)).getDay()===5)fr.push(a)}
 fr.slice(0,12).forEach((a,i)=>{P('حليب المراعي 1 لتر',1750,i%3?'كارفور':'أسواق الهدى',a);if(i%2===0)P('بيض 30',6500,'كارفور',a);if(i%4===1)P('رز بسمتي 5كغ',14000,'أسواق الهدى',a);S.prices.push({id:'p'+(n++),k:pKey('طماطة'),name:'طماطة',q:1.5,p:1250,unit:'kg',up:1250,d:ds(a),shop:'كارفور',cur:'IQD',tx:''})});
 [1,3,5,7,9,11,13,15].forEach(a=>P('خبز صمون',1000,'فرن الحي',a,4));
 P('جبن كيري',4250,'كارفور',fr[1]);P('جبن كيري',4500,'كارفور',fr[3]);P('جبن كيري',4500,'كارفور',fr[5]);
 P('نارت مخلل خيار 600غ',2500,'كارفور',60);
 [2,7,12,17,22].forEach(a=>S.tx.push({id:'t'+(n++),type:'exp',date:ds(a),amount:25000,accountId:acc,catId:c[1].id,note:'بنزين',desc:'',ts:Date.now()-a*864e5,cur:'IQD'}));
 fr.slice(0,10).forEach(a=>S.tx.push({id:'t'+(n++),type:'exp',date:ds(a),amount:38000,accountId:acc,catId:c[0].id,note:'بقالة',shop:'كارفور',desc:'',ts:Date.now()-a*864e5,cur:'IQD',items:[{n:'x',q:1,t:1},{n:'y',q:1,t:1}]}));
 save();U.tab='stats';U.statSub='smart';render()},[LANG,TH]);
await p.waitForTimeout(900);await p.evaluate(()=>document.querySelectorAll('.toast').forEach(x=>x.style.display='none'));
let st=await p.evaluate(()=>({sub:!!document.querySelector('[data-ssub="smart"].on'),rows:document.querySelectorAll('.sli').length,names:[...document.querySelectorAll('.sli b')].map(x=>x.textContent).join(' | '),hero:document.querySelector('.smhero').innerText.replace(/\s+/g,' '),chips:[...document.querySelectorAll('[data-smf]')].map(x=>x.innerText.replace(/\s+/g,'')).join(','),d:(()=>{const x=smartData();return {next:x.next,day:x.usualDay,shop:x.usualShop,l:x.list.map(i=>i.name+':'+i.iv+'d/'+i.left+'/'+i.grp+'/'+Math.round(i.conf*100)).join(' ; ')}})()}));
console.log('  ',JSON.stringify(st,null,1));
ok(st.sub&&st.rows>=2,'smart sub-tab renders the list');ok(st.d.day===5&&st.d.shop==='كارفور','learned: Friday trips at كارفور');
ok(/خبز صمون/.test(st.d.l)&&/بنزين/.test(st.d.l)&&!/نارت/.test(st.d.l),'items + regular expenses predicted; one-off item not');
await p.screenshot({path:D+'/sm-'+TAG+'top.png'});
await p.evaluate(()=>{U.smF='all';render()});await p.waitForTimeout(500);await p.evaluate(()=>document.querySelectorAll('.toast').forEach(x=>x.style.display='none'));
const all=await p.evaluate(()=>document.querySelectorAll('.sli').length);ok(all>=st.rows,'"All" shows more ('+all+')');
/* expand */
await p.evaluate(()=>document.querySelector('.sli').scrollIntoView({block:'center'}));await p.waitForTimeout(200);
let r=await (await p.$('.sli .grow')).boundingBox();await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);await p.waitForTimeout(600);
st=await p.evaluate(()=>({open:document.querySelectorAll('.sli.open').length,det:document.querySelectorAll('.sldet.show').length,tl:document.querySelectorAll('.sldet.show .sltl .dt').length}));ok(st.open===1&&st.det===1&&st.tl>=2,'tap row → details with purchase timeline '+JSON.stringify(st));
await p.screenshot({path:D+'/sm-'+TAG+'open.png'});
/* check off */
const k1=await p.evaluate(()=>document.querySelector('[data-smchk]').dataset.smchk);
r=await (await p.$('[data-smchk]')).boundingBox();await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);await p.waitForTimeout(250);
ok(await p.evaluate(()=>!!document.querySelector('.sli.ck')),'tick animates');await p.waitForTimeout(500);
st=await p.evaluate(k=>({done:S.smart.done[k]===todayS(),inDone:!!document.querySelector(`.sli.done[data-smk="${k}"]`),x:smartData().list.find(i=>i.key===k)}),k1);ok(st.done&&st.inDone&&st.x.left>0,'ticked → moves to "bought today", next due pushed forward ('+st.x.left+'d)');
await p.evaluate(k=>{document.querySelector(`.sli.done[data-smk="${k}"] [data-smchk]`).click()},k1);await p.waitForTimeout(300);ok(await p.evaluate(k=>!S.smart.done[k],k1),'tap again → undo');
/* snooze + mute + restore */
await p.evaluate(()=>{const r=document.querySelector('.sli');r.click()});await p.waitForTimeout(400);
const k2=await p.evaluate(()=>{const b=document.querySelector('.sldet.show [data-smsn$="|7"]');const k=b.dataset.smsn.split('|')[0];b.click();return k});await p.waitForTimeout(300);
ok(await p.evaluate(k=>!document.querySelector(`.sli[data-smk="${k}"]`)&&!!document.querySelector('[data-smshow]'),k2),'snooze hides it, listed under hidden');
await p.evaluate(()=>{document.querySelector('.sli').click()});await p.waitForTimeout(300);const k3=await p.evaluate(()=>{const b=document.querySelector('.sldet.show [data-smmute]');const k=b.dataset.smmute;b.click();return k});await p.waitForTimeout(300);
ok(await p.evaluate(k=>S.smart.mute.includes(k)&&document.querySelectorAll('[data-smshow]').length===2,k3),'"don\'t suggest" hides it');
await p.evaluate(()=>document.querySelectorAll('[data-smshow]').forEach(b=>0));await p.evaluate(k=>document.querySelector(`[data-smshow="${k}"]`).click(),k2);await p.waitForTimeout(300);
ok(await p.evaluate(k=>!!document.querySelector(`.sli[data-smk="${k}"]`),k2),'"suggest again" restores');
/* share + add to list */
await p.evaluate(()=>{navigator.share=undefined});await p.tap('#smShare');await p.waitForTimeout(300);const clip=await p.evaluate(()=>navigator.clipboard.readText());console.log('   clip:',clip.replace(/\n/g,' / '));ok(/☐/.test(clip),'share copies a checklist');
await p.tap('#smToList');await p.waitForTimeout(200);ok(await p.evaluate(()=>(S.shopList||[]).length>=1),'add to my list fills the shopping list ('+await p.evaluate(()=>(S.shopList||[]).length)+')');
/* auto update: new purchase of bread today resets its cycle */
st=await p.evaluate(()=>{const before=smartData().list.find(i=>i.name==='خبز صمون');S.prices.push({id:'new',k:pKey('خبز صمون'),name:'خبز صمون',q:4,p:1000,d:todayS(),shop:'فرن الحي',cur:'IQD',tx:''});save();render();const after=smartData().list.find(i=>i.name==='خبز صمون');return [before.left,after.left,after.since]});ok(st[2]===0&&st[1]>st[0],'new receipt updates the list automatically '+st);
/* empty state */
st=await p.evaluate(()=>{const keep=[S.prices,S.tx];S.prices=[];S.tx=[];render();const t=$('main').innerText;S.prices=keep[0];S.tx=keep[1];render();return t.slice(0,80)});ok(st.length>10,'empty state explains: '+st);
await p.evaluate(()=>{U.smF='next';render();window.scrollTo(0,99999)});await p.waitForTimeout(500);await p.screenshot({path:D+'/sm-'+TAG+'bottom.png'});
ok(!errs.length,'no errors '+errs.join('|'));console.log(F?F+' FAILED':'ALL PASS');await b.close();srv.close()})();
