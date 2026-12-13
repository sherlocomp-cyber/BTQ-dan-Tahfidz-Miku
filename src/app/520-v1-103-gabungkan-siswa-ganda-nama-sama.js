/* ===== v1.103 GABUNGKAN SISWA GANDA (nama sama atau NIS/NISN sama dalam satu kelas).
   Satu siswa jadi "utama" (yang datanya paling banyak); data siswa ganda DITAMBAHKAN ke utama, tidak ada yang dibuang:
   - field kosong di utama diisi dari ganda (rekursif: surat, nj, rj, aspek, tahap, uj, tasmi, catat, kel, pc...);
   - setoran digabung (unik per id), catatan tidak setor (alasan) digabung (unik per tanggal+jenis);
   - bila dua-duanya berisi nilai berbeda, nilai utama dipakai dan perbedaannya dilaporkan.
   Pengaman: konfirmasi, cadangan kv 'cadanganGabungSiswa', salinan ke sampah server (Cloud.sampah), tombol Urungkan.
   Tanpa perubahan skema DB; bagian terlindungi tidak disentuh. ===== */
const GD_ID=['id','no','kelas','nama','nis','nisn'],GD_LIST={setoran:e=>e&&e.id!=null?'i'+e.id:'j'+JSON.stringify(e),alasan:e=>e&&e.tgl?'t'+e.tgl+'|'+e.j:'j'+JSON.stringify(e)};
const gdKos=v=>v==null||v===''||(Array.isArray(v)?v.every(gdKos):typeof v==='object'?Object.keys(v).every(k=>gdKos(v[k])):false);
const gdKlon=v=>v===undefined?v:JSON.parse(JSON.stringify(v));
const gdKunci=n=>String(n||'').normalize('NFKD').replace(/[̀-ͯ]/g,'').toUpperCase().replace(/[^A-Z0-9]+/g,' ').trim();
/* v1.106: NIS/NISN hanya dipakai sebagai tanda siswa ganda bila nomornya ASLI (>=5 angka, bukan 00000/-/0) DAN nama keduanya
   sama atau yang satu memuat yang lain (MUHAMMAD HABRI vs MUHAMMAD HABRI DHANURENDRA). Dulu NIS '-'/'0' atau NIS hasil salin ke bawah di Excel
   membuat banyak siswa BERBEDA dianggap satu orang lalu tergabung. */
const gdIdSah=v=>{v=String(v==null?'':v).trim();return /^\d{5,}$/.test(v)&&!/^(\d)\1+$/.test(v)?v:''};
function gdKembar(a,b){if(!a||!b||a===b||a.kelas!==b.kelas)return false;const x=gdKunci(a.nama),y=gdKunci(b.nama);if(x&&x===y)return true;if(!x||!y)return false;
  const sm=k=>{const u=gdIdSah(a[k]);return !!u&&u===gdIdSah(b[k])};if(!(sm('nis')||sm('nisn')))return false;
  const muat=(u,v)=>(' '+v+' ').includes(' '+u+' ');return muat(x,y)||muat(y,x)}
/* banyaknya isian (setoran dihitung lebih berat) untuk memilih siswa utama dan menandai "kosong" */
function gdSkor(s){let n=0;const hit=(v,k)=>{if(k==='kel'){if(v&&(+v.t||+v.b))n++;return}if(gdKos(v))return;if(Array.isArray(v)||typeof v==='object'){for(const x in v)hit(v[x]);return}n++};
  for(const k in s){if(GD_ID.includes(k))continue;if(k==='setoran'){n+=10*(s.setoran||[]).length;continue}hit(s[k],k)}return n}
/* kelompok siswa ganda per kelas (union-find atas nama yang dinormalkan, NIS, NISN) */
function gdCari(){const G=[],per={};S.siswa.forEach(s=>{if(klsSis(s.kelas))(per[s.kelas]||(per[s.kelas]=[])).push(s)});
  for(const k of Object.keys(per).sort((a,b)=>(b===S.set.kelasAktif)-(a===S.set.kelasAktif)||a.localeCompare(b))){const L=per[k],p=L.map((_,i)=>i),f=i=>p[i]===i?i:(p[i]=f(p[i]));
    for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)if(gdKembar(L[i],L[j]))p[f(j)]=f(i);
    const g={};L.forEach((s,i)=>(g[f(i)]||(g[f(i)]=[])).push(s));
    Object.values(g).filter(x=>x.length>1).forEach(x=>{x.sort((a,b)=>gdSkor(b)-gdSkor(a)||(b.nis?1:0)-(a.nis?1:0)||String(a.id).localeCompare(String(b.id)));G.push({kelas:k,L:x})})}
  return G}
