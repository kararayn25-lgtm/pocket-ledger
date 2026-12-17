const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2]+'/root';const SS=process.argv[2]+'/';
const W=+process.env.W||390,LANG=process.env.LANG2||'ar';
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream'});r.end(d)})}).listen(8798);
let F=0;const ok=(c,m)=>{if(!c)F++;console.log((c?'PASS ':'FAIL ')+m)};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:W,height:844},deviceScaleFactor:W===390?2:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('http://localhost:8798/');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(700);
await p.evaluate(L=>{S.settings.lang=L;const c=S.categories.exp;const d=new Date();const ds=i=>{const x=new Date(d-i*864e5);return x.toISOString().slice(0,10)};
  const acc=S.accounts[0].id;let n=0;const add=(note,amt,cat,i)=>S.tx.push({id:'x'+(n++),type:'exp',date:ds(i),amount:amt,accountId:acc,catId:cat,note,desc:'',ts:Date.now()-i*864e5,cur:S.accounts[0].cur||'IQD'});
  add('مسواك للبيت',3000,c[2].id,20);add('مسواك للبيت',3500,c[2].id,5);add('معجون اسنان',4000,c[2].id,9);add('غداء المطعم',12000,c[0].id,3);add('Lunch with team',15000,c[0].id,2);
  S.prices=[{id:'p1',k:pCanon(pKey('حليب المراعي')),name:'حليب المراعي',q:1,p:1750,d:ds(10),shop:'',cur:'IQD',tx:''}];save();render()},LANG);
