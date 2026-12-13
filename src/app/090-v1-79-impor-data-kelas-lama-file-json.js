/* ===== v1.79: IMPOR DATA KELAS LAMA. File .json (app 'btq-tahfidz-kelas-lama') disusun di luar aplikasi dari leger tahun lalu; tiap siswa sudah ditentukan kelas barunya (atau 'LULUS' + tahun lulus).
   Aturan: digabung per NAMA (nm). Siswa yang sudah ada TIDAK dipindah dan hanya diisi bagian yang masih kosong (NIS, NISN, nilai, pencapaian, tahapan); siswa baru dibuat di kelas tujuan.
   Aman diulang (idempoten). Cadangan kv 'cadanganSebelumImporKelasLama' dibuat dulu. Data siswa tidak ikut di repo (hanya kode ini). ===== */
function klIsi(s,x){let n=0;
  ['nis','nisn'].forEach(k=>{if(!s[k]&&x[k]){s[k]=String(x[k]);n++}});
  ['surat','hadist','doa','aspek'].forEach(f=>{const o=s[f]||(s[f]={});Object.keys(x[f]||{}).forEach(k=>{if(!o[k]&&x[f][k]){o[k]=x[f][k];n++}})});
  ['pcBTQ','pcTah'].forEach(f=>{const a=s[f]||(s[f]={status:'',pos:'',raw:''}),b=x[f];if(b&&(b.raw||b.status)&&!(a.raw||a.status)){Object.assign(a,{status:b.status||'',pos:b.pos||'',raw:b.raw||''});n++}});
  const th=s.tahap||(s.tahap=['','','','','']);(x.tahap||[]).forEach((v,i)=>{if(v&&!th[i]){th[i]=v;n++}});
  const nj=s.nj||(s.nj={});Object.keys(x.nj||{}).forEach(j=>{const o=nj[j]||(nj[j]={}),w=x.nj[j]||{};Object.keys(w).forEach(k=>{if(!o[k]&&w[k]){o[k]=w[k];n++}})});
  Object.keys(x.rj||{}).forEach(j=>{const r=rjGet(s,j),w=x.rj[j]||{};
    Object.keys(w.aspek||{}).forEach(k=>{if(!r.aspek[k]&&w.aspek[k]){r.aspek[k]=w.aspek[k];n++}});
    ['pcBTQ','pcTah'].forEach(f=>{const b=w[f],a=r[f];if(b&&(b.raw||b.status)&&!(a.raw||a.status)){Object.assign(a,{status:b.status||'',pos:b.pos||'',raw:b.raw||''});n++}});
    (w.tahap||[]).forEach((v,i)=>{if(v&&!r.tahap[i]){r.tahap[i]=v;n++}})});
  if(x.kelasLama&&!s.kelasLama)s.kelasLama=x.kelasLama;return n}
const klKunci=n=>gdKunci(nm(n)); /* v1.105: kunci pencocokan nama impor = kunci detektor ganda (titik, tanda hubung, aksen diabaikan) */
function klRencana(d,siswa){const idx=new Map();siswa.forEach(s=>idx.set(klKunci(s.nama),s));
  const baru=[],ada=[],lewat=[];
  (d.siswa||[]).forEach(x=>{if(!x||!nm(x.nama)||!(klsOk(x.kelas)||x.kelas==='LULUS')){lewat.push(x);return}
    const k=klKunci(x.nama),s=idx.get(k);if(s)ada.push([s,x]);else{baru.push(x);idx.set(k,{nama:k})}});
  return {baru,ada,lewat}}
async function klImpor(e){const f=e.target.files[0];e.target.value='';if(!f)return;let d;
  try{d=JSON.parse(await f.text());if(d.app!=='btq-tahfidz-kelas-lama'||!Array.isArray(d.siswa))throw 0}catch(_){return toast('File bukan data kelas lama BTQ–Tahfidz (.json).')}
  return klProses(d,f.name,'')}
async function klProses(d,nmFile,info){
  const R=klRencana(d,S.siswa);if(!R.baru.length&&!R.ada.length)return toast('Tidak ada siswa yang bisa diimpor dari file ini.');
  const per={};R.baru.forEach(x=>{const k=x.kelas==='LULUS'?'Alumni '+(x.lulus||''):'Kelas '+x.kelas;per[k]=(per[k]||0)+1});
  const rin=Object.keys(per).sort().map(k=>'• '+k+': '+per[k]+' siswa baru').join('\n');
  if(!confirm(`Impor data kelas lama dari "${nmFile}"?\n\n${rin||'• tidak ada siswa baru'}\n• ${R.ada.length} siswa sudah ada di aplikasi: tidak dipindah, hanya melengkapi isian yang masih kosong (NIS, NISN, nilai Juz 30, nilai surat Juz 29–27 dan paket Juz 26-1-2, aspek, pencapaian).${info?'\n\n'+info:''}\n\nSiswa yang sudah ada tidak dihapus atau ditimpa. Cadangan otomatis dibuat dulu.`))return;
  try{await DB.set('cadanganSebelumImporKelasLama',{tgl:new Date().toISOString(),siswa:klsKlon(S.siswa)})}catch(_){return toast('Cadangan gagal dibuat; impor dibatalkan.')}
  const idx=new Map();S.siswa.forEach(s=>idx.set(klKunci(s.nama),s));let nb=0,nl=0,ni=0;
  (d.siswa||[]).forEach(x=>{if(!x||!nm(x.nama)||!(klsOk(x.kelas)||x.kelas==='LULUS'))return;const k=klKunci(x.nama);let s=idx.get(k);
    if(s){ni+=klIsi(s,x)?1:0;return}
    s=Object.assign(blank(),{kelas:x.kelas,nama:nm(x.nama)});if(x.kelas==='LULUS')s.lulus=x.lulus||d.tahunLama||'';klIsi(s,x);S.siswa.push(s);idx.set(k,s);x.kelas==='LULUS'?nl++:nb++});
  migrasi();persist();render();toast(`Diimpor: ${nb} siswa kelas, ${nl} alumni; ${ni} siswa lama dilengkapi.`)}
