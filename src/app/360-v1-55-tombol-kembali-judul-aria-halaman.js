/* ===== v1.55: tombol Kembali, judul/aria halaman, toast, fokus tetap setelah render, simpan saat ditutup, kartu target Setoran ===== */
const JUDUL0=document.title,
 fokusKunci=a=>{if(a.id)return '#'+CSS.escape(a.id);const d=Object.entries(a.dataset);return d.length?a.tagName.toLowerCase()+d.map(([k,v])=>'[data-'+k.replace(/[A-Z]/g,m=>'-'+m.toLowerCase())+'="'+CSS.escape(v)+'"]').join(''):''},
 hashPg=()=>{const h=location.hash.slice(1);return PAGES.some(p=>p[0]===h)?h:''},
 tgBuka=()=>ST.tgBuka===undefined?!matchMedia('(max-width:1023px)').matches:ST.tgBuka;
{const _go=go,_render=render;
 go=function(p){const ganti=S.page!==p;if(!location.hash&&history.replaceState)history.replaceState(null,'','#'+p);_go(p);
  document.querySelectorAll('[data-p]').forEach(b=>b.dataset.p===p?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  const L=(PAGES.find(x=>x[0]===p)||[])[1];document.title=L?L+' · '+JUDUL0:JUDUL0;if(ganti)scrollTo(0,0)};
 render=function(){const v=document.getElementById('view'),a=document.activeElement,k=v&&a&&a!==v&&v.contains(a)?fokusKunci(a):'';_render();
  if(k)try{const n=v.querySelector(k);if(n&&n!==document.activeElement){n.focus({preventScroll:true});if(n.tagName==='TEXTAREA'||(n.tagName==='INPUT'&&n.type==='text')){const L=n.value.length;n.setSelectionRange(L,L)}}}catch(_){}}}
{const _ns=nilaiSegar;nilaiSegar=function(b,s){const k=document.activeElement===b?fokusKunci(b):'',r=_ns.apply(this,arguments);if(k)try{const n=document.querySelector('#view '+k);if(n&&n!==document.activeElement)n.focus({preventScroll:true})}catch(_){}return r}}
addEventListener('hashchange',()=>{const h=hashPg();if(h&&h!==S.page)go(h)});
addEventListener('pagehide',flushSet);document.addEventListener('visibilitychange',()=>{if(document.hidden)flushSet()});
document.addEventListener('toggle',e=>{const x=e.target;if(x&&x.classList&&x.classList.contains('tgd'))ST.tgBuka=x.open},true);
toast=function(m,undo){let box=document.getElementById('toastBox');
  if(!box){box=document.createElement('div');box.id='toastBox';box.setAttribute('role','status');box.setAttribute('aria-live','polite');document.body.append(box)}
  box.replaceChildren();const e=document.createElement('div');e.className='toast';e.textContent=m+' ';
  const ms=Math.min(12000,Math.max(undo?7000:3000,2000+String(m).length*60));let w=0;const mulai=()=>{clearTimeout(w);w=setTimeout(()=>e.remove(),ms)};
  if(undo){const b=document.createElement('button');b.textContent='Urungkan';b.className='sm';b.onclick=()=>{clearTimeout(w);undo();e.remove()};e.append(b)}
  e.addEventListener('pointerenter',()=>clearTimeout(w));e.addEventListener('pointerleave',mulai);e.addEventListener('focusin',()=>clearTimeout(w));e.addEventListener('focusout',mulai);
  box.append(e);mulai()};
