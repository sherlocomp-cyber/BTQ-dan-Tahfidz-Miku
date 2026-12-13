/* ===== v1.95: CADANGAN OTOMATIS HARIAN (lokal, maks 7 hari) + PULIHKAN FIELD KOSONG ===== */
const SNAP_K='snapHarian',SNAP_MAX=7;
const snKosong=v=>v==null||v===''||(Array.isArray(v)?v.every(snKosong):(typeof v==='object'&&Object.keys(v).every(k=>snKosong(v[k]))));
const snKlon=v=>JSON.parse(JSON.stringify(v));
async function snapHarian(){
  if(!S.siswa.length)return false;
  let a=[];try{a=(await DB.get(SNAP_K))||[]}catch(_){}
  if(!Array.isArray(a))a=[];
  const h=isoHari(new Date());if(a.some(x=>x&&x.tgl===h))return false;
  a.push({tgl:h,t:Date.now(),siswa:snKlon(S.siswa)});
  a=a.filter(x=>x&&x.tgl&&Array.isArray(x.siswa)).sort((x,y)=>x.tgl<y.tgl?-1:x.tgl>y.tgl?1:0).slice(-SNAP_MAX);
  try{await DB.set(SNAP_K,a);return true}catch(_){return false}}
/* isi field yang KOSONG di dst dari src; field berisi tidak pernah ditimpa. Mengembalikan jumlah field terisi. */
function snIsi(dst,src,tulis){let n=0;if(!src||typeof src!=='object'||Array.isArray(src))return 0;
  for(const k of Object.keys(src)){if(k==='id'||k==='no'||k==='setoran')continue;const v=src[k];if(snKosong(v))continue;
    if(snKosong(dst[k])){if(tulis)dst[k]=snKlon(v);n+=(v&&typeof v==='object'&&!Array.isArray(v))?snHitung(v):1}
    else if(v&&typeof v==='object'&&!Array.isArray(v)&&dst[k]&&typeof dst[k]==='object'&&!Array.isArray(dst[k]))n+=snIsi(dst[k],v,tulis)}
  return n}
function snHitung(o){let n=0;for(const k of Object.keys(o)){const v=o[k];if(snKosong(v))continue;n+=(v&&typeof v==='object'&&!Array.isArray(v))?snHitung(v):1}return n}
const snNorm=s=>String(s||'').toLowerCase().replace(/\s+/g,' ').trim();
function snCari(a,x){const r=a.find(s=>s.id&&s.id===x.id);if(r)return r;
  const u=gdIdSah(x.nis)||gdIdSah(x.nisn);if(u){const m=a.filter(s=>(gdIdSah(s.nis)===u||gdIdSah(s.nisn)===u)&&gdKunci(s.nama)&&(gdKunci(s.nama)===gdKunci(x.nama)||' '.concat(gdKunci(s.nama),' ').includes(' '+gdKunci(x.nama)+' ')||' '.concat(gdKunci(x.nama),' ').includes(' '+gdKunci(s.nama)+' ')));if(m.length)return m[0]}
  /* v1.110: pencocokan nama hanya bila kelas sama atau namanya satu-satunya (bukan dua anak bernama sama di kelas lain) */
  const n=snNorm(x.nama);if(!n)return null;const m=a.filter(s=>snNorm(s.nama)===n);return m.find(s=>s.kelas===x.kelas)||(m.length===1?m[0]:null)}
/* sumber: cadangan harian (terbaru dulu) lalu 'cadanganSebelumCloud' */
async function snSumber(){const r=[];try{const a=(await DB.get(SNAP_K))||[];if(Array.isArray(a))a.slice().sort((x,y)=>x.tgl<y.tgl?1:-1).forEach(x=>x&&Array.isArray(x.siswa)&&r.push({nama:'cadangan '+x.tgl,siswa:x.siswa}))}catch(_){}
  try{const c=await DB.get('cadanganSebelumCloud');if(c&&Array.isArray(c.siswa))r.push({nama:'cadangan sebelum tersambung server'+(c.tgl?' ('+String(c.tgl).slice(0,10)+')':''),siswa:c.siswa})}catch(_){}
  try{const g=await DB.get('cadanganGabungSiswa');if(g&&Array.isArray(g.siswa))r.push({nama:'cadangan sebelum digabung'+(g.tgl?' ('+String(g.tgl).slice(0,10)+')':''),siswa:g.siswa})}catch(_){}
  return r}
async function snPulihkan(tulis,src2){const src=src2||await snSumber();let n=0,sis=new Set();const nm2=[];const tgt=tulis?S.siswa:snKlon(S.siswa); /* uji-coba bekerja pada salinan agar hitungan sama dengan hasil nyata */
  for(const sm of src)for(const x of sm.siswa){const d=snCari(tgt,x);if(!d)continue;const k=snIsi(d,x,true);if(k){n+=k;if(!sis.has(d.id))nm2.push(d.nama+' ('+d.kelas+')');sis.add(d.id)}}
  if(tulis&&n){S.siswa.forEach(s=>{if(!s.id)s.id=newId()});try{migrasi()}catch(_){}svAll()}
  return {n,siswa:sis.size,sumber:src.length,nama:nm2}}
