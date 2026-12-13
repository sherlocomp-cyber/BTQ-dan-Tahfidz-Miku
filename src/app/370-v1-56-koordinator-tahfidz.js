/* ===== v1.56: KOORDINATOR TAHFIDZ =====
   Setoran tahfidz yang bertanda "Harus setor ke koordinator tahfidz" (Setoran satu per satu dan per kelompok) otomatis masuk antrean halaman
   Koordinator dari SEMUA kelas (data sudah sinkron lewat Firebase). Koordinator memilih nilai; nilai ditulis ke tempat yang sama dengan
   Input Nilai (nilaiSimpan / s.tahap, sama dengan nilaiTerap) dan setoran diberi e.kor={nilai,t}. Tanpa perubahan skema DB: e.kor hanya field
   tambahan pada objek setoran. Mode koordinator = localStorage btqKoor (per perangkat, tidak disinkronkan). */
const KOR={tab:'antre',k:'',q:''};
const korAktif=()=>{try{return localStorage.getItem('btqKoor')==='1'&&korOk()}catch(_){return false}};
/* v1.58: sakelar per perangkat (btqKorOk, bawaan aktif). Nonaktif = kartu/opsi/tab Koordinator hilang dan mode koordinator dimatikan, supaya guru kelas tidak masuk ke Koordinator tanpa sengaja */
function korOk(){try{return localStorage.getItem('btqKorOk')!=='0'}catch(_){return true}}
function korOkSet(on){try{localStorage.setItem('btqKorOk',on?'1':'0')}catch(_){}
  if(!on){korMode(false);if(S.page==='koordinator')go('dashboard')}else{korPasang();buildNav()}
  toast(on?'Pilihan Koordinator diaktifkan di perangkat ini.':'Pilihan Koordinator dinonaktifkan di perangkat ini.')}
function korKartu(){const a=korOk();return `<div class="card" style="margin-bottom:16px"><h3>Pilihan Koordinator tahfidz</h3><p class="mut" style="margin-bottom:10px">Nonaktifkan di perangkat guru kelas supaya pilihan Koordinator tidak muncul di halaman depan dan tidak bisa terbuka tanpa sengaja. Aktifkan hanya di perangkat koordinator. Berlaku di perangkat ini saja.</p><div class="seg" role="group" aria-label="Pilihan Koordinator"><button class="${a?'on':''}" data-ko="1" aria-pressed="${a}">Aktif</button><button class="${a?'':'on'}" data-ko="0" aria-pressed="${!a}">Nonaktif</button></div></div>`}
function korPasang(){const i=PAGES.findIndex(p=>p[0]==='koordinator'),n=NAV_INTI.indexOf('koordinator'),a=korAktif();
  if(a&&i<0)PAGES.splice(PAGES.findIndex(p=>p[0]==='setelan'),0,['koordinator','Koordinator']);else if(!a&&i>=0)PAGES.splice(i,1);
  if(a&&n<0)NAV_INTI.push('koordinator');else if(!a&&n>=0)NAV_INTI.splice(n,1)}/* navigasi utama (bilah bawah di HP): ikon header 360 px sudah nyaris penuh */
function korNilaiOk(e,v){return (e.tahap?AO:SO).some(x=>x[0]===v)}
function korGuru(s){const k=s.kelas===S.set.kelasAktif?S.set:((S.set.kls||{})[s.kelas]||{}),g=(k.guruT||[])[((s.kel||{}).t||0)-1];return String(g||k.guru||'').trim()}
/* antrean = siswa yang setoran tahfidz TERAKHIR-nya bertanda harus dan belum dinilai (sama dengan status "Setor ke Koordinator" di Rekap); d = riwayat nilai koordinator */
function korAntrean(list){const p=[],d=[];
  (list||[]).forEach(s=>{if(!klsOk(s.kelas))return;const T=(s.setoran||[]).filter(e=>e.j==='tahfidz');if(!T.length)return;
    const l=T.reduce((a,b)=>(b.t||0)>=(a.t||0)?b:a);if(l.harus&&!l.kor)p.push({s,e:l});T.forEach(e=>{if(e.kor)d.push({s,e})})});
  const tg=x=>x.e.tgl||'';p.sort((a,b)=>tg(a)<tg(b)?-1:tg(a)>tg(b)?1:(a.e.t||0)-(b.e.t||0));d.sort((a,b)=>(b.e.kor.t||0)-(a.e.kor.t||0));return {p,d}}
