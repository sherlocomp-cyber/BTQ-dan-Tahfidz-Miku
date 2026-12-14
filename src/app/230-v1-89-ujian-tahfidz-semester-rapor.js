/* ===== v1.89: UJIAN TAHFIDZ SEMESTER (rapor Bagian B + input bergaya form) =====
   s.uj={h,k,m,mel}: h=Target Hafalan 1 semester (1-50), k=Kelancaran (1-30), m=Makhroj dan Tajwid (1-20),
   mel=true bila guru menandai siswa melampaui target (nilai h otomatis 50).
   Nilai akhir = h+k+m. Predikat mengikuti form: 86-100 Mumtaz(A), 66-85 Jayyid Jiddan(B), 41-65 Jayyid(C), 1-40 Maqbul(D).
   Data aspek lama (aspek.tjT/mkT/mrT) TIDAK dihapus; hanya tidak dipakai lagi di Bagian B rapor. */
const UJ_MAX={h:50,k:30,m:20};
const UJ_SKALA=[[86,'A','Mumtaz'],[66,'B','Jayyid Jiddan'],[41,'C','Jayyid'],[0,'D','Maqbul']];
const UJ_NOTE='Nilai akhir ujian: 86 - 100 = Mumtaz  ·  66 - 85 = Jayyid Jiddan  ·  41 - 65 = Jayyid  ·  1 - 40 = Maqbul';
const ujNum=v=>{if(v===''||v==null)return null;const n=parseFloat(String(v).replace(',','.'));return Number.isFinite(n)?n:null};
const ujFmt=n=>n==null?'':String(Math.round(n*10)/10).replace('.',',');
/* Arah target: Juz 30 dari An-Naba ke An-Nas (surat 78 -> 114), lalu tahap dari An-Nas balik ke An-Naba, lalu Juz 29 dst (surat < 78).
   Status posisi dihitung autoSt (setoran vs target kelas/semester) atau pcTah. 'Melampaui' = sudah masuk tahap / Juz 29 dst;
   'Tercapai' = sudah sampai akhir target semester. Keduanya = target selesai -> nilai target hafalan otomatis 50 (form: target selesai = 50),
   tetapi nilai yang diketik manual SELALU menang atas otomatis. */
/* Status = posisi setoran tahfidz TERBARU (lastSet: setoran maju paling baru menurut tanggal & urutan), bukan riwayat lama.
   Terbaru di tahap atau Juz 29 dst (surat < 78) = Melampaui; surat lewat akhir target semester (atau = akhir dan selesai) = Tercapai; selain itu belum. */
function ujPos(s){const t=targetNow(),e=lastSet(s,'tahfidz');if(!t||!t.tah||!e)return null;
  const n=+e.surat;let a='Tidak';
  if(e.tahap||n<78)a='Melampaui';else if(n>t.tah[1]||(n===t.tah[1]&&e.selesai))a='Tercapai';
  return {a,e}}
function ujStatus(s,tanpaTanda){
  if(!tanpaTanda&&s.uj&&s.uj.mel)return 'Melampaui';
  const p=s.pcTah&&s.pcTah.status;
  return p==='Melampaui'||p==='Tercapai'?p:''}
const ujMel=(s,tanpaTanda)=>ujStatus(s,tanpaTanda)!=='';
function ujVal(s,key,paksa){
  const n=ujNum((s.uj||{})[key]);
  if(n!==null)return Math.min(UJ_MAX[key],Math.max(0,n));
  if(key==='h'&&(paksa||ujMel(s)))return 50;
  return null}
function ujHitung(s,paksa){const h=ujVal(s,'h',paksa),k=ujVal(s,'k'),m=ujVal(s,'m'),ok=h!=null&&k!=null&&m!=null,
  tot=ok?Math.round((h+k+m)*10)/10:null,g=tot==null?null:UJ_SKALA.find(a=>tot>=a[0]);
  return {h,k,m,tot,huruf:g?g[1]:'',pred:g?g[2]:''}}
