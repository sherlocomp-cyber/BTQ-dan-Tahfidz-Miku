/* ===== v1.46: Setoran satu per satu - Urungkan setelah Simpan + Tidak setor (alasan) ===== */
const stAda=(s,j)=>((s.alasan||[]).find(x=>x.j===j&&x.tgl===ST.tgl)||{}).a||'';
const ALASAN_ST=[['Sakit','Sakit'],['Izin','Izin'],['Tidak hadir','Tidak hadir'],['Belum siap','Belum siap (tidak setor)'],['Lainnya','Lainnya']];
function stSnap(s,e){return {st:Object.assign({},ST),
  pc:JSON.stringify(e.j==='tahfidz'?s.pcTah:s.pcBTQ),
  al:((s.alasan||[]).find(x=>x.tgl===e.tgl&&x.j===e.j))||null,
  th:(s.tahap||['','','','','']).slice(),
  nv:(e.j==='tahfidz'&&e.nilai&&!e.tahap&&e.juz&&e.surat)?nilaiAmbil(s,e.juz,e.surat):''}}
function stUrung(s,e,U){const k=(s.setoran||[]).findIndex(x=>x.id===e.id);
  if(k<0)return toast('Setoran ini sudah tidak ada.');
  s.setoran.splice(k,1);
  if(U.pc!==undefined){if(e.j==='tahfidz')s.pcTah=JSON.parse(U.pc);else s.pcBTQ=JSON.parse(U.pc)}
  if(e.j==='tahfidz'&&e.nilai){if(e.tahap)s.tahap=U.th;else if(e.juz&&e.surat)nilaiSimpan(s,e.juz,e.surat,U.nv)}
  if(U.al&&!(s.alasan||[]).some(x=>x.tgl===U.al.tgl&&x.j===U.al.j))(s.alasan||(s.alasan=[])).push(U.al);
  sv(s);Object.assign(ST,U.st);
  toast(s.nama.split(' ')[0]+': setoran dibatalkan.');
  if(S.page==='setoran')render()}
function stSetAl(s,j,tgl,v){s.alasan=(s.alasan||[]).filter(x=>!(x.tgl===tgl&&x.j===j));if(v)s.alasan.push({tgl,j,a:v});sv(s)}
function stAlasanUI(s){const j=ST.j;if(sdHari(s,j))return '';const al=stAda(s,j);
  return (al?`<p class="gnote">Hari ini dicatat tidak setor: ${esc(al)}. Menyimpan setoran membatalkan catatan ini.</p>`:'')
   +`<div class="gact"><select class="gal" data-st="alasan" aria-label="Alasan tidak setor">${opt(ALASAN_ST,al,'Tidak setor…')}</select></div>`}
function stAlasan(t){const s=S.ks[ST.i],j=ST.j,v=t.value;if(!s)return;
  if(sdHari(s,j)){t.value='';return}
  const tgl=ST.tgl,lama=stAda(s,j),sn=Object.assign({},ST),q0=urutSetor(j),y=scrollY;
  stSetAl(s,j,tgl,v);
  if(!v){render();return scrollTo(0,y)}
  toast(s.nama.split(' ')[0]+': tidak setor ('+v+').',()=>{stSetAl(s,j,tgl,lama);Object.assign(ST,sn);if(S.page==='setoran')render()});
  ST.ket='';ST.i=nextSt(ST.i,q0);prefillSt();render()}
