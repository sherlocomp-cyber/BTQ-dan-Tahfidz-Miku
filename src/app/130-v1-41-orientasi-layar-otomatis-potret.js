/* ===== v1.41: ORIENTASI LAYAR: Otomatis/Potret/Lanskap (per perangkat, ikut btqTampil). Screen Orientation API:
   Android Chrome mengunci tanpa layar penuh bila aplikasi terpasang (standalone); di tab biasa perlu layar penuh.
   iPhone/iPad (Safari) tidak mendukung kunci: hanya menampilkan petunjuk. ===== */
let ORI_MSG='',ORI_FS=false,ORI_LOCK=false;const ORI_T={potret:'portrait',lanskap:'landscape'};
const oriHP=()=>{try{return matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600}catch(_){return false}};
function oriNote(m){ORI_MSG=m||'';const e=document.getElementById('oriNote');if(e)e.textContent=ORI_MSG}
async function oriTerap(gest){const o=TAMPIL.ori,so=window.screen&&screen.orientation,md=ORI_T[o];ORI_LOCK=false;
  /* v1.76: di APK kunci dipasang oleh Android langsung (PrintHelper.setOrientation), tanpa ketukan/layar penuh. APK lama tanpa metode ini jatuh ke jalur web di bawah. */
  if(window.oriNatif&&(md||gest)){try{await window.oriNatif(md||'auto');if(md){ORI_LOCK=true;if(gest)oriNote('Orientasi terkunci: '+o+'.')}else if(gest)oriNote('');return}catch(_){}}
  if(!md){if(!gest)return;if(so&&so.unlock){try{so.unlock()}catch(_){}}if(ORI_FS&&document.fullscreenElement){try{await document.exitFullscreen()}catch(_){}}ORI_FS=false;oriNote('');return}
  if(!so||!so.lock){if(gest)oriNote('Peramban ini tidak mendukung kunci orientasi (mis. iPhone/iPad). Putar perangkat secara manual.');return}
  try{await so.lock(md);ORI_LOCK=true;if(gest)oriNote('Orientasi terkunci: '+o+'.')}
  catch(_){if(gest&&!document.fullscreenElement&&document.documentElement.requestFullscreen){try{await document.documentElement.requestFullscreen();await so.lock(md);ORI_LOCK=true;ORI_FS=true;oriNote('Orientasi terkunci: '+o+' (layar penuh, karena peramban mewajibkannya). Pasang aplikasi ke layar utama agar tidak perlu layar penuh.');return}catch(_){try{if(document.fullscreenElement)await document.exitFullscreen()}catch(_){}}}
    if(gest)oriNote('Orientasi tidak bisa dikunci di sini. Pasang aplikasi ke layar utama lalu coba lagi, atau putar perangkat secara manual.')}}