Cloud.sebelumSiram(ujFlush);
/* v1.98: kartu Cadangan & sampah di server (hanya menambah yang hilang) */
{const sb=VIEWS.setelan;VIEWS.setelan=function(){return sb()+`<div class="card" style="margin-top:14px"><h3>Cadangan &amp; sampah di server</h3><p class="mut">Tiap hari aplikasi menyimpan salinan seluruh data ke server (30 hari terakhir). Siswa atau kelas yang dihapus dari aplikasi masuk Sampah selama 30 hari. Memulihkan hanya MENAMBAH yang hilang (siswa, setoran, pengaturan kelas); data yang ada tidak ditimpa dan salinan perangkat dibuat dulu.</p><button class="btn" id="cdList">Lihat cadangan &amp; sampah di server</button><div id="cdBox" style="margin-top:12px"></div></div>`}}
{const b2=bindSetelan;bindSetelan=function(){b2();const b=$('#cdList'),box=$('#cdBox');if(!b)return;
  const tgl=t=>t?new Date(t).toLocaleString('id-ID',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}):'';
  b.onclick=async()=>{b.disabled=true;box.innerHTML='<p class="mut">Memuat…</p>';
    try{const d=await Cloud.daftar();
      box.innerHTML=`<p class="mut"><b>Cadangan harian</b></p>${d.harian.length?d.harian.map(x=>`<div class="row" style="align-items:center;margin:6px 0"><span style="flex:1">${esc(x.k)} · ${x.n??'?'} siswa · ${x.ns??'?'} setoran</span><button class="sm" data-cd="harian" data-k="${esc(x.k)}">Kembalikan yang hilang</button></div>`).join(''):'<p class="mut">Belum ada cadangan harian (dibuat otomatis sekali sehari saat aplikasi tersambung).</p>'}<p class="mut" style="margin-top:12px"><b>Sampah (dihapus dari aplikasi)</b></p>${d.sampah.length?d.sampah.map(x=>`<div class="row" style="align-items:center;margin:6px 0"><span style="flex:1">${esc(x.label||'(tanpa nama)')} · ${x.n??'?'} siswa · ${esc(tgl(x.t))}</span><button class="sm" data-cd="sampah" data-k="${esc(x.k)}">Kembalikan</button></div>`).join(''):'<p class="mut">Sampah kosong.</p>'}`;
    }catch(_){box.innerHTML='<p class="mut">Gagal memuat dari server. Periksa koneksi, atau Rules Firebase belum mengizinkan jalur btq-cadangan.</p>'}
    b.disabled=false};
  box.onclick=async e=>{const x=e.target.closest('button[data-cd]');if(!x)return;
    if(!confirm('Kembalikan data yang hilang dari cadangan ini? Data yang sudah ada tidak diubah.'))return;
    x.disabled=true;try{const r=await Cloud.pulihkan(x.dataset.cd,x.dataset.k);render();toast(r.siswa||r.setoran||r.kelas?`Dikembalikan: ${r.siswa} siswa, ${r.setoran} setoran, ${r.kelas} pengaturan kelas.`:'Tidak ada yang hilang; semua sudah ada di perangkat ini.')}
    catch(_){toast('Gagal memulihkan dari server.');x.disabled=false}}}}

/* v1.115: kumpulkan salinan semua guru (hanya admin): isi field KOSONG saja */
{const sk=VIEWS.setelan;VIEWS.setelan=function(){return sk()+`<div class="card" style="margin-top:14px"><h3>Kumpulkan nilai dari semua guru</h3><p class="mut">Tiap HP guru mengunggah salinan datanya ke server (sekali sehari bila ada perubahan). Tombol ini membaca salinan itu dan mengisi HANYA field yang masih kosong di sini. Tidak menambah siswa, tidak menyentuh setoran, tidak menimpa nilai yang sudah terisi. Ringkasan ditampilkan dulu sebelum diterapkan.</p><button class="btn" id="kumpulGuru">Kumpulkan dari semua guru</button><p class="mut" id="kumpulInfo" style="margin-top:8px"></p></div>`}}
{const b4=bindSetelan;bindSetelan=function(){b4();const b=$('#kumpulGuru'),inf=$('#kumpulInfo');if(!b)return;
  b.onclick=async()=>{b.disabled=true;inf.textContent='Mengambil salinan dari server...';
    try{const src=await Cloud.kumpulPerangkat(t=>{inf.textContent=t});
      if(!src.length){inf.textContent='Belum ada salinan guru di server.'+(Cloud.galatPerangkat()?' Unggahan dari perangkat ini gagal ('+Cloud.galatPerangkat()+'): Rules Firebase jalur perangkat belum ditambahkan (docs/firebase-rules.json).':' Salinan dibuat saat guru membuka aplikasi versi terbaru.');b.disabled=false;return}
      const nd=new Set(src.map(x=>x.nama.split(' ')[1])).size,r0=await snPulihkan(false,src);
      if(!r0.n){inf.textContent='Dibaca '+src.length+' salinan dari '+nd+' perangkat. Tidak ada field kosong yang bisa diisi.';b.disabled=false;return}
      inf.textContent='';
      if(!confirm('Salinan dari '+nd+' perangkat menemukan '+r0.n+' isian pada '+r0.siswa+' siswa yang kosong di sini:\n'+r0.nama.slice(0,15).join(', ')+(r0.nama.length>15?' dan '+(r0.nama.length-15)+' lainnya':'')+'.\n\nIsi field kosong tersebut? Tidak menambah siswa, tidak menimpa nilai yang sudah terisi. (Isian yang sengaja dikosongkan di sini akan ikut terisi kembali.)')){b.disabled=false;return}
      const r=await snPulihkan(true,src);render();toast('Dipulihkan: '+r.n+' isian pada '+r.siswa+' siswa dari salinan semua guru. Dikirim ke server otomatis.')}
    catch(_){inf.textContent='Gagal membaca salinan dari server. Periksa koneksi dan Rules Firebase jalur perangkat.';b.disabled=false}}}}