/* v1.110: siswa SAMA yang tercatat di kelas BERBEDA (mis. 4A dan 4B). Nama sama setelah dinormalkan, atau NIS/NISN asli sama DAN nama yang satu
   memuat yang lain. Siswa utama = data terbanyak (gdSkor); kelasnya yang dipertahankan. Kelompok yang berisi duplikat satu kelas ikut di sini
   (gdSemua membuang kelompok satu-kelas yang anggotanya sudah ada di kelompok lintas, agar tidak digabung dua kali). */
function gdKembarLintas(a,b){if(!a||!b||a===b||a.kelas===b.kelas)return false;const x=gdKunci(a.nama),y=gdKunci(b.nama);if(!x||!y)return false;if(x===y)return true;
  const sm=k=>{const u=gdIdSah(a[k]);return !!u&&u===gdIdSah(b[k])};if(!(sm('nis')||sm('nisn')))return false;
  const muat=(u,v)=>(' '+v+' ').includes(' '+u+' ');return muat(x,y)||muat(y,x)}
function gdCariLintas(){const L=S.siswa.filter(s=>klsSis(s.kelas)),p=L.map((_,i)=>i),f=i=>p[i]===i?i:(p[i]=f(p[i]));
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)if(gdKembar(L[i],L[j])||gdKembarLintas(L[i],L[j]))p[f(j)]=f(i);
  const g={};L.forEach((s,i)=>(g[f(i)]||(g[f(i)]=[])).push(s));const G=[];
  Object.values(g).filter(x=>x.length>1&&new Set(x.map(s=>s.kelas)).size>1).forEach(x=>{x.sort((a,b)=>gdSkor(b)-gdSkor(a)||(b.nis?1:0)-(a.nis?1:0)||String(a.id).localeCompare(String(b.id)));G.push({kelas:x[0].kelas,L:x,lintas:true})});
  return G.sort((a,b)=>a.L[0].nama.localeCompare(b.L[0].nama))}
function gdSemua(){const li=gdCariLintas(),id=new Set(li.flatMap(g=>g.L.map(s=>s.id)));return gdCari().filter(g=>!g.L.some(s=>id.has(s.id))).concat(li)}
/* isi a dari b tanpa membuang apa pun; konflik dicatat di kf */
function gdIsi(a,b,path,kf){if(gdKos(b))return a;if(gdKos(a)&&!(path==='kel'))return gdKlon(b);
  if(GD_LIST[path]&&Array.isArray(a)&&Array.isArray(b)){const key=GD_LIST[path],o=a.slice(),ada=new Set(a.map(key));b.forEach(x=>{const q=key(x);if(!ada.has(q)){o.push(gdKlon(x));ada.add(q)}});return o}
  if(Array.isArray(a)&&Array.isArray(b)){const o=[];for(let i=0;i<Math.max(a.length,b.length);i++)o[i]=gdIsi(a[i],b[i],path+'.'+(i+1),kf);for(let i=0;i<o.length;i++)if(o[i]===undefined)o[i]='';return o}
  if(a&&b&&typeof a==='object'&&typeof b==='object'&&!Array.isArray(a)&&!Array.isArray(b)){const o={...a};for(const k in b){if(path==='kel'){if(!+o[k]&&+b[k])o[k]=b[k];else if(+o[k]&&+b[k]&&+o[k]!==+b[k])kf.push('kel.'+k);continue}o[k]=gdIsi(a[k],b[k],path?path+'.'+k:k,kf)}return o}
  if(JSON.stringify(a)!==JSON.stringify(b))kf.push(path);return a}
function gdGabung(P,D){const kf=[];
  for(const k in D){if(k==='id'||k==='no'||k==='kelas'||k==='nama')continue;P[k]=gdIsi(P[k],D[k],k,kf)}
  if(P.setoran)P.setoran.sort((a,b)=>a.tgl<b.tgl?-1:a.tgl>b.tgl?1:(a.t||0)-(b.t||0));
  ['tahfidz','btq'].forEach(j=>{if((D.setoran||[]).some(e=>e.j===j))try{if(P.pcTah&&P.pcBTQ)applyPc(P,j)}catch(_){}});
  return kf}