await p.click('#fab');await p.waitForTimeout(400);
/* --- note suggestions --- */
await p.click('#tNote');await p.waitForTimeout(150);
const e0=await p.$$eval('.acbox .aco',x=>x.map(e=>e.textContent));ok(e0.length>=1&&e0[0].includes('مسواك'),'empty note → frequent notes shown ('+e0.length+')');
await p.fill('#tNote','');await p.type('#tNote','مسواك',{delay:30});await p.waitForTimeout(300);
let sg=await p.$$eval('.acbox .aco',x=>x.map(e=>e.textContent));ok(sg.some(s=>s.includes('مسواك للبيت')),'typing "مسواك" suggests "مسواك للبيت": '+sg.join(' | '));
await p.fill('#tNote','');await p.type('#tNote','المسواك',{delay:20});await p.waitForTimeout(300);sg=await p.$$eval('.acbox .aco',x=>x.map(e=>e.textContent));ok(sg.some(s=>s.includes('مسواك للبيت')),'"المسواك" (with ال) still matches');
await p.fill('#tNote','');await p.type('#tNote','بيت',{delay:20});await p.waitForTimeout(300);sg=await p.$$eval('.acbox .aco',x=>x.map(e=>e.textContent));ok(sg.some(s=>s.includes('مسواك للبيت')),'"بيت" matches "للبيت"');
await p.fill('#tNote','');await p.type('#tNote','مسوك',{delay:20});await p.waitForTimeout(300);sg=await p.$$eval('.acbox .aco',x=>x.map(e=>e.textContent));ok(sg.some(s=>s.includes('مسواك للبيت')),'typo "مسوك" matches');
await p.fill('#tNote','');await p.type('#tNote','lun',{delay:20});await p.waitForTimeout(300);sg=await p.$$eval('.acbox .aco',x=>x.map(e=>e.textContent));ok(sg.some(s=>s.includes('Lunch')),'English prefix "lun" → Lunch with team');
await p.fill('#tNote','');await p.type('#tNote','مسواك',{delay:20});await p.waitForTimeout(300);await p.screenshot({path:SS+'note-sug.png'});
await p.click('.acbox .aco');await p.waitForTimeout(400);
const st=await p.evaluate(()=>({note:$('tNote').value,amt:$('tAmt').value,cat:document.querySelector('[data-cat].on')?.dataset.cat,want:S.categories.exp[2].id,sug:!!document.querySelector('.sugb')}));
ok(st.note==='مسواك للبيت','pick fills the note');ok(st.cat===st.want,'pick sets the category');ok(st.amt.replace(/,/g,'')==='3250'||+st.amt.replace(/,/g,'')>0,'pick fills the empty amount ('+st.amt+')');
/* keyboard: ArrowDown + Enter, Escape */
await p.fill('#tNote','');await p.type('#tNote','غدا',{delay:20});await p.waitForTimeout(300);await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await p.waitForTimeout(400);
ok(await p.$eval('#tNote',e=>e.value)==='غداء المطعم','↓ Enter picks');
await p.fill('#tNote','');await p.type('#tNote','مسو',{delay:20});await p.waitForTimeout(300);await p.keyboard.press('Escape');await p.waitForTimeout(100);ok(!(await p.$('.acbox')),'Esc closes the list');
ok(await p.$('.ov.show, #ov.show')!==null,'Esc did not close the form');
/* --- items editor --- */
await p.fill('#tNote','بقالة');await p.fill('#tAmt','');
const vis=await p.evaluate(()=>{const e=document.querySelector('.itr [data-ip]');return e?Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').get.call(e):''});const sum0=await p.textContent('#itEd summary');ok(/اختياري|optional/.test(sum0),'items section offered (closed, optional): '+sum0.trim());
await p.click('#itEd summary');await p.click('[data-iadd]');await p.waitForTimeout(150);
ok(await p.evaluate(()=>document.activeElement&&document.activeElement.matches('[data-in]')),'add → focus is in the new name field');
await p.keyboard.type('حليب',{delay:30});await p.waitForTimeout(300);const isg=await p.$$eval('#itEd .acbox .aco',x=>x.map(e=>e.textContent));ok(isg.some(s=>s.includes('حليب المراعي')),'item name suggested from price history: '+isg.join('|'));
await p.click('#itEd .acbox .aco');await p.waitForTimeout(200);
let r0=await p.evaluate(()=>{const r=document.querySelector('.itr');return {n:r.querySelector('[data-in]').value,p:r.querySelector('[data-ip]').value,t:r.querySelector('[data-it]').value,f:document.activeElement.matches('[data-ip]')}});
ok(r0.n==='حليب المراعي'&&r0.p==='1750'&&r0.t==='1750'&&r0.f,'pick fills name + last price + total, focus → price '+JSON.stringify(r0));
await p.click('.itr [data-qp]');await p.click('.itr [data-qp]');await p.waitForTimeout(100);
r0=await p.evaluate(()=>{const r=document.querySelector('.itr');return {q:r.querySelector('[data-iq]').value,t:r.querySelector('[data-it]').value}});ok(r0.q==='3'&&r0.t==='5250','+ + → qty 3, total 5,250 live '+JSON.stringify(r0));
await p.click('.itr [data-qm]');r0=await p.evaluate(()=>document.querySelector('.itr [data-it]').value);ok(r0==='3500','− → total 3,500');
/* decimals: price 1250.5 × 2 = 2501 ; total typed 1000/3 */
await p.fill('.itr [data-ip]','1250.5');r0=await p.evaluate(()=>document.querySelector('.itr [data-it]').value);ok(r0==='2501','price 1,250.5 × 2 → 2,501 ('+r0+')');
await p.keyboard.press('Enter');await p.waitForTimeout(150);ok(await p.evaluate(()=>document.querySelectorAll('.itr').length===2&&document.activeElement.matches('.itr[data-k="1"] [data-in]')),'Enter on price → new row, name focused');
await p.keyboard.type('مناديل');await p.keyboard.press('Enter');ok(await p.evaluate(()=>document.activeElement.matches('.itr[data-k="1"] [data-ip]')),'Enter on name → price');
await p.fill('.itr[data-k="1"] [data-iq]','1.5');await p.fill('.itr[data-k="1"] [data-it]','2250.75');
r0=await p.evaluate(()=>({p:document.querySelector('.itr[data-k="1"] [data-ip]').value,s:document.querySelector('[data-itot]').textContent,use:!document.querySelector('[data-iuse]').hidden}));
ok(r0.p==='1500.5','qty 1.5, total 2,250.75 → price 1,500.5 ('+r0.p+')');ok(/4,751\.75/.test(r0.s),'live sum with decimals: '+r0.s);ok(r0.use,'"use as amount" offered');
await p.click('[data-iuse]');await p.waitForTimeout(150);r0=await p.evaluate(()=>({a:$('tAmt').value,s:document.querySelector('[data-itot]').className,d:$('tDesc').value}));ok(r0.a==='4751.75'&&/ok/.test(r0.s),'amount = sum, ✓ shown '+JSON.stringify(r0));
ok(r0.d.includes('مناديل ×1.5')&&r0.d.includes('2,250.75'),'description follows the items: '+JSON.stringify(r0.d));
await p.screenshot({path:SS+'items.png',fullPage:false});const ed=await p.$('#itEd');await ed.screenshot({path:SS+'items-box.png'});
/* uncheck, delete, re-render keeps values */
await p.click('.itr[data-k="1"] [data-ic]');r0=await p.evaluate(()=>document.querySelector('[data-itot]').textContent);ok(/2,501/.test(r0),'unchecked line leaves the sum: '+r0);
await p.click('.itr[data-k="1"] [data-ic]');
await p.click('[data-iadd]');await p.keyboard.type('x');await p.click('.itr[data-k="2"] [data-idel]');await p.waitForTimeout(300);ok(await p.$$eval('.itr',x=>x.length)===2,'delete removes the row');
/* category change re-draws the form: items survive */
await p.click('[data-cat]:not(.on)');await p.waitForTimeout(300);ok(await p.$$eval('.itr',x=>x.length)===2&&(await p.$eval('.itr[data-k="1"] [data-it]',e=>e.value))==='2250.75','items survive a re-draw');
await p.click('#tSave');await p.waitForTimeout(500);
const sv=await p.evaluate(()=>{const t=S.tx.find(x=>x.note==='بقالة');return t&&{items:t.items,amt:t.amount,pr:S.prices.filter(x=>x.tx===t.id).map(x=>x.name+':'+x.p)}});
console.log('   saved',JSON.stringify(sv));ok(sv&&sv.items.length===2&&sv.items[1].t===2250.75&&sv.items[1].q===1.5,'saved items keep decimals');ok(sv&&sv.pr.length===2,'manual items go to price history');
/* re-open the saved one: items load; nothing changed → saving keeps price history */
await p.evaluate(()=>{txForm(S.tx.find(x=>x.note==='بقالة'))});await p.waitForTimeout(400);ok(await p.$$eval('.itr',x=>x.length)===2,'editing shows saved items');
await p.click('#tSave');await p.waitForTimeout(300);ok(await p.evaluate(()=>S.prices.filter(x=>x.tx===S.tx.find(y=>y.note==='بقالة').id).length)===2,'re-save keeps 2 price records');
/* overflow */
await p.click('#fab');await p.waitForTimeout(300);await p.click('#itEd summary');await p.click('[data-iadd]');await p.keyboard.type('اسم صنف طويل جداً للتجربة على الشاشة الصغيرة');
const ov=await p.evaluate(()=>{const m=$('modal');const bad=[...m.querySelectorAll('#itEd *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>m.getBoundingClientRect().right+1||r.left<m.getBoundingClientRect().left-1)});return bad.map(e=>e.tagName+'.'+e.className).slice(0,5)});
ok(!ov.length,'no overflow at '+W+'px '+ov.join(','));await p.screenshot({path:SS+'items-'+W+'.png'});
ok(!errs.length,'no console errors '+errs.slice(0,3).join(' | '));console.log(F?F+' FAILED':'ALL PASS');await b.close();srv.close()})();