/* simpan nilai koordinator; mengembalikan data untuk Urungkan, atau null bila nilai/setoran tidak sah (data tidak diubah) */
function korNilai(s,e,v){if(!s||!e||!korNilaiOk(e,v)||!(e.tahap||(e.surat&&e.juz)))return null;
  const U={kor:e.kor,nilai:e.tahap?((s.tahap||[])[+e.tahap-1]||''):nilaiAmbil(s,e.juz,+e.surat)};
  if(e.tahap)(s.tahap||(s.tahap=['','','','','']))[+e.tahap-1]=v;else nilaiSimpan(s,e.juz,+e.surat,v);
  e.kor={nilai:v,t:Date.now(),sb:(e.kor&&e.kor.sb!==undefined)?e.kor.sb:U.nilai};return U}/* sb = nilai sebelum dinilai koordinator (untuk Batalkan) */
/* v1.58: batalkan nilai koordinator: nilai kembali ke sebelum dinilai (sb; data lama tanpa sb: nilai dari guru e.nilai atau kosong), e.kor dihapus sehingga siswa kembali ke antrean Menunggu bila ini setoran tahfidz terakhirnya. Mengembalikan data untuk Urungkan (korUrung). */
function korBatal(s,e){if(!s||!e||!e.kor)return null;const U={kor:e.kor,nilai:e.tahap?((s.tahap||[])[+e.tahap-1]||''):nilaiAmbil(s,e.juz,+e.surat)},b=e.kor.sb!==undefined?e.kor.sb:(e.nilai||'');
  if(e.tahap)(s.tahap||(s.tahap=['','','','','']))[+e.tahap-1]=b;else nilaiSimpan(s,e.juz,+e.surat,b);delete e.kor;return U}
function korBindBatal(){$('#korList').querySelectorAll('[data-kb]').forEach(b=>b.onclick=()=>{const s=S.siswa.find(x=>String(x.id)===b.dataset.kb),e=s&&(s.setoran||[]).find(x=>String(x.id)===b.dataset.ke);if(!e||!e.kor)return;
    if(!confirm(`Batalkan nilai koordinator untuk ${s.nama}? Nilai kembali seperti sebelum dinilai dan siswa kembali ke antrean Menunggu.`))return;
    const U=korBatal(s,e);if(!U)return toast('Nilai tidak bisa dibatalkan.');sv(s);const ant=korAntrean([s]).p.some(x=>x.e===e);
    toast(`${s.nama.split(' ')[0]}: nilai dibatalkan${ant?', kembali ke antrean.':'. Tidak masuk antrean karena sudah ada setoran tahfidz yang lebih baru.'}`,()=>{korUrung(s,e,U);sv(s);render()});render()})}
function korUrung(s,e,U){if(!U)return;
  if(e.tahap)(s.tahap||(s.tahap=['','','','','']))[+e.tahap-1]=U.nilai;else nilaiSimpan(s,e.juz,+e.surat,U.nilai);
  if(U.kor)e.kor=U.kor;else delete e.kor}
