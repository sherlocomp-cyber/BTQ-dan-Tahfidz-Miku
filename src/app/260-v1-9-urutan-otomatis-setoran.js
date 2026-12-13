/* ===== v1.9: URUTAN OTOMATIS SETORAN ===== */
ST.urut='auto';
const sdHari=(s,j)=>(s.setoran||[]).some(e=>e.j===j&&e.tgl===ST.tgl),tglAkhir=(s,j)=>(s.setoran||[]).reduce((m,e)=>e.j===j&&e.tgl>m?e.tgl:m,'');
/* v1.48: Keterangan setoran = Kelancaran (dropdown) + catatan cepat (ketuk) + teks bebas, digabung ke e.ket (dibaca Rekap bulan) */
const KL_OPSI=['Lancar','Cukup lancar','Kurang lancar','Terbata-bata'];
const KC_T=['Tajwid perlu diperbaiki','Makhroj perlu diperbaiki','Perlu mengulang hafalan',"Perlu muraja'ah",'Hafalan kuat','Perlu bimbingan'];
const KC_B=['Tajwid perlu diperbaiki','Makhroj perlu diperbaiki','Panjang-pendek perlu diperbaiki','Perlu mengulang halaman','Bacaan bagus','Perlu bimbingan'];
const ketGab=()=>[ST.kl,...(ST.kc||[]),String(ST.ket||'').trim()].filter(Boolean).join(' · ');
const mdr=(s,j)=>window.gBackX?window.gBackX(s,j):0;/* v1.47: urutan dimundurkan (0 = tidak) */
function urutSetor(j,gk){const A=S.ks.map((s,i)=>{const sd=sdHari(s,j);return {i,la:tglAkhir(s,j),sd,no:+s.no||0,bk:sd?0:(mdr(s,j)||0)}}).filter(a=>klpIkut(S.ks[a.i],j,gk));
  /* v1.47: siswa yang dimundurkan (belum siap) pindah ke belakang antrean, sebelum yang sudah setor; urutan sesuai waktu dimundurkan */
  if(ST.urut==='absen')return A.sort((a,b)=>(a.bk>0?1:0)-(b.bk>0?1:0)||(a.bk>0?a.bk-b.bk:0)||a.i-b.i).map(a=>a.i);
  const g=a=>a.sd?3:a.bk?2:a.la?1:0;
  return A.sort((a,b)=>g(a)-g(b)||(g(a)===1?(a.la<b.la?-1:a.la>b.la?1:0):0)||(g(a)===2?a.bk-b.bk:0)||a.no-b.no||a.i-b.i).map(a=>a.i)}
function nextSt(cur,q0){const j=ST.j;
  if(ST.urut==='auto'){const h=urutSetor(j).find(i=>!sdHari(S.ks[i],j)&&!stAda(S.ks[i],j));if(h!==undefined)return h}
  return q0[(q0.indexOf(cur)+1)%q0.length]}