const ujKurang=(s,juz)=>{const u=ujHitung(s,juz!==30);return (u.h==null?1:0)+(u.k==null?1:0)+(u.m==null?1:0)};
function ujTargetTeks(){const m=S.set,md=m.targetMode||'auto';let t=null;
  if(md==='auto')t=targetNow();else if(md!=='manual'){const p=md.split('-');t=(TGT[p[0]]||{})[p[1]]||null}
  if(t)return t.tl;
  return String(m.target||'').split(' / ')[0].replace(/^Tahfidz\s+/i,'').trim()}
function ujCapai(s){
  if(s.uj&&s.uj.mel)return 'MELAMPAUI TARGET';
  const p=(s.pcTah&&s.pcTah.status)||'';return p?pcText({status:p,pos:''}):''}
/* posisi hafalan sekarang = setoran tahfidz terbaru (cadangan: posisi pencapaian lama) */
function ujPosTeks(s){return String(pcTahKini(s).pos||'').trim()}
/* v1.121: posisi (surat/ayat) pencapaian tahfidz di rapor = setoran tahfidz terbaru; status (Melampaui/Tercapai/Tidak) tetap pilihan guru.
   Dihitung saat dibaca, data siswa tidak ditulis ulang. Tanpa setoran: isian lama. */
function pcTahKini(s){const p=s.pcTah||{status:'',pos:'',raw:''},e=lastSet(s,'tahfidz');if(!e)return p;
  const x={status:p.status||'',pos:e.pos||posTeks(e)};x.raw=pcText(x)||x.pos;return x}
/* v1.121: pencapaian BTQ sepenuhnya dari setoran BTQ terbaru (posisi + status vs target kelas/semester).
   Melampaui = jilid Iqra di atas target, atau sudah Al-Qur'an padahal targetnya Iqra. Tanpa setoran: isian lama. */
function pcBtqKini(s){const p=s.pcBTQ||{status:'',pos:'',raw:''},e=lastSet(s,'btq');if(!e)return p;
  const t=targetNow(),lewat=!!t&&t.iqra!=='quran'&&(e.bm==='quran'||+e.iqra>t.iqra);
  const x={status:lewat?'Melampaui':autoSt(s,'btq')||p.status||'',pos:e.pos||posTeks(e)};x.raw=pcText(x)||x.pos;return x}
function ujKetTeks(s,paksa){return 'Hafalan sekarang:\n'+(ujPosTeks(s)||'-')+'\nStatus:\n'+(ujCapai(s,paksa)||'-')}
/* Di bawah tabel (di luar tabel): target semester + skala nilai akhir */
const ujBawah=()=>'Target semester: '+(ujTargetTeks()||'-')+'\n'+UJ_NOTE;
/* Rapor Juz 30 (template RP): kunci 'u:...' dibaca rval() */
function ujRval(a,s){const u=ujHitung(s,false);
  if(a==='h')return ujFmt(u.h);if(a==='k')return ujFmt(u.k);if(a==='m')return ujFmt(u.m);
  if(a==='akhir')return u.pred;
  if(a==='lbl')return 'N I L A I   A K H I R'+(u.tot!=null?'   ( Total : '+ujFmt(u.tot)+' )':'');
  if(a==='ket')return ujKetTeks(s,false);
  if(a==='bawah')return ujBawah();return ''}