/* v1.116: siapa online (admin) + nama saya */
{const sh=VIEWS.setelan;VIEWS.setelan=function(){return sh()+`<div class="card" style="margin-top:14px"><h3>Siapa online</h3><p class="mut">Agar admin tahu siapa yang sedang memakai aplikasi, perangkat ini mengirim nama, kelas, halaman, dan nama siswa yang sedang dibuka ke server (tanpa nilai). Isi nama Anda di bawah.</p><div class="row"><input id="namaPer" placeholder="Nama guru / perangkat" maxlength="40" style="flex:1"><button class="btn ghost" id="namaPerSimpan">Simpan nama</button></div><p class="mut" style="margin:14px 0 8px">Khusus admin:</p><button class="btn" id="hadirLihat">Lihat siapa online</button><div id="hadirBox" style="margin-top:12px"></div></div>`}}
let hadirOn=false; /* setelah admin menekan tombol, daftar dimuat ulang otomatis bila halaman Pengaturan tergambar ulang */
{const b5=bindSetelan;bindSetelan=function(){b5();const ni=$('#namaPer'),sv=$('#namaPerSimpan'),lh=$('#hadirLihat'),box=$('#hadirBox');if(!ni||!lh)return;
  DB.get('namaPerangkat').then(v=>{if(v&&!ni.value)ni.value=v}).catch(()=>{});
  sv.onclick=async()=>{try{await DB.set('namaPerangkat',ni.value.trim().slice(0,40))}catch(_){}Cloud.hadirKirim('aktif');toast('Nama disimpan.')};
  const ago=t=>{const m=Math.round((Date.now()-t)/60000);return m<1?'baru saja':m<60?m+' menit lalu':Math.round(m/60)+' jam lalu'};
  const muat=async()=>{if(!document.body.contains(box))return;
    try{const [d,me]=await Promise.all([Cloud.hadirDaftar(),Cloud.idPerangkat?Cloud.idPerangkat():''])
      const on=x=>Date.now()-x.t<75000,ak=d.filter(x=>on(x)&&x.st!=='latar'),la=d.filter(x=>on(x)&&x.st==='latar'),of=d.filter(x=>!on(x));
      const baris=(x,w)=>`<div class="row" style="align-items:center;margin:6px 0"><span style="flex:1"><b>${esc(x.nama||'HP '+String(x.id).slice(0,4))}</b>${x.id===me?' (ini)':''}<br><span class="mut">${esc([x.kelas&&'Kelas '+x.kelas,x.hal,x.tab,x.sis].filter(Boolean).join(' \u203a '))}</span></span><span>${w}</span></div>`;
      box.innerHTML=`<p class="mut"><b>${ak.length} online</b>${la.length?' \u00b7 '+la.length+' di latar':''} \u00b7 ${of.length} tidak aktif (24 jam terakhir). Diperbarui otomatis.</p>`+ak.map(x=>baris(x,'<span style="color:#16a34a">\u25cf</span> online')).join('')+la.map(x=>baris(x,'<span style="color:#d97706">\u25cf</span> di latar')).join('')+of.filter(x=>Date.now()-x.t<864e5).map(x=>baris(x,'<span class="mut">\u25cb '+ago(x.t)+'</span>')).join('')||'<p class="mut">Belum ada yang tercatat.</p>';
      setTimeout(muat,10000)}
    catch(_){box.innerHTML='<p class="mut">Gagal membaca daftar. Periksa koneksi dan Rules Firebase jalur btq-hadir (docs/firebase-rules.json).</p>'}};
  const mulai=()=>{lh.disabled=true;box.innerHTML='<p class="mut">Memuat...</p>';muat()};
  lh.onclick=()=>{hadirOn=true;mulai()};if(hadirOn&&adminOn())mulai()}}
