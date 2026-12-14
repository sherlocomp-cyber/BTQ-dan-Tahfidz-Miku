/* ===== v1.6: MIGRASI + KONTROL TANGGAL/SEMESTER/TAHUN (idempoten) ===== */
function migrasi(){const m=S.set;
  if(!m.kota)m.kota=String(m.tempat||'').split(',')[0].trim()||'Cikarang Selatan';
  if(!tglOk(m.tgl))m.tgl=tglParse(m.tempat)||isoHari(new Date());
  const sm=String(m.semester||'');m.semester=/^\s*(II|2)\b/i.test(sm)?'II (Dua)':/^\s*(I|1)\b/i.test(sm)?'I (Satu)':m.semester;
  const tp=String(m.tp||'').match(/(\d{4})\D+(\d{2,4})/);if(tp)m.tp=tp[1]+'/'+(+tp[1]+1);
  S.siswa.forEach(s=>{if(!s.nj||typeof s.nj!=='object')s.nj={};if(!s.rj||typeof s.rj!=='object')s.rj={};btqMigrasi(s)});
  migrasiKlp();autoSet()}
function kontrolTgl(){const m=S.set,oto=m.auto!==false,dis=oto?' disabled':'',y0=new Date().getFullYear(),th=[];
  for(let y=y0-4;y<=y0+2;y++)th.push(`${y}/${y+1}`);if(m.tp&&!th.includes(m.tp))th.push(m.tp);
  const op=(a,v)=>a.map(x=>`<option${x===v?' selected':''}>${esc(x)}</option>`).join('');
  return `<label>Tanggal rapor<input type="date" data-k="tgl" value="${esc(m.tgl)}"${dis}></label>
  <label>Semester<select data-k="semester"${dis}>${op(['I (Satu)','II (Dua)'],m.semester)}</select></label>
  <label>Tahun pelajaran<select data-k="tp"${dis}>${op(th,m.tp)}</select></label>`}
