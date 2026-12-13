/* ===== v1.88 (UI/UX Tahap 5): di HP (<=480 px) tombol tema aktif membuka daftar bernama (menggantikan pemutar yang berganti tema tiap ketukan). Esc / ketuk di luar menutup; panah atas-bawah berpindah. ===== */
{const tb=document.getElementById('themes');if(tb){
 const NM={terang:'Terang',biru:'Biru gelap',gelap:'Gelap',angkasa:'Angkasa',dunia:'Dunia'},mq=matchMedia('(max-width:480px)');let m=null;
 const aktif=()=>tb.querySelector('button.on');
 const ap=()=>tb.querySelectorAll('button').forEach(b=>{if(mq.matches)b.setAttribute('aria-haspopup','menu');else{b.removeAttribute('aria-haspopup');b.removeAttribute('aria-expanded')}});
 const tutup=(fokus)=>{if(!m)return;m.remove();m=null;const a=aktif();if(a){a.setAttribute('aria-expanded','false');if(fokus)a.focus()}};
 const buka=()=>{const a=aktif();if(!a)return;m=document.createElement('div');m.id='themeMenu';m.setAttribute('role','menu');m.setAttribute('aria-label','Pilih tema');
  Object.keys(NM).forEach(k=>{const src=tb.querySelector('[data-t="'+k+'"]');if(!src)return;const b=document.createElement('button');b.type='button';b.setAttribute('role','menuitemradio');b.setAttribute('aria-checked',String(k===a.dataset.t));
   const sv=src.querySelector('svg');if(sv)b.append(sv.cloneNode(true));const s=document.createElement('span');s.textContent=NM[k];b.append(s);
   b.onclick=()=>{theme(k);saved();tutup(true)};m.append(b)});
  document.body.append(m);const r=tb.getBoundingClientRect();m.style.top=Math.round(r.bottom+8)+'px';m.style.right='12px';a.setAttribute('aria-expanded','true');
  (m.querySelector('[aria-checked=true]')||m.firstChild).focus()};
 ap();(mq.addEventListener?mq.addEventListener('change',ap):mq.addListener(ap));
 tb.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!mq.matches||!b.classList.contains('on'))return;e.stopImmediatePropagation();m?tutup(true):buka()},true);
 document.addEventListener('click',e=>{if(m&&!m.contains(e.target)&&!tb.contains(e.target))tutup(false)});
 document.addEventListener('keydown',e=>{if(!m)return;if(e.key==='Escape'){e.preventDefault();tutup(true)}
  else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const o=[...m.querySelectorAll('button')],i=o.indexOf(document.activeElement);o[(i+(e.key==='ArrowDown'?1:-1)+o.length)%o.length].focus()}});
}}
