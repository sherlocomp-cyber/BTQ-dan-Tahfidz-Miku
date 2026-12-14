/* ===== v1.18: target Juz 30 otomatis/dropdown, guru per kelompok tahfidz, pencapaian Juz 29-1 ===== */
const targetTeks=t=>(t.tah?t.tl:'Tahfidz '+t.tl)+' / '+t.bl;
/* S.set.targetMode: 'auto' (ikut kelas & semester) | 'K-S' (pilih dari daftar, mis. '4-2') | 'manual' (teks bebas). Mengisi S.set.target yang dibaca rapor Juz 30. */
function targetOto(m){const md=m.targetMode||'auto';let t=null;
  if(md==='auto')t=targetNow();else if(md!=='manual'){const p=md.split('-');t=(TGT[p[0]]||{})[p[1]]||null}
  if(t)m.target=targetTeks(t)}
/* Guru tanda tangan rapor = guru kelompok tahfidz siswa (S.set.guruT[kelompok-1]); kosong/belum berkelompok = S.set.guru */
const guruRapor=s=>{const g=(s&&s.kel&&+s.kel.t)||0,gt=S.set.guruT||[],n=g?String(gt[g-1]||'').trim():'';return n||S.set.guru};
const guruDaftar=()=>{const g=[1,2].map(i=>String((S.set.guruT||[])[i-1]||'').trim()?`${klpNamaOf('tahfidz',i)}: ${String(S.set.guruT[i-1]).trim()}`:'').filter(Boolean);return g.length?g.join(' · '):S.set.guru};
function kontrolGuru(){const g=S.set.guruT||[];return [1,2].map(i=>`<label>Guru tahfidz – ${esc(klpNamaOf('tahfidz',i))} (tanda tangan rapor)<input type="text" data-gt="${i-1}" value="${esc(g[i-1]||'')}"></label>`).join('')}
function kontrolTarget(){const m=S.set,md=m.targetMode||'auto',
  L=Object.keys(TGT).flatMap(k=>Object.keys(TGT[k]).map(sm=>[k+'-'+sm,`Kelas ${k} · Semester ${sm==='1'?'I':'II'} – ${targetTeks(TGT[k][sm])}`])),
  O=[['auto','Otomatis (ikut kelas & semester)'],...L,['manual','Ketik sendiri']];
  return `<label>Target di rapor Juz 30<select id="tgtMode">${O.map(([v,l])=>`<option value="${v}"${v===md?' selected':''}>${esc(l)}</option>`).join('')}</select></label>
  <label>Teks target (tertulis di rapor)<input type="text" data-k="target" value="${esc(m.target)}"${md==='manual'?'':' disabled'}></label>
  ${md==='auto'&&!targetNow()?'<p class="mut" style="grid-column:1/-1;margin:0">Kelas belum dikenali. Awali isian Kelas dengan angka Romawi, mis. "IV (Empat)", atau pilih target dari daftar.</p>':''}`}
/* Pencapaian BTQ rapor Juz 29-1 = setoran BTQ terakhir (status vs target kelas/semester + posisi); tanpa setoran: pencapaian lama. */
function pcBtqSetoran(s){const e=lastSet(s,'btq');if(!e)return (s.pcBTQ&&(s.pcBTQ.raw||pcText(s.pcBTQ)))||'';
  return pcText({status:autoSt(s,'btq')||(s.pcBTQ&&s.pcBTQ.status)||'Tercapai',pos:e.pos||posTeks(e)})}
const tahProg=(s,t)=>{if(!t||!t.tah)return null;const sel=new Set((s.setoran||[]).filter(e=>e.j==='tahfidz'&&e.maju&&e.selesai).map(e=>e.surat)),tot=t.tah[1]-t.tah[0]+1;
  let n=0;for(let k=t.tah[0];k<=t.tah[1];k++)if(sel.has(k))n++;return {n,tot}};