/* Rapor Juz 29-1: tabel Bagian B (tbl/tr/E dari raporJuzHTML). Pencapaian di paket juz ini selalu Melampaui target. */
function ujRaporJuz(s,tbl,tr,E){const u=ujHitung(s,true),sp=x=>x===''||x==null?'':`<span>${E(x)}</span>`;
  const hd=`<td class="rj-b rj-h rj-bl"><span>NO.</span></td><td class="rj-b rj-h"><span>ASPEK</span></td><td class="rj-b rj-h"><span>NILAI</span></td><td class="rj-b rj-h rj-br"><span>KETERANGAN</span></td>`;
  const r=(n,l,v,x,bb)=>`<td class="rj-b rj-bl${bb}"><span>${n}</span></td><td class="rj-b rj-l rj-a${bb?' rj-pc rj-bb':''}"><span>${E(l)}</span></td><td class="rj-b${bb?' rj-pc rj-bb':''}">${sp(v)}</td>${x||''}`;
  const ket=`<td class="rj-b rj-br rj-bb rj-ujk" rowspan="4"><span>${E(ujKetTeks(s,true))}</span></td>`;
  const lbl='N I L A I   A K H I R'+(u.tot!=null?'   ( Total : '+ujFmt(u.tot)+' )':'');
  return tbl([8,110,28,32],tr(5,`<td class="rj-b rj-sec" style="border:0" colspan="4"><span>B.  UJIAN TAHFIDZ</span></td>`)+tr(6.2,hd)+
    tr(4.5,r(1,'Target Hafalan 1 Semester (1-50)',ujFmt(u.h),ket,''))+tr(4.5,r(2,'Kelancaran (1-30)',ujFmt(u.k),'',''))+
    tr(4.5,r(3,'Makhroj dan Tajwid (1-20)',ujFmt(u.m),'',''))+tr(4.5,r(4,lbl,u.pred,'',' rj-bb'))
  ).replace('<table class="rp">','<table class="rp" style="margin-top:1mm">')+`<div class="rj-note" style="white-space:pre-line">${E(ujBawah())}</div>`}

/* ----- Halaman Input Nilai › Ujian Tahfidz (bergaya form penilaian) ----- */
const ujTim=new Map();
function ujSimpan(s){clearTimeout(ujTim.get(s.id));ujTim.set(s.id,setTimeout(()=>{ujTim.delete(s.id);sv(s)},350))}
/* v1.95: simpan seketika semua ketikan Ujian Tahfidz yang masih menunggu (dipanggil saat halaman disembunyikan/ditutup dan sebelum muat ulang dari server) */
function ujFlush(){let n=0;for(const [id,h] of [...ujTim]){clearTimeout(h);ujTim.delete(id);const s=S.siswa.find(x=>x.id===id);if(s){sv(s);n++}}return n}
/* v1.94: filter kelompok Tahfidz di Ujian Tahfidz. S.in.ukg: 0 = semua (dikelompokkan per kelompok), 1/2 = kelompok, -1 = belum dikelompokkan */
const ujKg=()=>S.in.ukg||0,ujDaftar=()=>sisKlp('tahfidz',ujKg());
function ujIsiHTML(){const g=ujKg(),L=ujDaftar(),c=klpHitung('tahfidz');
  if(!L.length)return '<p class="mut" style="margin:10px 8px">Tidak ada siswa di pilihan ini.</p>';
  if(g||!(c[1]+c[2]))return L.map(ujRowHTML).join('');
  return [1,2,-1].map(k=>{const A=sisKlp('tahfidz',k);if(!A.length)return '';
    return `<div class="ujgh">${k>0?esc(klpNamaOf('tahfidz',k)):'Belum dikelompokkan'} (${A.length} siswa)</div>`+A.map(ujRowHTML).join('')}).join('')}
function ujSumHTML(){const ks=ujDaftar(),H=ks.map(s=>ujHitung(s,false)),L=H.filter(u=>u.tot!=null),
  av=L.length?Math.round(L.reduce((a,u)=>a+u.tot,0)/L.length*10)/10:null;
  const g=ujKg(),gl=g>0?klpNamaOf('tahfidz',g):g===-1?'Belum dikelompokkan':'';
  return `${gl?esc(gl)+': ':''}Lengkap ${L.length} dari ${ks.length} siswa${av!=null?` · rata-rata nilai akhir ${ujFmt(av)}`:''}`}
