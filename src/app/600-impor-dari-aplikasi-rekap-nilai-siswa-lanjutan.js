function juzDari(n,a){let j=1;JS.forEach((x,i)=>{if(x[0]<n||(x[0]===n&&x[1]<=a))j=i+1});return j}
function konvRekap(r,j,k){
  const e={id:newId(),t:Date.parse(r.tanggal+'T00:00:00')+k,j,tgl:r.tanggal,ket:String(r.keterangan||'').trim(),bm:'',status:'Bertambah'};
  if(j==='tahfidz'&&r.mode==='tahap'){e.tahap=String(r.tahap);e.selesai=!!r.selesai}
  else if(j==='btq'&&r.mode==='iqra'){e.bm='iqra';e.iqra=+r.iqra;e.hal=+r.halaman;e.baris=+(/(\d+)\s*$/.exec(String(r.baris))||[0,1])[1];e.tamat=false}
  else{const n=+r.surahNo,sel=!!r.selesai,ay=r.ayat?+r.ayat:(sel?NS[n-1]:1);Object.assign(e,{juz:juzDari(n,ay),surat:n,ayat:ay,selesai:sel});if(j==='btq')e.bm='quran'}
  if(j==='tahfidz')e.status=r.status==='tidak'?'Mengulang':'Bertambah';
  e.maju=e.status==='Bertambah';e.harus=!!r.harusSetor;e.pos=posTeks(e);return e}
function impRekap(db,asal){
  if(!db||!Array.isArray(db.kelasList))return toast('File bukan cadangan aplikasi Rekap Nilai.');
  const ids=db.kelasList.map(k=>String(k.id)),pun=id=>(db.tahfidz||[]).concat(db.btq||[]).filter(r=>r.kelasId===id).length;
  let kid=ids.slice().sort((a,b)=>pun(b)-pun(a))[0];
  if(ids.length>1){const v=(prompt('Impor kelas apa? Pilihan: '+ids.join(', '),kid)||'').trim().toUpperCase();kid=ids.find(x=>x.toUpperCase()===v);if(!kid)return toast('Kelas tidak dikenali.')}
  const kl=db.kelasList.find(k=>String(k.id)===kid),T=(db.tahfidz||[]).filter(r=>r.kelasId===kid),B=(db.btq||[]).filter(r=>r.kelasId===kid);
  const names=[...(kl.siswa||[]).map(x=>x.nama),...((db.tahfidzSiswa||{})[kid]||[]),...((db.btqSiswa||{})[kid]||[]),...T.map(r=>r.siswa),...B.map(r=>r.siswa)].map(nm).filter(Boolean);
  const baru=[...new Map(names.map(n=>[gdKunci(n),n])).values()].filter(n=>!S.ks.some(s=>gdKunci(s.nama)===gdKunci(n)));
  if(!confirm(`Impor kelas ${kid} dari ${asal}?\n• ${baru.length} siswa baru\n• ${T.length} setoran tahfidz\n• ${B.length} setoran BTQ\nData yang sudah ada tidak dihapus; setoran yang sama dilewati.\n• Kelompok tahfidz/BTQ diisi dari daftar siswa Rekap Nilai (daftar itu = kelompok 1, sisanya kelompok 2), hanya untuk siswa yang belum punya kelompok.`))return;
  baru.forEach(n=>S.siswa.push(Object.assign(blank(),{nama:n})));
  let nt=0,nb=0,nh=0;
  [[T,'tahfidz'],[B,'btq']].forEach(([A,j])=>A.forEach((r,k)=>{const s=S.ks.find(x=>gdKunci(x.nama)===gdKunci(r.siswa));if(!s)return;
    const e=konvRekap(r,j,k);s.setoran||(s.setoran=[]);
    {const dp=s.setoran.find(x=>x.j===j&&x.tgl===e.tgl&&x.pos===e.pos&&x.ket===e.ket);if(dp){if(e.harus&&!dp.harus){dp.harus=true;nh++}return}}
    s.setoran.push(e);j==='tahfidz'?nt++:nb++}));
  S.ks.forEach(s=>{applyPc(s,'tahfidz');applyPc(s,'btq')});
  migrasi();const ng=klpImpor(db,kid,kl);if(!S.set.kode)S.set.kode=String(kid);persist();render();toast(`Diimpor: ${baru.length} siswa, ${nt} setoran tahfidz, ${nb} setoran BTQ${ng?`; ${ng} penempatan kelompok`:''}${nh?`; ${nh} tanda harus setor diperbarui`:''}.`)}
function bindRekap(){$('#impRk').onclick=()=>$('#impRkIn').click();
  $('#impRkIn').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let d;
    try{d=JSON.parse(await f.text())}catch(_){return toast('File tidak dapat dibaca. Pilih file cadangan .json dari aplikasi Rekap Nilai.')}
    impRekap(d,f.name)};}