function autoSt(s,j){const t=targetNow();if(!t)return null;
  if(j==='tahfidz'){if(t.tah&&(s.setoran||[]).some(e=>e.j==='tahfidz'&&e.maju&&(e.tahap||e.surat<78)))return 'Melampaui';const ls=lastSet(s,'tahfidz');if(t.tah&&ls&&!ls.tahap&&(ls.surat>t.tah[1]||(ls.surat===t.tah[1]&&ls.selesai)))return 'Tercapai';const g=tahProg(s,t);return g?(g.n===g.tot?'Tercapai':'Tidak'):null}
  const e=lastSet(s,'btq');if(!e)return null;
  const ok=e.bm==='quran'||(t.iqra!=='quran'&&e.iqra>=t.iqra);return ok?'Tercapai':'Tidak'}
const BLN=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const tglF=d=>{const [y,m,t]=d.split('-');return `${t} ${BLN[m-1]} ${y}`};
const hari=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const lastSet=(s,j)=>(s.setoran||[]).filter(x=>x.j===j&&x.maju).sort((a,b)=>a.tgl<b.tgl?-1:a.tgl>b.tgl?1:a.t-b.t).pop();
const opt=(arr,cur,ph)=>`<option value="">${ph}</option>`+arr.map(([v,l])=>`<option value="${v}"${String(v)===String(cur)?' selected':''}>${esc(l)}</option>`).join('');
const ST={j:'tahfidz',i:0,tgl:hari(),juz:'',surat:'',ayat:'',selesai:false,status:'Bertambah',ket:'',bm:'iqra',iqra:'',hal:'',baris:''};
function prefillSt(){const s=S.ks[ST.i],e=s&&lastSet(s,ST.j);ST.ayat='';ST.ayLast=0;ST.selesai=false;ST.hal='';ST.baris='';
  if(e){ST.juz=e.juz||'';ST.surat=e.surat||'';
    /* v1.42: ayat langsung terisi ayat terakhir yang disetor (seperti mode kelompok); kosong bila surat sudah selesai */
    if(e.ayat&&e.surat&&e.juz&&!e.selesai&&!e.tahap&&(ST.j==='tahfidz'||e.bm==='quran')){const L=juzSurat(+e.juz).find(x=>x.n===+e.surat);if(L&&+e.ayat>=L.lo&&+e.ayat<=L.hi){ST.ayat=String(e.ayat);ST.ayLast=+e.ayat}}
    if(e.bm)ST.bm=e.bm;if(e.iqra)ST.iqra=e.iqra;if(ST.j==='btq'&&e.bm==='iqra'){ST.hal=e.hal||''}}
  else{ST.juz='';ST.surat=''}ST.tm=(e&&e.tahap)?'tahap':'surat';ST.tahap=(e&&e.tahap)?String(e.tahap):'';ST.ntp='';ST.harus=false;ST.koor=false;ST.kl='';ST.kc=[];ST.nilai=(s&&ST.j==='tahfidz'&&ST.juz&&ST.surat)?nilaiAmbil(s,ST.juz,+ST.surat):''}
function posTeks(e){if(e.tahap)return 'Tahap '+e.tahap+(e.selesai?', selesai':'');if(e.j==='tahfidz')return e.selesai?`${SN[e.surat-1]}, selesai`:`${SN[e.surat-1]} ayat ${e.ayat}`;
  if(e.bm==='iqra')return `Iqra ${e.iqra} hal. ${e.hal}, baris 1-${e.baris}${e.tamat?', tamat':''}`;
  return `Al-Qur'an Juz ${e.juz}, ${SN[e.surat-1]}${e.selesai?', selesai':' ayat '+e.ayat}`}
