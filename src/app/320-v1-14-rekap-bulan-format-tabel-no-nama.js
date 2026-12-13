/* ===== v1.14: REKAP BULAN FORMAT TABEL (No, Nama, Hafalan Awal Bulan, Tgl Awal, Hafalan Saat Ini, Tgl Terbaru, Status, Jumlah Setoran, Target, Keterangan) ===== */
const RT={j:'tahfidz',ym:'',k:0};
const bulanSmt=ym=>+String(ym).slice(5,7)>=7?1:2;
const kodeKelas=()=>S.set.kode||String(kelasNo()||String(S.set.kelas||'').split(' ')[0]||'');
function rtOpsi(){const st=new Set(rekTp(S.set.tp));st.add(hari().slice(0,7));
  S.ks.forEach(s=>(s.setoran||[]).forEach(e=>{if(/^\d{4}-\d{2}/.test(e.tgl||''))st.add(rekYm(e.tgl))}));return [...st].sort()}
/* Target menurut kelas & semester (semester dari bulan: Juli–Desember = 1, Januari–Juni = 2), memakai tabel TGT yang sama dengan Setoran.
   Tahfidz berjalan naik dari An-Naba (78) ke An-Nas (114); di bawah 78 = sudah melewati Juz 30. */
function rtTarget(j,e,ym,kn){if(!e)return '–';const T=TGT[kn||kelasNo()],sm=bulanSmt(ym);if(!T)return '–';
  if(j==='tahfidz'){if(e.tahap||e.surat<78)return 'Melampaui Target';
    const t1=T[1],t2=T[2];if(!t1||!t2||!t1.tah||!t2.tah)return '–';
    const a=(sm===1?t1:t2).tah[0],b=(sm===1?t1:t2).tah[1];
    if(e.surat>b||(e.surat===b&&e.selesai))return 'Tercapai';
    if(e.surat<a-1||(e.surat===a-1&&!e.selesai))return 'Prioritas (Tertinggal)';
    return 'Belum Tercapai (Proses)'}
  const t=T[sm];if(!t)return '–';
  if(e.bm==='quran')return t.iqra==='quran'?'Tercapai':'Melampaui Target';
  if(t.iqra==='quran')return 'Prioritas (Tertinggal)';
  if(e.iqra>t.iqra)return 'Melampaui Target';
  if(e.iqra===t.iqra)return 'Tercapai';
  return 'Prioritas (Tertinggal)'}
function rtPos(e){if(!e)return '–';
  if(e.j==='tahfidz'){if(e.tahap)return `Tahap ${e.tahap} (${e.selesai?'selesai':'belum selesai'})`;
    return `${e.surat}. ${SN[e.surat-1]} (${e.selesai?'Selesai':'ayat '+e.ayat})`}
  return e.pos||posTeks(e)}
const rtHead=j=>j==='btq'?['Posisi Awal Bulan','Tgl Awal','Posisi Saat Ini','Tgl Terbaru','Status','Jumlah Setoran','Target BTQ','Keterangan']
  :['Hafalan Awal Bulan','Tgl Awal','Hafalan Saat Ini','Tgl Terbaru','Status','Jumlah Setoran','Target Tahfidz','Keterangan'];
function rtHitung(j,ym,sis,kn){const a=ym+'-01',z=ym+'-31',
  srt=(x,y)=>x.tgl<y.tgl?-1:x.tgl>y.tgl?1:(x.t||0)-(y.t||0);
  return (sis||S.ks).map((s,i)=>{
    const all=(s.setoran||[]).filter(e=>e.j===j&&/^\d{4}-\d{2}-\d{2}$/.test(e.tgl||'')).sort(srt),
      bln=all.filter(e=>e.tgl>=a&&e.tgl<=z),pos=all.filter(e=>e.status!=='Murojaah'&&e.tgl<=z),
      pb=pos.filter(e=>e.tgl>=a),pr=pos.filter(e=>e.tgl<a),
      now=pos.length?pos[pos.length-1]:null,awal=pr.length?pr[pr.length-1]:(pb[0]||null),
      kk=bln.filter(e=>e.ket),kt=kk.length?kk[kk.length-1].ket:'';/* v1.53: hanya keterangan TERBARU yang pernah diisi di bulan itu (tanpa tanggal) */
    let st='Belum Setor';if(pb.length){const l=pb[pb.length-1];st=l.koor?'Setor ke Koordinator':l.harus?(j==='tahfidz'?'Setor ke Koordinator':'Harus Setor'):(l.status||'Bertambah')}else if(bln.length)st='Murojaah';
    return {s,urut:i+1,no:s.no,nama:s.nama,awal,now,n:bln.length,status:st,target:rtTarget(j,now,ym,kn),ket:kt}})}
function rtData(){const j=RT.j,sis=sisKlp(j,RT.k),rows=rtHitung(j,RT.ym,sis);
  return {j,ym:RT.ym,rows,grp:RT.k>0?klpNamaOf(j,RT.k):RT.k===-1?'Belum dikelompokkan':''}}
