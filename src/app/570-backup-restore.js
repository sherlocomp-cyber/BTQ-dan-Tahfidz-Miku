/* ===== BACKUP / RESTORE ===== */
function backup(){
  const d={app:'btq-tahfidz',versi:VERSI,tanggal:new Date().toISOString(),pengaturan:S.set,siswa:S.siswa};
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(d)],{type:'application/json'}));
  a.download=`cadangan-btq-tahfidz-${d.tanggal.slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);toast('Cadangan diunduh.');S.cad=new Date().toISOString();DB.set('cadanganTerakhir',S.cad);if(S.page==='dashboard')render()}
async function restore(e){const f=e.target.files[0];e.target.value='';if(!f)return;
  try{const d=JSON.parse(await f.text());
    if(d.app!=='btq-tahfidz'||!Array.isArray(d.siswa))throw 0;
    if(!confirm(`Pulihkan cadangan (${d.siswa.length} siswa)? Data saat ini akan diganti, termasuk data bersama di server untuk semua guru.`))return;
    if(d.siswa.length<S.siswa.length&&(prompt(`Cadangan ini berisi LEBIH SEDIKIT siswa (${d.siswa.length}) daripada data sekarang (${S.siswa.length}). Siswa yang tidak ada di cadangan akan dihapus untuk semua guru (salinan pengaman dibuat dulu).\n\nKetik PULIHKAN untuk melanjutkan.`)||'').trim().toUpperCase()!=='PULIHKAN')return toast('Dibatalkan. Data tidak diubah.');
    try{await DB.set('cadanganSebelumPulih',{tgl:new Date().toISOString(),pengaturan:klsKlon(S.set),siswa:klsKlon(S.siswa)})}catch(_){return toast('Cadangan pengaman gagal dibuat; pemulihan dibatalkan.')}
    try{Cloud.sampah('semua siswa sebelum Pulihkan dari cadangan JSON',S.siswa)}catch(_){}
    await DB.clear();S.set={...DEFAULT,...d.pengaturan};S.siswa=d.siswa;migrasi();await kelasInit();
    await DB.set('pengaturan',S.set);if(S.cad)await DB.set('cadanganTerakhir',S.cad);for(const s of S.siswa)await DB.put(s);
    theme(S.set.tema);toast('Data berhasil dipulihkan.');render()
  }catch(_){toast('File bukan cadangan BTQ–Tahfidz yang valid.')}}