/* v1.117: Pencapaian diisi manual oleh guru; setoran tidak lagi mengubahnya. */
function applyPc(){}
function quranFields(){const L=ST.juz?juzSurat(+ST.juz):[],cur=L.find(x=>x.n===+ST.surat);
  const ay=cur?Array.from({length:cur.hi-cur.lo+1},(_,k)=>[cur.lo+k,'Ayat '+(cur.lo+k)]):[];
  return `<label>Juz<select data-f="juz">${opt(Array.from({length:30},(_,k)=>[k+1,'Juz '+(k+1)]),ST.juz,'– pilih juz –')}</select></label>
  <label>Surat<select data-f="surat"${ST.juz?'':' disabled'}>${opt(L.map(x=>[x.n,`${x.n}. ${x.nama}`]),ST.surat,'– pilih surat –')}</select></label>
  ${ST.juz?(()=>{const ix=L.findIndex(x=>x.n===+ST.surat);return `<div class="gst" role="group" aria-label="Pindah surat"><button class="sm" data-sr="-1" aria-label="Surat sebelumnya"${ix<=0?' disabled':''}>− surat</button><button class="sm" data-sr="1" aria-label="Surat berikutnya"${ix>=L.length-1?' disabled':''}>+ surat</button></div>`})():''}
  <label>Ayat${cur?` <span class="mut">(ayat ${cur.lo}–${cur.hi} di juz ini${ST.ayLast?` · terakhir: ayat ${ST.ayLast}`:''})</span>`:''}<select data-f="ayat"${cur?'':' disabled'}>${opt(ay,ST.ayat,'– pilih ayat –')}</select></label>
  ${cur?`<div class="gst" role="group" aria-label="Ubah ayat cepat"><button class="sm" data-ay="-1" aria-label="Kurangi 1 ayat">−</button><button class="sm" data-ay="1" aria-label="Tambah 1 ayat">+1</button><button class="sm" data-ay="3" aria-label="Tambah 3 ayat">+3</button></div>`:''}
  <label class="ck"><input type="checkbox" data-f="selesai"${ST.selesai?' checked':''}> Selesai (surat ini tuntas)</label>`}
