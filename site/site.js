/* language + theme for the landing and privacy pages; remembers the choice on this device only */
(function(){const h=document.documentElement;
  const lang=localStorage.getItem('walletti.site.lang')||((navigator.language||'').startsWith('ar')?'ar':'en');
  const setL=l=>{h.lang=l;h.dir=l==='ar'?'rtl':'ltr';localStorage.setItem('walletti.site.lang',l);const t=document.querySelector('title[data-'+l+']');if(t)document.title=t.dataset[l]};
  setL(lang);const th=localStorage.getItem('walletti.site.theme');if(th)h.dataset.theme=th;
  addEventListener('DOMContentLoaded',()=>{const lb=document.getElementById('lang'),tb=document.getElementById('theme');
    if(lb)lb.onclick=()=>setL(h.lang==='ar'?'en':'ar');
    if(tb)tb.onclick=()=>{const dark=h.dataset.theme?h.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;h.dataset.theme=dark?'light':'dark';localStorage.setItem('walletti.site.theme',h.dataset.theme)};
    document.getElementById('yr')&&(document.getElementById('yr').textContent=new Date().getFullYear())})})();
