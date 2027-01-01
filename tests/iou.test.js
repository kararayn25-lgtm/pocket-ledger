/* v7.2 · loans between accounts — made-up accounts only */
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const D=process.argv[2],root=D+'/root';let F=0;const ok=(c,m)=>{if(!c)F++;console.log((c?'PASS ':'FAIL ')+m)};
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html':'text/javascript'});r.end(d)})}).listen(8809);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8809/');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(800);
await p.evaluate(()=>{S.settings.lang='en';S.settings.main='IQD';S.settings.confirm=false;const g=S.groups[0].id;
 S.khP=[{id:'me',me:1,name:'',heads:{}},{id:'w1',name:'Zainab',heads:{}}];
 S.accounts=[{id:'W',name:'Wallet',groupId:g,cur:'IQD',initial:1000000},{id:'B',name:'Bank',groupId:g,cur:'IQD',initial:0},{id:'Z',name:'Her purse',groupId:g,cur:'IQD',initial:700000,khOwner:'w1'}];
 S.tx=[];S.assets=[];U.tab='accounts';U.accSub='accounts';U.acWho='';U.acctView=null;save();render()});
const tr=async(from,to,amt,iou,hint)=>{await p.evaluate(([f,t])=>txForm({type:'tr',accountId:f,toAccountId:t}),[from,to]);await p.waitForTimeout(300);
 await p.fill('#tAmt',String(amt));if(iou){await p.check('#tIou');await p.waitForTimeout(100);await p.dispatchEvent('#tAmt','input');await p.waitForTimeout(100)}
 const h=iou?await p.evaluate(()=>$('tIouRow').innerText):'';await p.click('#tSave');await p.waitForTimeout(300);return h};
