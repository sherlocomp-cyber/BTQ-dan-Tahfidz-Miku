/* ===== v1.13: NILAI SURAT DI HALAMAN SETORAN (A, A-, B, C, –) ===== */
/* Juz 30: s.surat[nomor surat - 77]; juz lain: s.nj[juz][nomor surat] (sama dengan Input Nilai). e.nilai disimpan juga di riwayat setoran. */
ST.nilai='';
function nilaiAmbil(s,juz,n){if(!s||!juz||!n)return '';if(+juz===30&&n>=78)return (s.surat||{})[n-77]||'';return (((s.nj||{})[juz])||{})[n]||''}
function nilaiSimpan(s,juz,n,v){if(+juz===30&&n>=78){(s.surat||(s.surat={}))[n-77]=v;return}
  s.nj||(s.nj={});(s.nj[juz]||(s.nj[juz]={}))[n]=v}
function fldNilai(){if(ST.j!=='tahfidz'||!ST.juz||!ST.surat)return '';const s=S.ks[ST.i],cur=nilaiAmbil(s,ST.juz,+ST.surat),
  seg=SO.map(([v,l])=>`<button class="${ST.nilai===v?'on':''}" data-nl="${esc(v)}">${l}</button>`).join('');
  return `<div class="nlf"><b>Nilai surat ${esc(SN[ST.surat-1])}</b> <span class="mut">(opsional)</span><div class="seg" style="margin-top:6px">${seg}</div><p class="mut" style="margin-top:6px">${cur?`Nilai tersimpan: <b>${esc(cur==='-'?'–':cur)}</b>. `:'Belum ada nilai. '}Disimpan ke Input Nilai › Surat${+ST.juz===30?'':' (Juz '+ST.juz+')'} dan tampil di rapor. Kosong = nilai tidak diubah.</p></div>`}
function nilaiTerap(s,e){if(e.j!=='tahfidz'||!e.nilai)return;if(e.tahap){(s.tahap||(s.tahap=['','','','','']))[+e.tahap-1]=e.nilai;return}if(!e.surat||!e.juz)return;nilaiSimpan(s,e.juz,e.surat,e.nilai);if(+e.juz===30&&e.surat>=78)thAuto(s,e.surat-77)}
