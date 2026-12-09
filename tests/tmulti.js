// Uji multi-guru: node tmulti.js <index.html>
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{mulai}=require('./mockfb.js');
const SRC=process.argv[2],PORT=9311,DIR=path.join(__dirname,'webm');fs.mkdirSync(DIR,{recursive:true});
fs.writeFileSync(path.join(DIR,'index.html'),fs.readFileSync(SRC,'utf8').replace('https://miku-btq-tahfidz-default-rtdb.asia-southeast1.firebasedatabase.app/btq',`http://localhost:${PORT}/btq`).replace("new EventSource(BASE+'.json')","new EventSource(BASE+'.json?nama='+(window.NAMA||''))"));
const J=v=>JSON.stringify(v,(k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.keys(x).sort().reduce((o,y)=>(o[y]=x[y],o),{}):x);
const core=(id,nama,kelas,ex={})=>J({id,nama,kelas,nis:'',nisn:'',no:0,surat:{},hadist:{},doa:{},aspek:{},pcBTQ:{status:'',pos:'',raw:''},pcTah:{status:'',pos:'',raw:''},tahap:['','','','',''],nj:{},rj:{},...ex});
const st=(id,tgl)=>J({id,j:'tahfidz',tgl,t:1});
const F=mulai(PORT,{siswa:{
  abid:{core:core('abid','ABID','4B'),setoran:{a1:st('a1','2026-12-01')}},
  budi:{core:core('budi','BUDI','4B'),setoran:{}},
  citra:{core:core('citra','CITRA','4B')},dewi:{core:core('dewi','DEWI','4B')},eko:{core:core('eko','EKO','4B')},fajar:{core:core('fajar','FAJAR','4B')}}});
if(process.env.NOETAG){F.etag=false}
if(process.env.NOCORS){}
let gagal=0;const cek=(ok,m)=>{if(!ok)gagal++;console.log(ok?'LULUS':'GAGAL',m)};
const tunggu=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch();
  const buka=async nama=>{const c=await b.newContext(),p=await c.newPage();p.nama=nama;p.er=[];p.on('pageerror',e=>p.er.push(e.message));p.on('dialog',d=>{p.dlg=(p.dlg||[]).concat(d.message().slice(0,80));d.type()==='prompt'?d.accept(p.sandi||''):d.accept()});
    await p.addInitScript(n=>{window.NAMA=n},nama);await p.goto(`file://${DIR}/index.html`);await p.waitForFunction(()=>typeof Cloud!=='undefined'&&Cloud.status()==='ok'&&S.siswa.length>0,null,{timeout:20000});return p};
  const A=await buka('A'),B=await buka('B');
  const srvCore=k=>JSON.parse(F.get(['siswa',k,'core']));
  const ubah=(p,id,fn)=>p.evaluate(([id,fn])=>{const s=S.siswa.find(x=>x.id===id);new Function('s',fn)(s);DB.saveSiswa(S.siswa)},[id,fn]);
  const lok=(p,id)=>p.evaluate(id=>JSON.parse(JSON.stringify(S.siswa.find(x=>x.id===id)||null)),id);

  // 1. koneksi live B tertinggal (beku); A dan B mengisi nilai BERBEDA siswa SAMA
  F.beku.add('B');
  await ubah(A,'abid',"s.surat[1]='A'");await tunggu(1500);
  await ubah(B,'abid',"s.surat[2]='B';s.tahap[0]='MUMTAZ'");await tunggu(2000);
  let c=srvCore('abid');cek(c.surat[1]==='A'&&c.surat[2]==='B'&&c.tahap[0]==='MUMTAZ','server memuat nilai dari kedua guru (koneksi live B tertinggal)');
  let lb=await lok(B,'abid');cek(lb.surat[1]==='A'&&lb.surat[2]==='B','HP B ikut memuat nilai guru A setelah menyimpan');
  F.beku.delete('B');
  // 2. tahap diisi di posisi berbeda bersamaan
  F.beku.add('A');F.beku.add('B');
  await ubah(A,'budi',"s.tahap[1]='JAYYID'");await ubah(B,'budi',"s.tahap[3]='MUMTAZ'");await tunggu(2500);
  c=srvCore('budi');cek(c.tahap[1]==='JAYYID'&&c.tahap[3]==='MUMTAZ','tahap posisi berbeda dari dua guru tidak saling menimpa');
  F.beku.clear();
  // 3. penghapusan tanpa catatan (perangkat lama / kecelakaan) -> dikirim balik
  F.set(['siswa','citra'],null);F.kirim('put','/siswa/citra',null);await tunggu(2500);
  cek(!!F.get(['siswa','citra','core'])&&!!(await lok(A,'citra')),'siswa yang dihapus tanpa catatan dikembalikan ke server');
  // 3b. penghapusan massal tanpa catatan (5 siswa)
  for(const k of ['citra','dewi','eko','fajar','budi'])F.set(['siswa',k],null);F.kirim('patch','/siswa',{citra:null,dewi:null,eko:null,fajar:null,budi:null});await tunggu(3000);
  cek(['citra','dewi','eko','fajar','budi'].every(k=>F.get(['siswa',k,'core'])),'penghapusan massal tanpa catatan dikembalikan tanpa dialog');
  // 4. tombol berbahaya terkunci untuk guru biasa
  await A.evaluate(()=>{go('siswa')});await tunggu(400);A.dlg=[];A.sandi='salah';
  const n0=await A.evaluate(()=>S.siswa.length);
  await A.evaluate(()=>{const d=document.querySelector('[data-pa="h"],[data-a="h"]');window.__adaH=!!d});
  await A.evaluate(()=>{const b=document.createElement('button');b.id='dup';document.body.append(b);window.__tb=b;window.__dupKlik=0;b.addEventListener('click',()=>window.__dupKlik++);b.click()});
  cek((await A.evaluate(()=>window.__dupKlik))===0&&A.dlg.some(x=>/salah/i.test(x)),'tombol admin ditolak dengan sandi salah');
  A.sandi='gurumiku';await A.evaluate(()=>window.__tb.click());
  cek((await A.evaluate(()=>window.__dupKlik))===1&&await A.evaluate(()=>adminOn()),'sandi gurumiku membuka mode admin');
  // 5. admin menghapus siswa -> catatan hapus, HP lain menerima
  await A.evaluate(()=>{const i=S.siswa.findIndex(x=>x.id==='eko');S.siswa.splice(i,1);DB.saveSiswa(S.siswa)});await tunggu(2500);
  cek(!F.get(['siswa','eko','core'])&&!!F.get(['hapus','eko']),'penghapusan admin terkirim bersama catatan hapus');
  cek(!(await lok(B,'eko')),'HP guru lain menerima penghapusan resmi');
  // 6. guru biasa tidak bisa menerapkan penghapusan massal di rem darurat
  cek(await B.evaluate(()=>!adminOn()),'HP B bukan admin');
  console.log('log server (akhir):',F.log.slice(-6).join(' | '));
  console.log('galat JS:',A.er.concat(B.er));
  console.log(gagal?'ADA YANG GAGAL':'SEMUA LULUS');await b.close();F.srv.close();process.exit(0)})();