function ujRowHTML(s){const u=ujHitung(s,false),mel=ujMel(s),o=s.uj||{},oto=mel&&!o.h,id=esc(s.id);
  const inp=(k,lab,max,dis,val,oto)=>`<label class="ujc"><i>${lab}</i><span class="ujin"><input type="text"${oto?' class="ujoto" title="Otomatis 50 (target selesai). Ketik angka lain untuk mengubah."':''} inputmode="decimal" autocomplete="off" data-uj="${k}" data-s="${id}" value="${esc(val)}"${dis?' disabled':''} aria-label="${esc(s.nama)} – ${lab}" placeholder="1-${max}">${k==='h'?`<button type="button" class="ujst${mel?' on':''}" data-ujmel="${id}" title="Tandai melampaui target (nilai 50 otomatis, tetap bisa diubah)" aria-label="Tandai melampaui target">★</button>`:''}</span></label>`;
  return `<div class="ujr" data-r="${id}"><b class="ujn">${esc(s.no)}</b><span class="ujm">${esc(s.nama)}</span>
  <div class="uji">${inp('h','Target hafalan (1-50)',50,false,o.h||(mel?'50':''),oto)}${inp('k','Kelancaran (1-30)',30,false,o.k||'')}${inp('m','Makhroj & Tajwid (1-20)',20,false,o.m||'')}</div>
  <span class="ujt">${ujFmt(u.tot)}</span><span class="ujg">${u.huruf?u.huruf+' · '+u.pred:''}</span></div>`}
function ujGridHTML(){
  return `<div class="card"><p class="mut" style="margin:0 0 8px">Form Penilaian Ujian Tahfidz Semester I. Nilai masuk ke Bagian B rapor (judul "Ujian Tahfidz"). Nilai target hafalan otomatis 50 bila target semester sudah tercapai/dilampaui (dibaca dari pencapaian yang diisi guru; arah target An-Naba ke An-Nas, lalu tahap dari An-Nas balik ke An-Naba), tetapi tetap bisa diubah manual: ketik angka lain, kosongkan untuk kembali otomatis. ★ = tandai manual melampaui target. Enter = kolom berikutnya. Pilih kelompok Tahfidz di atas untuk menampilkan nama per kelompok.</p>
  <p class="mut" style="margin:0 0 8px"><b>Grade:</b> 86-100 Mumtaz (A) · 66-85 Jayyid Jiddan (B) · 41-65 Jayyid (C) · 1-40 Maqbul (D)</p>
  ${(()=>{const c=klpHitung('tahfidz');return c[1]+c[2]?klpSeg('ujkg','tahfidz',ujKg()):'<p class="mut" style="margin:0 0 8px">Belum ada kelompok Tahfidz. Atur di Siswa › Kelompok Tahfidz &amp; BTQ, lalu nama di sini terkelompok otomatis.</p>'})()}
  <p id="ujSum" style="margin:0 0 6px;font-weight:600">${ujSumHTML()}</p>
  <div class="ujw"><div class="ujh"><span>No</span><span>Nama Siswa</span><span class="ujhi"><span>Nilai 1-50<br>Target Hafalan 1 smt</span><span>Nilai 1-30<br>Kelancaran</span><span>Nilai 1-20<br>Makhroj &amp; Tajwid</span></span><span>Total Nilai</span><span>Grade</span></div>${ujIsiHTML()}</div></div>`}
function ujSegar(s,penuh){const r=document.querySelector(`.ujr[data-r="${CSS.escape(s.id)}"]`);if(!r)return;
  if(penuh){const t=document.createElement('div');t.innerHTML=ujRowHTML(s);r.replaceWith(t.firstElementChild)}
  else{const u=ujHitung(s,false);r.querySelector('.ujt').textContent=ujFmt(u.tot);r.querySelector('.ujg').textContent=u.huruf?u.huruf+' · '+u.pred:''}
  const m=$('#ujSum');if(m)m.innerHTML=ujSumHTML()}