const rtJudul=D=>`Rekap ${D.j==='btq'?'BTQ':'Tahfidz'} - Kelas ${kodeKelas()}${D.grp?' - '+D.grp:''} - ${D.ym}`;
function rtDicetak(d){d=d||new Date();const p=n=>String(n).padStart(2,'0');
  return `Dicetak: ${p(d.getDate())} ${BLN_P[d.getMonth()]} ${d.getFullYear()} • ${p(d.getHours())}.${p(d.getMinutes())}`}
function rtBaris(r){const dt=e=>e?`<td class="c">${tglF(e.tgl)}</td>`:'<td class="c dim">–</td>',ps=e=>e?`<td>${esc(rtPos(e))}</td>`:'<td class="dim">–</td>';
  return `<tr><td class="c">${r.urut}</td><td class="nm">${esc(r.nama)}</td>${ps(r.awal)}${dt(r.awal)}${ps(r.now)}${dt(r.now)}<td>${esc(r.status)}</td><td class="jm">${r.n}</td><td>${esc(r.target)}</td><td>${esc(r.ket)}</td></tr>`}
function viewRekapT(){const N=S.ks.length;
  if(!N)return `<h1>Rekap Bulan</h1><div class="card"><p class="mut">Belum ada siswa. Tambahkan atau impor dulu di halaman Siswa.</p></div>`;
  const j=RT.j,op=rtOpsi();if(!RT.ym||!op.includes(RT.ym))RT.ym=hari().slice(0,7);
  if(RT.k===-1&&!klpHitung(j).x)RT.k=0;
  const D=rtData(),tot=D.rows.reduce((a,r)=>a+r.n,0),hs=D.rows.filter(r=>r.status==='Harus Setor'||r.status==='Setor ke Koordinator').length,bs=D.rows.filter(r=>r.status==='Belum Setor').length,
    sw=(k,t)=>`<button class="${j===k?'on':''}" data-rtj="${k}">${t}</button>`;
  return `<h1>Rekap Bulan</h1><div class="card"><div class="seg" style="margin-bottom:12px">${sw('tahfidz','Tahfidz')}${sw('btq','BTQ')}</div>${klpSeg('rtk',j,RT.k)}
  <label>Bulan<select id="rtB">${op.map(k=>`<option value="${k}"${k===RT.ym?' selected':''}>${rekLab(k)}</option>`).join('')}</select></label>
  <div class="row" style="margin-top:12px"><button class="btn" id="rtP">Cetak / PDF</button><button class="btn ghost" id="rtX">Unduh Excel</button></div>
  <p class="mut" style="margin-top:10px">PDF dicetak landscape A4: pilih "Simpan sebagai PDF" di jendela cetak. Kelompok mengikuti pilihan di atas (atur di Siswa › Kelompok).</p></div>
  <div class="card" style="margin-top:14px"><h3>${esc(rtJudul(D))}</h3><p class="mut" style="margin-bottom:6px">${D.rows.length} siswa · ${tot} setoran bulan ini · ${hs} ${j==='tahfidz'?'setor ke koordinator':'harus setor'} · ${bs} belum setor</p>
  ${D.rows.length?`<div class="rt-w"><table class="rt-t"><thead><tr>${['No','Nama Siswa',...rtHead(j)].map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${D.rows.map(rtBaris).join('')}</tbody></table></div>`:'<p class="mut">Tidak ada siswa di pilihan kelompok ini.</p>'}
  <details style="margin-top:12px"><summary>Cara membaca</summary><div class="mut" style="margin-top:8px"><p><b>Awal bulan</b> = posisi setoran terakhir sebelum tanggal 1 (bila belum ada, setoran pertama bulan itu). <b>Saat ini</b> = setoran terakhir sampai akhir bulan; setoran Murojaah tidak mengubah posisi.</p>
  <p><b>Status</b>: Setor ke Koordinator = setoran terakhir bulan itu sudah lulus dari guru (tahfidz atau BTQ) dan tinggal disetorkan ke koordinator; Harus Setor (BTQ) = bertanda harus setor lagi karena belum lancar; Bertambah / Mengulang mengikuti setoran terakhir; Belum Setor = tidak ada setoran di bulan itu.</p>
  <p><b>Target</b> (menurut kelas dan semester di Pengaturan): Melampaui = sudah melewati Juz 30; Tercapai = selesai sampai akhir target kelas; Proses = berada dalam rentang target kelas; Tertinggal = belum mencapai awal target semester (BTQ: jilid Iqra di bawah target).</p></div></details></div>`}
function rtHal(D,per){const E=esc,H=rtHead(D.j),R=D.rows,pg=[];for(let i=0;i<R.length;i+=per)pg.push(R.slice(i,i+per));if(!pg.length)pg.push([]);
  const dt=E(rtDicetak()),lg=S.set.logo||LOGO_DEF,ft=E(S.set.footer||''),cw=[8,45,38,22,38,22,22,16,37,25];
  return pg.map((rs,pi)=>`<div class="rkt-pg"><div class="rkt-top"><div class="rkt-dt">${dt}</div><img class="rkt-lg" alt="" src="${lg}"><div class="rkt-ti">${E(rtJudul(D))}</div></div><div class="rkt-ln"></div><table class="rkt-tb"><colgroup>${cw.map(w=>`<col style="width:${w}mm">`).join('')}</colgroup><thead><tr>${['No','Nama Siswa',...H].map(h=>`<th>${E(h)}</th>`).join('')}</tr></thead><tbody>${rs.map(rtBaris).join('')}</tbody></table><div class="rkt-ft"><span>${ft}</span><span>Halaman ${pi+1} dari ${pg.length}</span></div></div>`)}
/* Cetak: @page portrait terlindungi tidak diubah di berkas; gaya landscape disisipkan sementara hanya selama cetak rekap ini. */
function rtSiapCetak(){const D=rtData();if(!D.rows.length){toast('Tidak ada siswa di daftar ini.');return false}
  const pa=$('#printArea'),mm=96/25.4,H=(210-14)*mm;let per=18;
  for(;per>=3;per--){pa.innerHTML=rtHal(D,per).join('');
    if([...pa.querySelectorAll('.rkt-pg')].every(g=>g.querySelector('.rkt-tb').getBoundingClientRect().bottom-g.getBoundingClientRect().top<=H))break}
  const old=document.getElementById('rtLand');if(old)old.remove();
  const st=document.createElement('style');st.id='rtLand';st.textContent='@page{size:A4 landscape;margin:0}';document.head.append(st);
  const t0=document.title;document.title='Rekap-'+(D.j==='btq'?'BTQ':'Tahfidz')+'-'+kodeKelas()+(D.grp?'-'+D.grp.replace(/\s+/g,'_'):'')+'-'+D.ym;
  window.onafterprint=()=>{document.title=t0;pa.innerHTML='';st.remove()};return true}
const rtCetak=()=>{if(rtSiapCetak())setTimeout(()=>print(),60)};
async function rtExcel(){try{await loadX()}catch(_){return toast('Pustaka Excel gagal dimuat. Sambungkan internet sekali, lalu coba lagi.')}
  const D=rtData(),U=XLSX.utils,H=['No','Nama Siswa',...rtHead(D.j)],
    rows=D.rows.map(r=>[r.urut,r.nama,r.awal?rtPos(r.awal):'–',r.awal?tglF(r.awal.tgl):'–',r.now?rtPos(r.now):'–',r.now?tglF(r.now.tgl):'–',r.status,r.n,r.target,r.ket]),
    ws=U.aoa_to_sheet([[rtJudul(D)],[rtDicetak()],[],H,...rows]);
  ws['!merges']=[{s:{r:0,c:0},e:{r:0,c:9}},{s:{r:1,c:0},e:{r:1,c:9}}];
  ws['!cols']=[{wch:5},{wch:30},{wch:28},{wch:13},{wch:28},{wch:13},{wch:14},{wch:10},{wch:24},{wch:60}];
  const wb=U.book_new();U.book_append_sheet(wb,ws,'Rekap '+(D.j==='btq'?'BTQ':'Tahfidz'));
  XLSX.writeFile(wb,`rekap-${D.j}-${kodeKelas()}-${D.ym}.xlsx`);toast('Rekap diekspor.')}
function viewRekapMode(){const lama=REK.m==='lama';let h=REK.m==='lk'?viewRekapLk():lama?viewRekap():viewRekapT();
  const sw=`<div class="seg" style="margin-bottom:12px"><button class="${lama?'':'on'}" data-rm="tabel">Rekap bulan</button><button class="${lama?'on':''}" data-rm="lama">Antarbulan</button><button class="${REK.m==='lk'?'on':''}" data-rm="lk">Semua kelas</button></div>`;
  if(lama)h=h.replace('<div class="grid" style="margin-top:12px;gap:10px">',()=>klpSeg('rkg',REK.j==='btq'?'btq':'tahfidz',REK.kg||0)+'<div class="grid" style="margin-top:12px;gap:10px">');
  return h.replace('</h1>',()=>'</h1>'+sw)}
function bindRekapT(){if(!S.ks.length)return;const re=()=>{const y=scrollY;render();scrollTo(0,y)};
  document.querySelectorAll('[data-rtj]').forEach(b=>b.onclick=()=>{RT.j=b.dataset.rtj;RT.k=0;re()});
  document.querySelectorAll('[data-rtk]').forEach(b=>b.onclick=()=>{RT.k=+b.dataset.rtk;re()});
  $('#rtB').onchange=e=>{RT.ym=e.target.value;re()};$('#rtP').onclick=rtCetak;$('#rtX').onclick=rtExcel}
function bindRekapAll(){const re=()=>{const y=scrollY;render();scrollTo(0,y)};
  document.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{REK.m=b.dataset.rm;re()});
  if(REK.m==='lama'){bindRekapBln();document.querySelectorAll('[data-rkg]').forEach(b=>b.onclick=()=>{REK.kg=+b.dataset.rkg;re()})}
  else if(REK.m==='lk')bindRekapLk();else bindRekapT()}
VIEWS.rekap=viewRekapMode;
