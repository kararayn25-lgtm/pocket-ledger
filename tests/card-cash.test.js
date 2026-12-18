/* v6.4 · card account with cash in hand — made-up demo numbers only */
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const D=process.argv[2],root=D+'/root';let F=0;const ok=(c,m)=>{if(!c)F++;console.log((c?'PASS ':'FAIL ')+m)};
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html':'text/javascript'});r.end(d)})}).listen(8804);
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8804/');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.evaluate(()=>{S.settings.lang='en';S.settings.mainCur='IQD';S.accounts=[{id:'bk',name:'Bank',groupId:S.groups[0].id,cur:'IQD',initial:2000000},{id:'cd',name:'Card',groupId:S.groups[0].id,cur:'IQD',initial:0}];S.tx=[];U.tab='accounts';U.accSub='accounts';U.acctView=null;save();render()});
await p.waitForTimeout(200);
/* 1 · switch on in the account form */
await p.evaluate(()=>acctForm(acc('cd')));await p.waitForTimeout(200);
ok(await p.evaluate(()=>!!$('aSplit')&&$('aSplitFW').style.display==='none'),'account form has the card/cash switch, date hidden while off');
await p.click('#aSplit');ok(await p.evaluate(()=>$('aSplitFW').style.display===''),'date shows when switched on');
await p.evaluate(()=>{$('aSplitF').value='2026-01-01'});await p.click('#aSave');await p.waitForTimeout(200);
ok(await p.evaluate(()=>acc('cd').split===true&&acc('cd').splitFrom==='2026-01-01'),'saved split + start date');
/* 2 · transfer into the card: the form shows "deposited to the card", default off = cash */
await p.evaluate(()=>txForm({type:'tr',accountId:'bk',toAccountId:'cd',date:'2026-02-01'}));await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!$('tCardDep')&&!$('tCardDep').checked&&!$('tCash')),'transfer into card: "really deposited" box, unticked');
await p.fill('#tAmt','1000000');await p.click('#tSave');await p.waitForTimeout(200);
let s=await p.evaluate(()=>{const x=cardSplit(acc('cd'));return [x.tot,x.real,x.cash]});ok(JSON.stringify(s)==='[1000000,0,1000000]','1,000,000 in → all cash '+s);
/* 3 · a real deposit, then spending (default = off the card) */
await p.evaluate(()=>txForm({type:'tr',accountId:'bk',toAccountId:'cd',date:'2026-02-02'}));await p.waitForTimeout(300);
await p.fill('#tAmt','800000');await p.click('#tCardDep');await p.click('#tSave');await p.waitForTimeout(200);
await p.evaluate(()=>txForm({type:'exp',accountId:'cd',date:'2026-02-03'}));await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!$('tCash')&&!$('tCardDep')&&/cash with me/i.test($('tCardRow').innerText)),'expense from card: "paid from cash" box');
await p.fill('#tAmt','600000');await p.click('#tSave');await p.waitForTimeout(200);
s=await p.evaluate(()=>{const x=cardSplit(acc('cd'));return [x.tot,x.real,x.cash]});ok(JSON.stringify(s)==='[1200000,200000,1000000]','800,000 deposited, 600,000 spent from card '+s);
await p.evaluate(()=>txForm({type:'exp',accountId:'cd',date:'2026-02-04'}));await p.waitForTimeout(300);
await p.fill('#tAmt','100000');await p.click('#tCash');await p.click('#tSave');await p.waitForTimeout(200);
s=await p.evaluate(()=>{const x=cardSplit(acc('cd'));return [x.tot,x.real,x.cash]});ok(JSON.stringify(s)==='[1100000,200000,900000]','100,000 paid in cash comes off the cash '+s);
ok(await p.evaluate(()=>S.tx.filter(t=>t.cash).length===1&&S.tx.filter(t=>t.cardDep).length===1),'flags stored only where ticked');
/* 4 · editing keeps / clears the flag */
await p.evaluate(()=>txForm(S.tx.find(t=>t.cash)));await p.waitForTimeout(300);ok(await p.evaluate(()=>$('tCash').checked),'edit: box remembers');
await p.click('#tCash');await p.click('#tSave');await p.waitForTimeout(200);ok(await p.evaluate(()=>!S.tx.some(t=>t.cash)),'edit: untick clears the flag');
await p.evaluate(()=>txForm(S.tx.find(t=>t.amount===100000)));await p.waitForTimeout(300);await p.click('#tCash');await p.click('#tSave');await p.waitForTimeout(200);
/* 5 · not a split account → no box */
await p.evaluate(()=>txForm({type:'exp',accountId:'bk'}));await p.waitForTimeout(300);ok(await p.evaluate(()=>!$('tCash')&&$('tCardRow').style.display==='none'),'normal account: no extra box');
await p.evaluate(()=>{$('tAcc').value='cd';$('tAcc').dispatchEvent(new Event('change'))});ok(await p.evaluate(()=>!!$('tCash')),'switching the account to Card shows the box');
await p.evaluate(()=>closeModal());
/* 6 · before the start date → ignored */
await p.evaluate(()=>{S.tx.push({id:'old',type:'tr',accountId:'bk',toAccountId:'cd',amount:50000,date:'2025-12-01',cur:'IQD',ts:1});save()});
s=await p.evaluate(()=>cardSplit(acc('cd')).cash);ok(s===900000,'transfer before start date is not counted as cash '+s);
/* 7 · account page: 3 numbers + moves */
await p.evaluate(()=>{U.acctView='cd';render()});await p.waitForTimeout(300);
ok(await p.evaluate(()=>{const k=[...document.querySelectorAll('#cdBox .cdk .v')].map(e=>+e.dataset.count);return k.join()==='1150000,250000,900000'}),'account page: total · on card · cash');
await p.click('[data-cdmv="put"]');await p.waitForTimeout(200);ok(await p.evaluate(()=>calc($('cdAmt').value)===900000),'put-on-card defaults to all the cash');
await p.fill('#cdAmt','400000');await p.click('#cdSave');await p.waitForTimeout(200);
s=await p.evaluate(()=>{const x=cardSplit(acc('cd'));return [x.tot,x.real,x.cash]});ok(JSON.stringify(s)==='[1150000,650000,500000]','put 400,000 on card: total same '+s);
await p.click('[data-cdmv="take"]');await p.waitForTimeout(200);await p.fill('#cdAmt','50000');await p.click('#cdSave');await p.waitForTimeout(200);
await p.click('[data-cdmv="set"]');await p.waitForTimeout(200);await p.fill('#cdAmt','520000');await p.click('#cdSave');await p.waitForTimeout(200);
s=await p.evaluate(()=>{const x=cardSplit(acc('cd'));return [x.tot,x.real,x.cash]});ok(JSON.stringify(s)==='[1150000,630000,520000]','take 50,000 then set cash 520,000 '+s);
/* 8 · breakdown modal + delete a move */
await p.click('[data-cdhow]');await p.waitForTimeout(250);
ok(await p.evaluate(()=>document.querySelectorAll('#modal .cdit').length===5&&!!document.querySelector('#modal [data-cdmdel]')),'cash breakdown lists every item');
p.once('dialog',d=>d.accept());await p.click('#modal [data-cdmdel]');await p.waitForTimeout(250);
ok(await p.evaluate(()=>acc('cd').cardMoves.length===2&&document.querySelectorAll('#modal .cdit').length===4),'deleting a move updates the list');
await p.evaluate(()=>closeModal());
/* 9 · accounts list shows the two parts; Arabic; off again */
await p.evaluate(()=>{U.acctView=null;render()});await p.waitForTimeout(250);
ok(await p.evaluate(()=>{const r=document.querySelector('[data-acct="cd"] .cdli');return !!r&&/💳/.test(r.innerText)&&/💵/.test(r.innerText)&&!document.querySelector('[data-acct="bk"] .cdli')}),'accounts list: 💳 · 💵 under Card only');
await p.evaluate(()=>{S.settings.lang='ar';U.acctView='cd';render()});await p.waitForTimeout(250);
ok(await p.evaluate(()=>/البطاقة والكاش/.test($('cdBox').innerText)&&/الكاش معك/.test($('cdBox').innerText)),'Arabic labels');
ok(await p.evaluate(()=>{const b=$('cdBox').getBoundingClientRect();return [...$('cdBox').querySelectorAll('.cdk,.btn')].every(e=>{const r=e.getBoundingClientRect();return r.left>=b.left-1&&r.right<=b.right+1&&e.scrollWidth<=e.clientWidth+1})}),'card box fits at 390px (nothing overflows)');
await p.evaluate(()=>{acctForm(acc('cd'))});await p.waitForTimeout(200);await p.click('#aSplit');await p.click('#aSave');await p.waitForTimeout(200);
ok(await p.evaluate(()=>!acc('cd').split&&!$('cdBox')),'switch off → plain account again');
/* 10 · current balance typed by hand → opening balance worked out */
await p.evaluate(()=>{S.settings.lang='en';acctForm(acc('bk'))});await p.waitForTimeout(200);
let nb=await p.evaluate(()=>[calc($('aInit').value),calc($('aNow').value),balance('bk')]);ok(nb[0]===2000000&&nb[1]===nb[2],'current balance field shows the real balance '+nb);
await p.fill('#aNow','500000');await p.waitForTimeout(100);
nb=await p.evaluate(()=>[calc($('aInit').value),2000000-(balance('bk')-500000)]);ok(nb[0]===nb[1],'typing the current balance updates the opening '+nb);
await p.click('#aSave');await p.waitForTimeout(200);ok(await p.evaluate(()=>balance('bk')===500000),'saved: balance is exactly what was typed');
await p.evaluate(()=>acctForm());await p.waitForTimeout(200);await p.fill('#aNow','-250000');await p.waitForTimeout(100);ok(await p.evaluate(()=>calc($('aInit').value)===-250000),'new account: opening = current (negative works)');await p.evaluate(()=>closeModal());
ok(errs.length===0,'no page errors '+errs.join(' | '));
await b.close();srv.close();console.log(F?F+' FAILED':'ALL PASS');process.exit(F?1:0)})();
