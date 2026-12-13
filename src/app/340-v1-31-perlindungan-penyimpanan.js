/* ===== v1.31: PERLINDUNGAN PENYIMPANAN (navigator.storage.persist) =====
   Tanpa ini browser boleh menghapus IndexedDB otomatis saat memori perangkat penuh. Tanpa perubahan skema DB.
   PS.st: 'ya' | 'tidak' | 'apk' (aplikasi terpasang) | 'nohttps' | 'nodukung'. Kunci kv 'persistDicoba' = waktu permintaan otomatis terakhir. */
const PS={st:'?',kuota:null};
async function psCek(){
  try{
    if(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()){PS.st='apk';return PS.st}
    if(window.isSecureContext===false){PS.st='nohttps';return PS.st}
    if(!navigator.storage||!navigator.storage.persisted){PS.st='nodukung';return PS.st}
    PS.st=(await navigator.storage.persisted())?'ya':'tidak';
    if(navigator.storage.estimate){const e=await navigator.storage.estimate();PS.kuota={pakai:e.usage||0,total:e.quota||0}}
  }catch(_){PS.st='nodukung'}
  return PS.st}
async function psMinta(){
  try{
    if(await psCek()==='tidak')await navigator.storage.persist();
  }catch(_){}
  return psCek()}
async function psBoot(){
  try{
    if(await psCek()!=='tidak'||!S.siswa.length)return;
    const t=await DB.get('persistDicoba'),h=Date.now();
    if(t&&h-t<6048e5)return;
    await DB.set('persistDicoba',h);
    await psMinta();
    if(S.page==='setelan')psTampil();
  }catch(_){}}
async function psTampil(){
  const e=document.getElementById('psInfo');if(!e)return;
  await psCek();
  const e2=document.getElementById('psInfo'),b=document.getElementById('psBtn');if(!e2)return;
  const mb=n=>n>=1073741824?(n/1073741824).toFixed(1)+' GB':(n/1048576).toFixed(n>=1e7?0:1)+' MB';
  const T={
    ya:'Penyimpanan terlindungi: browser tidak akan menghapus data aplikasi otomatis saat memori penuh. Data tetap hilang bila Anda menghapus data situs atau browser, jadi tetap simpan cadangan.',
    tidak:'Penyimpanan belum dilindungi: browser boleh menghapus data aplikasi bila memori perangkat penuh. Ketuk Lindungi penyimpanan, dan tetap unduh cadangan secara berkala.',
    apk:'Aplikasi terpasang: data disimpan di penyimpanan aplikasi dan tidak dihapus otomatis oleh sistem. Data hilang bila aplikasi dihapus atau datanya dibersihkan, jadi tetap simpan cadangan.',
    nohttps:'Halaman ini dibuka tanpa HTTPS (mis. langsung dari berkas), sehingga perlindungan penyimpanan tidak tersedia. Buka lewat alamat HTTPS dan tetap simpan cadangan.',
    nodukung:'Browser ini tidak menyediakan perlindungan penyimpanan. Tetap unduh cadangan secara berkala.'};
  e2.textContent=(T[PS.st]||'')+(PS.kuota&&PS.kuota.total?` Terpakai ${mb(PS.kuota.pakai)} dari sekitar ${mb(PS.kuota.total)}.`:'');
  if(b){b.hidden=PS.st!=='tidak';
    b.onclick=async()=>{b.disabled=true;await psMinta();b.disabled=false;
      toast(PS.st==='ya'?'Penyimpanan kini terlindungi.':'Browser belum memberi izin. Coba lagi nanti, atau pasang aplikasi ke layar utama.');psTampil()}}}
