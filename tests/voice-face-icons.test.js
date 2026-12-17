const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const D=process.argv[2],root=D+'/root';let F=0;const ok=(c,m)=>{if(!c)F++;console.log((c?'PASS ':'FAIL ')+m)};
const srv=http.createServer((q,r)=>{let f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html':f.endsWith('.js')?'text/javascript':'application/octet-stream'});r.end(d)})}).listen(8796);
(async()=>{const b=await chromium.launch();
/* ---- Android-like ---- */
let ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true});
await ctx.addInitScript(()=>{window.__log=[];window.__icon=0;window.AndroidBridge={setBarColor(){},setWidgetData(){},setReminders(){},getLaunchAction:()=>'',bioAvailable:()=>true,bioKind:()=>'both',
  hasVoice:()=>true,hasVoice2:()=>true,voice:l=>{__log.push('old:'+l);setTimeout(()=>window.onVoice&&window.onVoice('غداء 9 الاف'),100)},
  voiceStart:l=>{__log.push('start:'+l);const m=window.__mode||'ok';setTimeout(()=>onVoiceEv('ready',''),80);
    if(m==='ok'){setTimeout(()=>onVoiceEv('rms','7'),150);setTimeout(()=>onVoiceEv('partial','غداء'),250);setTimeout(()=>onVoiceEv('partial','غداء 15 ألف'),400);setTimeout(()=>onVoiceEv('result','غداء 15 ألف'),600)}
    else if(m==='perm')setTimeout(()=>onVoiceEv('error','9'),200);else if(m==='nomatch')setTimeout(()=>onVoiceEv('error','7'),200);else if(m==='broken')setTimeout(()=>onVoiceEv('error','5'),200);else if(m==='hang'){}},
  voiceStop:()=>__log.push('stop'),voiceCancel:()=>__log.push('cancel'),getIcon:()=>window.__icon,setIcon:n=>{__log.push('icon:'+n);window.__icon=n;return true}}});
let p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/sw\.js|Failed to load resource/.test(m.text()))errs.push(m.text())});
await p.goto('http://localhost:8796/');await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(600);
await p.evaluate(()=>{S.settings.lang='ar';S.settings.theme='dark';S.settings.vPriv=1;save();render()});await p.waitForTimeout(300);
ok(await p.evaluate(()=>T('bioL')==='الفتح ببصمة الوجه أو الإصبع'&&T('fingerprint')==='الوجه / البصمة'),'face + fingerprint wording when the phone has face unlock');
/* voice ok */
await p.evaluate(()=>txForm({type:'exp'}));await p.waitForTimeout(400);await p.tap('#tMic');await p.waitForTimeout(320);
ok(await p.evaluate(()=>!!document.getElementById('vov')),'voice sheet opens');await p.screenshot({path:D+'/v-live.png'});
let st=await p.evaluate(()=>$('vTx')&&$('vTx').textContent);console.log('   live text:',st);
await p.waitForTimeout(900);st=await p.evaluate(()=>({ov:!!document.getElementById('vov'),amt:$('tAmt').value,note:$('tNote').value,log:__log.join()}));console.log('  ',JSON.stringify(st));
ok(!st.ov&&+st.amt===15000&&/غداء/.test(st.note),'speech → amount + note filled');ok(/start:ar-IQ/.test(st.log),'Arabic recognizer in app (no Google dialog)');
/* language switch */
await p.evaluate(()=>{window.__mode='hang'});await p.tap('#tMic');await p.waitForTimeout(300);await p.tap('[data-vl="en-US"]');await p.waitForTimeout(400);
st=await p.evaluate(()=>({log:__log.join(),saved:S.settings.vLang}));ok(/cancel/.test(st.log)&&/start:en-US/.test(st.log)&&st.saved==='en-US','switch language restarts in English and remembers it');
await p.tap('#vCancel');await p.waitForTimeout(300);ok(await p.evaluate(()=>!document.getElementById('vov')&&!document.querySelector('#tMic.rec')),'cancel closes quietly');
/* permission denied */
await p.evaluate(()=>{window.__mode='perm'});await p.tap('#tMic');await p.waitForTimeout(500);st=await p.evaluate(()=>$('vTx').textContent);ok(/الميكروفون/.test(st),'no mic permission → clear message');await p.screenshot({path:D+'/v-perm.png'});
await p.evaluate(()=>{window.__mode='ok'});await p.tap('#vMic');await p.waitForTimeout(1400);ok(await p.evaluate(()=>!document.getElementById('vov')),'tap mic to retry → works');
/* no match */
await p.evaluate(()=>{window.__mode='nomatch'});await p.tap('#tMic');await p.waitForTimeout(500);ok(/لم أسمعك/.test(await p.evaluate(()=>$('vTx').textContent)),'nothing heard → try again hint');await p.tap('#vCancel');await p.waitForTimeout(200);
/* broken service → stays in the app (never the Google dialog) */
await p.evaluate(()=>{window.__mode='broken';__log=[]});await p.tap('#tMic');await p.waitForTimeout(700);st=await p.evaluate(()=>({log:__log.join(),sheet:!!document.getElementById('vov'),tx:$('vTx').textContent}));ok(!/old:/.test(st.log)&&st.sheet&&/لم أسمعك/.test(st.tx),'recognizer error → in-app retry hint, no Google dialog '+st.log);
await p.tap('#vCancel');await p.waitForTimeout(200);
await p.evaluate(()=>closeModal());
/* icon picker */
await p.evaluate(()=>{U.tab='more';render()});await p.waitForTimeout(400);ok(!!(await p.$('#sIcon')),'settings has "App icon" row');
await p.evaluate(()=>$('sIcon').click());await p.waitForTimeout(500);
st=await p.evaluate(()=>({n:document.querySelectorAll('[data-ic]').length,chips:document.querySelectorAll('[data-icf]').length}));ok(st.n===100&&st.chips===11,'picker shows 100 icons + 10 style filters '+JSON.stringify(st));
await p.screenshot({path:D+'/ic-picker.png'});
await p.tap('[data-icf="7"]');await p.waitForTimeout(300);st=await p.evaluate(()=>document.querySelectorAll('[data-ic]').length);ok(st===10,'filter by style (basket) → 10');
await p.tap('[data-ic="37"]');await p.waitForTimeout(300);ok(await p.evaluate(()=>/37/.test($('icBig').textContent)&&document.querySelector('[data-ic="37"]').classList.contains('on')),'tap selects with big preview');
await p.screenshot({path:D+'/ic-sel.png'});
await p.tap('#icRnd');await p.waitForTimeout(300);st=await p.evaluate(()=>document.querySelector('.icgrid .on')&&+document.querySelector('.icgrid .on').dataset.ic);ok(st!==37&&st>=0,'surprise me picks another ('+st+')');
await p.tap('[data-icf="-1"]');await p.waitForTimeout(200);await p.tap('[data-ic="37"]');await p.tap('#icOk');await p.waitForTimeout(400);
st=await p.evaluate(()=>({log:__log.join(),s:S.settings.icon,row:$('sIcon')&&$('sIcon').innerText}));ok(/icon:37/.test(st.log)&&st.s===37,'apply → Android icon switched '+JSON.stringify(st));
ok(!errs.length,'no errors '+errs.join('|'));await ctx.close();
/* ---- plain browser: favicon ---- */
ctx=await b.newContext({viewport:{width:390,height:844}});p=await ctx.newPage();const e2=[];p.on('pageerror',e=>e2.push(e.message));
await p.goto('http://localhost:8796/');await p.evaluate(()=>{localStorage.clear()});await p.reload();await p.waitForTimeout(500);
await p.evaluate(()=>{U.tab='more';render();$('sIcon').click()});await p.waitForTimeout(300);ok(await p.evaluate(()=>/browser/i.test($('modal').innerText)),'browser: explains it changes the tab icon');
await p.evaluate(()=>{document.querySelector('[data-ic="52"]').click();$('icOk').click()});await p.waitForTimeout(300);
ok(await p.evaluate(()=>{const l=document.querySelector('link[rel="icon"]');return l&&l.href.startsWith('data:image/svg')}),'favicon changed');
await p.reload();await p.waitForTimeout(700);ok(await p.evaluate(()=>{const l=document.querySelector('link[rel="icon"]');return !!l&&S.settings.icon===52}),'favicon kept after reload');
ok(!e2.length,'no errors '+e2.join('|'));
console.log(F?F+' FAILED':'ALL PASS');await b.close();srv.close()})();
