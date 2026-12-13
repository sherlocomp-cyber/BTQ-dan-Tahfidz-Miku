/* ===== v1.69: Rapor di HP: "Lihat penuh" (lapisan layar penuh, bisa digulir dan diperbesar; tidak menyentuh rapor/cetak) ===== */
function rpFullTutup(){const d=$('#rpFull');if(d)d.remove();document.body.classList.remove('rfo')}
function rpFull(){const s=S.ks[S.rp];if(!s)return;rpFullTutup();
  const d=document.createElement('div');d.id='rpFull';d.setAttribute('role','dialog');d.setAttribute('aria-label','Pratinjau rapor penuh');
  d.innerHTML=`<div class="rfb"><b>${esc(s.nama)}</b><span class="rfg"><button class="sm" data-z="-1" aria-label="Perkecil">−</button><button class="sm" data-z="1" aria-label="Perbesar">+</button><button class="sm" data-z="0">Pas lebar</button><button class="sm" id="rfx">Tutup</button></span></div><div class="rfs"><div class="rfw" id="rfw"><div id="rfp"></div></div></div>`;
  document.body.append(d);document.body.classList.add('rfo');
  const p=$('#rfp'),w=$('#rfw'),fit=Math.max(.3,Math.min(1,(innerWidth-16)/793.7)),Z=[fit,.6,.8,1,1.25,1.5].filter((x,i,a)=>i===0||x>a[0]+.05).sort((a,b)=>a-b);let zi=Z.findIndex(x=>x>=.8);if(zi<0)zi=Z.length-1;
  p.innerHTML=rapJ(s,S.rjuz||30);fitText(p);
  const ap=()=>{const k=Z[zi];p.style.cssText=`transform:scale(${k});transform-origin:0 0;width:793.7px`;w.style.width=793.7*k+'px';w.style.height=1122.5*k+'px'};ap();
  d.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='rfx')return rpFullTutup();if(b.dataset.z===undefined)return;const z=+b.dataset.z;zi=z===0?0:Math.max(0,Math.min(Z.length-1,zi+z));ap()};
  const x=$('#rfx');if(x)x.focus()}
if(!window.__rpfBind){window.__rpfBind=1;document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#rpFull'))rpFullTutup()});window.addEventListener('hashchange',rpFullTutup)}