function ujBind(){const V=$('#view');V.ontouchstart=V.ontouchend=null;
  V.onclick=e=>{if(S.page!=='nilai')return;const b=e.target.closest('button');if(!b)return;
    if(b.dataset.ujm!==undefined){S.in.uj=b.dataset.ujm==='1';S.in.ts=b.dataset.ujm==='2';const y=scrollY;render();scrollTo(0,y);return}
    if(b.dataset.ujkg!==undefined){S.in.ukg=+b.dataset.ujkg;const y=scrollY;render();scrollTo(0,y);return}
    if(b.dataset.ujmel){const s=S.ks.find(z=>z.id===b.dataset.ujmel);if(!s)return;
      if(ujMel(s,true)&&!(s.uj&&s.uj.mel))return toast('Pencapaian sudah diisi tercapai/melampaui; nilai 50 otomatis.');
      s.uj=s.uj||{};if(s.uj.mel)delete s.uj.mel;else s.uj.mel=true;sv(s);ujSegar(s,true)}};
  V.oninput=e=>{const t=e.target;if(S.page!=='nilai'||!t.dataset||!t.dataset.uj)return;
    const s=S.ks.find(z=>z.id===t.dataset.s);if(!s)return;s.uj=s.uj||{};const v=t.value.trim();
    if(v==='')delete s.uj[t.dataset.uj];else s.uj[t.dataset.uj]=v;ujSimpan(s);ujSegar(s,false)};
  V.onchange=e=>{const t=e.target;if(S.page!=='nilai'||!t.dataset||!t.dataset.uj)return;
    const s=S.ks.find(z=>z.id===t.dataset.s);if(!s)return;const k=t.dataset.uj,max=UJ_MAX[k];let v=t.value.trim();
    if(v!==''){let n=ujNum(v);
      if(n===null){toast('Isi dengan angka.');v=''}
      else if(n>max){toast('Maksimal '+max+'.');v=String(max)}
      else if(n<1){toast('Rentang nilai 1-'+max+'.');v='1'}
      else v=ujFmt(n).replace(',','.')}
    s.uj=s.uj||{};if(v==='')delete s.uj[k];else s.uj[k]=v;t.value=v;sv(s);ujSegar(s,k==='h')};
  V.onkeydown=e=>{const t=e.target;if(e.key!=='Enter'||!t.dataset||!t.dataset.uj)return;e.preventDefault();
    const a=[...V.querySelectorAll('input[data-uj]:not(:disabled)')],i=a.indexOf(t);t.blur();if(a[i+1])a[i+1].focus()}}
{const _vn=viewNilai,_bn=bindNilai,
  tg=()=>`<div class="seg" style="margin-bottom:12px"><button data-ujm="0" class="${S.in.uj||S.in.ts?'':'on'}">Nilai per juz</button><button data-ujm="1" class="${S.in.uj&&!S.in.ts?'on':''}">B · Ujian Tahfidz</button><button data-ujm="2" class="${S.in.ts?'on':''}">Tasmi</button></div>`;
  viewNilai=function(){if(!S.ks.length)return _vn();
    if(S.in.ts)return `<h1>Input Nilai</h1>${tg()}${tsmIsi()}`;
    if(S.in.uj)return `<h1>Input Nilai</h1>${tg()}${ujGridHTML()}`;
    return _vn().replace('</h1>',()=>'</h1>'+tg())};
  bindNilai=function(){if(!S.ks.length)return _bn();if(S.in.ts)return tsmBind();if(S.in.uj)return ujBind();
    _bn();const V=$('#view'),o=V.onclick;
    V.onclick=e=>{const b=e.target.closest&&e.target.closest('[data-ujm]');
      if(b){S.in.uj=b.dataset.ujm==='1';S.in.ts=b.dataset.ujm==='2';const y=scrollY;render();scrollTo(0,y);return}
      return o&&o.call(V,e)}}}

