/* ===== OTOMATIS: semester, tahun pelajaran, tanggal rapor (mengikuti tanggal hari ini) ===== */
const AUTO_K=['semester','tp','tempat'],BLN_P=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const isoHari=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,
  tglOk=v=>/^\d{4}-\d{2}-\d{2}$/.test(v||'');
function tglParse(tp){const x=String(tp||'').match(/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);if(!x)return'';
  const b=BLN_P.findIndex(n=>n.toLowerCase()===x[2].toLowerCase());if(b<0)return'';
  return `${x[3]}-${String(b+1).padStart(2,'0')}-${x[1].padStart(2,'0')}`}
function autoSet(d=new Date()){const m=S.set;
  if(!m.kota)m.kota=String(m.tempat||'').split(',')[0].trim()||'Cikarang Selatan';
  if(m.auto!==false){const y=d.getFullYear(),ganjil=d.getMonth()>=6;
    m.semester=ganjil?'I (Satu)':'II (Dua)';m.tp=ganjil?`${y}/${y+1}`:`${y-1}/${y}`;m.tgl=isoHari(d)}
  else if(!tglOk(m.tgl))m.tgl=tglParse(m.tempat)||isoHari(d);
  const [y,mo,dd]=m.tgl.split('-').map(Number);
  m.tempat=`${m.kota}, ${dd} ${BLN_P[mo-1]} ${y}`;targetOto(m)}