/* v1.57: pencarian nama, saring per kelas (dengan jumlah), halaman depan. Antrean = semua kelas; 3 koordinator memakai antrean yang sama (siswa antri ke koordinator mana saja). */
function korNorm(t){return String(t||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/['’‘`´ʻʼ]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
function korCocok(s,q){const w=korNorm(q).split(' ').filter(Boolean);if(!w.length)return true;const n=korNorm(s.nama);return w.every(x=>n.includes(x))}
function korPerKelas(items){const o={};items.forEach(x=>{o[x.s.kelas]=(o[x.s.kelas]||0)+1});return o}
/* hasil pencarian: nama yang kata-katanya DIAWALI ketikan didahulukan (ketik "ahm" -> Ahmad sebelum Rahma); urutan lain tetap stabil */
function korSaring(items,k,q){const w=korNorm(q).split(' ').filter(Boolean),r=items.filter(x=>(!k||x.s.kelas===k)&&korCocok(x.s,q));if(!w.length)return r;
  const sk=x=>{const a=korNorm(x.s.nama).split(' ');return w.every(y=>a.some(z=>z.startsWith(y)))?0:1};
  return r.map((x,i)=>[sk(x),i,x]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(a=>a[2])}
/* mode koordinator per perangkat (btqKoor) mengikuti pilihan di halaman depan; menambah/menghapus tab Koordinator di navigasi */
function korMode(on){const was=korAktif();try{localStorage.setItem('btqKoor',on?'1':'0')}catch(_){}korPasang();if(was!==on){buildNav();document.querySelectorAll('[data-p]').forEach(b=>b.classList.toggle('on',b.dataset.p===S.page))}}
function korBrand(){const b=document.querySelector('.brand');if(!b||b.dataset.bb)return;b.dataset.bb='1';b.setAttribute('role','button');b.setAttribute('tabindex','0');b.setAttribute('aria-label','Beranda: pilih kelas atau koordinator');b.title='Beranda';
  b.addEventListener('click',gerbangBuka);b.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();gerbangBuka()}})}
function korRow({s,e}){const pil=e.tahap?AO:SO,cur=e.kor?e.kor.nilai:'',gu=korGuru(s),bisa=!!(e.tahap||(e.surat&&e.juz));
  const btn=bisa?`<div class="seg" role="group" aria-label="Nilai ${esc(s.nama)}">${pil.map(([v,l])=>`<button class="${cur===v?'on':''}" data-kn="${esc(s.id)}" data-ke="${esc(e.id)}" data-v="${esc(v)}">${l}</button>`).join('')}</div>${cur?`<button class="sm kor-b" data-kb="${esc(s.id)}" data-ke="${esc(e.id)}">Batalkan nilai</button>`:''}`:'<p class="mut">Setoran ini tidak punya surat atau tahap, jadi belum bisa dinilai.</p>';
  return `<li class="kor-r"><div class="kor-h"><b>${esc(s.nama)}</b><span class="kor-k">Kelas ${esc(s.kelas)}</span></div>
    <p class="mut kor-m">${esc(e.pos||'')} • setor ${esc(tglF(e.tgl))}${gu?' • guru '+esc(gu):''}${!cur&&e.nilai?' • nilai dari guru: '+esc(e.nilai==='-'?'–':e.nilai):''}${cur&&e.kor.t?' • dinilai '+esc(new Date(e.kor.t).toLocaleDateString('id-ID',{day:'numeric',month:'short'})):''}</p>${btn}</li>`}
function korIsiList(){const {p,d}=korAntrean(S.siswa),A=KOR.tab!=='sudah',L=korSaring(A?p:d,KOR.k,KOR.q),lain=korSaring(A?d:p,KOR.k,KOR.q).length,q=KOR.q.trim(),sar=!!(q||KOR.k);
  if(!L.length){const t=A?(sar?`Tidak ada siswa${q?' bernama “'+esc(q)+'”':''}${KOR.k?' di kelas '+KOR.k:''} yang menunggu nilai. Siswa muncul di sini setelah guru tahfidz menandai siswa untuk setor ke koordinator di Setoran.`:'Belum ada siswa yang harus setor ke koordinator. Siswa muncul di sini otomatis setelah guru tahfidz menandai siswa untuk setor ke koordinator di Setoran.'):(sar?'Tidak ada yang cocok di daftar sudah dinilai.':'Belum ada nilai dari koordinator.');
    return `<p class="mut">${t}${lain?` ${lain} siswa yang cocok ${A?'sudah dinilai (lihat tab Sudah dinilai)':'masih menunggu nilai (lihat tab Menunggu)'}.`:''}</p>`}
  return `${sar?`<p class="mut kor-n">${L.length} siswa cocok</p>`:''}<ul class="kor-l">${L.slice(0,80).map(korRow).join('')}</ul>${L.length>80?'<p class="mut kor-n">Menampilkan 80 pertama. Ketik nama atau pilih kelas untuk mempersempit.</p>':''}`}
function korChips(){const {p,d}=korAntrean(S.siswa),src=KOR.tab!=='sudah'?p:d,pk=korPerKelas(src),c=(k,t,n)=>`<button class="${KOR.k===k?'on':''}" data-kk="${k}" aria-pressed="${KOR.k===k}">${t} <span class="kor-c">${n}</span></button>`;
  return c('','Semua',src.length)+KLS_ALL.filter(k=>pk[k]||k===KOR.k).map(k=>c(k,k,pk[k]||0)).join('')}
function viewKor(){const {p,d}=korAntrean(S.siswa),A=KOR.tab!=='sudah',tab=(k,t,n)=>`<button class="${(k==='antre')===A?'on':''}" data-kt="${k}">${t} (${n})</button>`;
  return `<h1>Koordinator Tahfidz</h1><div class="seg" style="margin-bottom:12px">${tab('antre','Menunggu',p.length)}${tab('sudah','Sudah dinilai',d.length)}</div>
    <label class="kor-q"><span class="kor-sr">Cari nama siswa</span><input type="search" id="korQ" placeholder="Cari nama siswa…" autocomplete="off" enterkeyhint="search" value="${esc(KOR.q)}"></label>
    <div class="seg kor-f" role="group" aria-label="Saring per kelas">${korChips()}</div>
    <div class="card" id="korList">${korIsiList()}</div>`}
VIEWS.koordinator=viewKor;
function korBindRows(){korBindBatal();$('#korList').querySelectorAll('[data-kn]').forEach(b=>b.onclick=()=>{const s=S.siswa.find(x=>String(x.id)===b.dataset.kn),e=s&&(s.setoran||[]).find(x=>String(x.id)===b.dataset.ke),v=b.dataset.v,baru=!(e&&e.kor);
    const U=korNilai(s,e,v);if(!U)return toast('Nilai tidak bisa disimpan untuk setoran ini.');sv(s);
    toast(`${s.nama.split(' ')[0]}: nilai ${v==='-'?'–':v} tersimpan`,()=>{korUrung(s,e,U);sv(s);render()});
    if(baru&&KOR.tab!=='sudah')KOR.q='';render();if(baru){const q=$('#korQ');if(q)q.focus()}})}/* setelah menilai, kotak cari dikosongkan dan aktif lagi untuk siswa berikutnya */
function bindKor(){const V=$('#view');V.querySelectorAll('[data-kt]').forEach(b=>b.onclick=()=>{KOR.tab=b.dataset.kt;render()});
  V.querySelectorAll('[data-kk]').forEach(b=>b.onclick=()=>{KOR.k=b.dataset.kk;render()});
  const q=$('#korQ');if(q){q.oninput=()=>{KOR.q=q.value;$('#korList').innerHTML=korIsiList();korBindRows()};
    q.onkeydown=e=>{if(e.key==='Escape'&&q.value){q.value='';q.oninput()}};if(matchMedia('(pointer:fine)').matches&&document.activeElement===document.body)q.focus()}
  korBindRows()}
/* ===== /v1.56 */
/* v1.63 Tahap 4: kartu Pengaturan dilipat lewat DOM setelah render (elemen dipindah, bukan dibuat ulang, jadi semua pengikat tombol tetap bekerja); status buka per perangkat (localStorage btqSetelanBuka), bawaan tertutup */
const SG={get(){try{return JSON.parse(localStorage.getItem('btqSetelanBuka')||'{}')||{}}catch(_){return {}}},set(o){try{localStorage.setItem('btqSetelanBuka',JSON.stringify(o))}catch(_){}}};
{const _bs=bindSetelan;bindSetelan=function(){_bs();const V=$('#view'),o=SG.get();
  [...V.children].forEach(c=>{if(!c.classList.contains('card')||c.classList.contains('fold')||c.dataset.sg)return;const h=c.firstElementChild;if(!h||h.tagName!=='H3')return;
    const k=h.textContent.trim(),d=document.createElement('details'),s=document.createElement('summary');d.className='stg';d.open=!!o[k];s.append(h);d.append(s);
    while(c.firstChild)d.append(c.firstChild);c.append(d);c.dataset.sg='1';c.classList.add('stgc');
    d.addEventListener('toggle',()=>{const q=SG.get();q[k]=d.open;SG.set(q)})})}}
/* v1.60: teks status simpan/kirim juga jadi tooltip (di HP hanya titik yang terlihat) */
try{const si=document.getElementById('saveInd');if(si){const pt=()=>{si.title=si.textContent.trim()};pt();new MutationObserver(pt).observe(si,{childList:true,subtree:true,characterData:true})}}catch(_){}
