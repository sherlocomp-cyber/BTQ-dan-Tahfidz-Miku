// Uji multi-guru: node tlintas.js <index.html>
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{mulai}=require('./mockfb.js');
const SRC=process.argv[2],PORT=9311,DIR=path.join(__dirname,'webm');fs.mkdirSync(DIR,{recursive:true});
fs.writeFileSync(path.join(DIR,'index.html'),fs.readFileSync(SRC,'utf8').replace('https://miku-btq-tahfidz-default-rtdb.asia-southeast1.firebasedatabase.app/btq',`http://localhost:${PORT}/btq`).replace("new EventSource(BASE+'.json')","new EventSource(BASE+'.json?nama='+(window.NAMA||''))"));
const J2=v=>JSON.stringify(v);
const core=(id,nama,kelas,ex={})=>J2({id,nama,kelas,nis:'',nisn:'',no:0,surat:{},hadist:{},doa:{},aspek:{},pcBTQ:{status:'',pos:'',raw:''},pcTah:{status:'',pos:'',raw:''},tahap:['','','','',''],nj:{},...ex});
const F=mulai(PORT,{siswa:{
  tia:{core:core('tia','TIARA PUTRI','3A',{surat:{1:'A',2:'B',3:'C'}})},
  tib:{core:core('tib','Tiara  Putri','3B',{surat:{4:'D'}})},
  ra:{core:core('ra','RAFI','5A')},rb:{core:core('rb','RAFI','5B',{surat:{1:'X'}})},
  bd:{core:core('bd','BUDI SANTOSO','2A',{nisn:'0000000000'})},be:{core:core('be','BUDI HARTONO','2B',{nisn:'0000000000'})},
  lm:{core:core('lm','SITI','1A')},ln:{core:core('ln','SITI','4A')}}});
