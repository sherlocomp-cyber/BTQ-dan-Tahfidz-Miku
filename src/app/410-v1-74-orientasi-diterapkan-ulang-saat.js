/* ===== v1.74: ORIENTASI diterapkan ulang saat aplikasi dibuka / kembali ke depan =====
   Kunci orientasi (dan layar penuh cadangannya) hilang setiap aplikasi ditutup atau halaman dimuat ulang, padahal pilihan Potret/Lanskap tersimpan.
   Sebelumnya oriTerap hanya jalan saat tombol di Pengaturan diketuk. Kini: coba kunci saat dibuka; bila peramban menolak tanpa sentuhan, ketukan pertama
   menerapkannya (layar penuh cadangan butuh gestur). Tanpa perubahan DB. Perlu dicek manual di perangkat nyata (APK/iQOO 15R). */
let ORI_ARM=false;
function oriPasang(){if(!ORI_T[TAMPIL.ori]||ORI_LOCK||ORI_ARM)return;ORI_ARM=true;
  const f=()=>{removeEventListener('pointerup',f,true);ORI_ARM=false;if(ORI_T[TAMPIL.ori]&&!ORI_LOCK)oriTerap(true)};addEventListener('pointerup',f,true)}
async function oriBuka(){if(!ORI_T[TAMPIL.ori])return;await oriTerap(false);oriPasang()}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')oriBuka()});
addEventListener('pageshow',e=>{if(e.persisted)oriBuka()});
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&ORI_FS){ORI_FS=false;ORI_LOCK=false}});
