/* ===== v1.109 MODE ADMIN (tanpa Firebase Auth). Fitur yang bisa merusak data SEMUA guru hanya bisa dibuka dengan kata sandi admin.
   Kata sandi disimpan sebagai hash (cyrb53); status admin berlaku per tab (sessionStorage) sampai tab ditutup atau Keluar admin.
   Penjaga = pendengar klik fase capture di window: bila tombol cocok ADMIN_SEL dan bukan admin, minta sandi (prompt sinkron);
   salah/batal = klik dihentikan sebelum sampai ke tombol. Ini pengaman tampilan, bukan keamanan server (repo dan alamat database publik). ===== */
const ADMIN_H='f266aisnkb';
function adminHash(s,seed=7){let h1=0xdeadbeef^seed,h2=0x41c6ce57^seed;for(let i=0,ch;i<s.length;i++){ch=s.charCodeAt(i);h1=Math.imul(h1^ch,2654435761);h2=Math.imul(h2^ch,1597334677)}
  h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return (4294967296*(2097151&h2)+(h1>>>0)).toString(36)}
let ADM_MEM=false;
function adminOn(){try{return sessionStorage.getItem('btqAdmin')===ADMIN_H||ADM_MEM}catch(_){return ADM_MEM}}
function adminMasuk(alasan){const p=prompt((alasan||'Fitur ini hanya untuk admin karena bisa mengubah data semua guru.')+'\n\nMasukkan kata sandi admin:');if(p==null)return false;
  if(adminHash(String(p).trim().toLowerCase())===ADMIN_H){ADM_MEM=true;try{sessionStorage.setItem('btqAdmin',ADMIN_H)}catch(_){}try{toast('Mode admin aktif di tab ini.')}catch(_){}try{document.documentElement.classList.add('admOn')}catch(_){}return true}
  alert('Kata sandi admin salah.');return false}
function adminKeluar(){ADM_MEM=false;try{sessionStorage.removeItem('btqAdmin')}catch(_){}try{document.documentElement.classList.remove('admOn')}catch(_){}try{toast('Keluar dari mode admin.')}catch(_){}}
const ADMIN_SEL='#dup,#gdBan,#imp,#impRk,#impBw,#cocokNis,#rs,#rst,#snapPulih,#kumpulGuru,#hadirLihat,[data-cd],[data-ka="hapus"],[data-ka="naik"],[data-ka="implama"],[data-ka="implxl"],[data-ka="xls"],[data-ka="salin"],[data-ka="tempel"],[data-pa="h"],[data-a="h"]';
if(typeof window!=='undefined'){
  window.addEventListener('click',e=>{const t=e.target&&e.target.closest&&e.target.closest(ADMIN_SEL);if(!t||adminOn())return;if(!adminMasuk()){e.preventDefault();e.stopImmediatePropagation()}},true);
  try{if(adminOn())document.documentElement.classList.add('admOn')}catch(_){}
  /* kartu Admin di Pengaturan */
  document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('#admTgl');if(!b)return;if(adminOn())adminKeluar();else adminMasuk('Masuk sebagai admin.');try{render()}catch(_){}})}
{const vp=VIEWS.setelan;if(vp)VIEWS.setelan=function(){const h=vp.apply(this,arguments);const on=adminOn();
  const kartu=`<div class="card admCard"><h3>Admin</h3><p class="mut">${on?'<b>Mode admin aktif di tab ini.</b> ':''}Fitur yang bisa mengubah data semua guru (hapus siswa, impor, gabung siswa ganda, pulihkan cadangan, naik kelas, tempel/salin kelas, reset) hanya bisa dipakai admin. Ditandai 🔒.</p><button class="btn ${on?'ghost':''}" id="admTgl">${on?'Keluar admin':'Masuk admin'}</button></div>`;const c=h.indexOf('</h1>');return c>=0?h.slice(0,c+5)+kartu+h.slice(c+5):kartu+h}}
