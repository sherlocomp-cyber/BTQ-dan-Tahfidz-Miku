/* ===== v1.15: ISIAN TAHAP DI SETORAN TAHFIDZ (Tahap I–V, selesai, nilai tahap) ===== */
/* Setoran tahap: e.tahap='1'..'5', e.selesai; tanpa juz/surat. Nilai tahap (opsional) -> s.tahap[tahap-1] (MUMTAZ…MAQBUL), sama dengan Input Nilai › Tahapan Juz 30. */
ST.tm='surat';ST.tahap='';ST.ntp='';
const TH_L=['Tahap I (An Nash – Al ‘Asr)','Tahap II (At Takatsur – Asy Syams)','Tahap III (Al Balad – Al Insiqaaq)','Tahap IV (Al Muthofifin – An Naba)','Tahap V (Sambung Ayat)'];
function tmSeg(){const b=(k,t)=>`<button class="${ST.tm===k?'on':''}" data-tm="${k}">${t}</button>`;
  return `<div class="seg">${b('surat','Per surat')}${b('tahap','Per tahap')}</div>`}
function fldTahap(){const s=S.ks[ST.i],cur=ST.tahap?((s.tahap||[])[+ST.tahap-1]||''):'',
  nt=AO.map(([v,l])=>`<button class="${ST.ntp===v?'on':''}" data-nt="${esc(v)}">${l}</button>`).join('');
  return `<label>Tahap<select data-f="tahap">${opt(TH_L.map((l,i)=>[String(i+1),l]),ST.tahap,'– pilih tahap –')}</select></label>
  <label class="ck"><input type="checkbox" data-f="selesai"${ST.selesai?' checked':''}> Selesai (tahap ini tuntas)</label>
  ${ST.tahap?`<div class="nlf"><b>Nilai Tahap ${['I','II','III','IV','V'][+ST.tahap-1]}</b> <span class="mut">(opsional)</span><div class="seg" style="margin-top:6px">${nt}</div><p class="mut" style="margin-top:6px">${cur?`Nilai tersimpan: <b>${esc(cur)}</b>. `:'Belum ada nilai. '}Disimpan ke Input Nilai › Tahapan (Juz 30). Kosong = nilai tidak diubah.</p></div>`:''}`}