function viewSetoran(){const N=S.ks.length;
  if(!N)return `<h1>Setoran Harian</h1><div class="card"><p class="mut">Belum ada siswa. Tambahkan atau impor dulu di halaman Siswa.</p></div>`;
  ST.i=Math.min(ST.i,N-1);{const q=urutSetor(ST.j);if(!q.length)return viewSetoranKosong();if(!q.includes(ST.i)){ST.i=q[0];prefillSt()}}const s=S.ks[ST.i],last=lastSet(s,ST.j),pc=ST.j==='tahfidz'?pcTahKini(s):pcBtqKini(s);
  const qg=urutSetor(ST.j),Ng=qg.length,sudah=qg.filter(k=>sdHari(S.ks[k],ST.j)).length,tdk=qg.filter(k=>!sdHari(S.ks[k],ST.j)&&stAda(S.ks[k],ST.j)).length;
  const sw=(k,t)=>`<button class="${ST.j===k?'on':''}" data-j="${k}">${t}</button>`;
  let f;
  if(ST.j==='tahfidz')f=`${ST.tm==='tahap'?fldTahap():quranFields()+fldNilai()}<label>Status<select data-f="status">${opt([['Bertambah','Bertambah (hafalan baru)'],['Mengulang','Mengulang'],['Murojaah','Murojaah']],ST.status,'')}</select></label>`;
  else{const iq=ST.bm==='iqra';
    f=`<div class="seg"><button class="${iq?'on':''}" data-bm="iqra">Masih Iqra</button><button class="${iq?'':'on'}" data-bm="quran">Sudah Al-Qur'an</button></div>`+(iq?
    `<label>Iqra<select data-f="iqra">${opt(Array.from({length:6},(_,k)=>[k+1,'Iqra '+(k+1)]),ST.iqra,'– pilih jilid –')}</select></label>
    <label>Halaman<select data-f="hal">${opt(Array.from({length:32},(_,k)=>[k+1,String(k+1)]),ST.hal,'– pilih halaman –')}</select></label>
    <div class="gst" role="group" aria-label="Ubah halaman"><button class="sm" data-hal="-1" aria-label="Kurangi 1 halaman">−</button><button class="sm" data-hal="1" aria-label="Tambah 1 halaman">+</button></div>
    <label>Baris (sampai)<select data-f="baris">${opt(Array.from({length:10},(_,k)=>[k+1,'Baris 1–'+(k+1)]),ST.baris,'– pilih baris –')}</select></label>
    <div class="gst" role="group" aria-label="Ubah baris" style="display:grid;grid-template-columns:1fr 1fr 2fr"><button class="sm" data-bar="2" aria-label="Tambah 2 baris">+2</button><button class="sm" data-bar="4" aria-label="Tambah 4 baris">+4</button><button class="sm" data-bar="sel" aria-label="Selesai, baris 1 sampai 8">Selesai (1–8)</button></div>
    <label class="ck"><input type="checkbox" data-f="selesai"${ST.selesai?' checked':''}> Tamat jilid ini</label>`:quranFields())}
  const rw=(s.setoran||[]).filter(e=>e.j===ST.j).sort((a,b)=>a.tgl<b.tgl?1:a.tgl>b.tgl?-1:b.t-a.t).slice(0,6);
  const tg=targetNow(),gp=tg&&tahProg(s,tg);
  const tgc=tg?`<details class="card tgd" style="margin-bottom:12px"${tgBuka()?' open':''}><summary><h3>Target kelas ${kelasNo()} semester ${smtNo()}</h3></summary><p style="font-size:14px"><b>Tahfidz:</b> ${esc(tg.tl)}${gp?` – ${esc(s.nama.split(' ')[0])} tuntas ${gp.n} dari ${gp.tot} surat`:''}<br><b>BTQ:</b> ${esc(tg.bl)}</p><div class="row"><button class="btn ghost" id="tgApply">Terapkan target ke rapor</button></div></details>`
   :`<div class="card" style="margin-bottom:12px"><p class="mut">Target belum dikenali. Pastikan Kelas dan Semester di Pengaturan diawali angka Romawi, mis. "IV (Empat)" dan "II (Dua)".</p></div>`;
  return `<h1>Setoran Harian</h1><div class="stw"><div class="stA">${tgc}</div><div class="stB"><div class="seg" style="margin-bottom:12px">${sw('tahfidz','Tahfidz')}${sw('btq','BTQ')}</div>${klpSeg('kg',ST.j,ST.kg[ST.j])}</div><div class="stQ">${stQueue()}</div><div class="stC">
  <div class="card"><div class="nav"><button class="sm" data-snav="-1" aria-label="Sebelumnya">‹</button><div class="mid"><select id="stsel">${urutSetor(ST.j).map(k=>{const x=S.ks[k];return `<option value="${k}"${k===ST.i?' selected':''}>${sdHari(x,ST.j)?'✓ ':stAda(x,ST.j)?'✗ ':mdr(x,ST.j)?'⏭ ':''}${x.no}. ${esc(x.nama)}</option>`}).join('')}</select></div><button class="sm" data-snav="1" aria-label="Berikutnya">›</button></div>
   <div class="stS"><p class="mut stI">Sudah setor ${tglF(ST.tgl)}: ${sudah} dari ${Ng}${tdk?` • tidak setor ${tdk}`:''} • sisa ${Ng-sudah-tdk} • terakhir setor: ${tglAkhir(s,ST.j)?tglF(tglAkhir(s,ST.j)):'belum pernah'}</p><button class="sm" id="stUrut" title="${ST.urut==='auto'?'Urutan: terlama belum setor. Ketuk untuk ganti ke nomor absen':'Urutan: nomor absen. Ketuk untuk ganti ke otomatis'}">${ST.urut==='auto'?'Urut: terlama':'Urut: absen'}</button></div>
   <div class="last">${last?`Posisi terakhir: <b>${esc(last.pos)}</b> • ${tglF(last.tgl)}`:'Belum ada setoran.'}${pc.status?`<br>Di rapor: <b>${esc(pcText(pc))}</b>`:ST.j==='tahfidz'&&last?`<br>Di rapor: <b>${esc(pc.pos)}</b> (status belum diisi)`:''}</div>
   <div class="fl" style="margin-top:14px"><label>Tanggal<input type="date" data-f="tgl" value="${ST.tgl}"></label>${f}
    ${stHk()}
    ${stLain(s)}
    <button class="btn" id="stSave">💾 Simpan setoran & berikutnya</button></div></div></div><div class="stD">
  <div class="card" style="margin-top:14px"><details><summary>Riwayat ${ST.j==='tahfidz'?'tahfidz':'BTQ'} (${esc(s.nama)})</summary>${rw.length?rw.map(e=>`<div class="att"><div><b>${esc(e.pos)}${e.maju?'':' <span class="mut">('+esc(e.status)+')</span>'}</b><span class="mut">${tglF(e.tgl)}${e.ket?' • '+esc(e.ket):''}${e.nilai?' • nilai '+esc(e.nilai==='-'?'–':e.nilai):''}${e.koor?' • setor ke koordinator':e.harus?(e.j==='tahfidz'?' • harus setor ke koordinator':' • harus setor'):''}</span></div><button class="sm" data-del="${e.id}">Hapus</button></div>`).join(''):'<p class="mut" style="margin-top:8px">Belum ada riwayat.</p>'}</details></div>
  <p class="mut" style="margin-top:12px">Kolom Pencapaian di rapor diisi manual di Input Nilai. Tercapai bila semua surat target sudah tuntas (tahfidz) atau sudah sampai jilid target (BTQ, tidak perlu tamat); bisa diubah manual di Input Nilai › Pencapaian.</p></div></div>`}