/* ===== v1.117: daftar "Isi rapor" di halaman Rapor -> lompat ke tempat pengisian tiap bagian ===== */
function isiRapor(s){const el=$('#isiRp');if(!el)return;const juz=juzLead(S.rjuz||30),j0=S.in.juz;S.in.juz=juz;
  const hit=t=>{const its=itemsJuz(t),n=its.filter(it=>val(s,it)).length;return [n,its.length]};
  const R=[['tahfidz','A. Nilai surat',hit('tahfidz')],['uj','B. Ujian Tahfidz',[3-ujKurang(s,juz),3]],
    ['pc','B. Hafalan sekarang & status',[s.pcTah.status?1:0,1]],['btq','C. Nilai BTQ (1–5)',hit('btq')],
    ['pc','C. Pencapaian BTQ (6)',[pcBtqKini(s).status?1:0,1]],['tahap','D. Tahapan',hit('tahap')],
    ['siswa','Nama, NIS, NISN',[(s.nis?1:0)+(s.nisn?1:0),2]],['setelan','Target & tanda tangan',null]];
  S.in.juz=j0;
  el.innerHTML='<h3>Isi rapor siswa ini</h3><p class="mut" style="margin:4px 0 8px">Ketuk bagian yang mau diisi.</p>'+R.map(([k,l,c])=>`<button type="button" data-isi="${k}"><span>${l}</span><small class="${c&&c[0]>=c[1]?'ok':''}">${!c?'Pengaturan':c[0]>=c[1]?'✓ terisi':c[0]+'/'+c[1]} ›</small></button>`).join('');
  el.onclick=e=>{const b=e.target.closest('[data-isi]');if(!b)return;const k=b.dataset.isi;
    if(k==='siswa'||k==='setelan'){go(k);return scrollTo(0,0)}
    Object.assign(S.in,{juz,mode:'siswa',cp:false,fb:false,nkg:0,ukg:0,i:S.rp,j:0,uj:k==='uj',ts:false,balik:true});if(k!=='uj')S.in.tab=k;
    go('nilai');scrollTo(0,0);
    if(k==='uj'){const r=document.querySelector(`.ujr[data-r="${CSS.escape(s.id)}"]`);if(r){r.scrollIntoView({block:'center'});r.classList.add('sorot')}}}}
const _renderIsi=render;
render=function(){_renderIsi.apply(this,arguments);
  if(S.page!=='nilai'){S.in.balik=false;return}
  if(!S.in.balik)return;const h=$('#view h1');if(!h)return;const b=document.createElement('button');
  b.type='button';b.className='sm';b.id='balikRp';b.textContent='‹ Kembali ke rapor';b.style.marginBottom='8px';
  b.onclick=e=>{e.stopPropagation();go('rapor');scrollTo(0,0)};h.before(b)};
const ALAB=['Tajwid','Makhroj','Murojaah','Kelancaran','Tajwid','Makhroj','Menulis','Membaca'];
async function ekspor(){if(!S.ks.length)return toast('Belum ada siswa untuk diekspor.');
  try{await loadX()}catch(_){return toast('Pustaka Excel gagal dimuat. Sambungkan internet sekali, lalu coba lagi.')}
  const U=XLSX.utils,ws={},w=(a,v)=>{if(v!==''&&v!=null)ws[a]={t:'s',v:String(v)}},C=(c0,i)=>U.encode_col(U.decode_col(c0)+i);
  [['D1',S.set.kelas],['D2',S.set.guru],['D3',S.set.semester],['D4',S.set.tempat],['D5',S.set.target]].forEach(([a,v])=>w(a,v));
  [['A','NO'],['B','NIS'],['C','NISN'],['D','NAMA'],['CH','PENCAPAIAN BTQ'],['CI','PENCAPAIAN TAHFIDZ']].forEach(([c,v])=>w(c+'8',v));
  [['E',48],['BA',14],['BO',11]].forEach(([c0,n])=>{for(let i=0;i<n;i++)w(C(c0,i)+'8',i+1)});
  ALAB.forEach((l,i)=>w(C('BZ',i)+'8',l));for(let i=0;i<5;i++)w(C('CJ',i)+'8','TAHAP '+(i+1));
  S.ks.forEach((s,k)=>{const r=9+k;ws['A'+r]={t:'n',v:s.no};w('B'+r,s.nis);w('C'+r,s.nisn);w('D'+r,s.nama);
    [['E','surat'],['BA','hadist'],['BO','doa']].forEach(([c0,key])=>Object.entries(s[key]||{}).forEach(([n,v])=>w(C(c0,+n-1)+r,v)));
    ASPEK.forEach((k2,i)=>w(C('BZ',i)+r,s.aspek[k2]));w('CH'+r,pcBtqKini(s).raw||pcText(pcBtqKini(s)));w('CI'+r,pcTahKini(s).raw||pcText(pcTahKini(s)));
    s.tahap.forEach((v,i)=>w(C('CJ',i)+r,v))});
  ws['!ref']='A1:CN'+(8+S.ks.length);const wb=U.book_new();U.book_append_sheet(wb,ws,'ledger 30');
  XLSX.writeFile(wb,`leger-btq-tahfidz-${new Date().toISOString().slice(0,10)}.xlsx`);toast('Leger diekspor.')}