async function gdJalankan(G){if(!G.length)return;const pas=G.length,nh=G.reduce((a,g)=>a+g.L.length-1,0);
  const ns=G.reduce((a,g)=>a+g.L.slice(1).reduce((b,s)=>b+(s.setoran||[]).length,0),0);
  if(!confirm(`Gabungkan ${pas} nama ganda?\n\n${nh} data siswa ganda digabung ke siswa utamanya (${ns} setoran ikut dipindah). Nilai yang kosong di siswa utama diisi dari data ganda; tidak ada setoran atau nilai yang dibuang.`+'\n\nPenggabungan dicatat dan ikut tersinkron: bila data ganda muncul lagi dari perangkat lain, otomatis digabung ulang.'+'\n\nCadangan otomatis dibuat dan bisa diurungkan.'))return;
  const semua=G.flatMap(g=>g.L),asli=gdKlon(semua);
  try{await DB.set('cadanganGabungSiswa',{tgl:new Date().toISOString(),siswa:asli})}catch(_){return toast('Cadangan gagal dibuat; penggabungan dibatalkan.')}
  try{Cloud.sampah('siswa ganda sebelum digabung',asli)}catch(_){}
  const lap=[],buang=new Set();
  const gab0=gdKlon(S.set.gabung||{});S.set.gabung||(S.set.gabung={});
  G.forEach(g=>{const [P,...R]=g.L;P.nama=g.L.map(s=>s.nama).find(n=>n===nm(n))||nm(P.nama);R.forEach(D=>{const kf=gdGabung(P,D);buang.add(D.id);S.set.gabung[String(D.id).replace(/[.$#\[\]\/\s]/g,'_')]={ke:P.id,t:Date.now(),nama:P.nama,kelas:g.kelas};if(kf.length)lap.push(`${P.nama} (${g.kelas}): ${[...new Set(kf.map(x=>x.split('.').slice(0,2).join('.')))].slice(0,6).join(', ')}`)})});
  S.siswa=S.siswa.filter(s=>!buang.has(s.id));buang.forEach(id=>S.sel.delete(id));S.in.i=0;S.rp=0;if(typeof ST!=='undefined')ST.i=0;
  persist();DB.set('pengaturan',S.set);render();
  if(lap.length)alert('Penggabungan selesai.\n\nNilai berikut berisi beda di kedua data; yang dipakai nilai siswa utama (data ganda tersimpan di cadangan, bisa diurungkan):\n\n'+lap.join('\n'));
  toast(`${nh} data siswa ganda digabung.`,()=>{const ids=new Set(asli.map(s=>s.id));S.siswa=S.siswa.filter(s=>!ids.has(s.id)).concat(gdKlon(asli));S.set.gabung=gab0;persist();DB.set('pengaturan',S.set);render();toast('Penggabungan diurungkan.')})}
/* v1.104: siswa yang id-nya tercatat di S.set.gabung (tersinkron lewat jalur gabung/<id>) tetapi muncul lagi
   (dikirim balik perangkat lain yang belum tahu, pilihan "pertahankan" di rem darurat, pemulihan cadangan) digabung ulang ke tujuannya.
   Tanpa kehilangan data: memakai gdGabung yang sama. Dipanggil di akhir Cloud.rekon, setelah pulihkan, dan saat aplikasi dibuka. */
function gdNisan(){const N=S.set.gabung;if(!N||!S.siswa.length)return false;const kk=id=>String(id).replace(/[.$#\[\]\/\s]/g,'_');
  let ubah=false;for(let ulang=0;ulang<5;ulang++){let ada=false;
    for(const D of S.siswa.slice()){const n=N[kk(D.id)];if(!n||!n.ke)continue;
      let ke=n.ke,lompat=0;while(N[kk(ke)]&&N[kk(ke)].ke&&lompat++<10)ke=N[kk(ke)].ke;
      const P=S.siswa.find(s=>s.id===ke);if(!P||P===D)continue;
      if(!gdKembar(P,D)&&!gdKembarLintas(P,D)){gdLepas(P,D,kk(D.id));ubah=true;continue}
      gdGabung(P,D);S.siswa.splice(S.siswa.indexOf(D),1);try{S.sel.delete(D.id)}catch(_){}ada=ubah=true}
    if(!ada)break}
  try{if(gdNisanNama())ubah=true}catch(_){}
  if(ubah){try{urutAZ()}catch(_){}try{S.in.i=0;S.rp=0}catch(_){}}
  return ubah}
/* v1.106: penggabungan yang SALAH (dua siswa berbeda, tergabung karena NIS/NISN '-'/'0' di v1.103–v1.105). Bila siswa itu dikembalikan
   (Pengaturan › Cadangan & sampah › Kembalikan "siswa ganda sebelum digabung"), catatan gabungnya dihapus agar tidak digabung ulang, dan
   setoran miliknya yang ikut tersalin ke siswa utama dikeluarkan dari siswa utama (cocok per id setoran). */
function gdLepas(P,D,k){const N=S.set.gabung;if(N)delete N[k];
  const ids=new Set((D.setoran||[]).map(e=>e&&e.id).filter(Boolean));if(ids.size&&P.setoran)P.setoran=P.setoran.filter(e=>!(e&&ids.has(e.id)));
  ['tahfidz','btq'].forEach(j=>{try{if(P.pcTah&&P.pcBTQ)applyPc(P,j)}catch(_){}})}
/* v1.105: siswa ganda dengan ID BARU (hasil impor, input di perangkat lain) tidak dikenali lewat id. Catatan gabung menyimpan nama+kelas;
   bila di kelas itu muncul lagi kelompok siswa ganda yang namanya sama dengan catatan, digabung otomatis (gdGabung, tanpa data hilang)
   dan dicatat juga dengan id barunya. */
function gdNisanNama(){const N=S.set.gabung;if(!N)return false;const kn=new Set();
  for(const k in N){const n=N[k];if(n&&n.nama&&n.kelas)kn.add(n.kelas+'|'+gdKunci(n.nama))}
  if(!kn.size)return false;let ubah=false;
  for(const g of gdCari()){if(!g.L.some(s=>kn.has(s.kelas+'|'+gdKunci(s.nama))))continue;
    const [P,...R0]=g.L,R=R0.filter(D=>gdKunci(D.nama)===gdKunci(P.nama)&&kn.has(D.kelas+'|'+gdKunci(D.nama)));
    R.forEach(D=>{gdGabung(P,D);S.siswa.splice(S.siswa.indexOf(D),1);try{S.sel.delete(D.id)}catch(_){}
      N[String(D.id).replace(/[.$#\[\]\/\s]/g,'_')]={ke:P.id,t:Date.now(),nama:P.nama,kelas:g.kelas};ubah=true})}
  return ubah}
function gdDialog(){const G=gdSemua();if(!G.length)return toast('Tidak ada nama siswa ganda.');
  const ringkas=s=>{const st=(s.setoran||[]).length,sk=gdSkor(s)-10*st;return sk||st?`${st} setoran, ${sk} isian nilai`:'<b class="gdKos">kosong</b>'};
  const sama=g=>g.L.every(s=>gdKunci(s.nama)===gdKunci(g.L[0].nama))&&(!g.lintas||new Set(g.L.map(s=>klsT(s.kelas))).size===1);
  const d=document.createElement('dialog');
  d.innerHTML=`<form method="dialog" class="dlg gdDlg"><h3>Gabungkan siswa ganda</h3>
  <p class="mut">Nama sama (atau NIS/NISN sama) dalam satu kelas, atau tercatat di kelas berbeda (mis. 4A dan 4B). Kelompok beda kelas memakai kelas siswa utama. Data ganda digabung ke siswa <b>utama</b> (yang datanya paling banyak); setoran dan nilai tidak ada yang dibuang. Data ganda yang kosong cukup dihapus.</p>
  <div class="gdL">${G.map((g,i)=>`<label class="gdG"><input type="checkbox" data-g="${i}" ${sama(g)?'checked':''}><span><b>${esc(g.L[0].nama)}</b> <span class="mut">${g.lintas?'BEDA KELAS: '+[...new Set(g.L.map(s=>s.kelas))].join(' / ')+' → dipertahankan di '+esc(g.kelas):'Kelas '+esc(g.kelas)} · ${g.L.length} data</span>${sama(g)?'':' <b class="gdKos">'+(g.L.every(s=>gdKunci(s.nama)===gdKunci(g.L[0].nama))?'beda tingkat kelas, pastikan orangnya sama':'nama berbeda, pastikan orangnya sama')+'</b>'}
  ${g.L.map((s,j)=>`<small>${j?'↳ digabung':'★ utama'}: ${esc(s.nama)} · kelas ${esc(s.kelas)}${s.nis?' · NIS '+esc(s.nis):''} · ${ringkas(s)}</small>`).join('')}</span></label>`).join('')}</div>
  <div class="row"><button class="btn" value="ok">Gabungkan yang dicentang</button><button class="btn ghost" value="x" formnovalidate>Batal</button></div></form>`;
  const f=d.querySelector('form');
  f.onsubmit=e=>{if(e.submitter.value!=='ok')return;const pil=[...f.querySelectorAll('[data-g]:checked')].map(x=>G[+x.dataset.g]);if(!pil.length){e.preventDefault();return toast('Centang minimal satu.')}setTimeout(()=>gdJalankan(pil),0)};
  d.onclose=()=>d.remove();document.body.append(d);d.showModal()}
{const vs=VIEWS.siswa;VIEWS.siswa=function(){const h=vs.apply(this,arguments);let n=0;try{n=gdSemua().filter(g=>g.L.some(s=>s.kelas===S.set.kelasAktif)).length}catch(_){}
  return n?`<div class="gdBan">⚠ Ada ${n} nama siswa ganda (termasuk beda kelas) di kelas ini. <button class="sm" id="gdBan">Periksa &amp; gabungkan</button></div>`+h:h}}