function simpanSt(){const s=S.ks[ST.i],q=ST.j==='tahfidz'||ST.bm==='quran',q0=urutSetor(ST.j);let e;
  if(!ST.tgl)return toast('Pilih tanggal dulu.');
  if(ST.j==='tahfidz'&&ST.tm==='tahap'){if(!ST.tahap)return toast('Pilih tahap dulu.');e={tahap:String(ST.tahap),selesai:!!ST.selesai}}
  else if(q){if(!ST.juz||!ST.surat)return toast('Pilih juz dan surat dulu.');if(!ST.selesai&&!ST.ayat)return toast('Pilih ayat, atau centang Selesai.');
    if(ST.ayLast&&!ST.selesai&&+ST.ayat===ST.ayLast&&(ST.j==='btq'||ST.status==='Bertambah'))return toast('Ayat masih sama dengan setoran terakhir (ayat '+ST.ayLast+'). Ubah ayat, centang Selesai'+(ST.j==='tahfidz'?', atau pilih status Mengulang':'')+'.');
    const L=juzSurat(+ST.juz).find(x=>x.n===+ST.surat);e={juz:+ST.juz,surat:+ST.surat,ayat:ST.selesai&&!ST.ayat?L.hi:+ST.ayat,selesai:ST.selesai}}
  else{if(!ST.iqra||!ST.hal||!ST.baris)return toast('Lengkapi Iqra, halaman, dan baris.');e={iqra:+ST.iqra,hal:+ST.hal,baris:+ST.baris,tamat:ST.selesai}}
  Object.assign(e,{id:newId(),t:Date.now(),j:ST.j,bm:ST.j==='btq'?ST.bm:'',tgl:ST.tgl,ket:ketGab(),status:ST.j==='tahfidz'?ST.status:'Bertambah',harus:!!ST.harus&&!(ST.j==='btq'&&ST.koor),koor:ST.j==='btq'&&!!ST.koor,nilai:ST.j==='tahfidz'?(ST.tm==='tahap'?(ST.ntp||''):(q?(ST.nilai||''):'')):''});
  e.maju=e.status==='Bertambah';e.pos=posTeks(e);const U=stSnap(s,e);if(s.alasan)s.alasan=s.alasan.filter(x=>!(x.tgl===e.tgl&&x.j===e.j));(s.setoran||(s.setoran=[])).push(e);nilaiTerap(s,e);applyPc(s,ST.j);sv(s);
  toast(`${s.nama.split(' ')[0]}: ${e.pos}`,()=>stUrung(s,e,U));ST.ket='';ST.i=nextSt(ST.i,q0);prefillSt();render()}