/* 1 · lend */
await p.evaluate(()=>txForm({type:'tr',accountId:'W',toAccountId:'B'}));await p.waitForTimeout(300);
ok(await p.evaluate(()=>!!$('tIou')&&!$('tIou').checked),'transfer form: the loan switch, off by default');
await p.evaluate(()=>{$('tAcc').value='W';$('tAcc').dispatchEvent(new Event('change'))});await p.evaluate(()=>closeModal());await p.waitForTimeout(250);
let h=await tr('W','B',300000,1);ok(/Wallet lends Bank 300,000/.test(h.replace(/[⁦⁩]/g,'')),'hint: Wallet lends Bank '+h);
ok(await p.evaluate(()=>S.tx.length===1&&S.tx[0].iou===1),'saved as a loan');
let v=await p.evaluate(()=>[iouSum('W').lent,iouSum('B').borrowed,accTotal('W'),accTotal('B'),balance('W'),balance('B')]);
ok(JSON.stringify(v)==='[300000,300000,1000000,0,700000,300000]','W lent 300k, B borrowed 300k; totals 1,000,000 and 0; cash 700k and 300k '+v);
/* 2 · the list shows the totals */
await p.evaluate(()=>render());await p.waitForTimeout(300);
v=await p.evaluate(()=>[...document.querySelectorAll('main .li[data-acct]')].map(r=>r.dataset.acct+':'+r.querySelector('b.inc,b.exp').innerText.replace(/[^\d-]/g,'')+':'+((r.querySelector('.iuli')||{}).innerText||'').replace(/[⁦⁩]/g,'')).join(' | '));
ok(/W:1000000:💵 700,000 IQD · 🤝 ↗ 300,000/.test(v)&&/B:0:💵 300,000 IQD · 🤝 ↙ 300,000/.test(v),'list: total money, cash and loan under the name '+v);
ok(await p.evaluate(()=>+document.querySelector('.hero .big').dataset.count===1700000),'all accounts together unchanged (1,700,000)');
/* 3 · account page + collect */
await p.evaluate(()=>{U.acctView='W';render()});await p.waitForTimeout(400);
ok(await p.evaluate(()=>!!$('iuBox')&&/Bank/.test($('iuBox').innerText)&&/owes this account/.test($('iuBox').innerText)),'account page: Bank owes this account');
ok(await p.evaluate(()=>+document.querySelector('.hero .big').dataset.count===1000000&&/Total money/.test(document.querySelector('.hero').innerText)),'account page hero: total money');
ok(await p.evaluate(()=>[...$('iuBox').querySelectorAll('.cdk .v')].map(e=>+e.dataset.count).join()==='1000000,700000,300000,0'),'total · cash · lent · borrowed');
await p.click('#iuBox [data-iupay="B"]');await p.waitForTimeout(400);
v=await p.evaluate(()=>[$('tAcc').value,$('tTo').value,$('tAmt').value.replace(/\D/g,''),$('tIou').checked,$('tIouRow').innerText.replace(/[⁦⁩]/g,'')]);
ok(v[0]==='B'&&v[1]==='W'&&v[2]==='300000'&&v[3]&&/pays back all/.test(v[4]),'"Get it back": Bank → Wallet 300,000, as a repayment '+v);
await p.click('#tSave');await p.waitForTimeout(300);
ok(await p.evaluate(()=>Object.keys(iouPairs('W')).length===0&&accTotal('W')===1000000&&balance('W')===1000000),'paid back: nothing open, cash back in Wallet');
/* 4 · family member: my wallet lends her purse */
await p.evaluate(()=>{U.acctView=null;render()});await tr('W','Z',200000,1);
v=await p.evaluate(()=>[wData('me').net,wData('w1').net,wData('').net]);ok(JSON.stringify(v)==='[1000000,700000,1700000]','per person: mine 1M (800k cash + 200k owed to me), hers 700k (900k − 200k), all 1.7M '+v);
v=await p.evaluate(()=>{U.acWho='w1';U.accSub='accounts';render();return +document.querySelector('.hero .big').dataset.count});ok(v===700000,'Cash tab, her tab: her total 700,000 '+v);
v=await p.evaluate(()=>{const c=khCalc(khPer('w1'),todayS(),ymd(new Date(parseD(todayS()).getTime()-100*864e5)));return c.cash});ok(v===700000,'khums: her purse counts her debt ('+v+')');
/* 5 · part payment, then paying too much */
await p.evaluate(()=>{U.acWho='';render()});
h=await tr('Z','W',50000,1);ok(/pays back 50,000.*owes 200,000/.test(h.replace(/[⁦⁩]/g,'')),'part payment hint '+h);
ok(await p.evaluate(()=>iouPairs('W').Z===150000),'still owes 150,000');
h=await tr('Z','W',200000,1);ok(/pays back 150,000 .*lends 50,000 IQD more/.test(h.replace(/[⁦⁩]/g,'')),'paying more turns into a loan the other way '+h);
ok(await p.evaluate(()=>iouPairs('W').Z===-50000&&iouSum('Z').lent===50000),'now Wallet owes her 50,000');
/* 6 · a normal transfer is not a loan; transfers to assets never show the switch */
await tr('W','B',10000,0);ok(await p.evaluate(()=>!S.tx[S.tx.length-1].iou&&!iouPairs('B').W),'plain transfer: not a loan');
/* 7 · badge, Arabic, editing keeps the flag */
await p.evaluate(()=>{U.tab='tx';U.sub='daily';render()});await p.waitForTimeout(300);ok(await p.evaluate(()=>/🤝/.test($('main').innerText)),'🤝 badge on loan transfers');
await p.evaluate(()=>txForm(S.tx.find(t=>t.iou)));await p.waitForTimeout(300);ok(await p.evaluate(()=>$('tIou').checked),'editing a loan transfer keeps the switch on');await p.evaluate(()=>closeModal());
await p.evaluate(()=>{S.settings.lang='ar';U.tab='accounts';U.acctView='W';render()});await p.waitForTimeout(400);
ok(await p.evaluate(()=>/بين الحسابات/.test($('iuBox').innerText)&&/مجموع المال/.test($('iuBox').innerText)),'Arabic labels');
ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'no sideways overflow');
ok(errs.length===0,'no page errors '+errs.join(' | '));
await b.close();srv.close();console.log(F?F+' FAILED':'ALL PASS');process.exit(F?1:0)})();