let gagal=0;const cek=(ok,m)=>{if(!ok)gagal++;console.log(ok?'LULUS':'GAGAL',m)};const tunggu=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch();
  const buka=async nama=>{const c=await b.newContext(),p=await c.newPage();p.er=[];p.on('pageerror',e=>p.er.push(e.message));p.on('dialog',d=>{d.type()==='prompt'?d.accept('gurumiku'):d.accept()});
    await p.addInitScript(n=>{window.NAMA=n},nama);await p.goto(`file://${DIR}/index.html`);await p.waitForFunction(()=>typeof Cloud!=='undefined'&&Cloud.status()==='ok'&&S.siswa.length>=8,null,{timeout:20000});return p};
  const A=await buka('A'),B=await buka('B');
  const G=await A.evaluate(()=>gdSemua().map(g=>({n:g.L[0].nama,k:g.L.map(s=>s.id).join(','),l:!!g.lintas,u:g.L[0].id})));
  const g=n=>G.find(x=>x.k.split(',').includes(n));
  cek(g('tia')&&g('tia').k.split(',').sort().join()==='tia,tib'&&g('tia').u==='tia','Tiara 3A/3B terdeteksi, utama = data terbanyak (3A)');
  cek(g('ra')&&g('ra').u==='rb','Rafi 5A/5B terdeteksi, utama = 5B (punya nilai)');
  cek(!g('bd')&&!g('be'),'NISN pengisi 0000000000 dan nama beda TIDAK dianggap ganda');
  cek(g('lm')&&g('lm').k.split(',').length===2,'nama sama beda tingkat (1A/4A) terdeteksi tetapi harus dicentang manual');
  const cent=await A.evaluate(async()=>{gdDialog();await new Promise(r=>setTimeout(r,200));const r=[...document.querySelectorAll('[data-g]')].map(x=>({t:x.closest('label').textContent.slice(0,60),c:x.checked}));document.querySelector('dialog').close();return r});
  cek(cent.find(x=>/TIARA/i.test(x.t)).c===true&&cent.find(x=>/SITI/.test(x.t)).c===false,'dialog: 3A/3B dicentang otomatis, 1A/4A tidak');
  // gabung Tiara dan Rafi lewat gdJalankan (confirm auto-OK)
  await A.evaluate(async()=>{const G=gdSemua().filter(g=>/TIARA|RAFI/i.test(g.L[0].nama));await gdJalankan(G)});await tunggu(3000);
  const t=await A.evaluate(()=>JSON.parse(JSON.stringify(S.siswa.filter(s=>/TIARA|RAFI/i.test(s.nama)))));
  const ti=t.find(s=>/TIARA/i.test(s.nama));
  cek(t.length===2&&ti.kelas==='3A'&&ti.surat[1]==='A'&&ti.surat[4]==='D','Tiara: 1 data di 3A, nilai kedua catatan utuh (surat 1-3 dan 4)');
  // v1.113: pemulihan otomatis (dijalankan tiap aplikasi dibuka) TIDAK boleh mengembalikan siswa yang digabung lintas kelas
  const pg=await A.evaluate(async()=>{const n=await Cloud.pulihGabung();return {n,j:S.siswa.filter(s=>/TIARA|RAFI/i.test(s.nama)).map(s=>s.id+':'+s.kelas).sort().join()}});
  cek(pg.j.split(',').length===2,'pulihGabung tidak mengembalikan siswa yang digabung lintas kelas: '+pg.j);
  cek(t.find(s=>/RAFI/.test(s.nama)).kelas==='5B','Rafi dipertahankan di 5B');
  await tunggu(1500);
  const sv=await B.evaluate(()=>S.siswa.filter(s=>/TIARA|RAFI/i.test(s.nama)).length);
  cek(sv===2,'HP B menerima hasil gabung (tidak ada ganda lagi)');
  cek(F.get(['siswa','tib','core'])==null&&F.get(['siswa','ra','core'])==null,'siswa ganda dihapus dari server bersama catatan gabung: '+!!F.get(['gabung','tib']));
  // data ganda dikirim balik perangkat lama -> digabung ulang, tidak dibatalkan
  await B.evaluate(async()=>{S.siswa.push({id:'tib',nama:'Tiara Putri',kelas:'3B',nis:'',nisn:'',no:0,surat:{9:'Z'},hadist:{},doa:{},aspek:{},pcBTQ:{status:'',pos:'',raw:''},pcTah:{status:'',pos:'',raw:''},tahap:['','','','',''],nj:{}});S.set.gabung=S.set.gabung||{};gdNisan();await DB.saveSiswa(S.siswa)});
  const t2=await B.evaluate(()=>({n:S.siswa.filter(s=>/TIARA/i.test(s.nama)).length,z:(S.siswa.find(s=>/TIARA/i.test(s.nama))||{}).surat}));
  cek(t2.n===1&&t2.z&&t2.z[9]==='Z','data ganda yang muncul lagi digabung ulang lintas kelas, nilai barunya ikut');
  // pemulihan nilai hilang dari cadangan lokal
  const r=await A.evaluate(async()=>{const base={nis:'',nisn:'',no:0,hadist:{},doa:{},aspek:{},tahap:['','','','',''],nj:{}};
    await DB.set('snapHarian',[{tgl:'2026-12-08',t:1,siswa:[{...base,id:'old1',nama:'Tiara Putri',kelas:'3B',surat:{11:'Q'}},{...base,id:'old2',nama:'SITI',kelas:'2A',surat:{5:'W'}}]}]);
    const r0=await snPulihkan(false);await snPulihkan(true);const ti=S.siswa.find(s=>/TIARA/i.test(s.nama)),si=S.siswa.filter(s=>s.nama==='SITI');return {r0,t11:ti.surat[11],siti:si.map(x=>x.surat&&x.surat[5]||'')}});
  cek(r.r0.n>=1&&r.r0.nama.some(x=>/TIARA/i.test(x)),'pemulihan: nilai Tiara dari cadangan lama (kelas 3B) terisi ke catatan gabungan');
  cek(r.t11==='Q','pemulihan: nilai benar-benar terisi');
  cek(r.siti.every(x=>x===''),'pemulihan: SITI kelas 2A tidak mengisi dua SITI di kelas lain (nama ganda ambigu)');
  console.log('galat JS:',A.er.concat(B.er));console.log(gagal?'ADA YANG GAGAL':'SEMUA LULUS');await b.close();F.srv.close();process.exit(0)})();