function bindSetoran(){const V=$('#view');let sx=0,sy0=0;
  /* v1.19: geser kiri/kanan = siswa berikutnya/sebelumnya (mengikuti antrean, sama dengan tombol ‹ ›) */
  V.ontouchstart=e=>{sx=e.touches[0].clientX;sy0=e.touches[0].clientY};
  V.ontouchend=e=>{if(S.page!=='setoran'||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
    const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy0;
    if(Math.abs(dx)>70&&Math.abs(dx)>2*Math.abs(dy)){const q=urutSetor(ST.j);if(q.length<2)return;
      ST.i=q[(q.indexOf(ST.i)+(dx<0?1:-1)+q.length)%q.length];ST.ket='';prefillSt();render()}};
  V.onclick=e=>{if(S.page!=='setoran')return;const b=e.target.closest('button');if(!b)return;const d=b.dataset,sy=scrollY,re=()=>{render();scrollTo(0,sy)};
    if(d.sr!==undefined){/* v1.73: pindah surat −/+ dalam juz terpilih (tanpa membuka dropdown); ayat, selesai, dan nilai disetel ulang seperti memilih surat */
      const L=ST.juz?juzSurat(+ST.juz):[],ix=L.findIndex(x=>x.n===+ST.surat),n=ix<0?(+d.sr>0?0:L.length-1):ix+(+d.sr);if(n<0||n>=L.length)return;
      ST.surat=String(L[n].n);ST.ayat='';ST.ayLast=0;ST.selesai=false;ST.nilai=nilaiAmbil(S.ks[ST.i],ST.juz,+ST.surat);return re()}
    if(d.ay!==undefined){/* v1.43: geser ayat -1/+1/+3 (batas = rentang ayat surat di juz ini) */const L=ST.juz&&ST.surat?juzSurat(+ST.juz).find(x=>x.n===+ST.surat):null,dl=+d.ay;if(!L||(!ST.ayat&&dl<0))return;
      const n=Math.min(L.hi,Math.max(L.lo,(+ST.ayat||L.lo-1)+dl));ST.ayat=String(n);ST.selesai=(n===L.hi);return re()}
    if(d.bar!==undefined){/* v1.51: baris Iqra: +2, +4 (maks 8) dan Selesai = baris 1–8 */const cur=+ST.baris||0;ST.baris=d.bar==='sel'?'8':String(cur>=8?cur:Math.min(8,cur+(+d.bar||0)));return re()}
    if(d.kc!==undefined){/* v1.48: catatan cepat (ketuk = pilih/batal) */const x=(ST.j==='tahfidz'?KC_T:KC_B)[+d.kc],c=ST.kc||[];if(x===undefined)return;ST.kc=c.includes(x)?c.filter(y=>y!==x):[...c,x];return re()}
    if(d.hal!==undefined){/* v1.47: halaman Iqra −/+ (1–40); minus diabaikan bila halaman masih kosong */const dl=+d.hal;if(!ST.hal&&dl<0)return;ST.hal=String(Math.min(32,Math.max(1,(+ST.hal||0)+dl)));return re()}
    if(b.id==='stBack'){/* v1.47: mundurkan siswa (belum siap) ke belakang antrean; memakai GM.back yang sama dengan mode kelompok */
      const G=window.GMX;if(!G)return;const s=S.ks[ST.i],j=ST.j,k=window.gSkipKX(s,j),nm=s.nama.split(' ')[0],prev=ST.i;
      if(G.back[k]){delete G.back[k];window.gBackSaveX();ST.ket='';prefillSt();toast(nm+': batal dimundurkan.');return re()}
      const q0=urutSetor(j),pos=q0.indexOf(ST.i);
      if(!q0.some(i=>i!==ST.i&&!sdHari(S.ks[i],j)&&!stAda(S.ks[i],j)))return toast('Tidak ada siswa lain yang menunggu, jadi tidak perlu dimundurkan.');
      G.back[k]=++G.bc;window.gBackSaveX();
      const q1=urutSetor(j),n=q1.slice(pos).concat(q1.slice(0,pos)).find(i=>i!==prev&&!sdHari(S.ks[i],j)&&!stAda(S.ks[i],j));
      if(n!==undefined)ST.i=n;ST.ket='';prefillSt();
      toast(nm+' dimundurkan ke antrean belakang.',()=>{delete G.back[k];window.gBackSaveX();ST.i=prev;ST.ket='';prefillSt();render()});return re()}
    if(d.tm!==undefined){ST.tm=d.tm;return re()}
     if(d.nt!==undefined){ST.ntp=ST.ntp===d.nt?'':d.nt;return re()}
     if(d.nl!==undefined){ST.nilai=ST.nilai===d.nl?'':d.nl;return re()}
     if(d.kg!==undefined){ST.kg[ST.j]=+d.kg;const q=urutSetor(ST.j);if(q.length)ST.i=q[0];ST.ket='';prefillSt();return re()}
     if(d.j){ST.j=d.j;{const q0=urutSetor(d.j);if(q0.length&&(ST.urut==='auto'||!q0.includes(ST.i)))ST.i=q0[0]}prefillSt();return re()}
    if(d.bm){prefillSt();ST.bm=d.bm;/* fix: prefillSt() mengembalikan ST.bm ke jenis setoran terakhir, jadi pilihan manual (Iqra/Al-Qur'an) harus disetel SETELAH prefill */return re()}
    if(d.sq!==undefined){ST.i=+d.sq;ST.ket='';prefillSt();return re()}
    if(d.snav){const q=urutSetor(ST.j);ST.i=q[(q.indexOf(ST.i)+ +d.snav+q.length)%q.length];ST.ket='';prefillSt();return re()}
    if(b.id==='stUrut'){ST.urut=ST.urut==='auto'?'absen':'auto';if(ST.urut==='auto')ST.i=urutSetor(ST.j)[0];ST.ket='';prefillSt();return re()}
    if(b.id==='stSave')return simpanSt();
    if(b.id==='tgApply'){const t=targetNow();if(!t)return;if(!confirm('Isi "Target" di rapor dan (pencapaian siswa tidak diubah)'))return;
      S.set.target=targetTeks(t);S.ks.forEach(x=>{applyPc(x,'tahfidz');applyPc(x,'btq')});svAll();toast('Target diterapkan.');return re()}
    if(d.del){const s=S.ks[ST.i],k=(s.setoran||[]).findIndex(x=>x.id===d.del);if(k<0)return;const [x]=s.setoran.splice(k,1);applyPc(s,x.j);sv(s);
      toast('Setoran dihapus.',()=>{s.setoran.push(x);applyPc(s,x.j);sv(s);render()});re()}};
  V.oninput=e=>{const t=e.target;if(S.page==='setoran'&&t.dataset.f==='ket')ST.ket=t.value};
  V.onchange=e=>{const t=e.target,f=t.dataset.f,sy=scrollY;if(S.page!=='setoran')return;
    if(t.id==='stsel'){ST.i=+t.value;ST.ket='';prefillSt();render();return scrollTo(0,sy)}
    if(!f||f==='ket')return;
    if(t.type==='checkbox')ST[f]=t.checked;else ST[f]=t.value;
    if(ST.j==='btq'&&t.checked){if(f==='koor')ST.harus=false;if(f==='harus')ST.koor=false}/* v1.48: harus setor lagi (belum lancar) dan ke koordinator tidak bersamaan */
    if(f==='selesai'&&t.checked&&ST.j==='tahfidz'&&ST.juz&&ST.surat){const L=juzSurat(+ST.juz).find(x=>x.n===+ST.surat);if(L)ST.ayat=String(L.hi)}
    if(f==='juz'){ST.surat='';ST.ayat='';ST.ayLast=0;ST.selesai=false}
    if(f==='surat'){ST.ayat='';ST.ayLast=0;ST.selesai=false}
    if(f==='ayat'){const L=juzSurat(+ST.juz).find(x=>x.n===+ST.surat);ST.selesai=!!(L&&+ST.ayat===L.hi)}
    if(f==='juz')ST.nilai='';if(f==='surat')ST.nilai=ST.surat?nilaiAmbil(S.ks[ST.i],ST.juz,+ST.surat):'';
    render();scrollTo(0,sy)}}
VIEWS.setoran=viewSetoran;VIEWS.rekap=viewRekap;
