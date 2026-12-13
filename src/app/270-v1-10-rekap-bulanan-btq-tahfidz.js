/* ===== v1.10: REKAP BULANAN BTQ/TAHFIDZ ===== */
const REK={j:'tahfidz',a:'',b:'',tp:''};
const rekYm=d=>String(d||'').slice(0,7);
const rekLab=ym=>{const [y,m]=ym.split('-');return BLN_P[m-1]+' '+y};
const rekLabS=ym=>{const [y,m]=ym.split('-');return BLN[m-1]+' '+y.slice(2)};
function rekRange(a,b){const o=[];if(!/^\d{4}-\d{2}$/.test(a||'')||!/^\d{4}-\d{2}$/.test(b||''))return o;let [y,m]=a.split('-').map(Number);const [y2,m2]=b.split('-').map(Number);
  while((y<y2||(y===y2&&m<=m2))&&o.length<240){o.push(y+'-'+String(m).padStart(2,'0'));m++;if(m>12){m=1;y++}}return o}
function rekTp(tp){const m=/^(\d{4})\/(\d{4})$/.exec(tp||'');const y=m?+m[1]:new Date().getFullYear();return rekRange(y+'-07',(y+1)+'-06')}
function rekOpsi(j,sis){const st=new Set(rekTp(S.set.tp));(sis||S.ks).forEach(s=>(s.setoran||[]).forEach(e=>{if(e.j===j&&e.maju&&/^\d{4}-\d{2}/.test(e.tgl||''))st.add(rekYm(e.tgl))}));return [...st].sort()}
function rekPos(e){return e?(e.pos||posTeks(e)):''}
function rekTg(e){const [y,m,t]=e.tgl.split('-');return (+t)+' '+BLN[m-1]}
function rekHitung(j,a,b,sis){const bl=rekRange(a,b);
  return (sis||sisKlp(j,REK.kg)).map(s=>{const per={};
    (s.setoran||[]).filter(e=>e.j===j&&e.maju&&e.tgl).sort((x,y)=>x.tgl<y.tgl?-1:x.tgl>y.tgl?1:(x.t||0)-(y.t||0)).forEach(e=>{const k=rekYm(e.tgl);if(!per[k])per[k]={aw:e,tr:e,n:0};per[k].tr=e;per[k].n++});
    return {no:s.no,nama:s.nama,bln:bl.map(k=>per[k]||null),kini:lastSet(s,j)||null}})}
function rekAtur(){const op=rekOpsi(REK.j),d=rekTp(S.set.tp);
  if(REK.tp!==S.set.tp||!op.includes(REK.a)||!op.includes(REK.b)){REK.tp=S.set.tp;REK.a=d[0];REK.b=d[d.length-1]}
  if(REK.a>REK.b){const t=REK.a;REK.a=REK.b;REK.b=t}return op}
const rekSel=(id,op,cur)=>`<select id="${id}">${op.map(k=>`<option value="${k}"${k===cur?' selected':''}>${rekLab(k)}</option>`).join('')}</select>`;
const rekCel=c=>c?`<div>${esc(rekPos(c.aw))}</div><small class="mut">${rekTg(c.aw)}</small>`:'<span class="mut">–</span>';
function viewRekap(){const N=S.ks.length;
  if(!N)return `<h1>Rekap Bulanan</h1><div class="card"><p class="mut">Belum ada siswa. Tambahkan atau impor dulu di halaman Siswa.</p></div>`;
  const op=rekAtur(),bl=rekRange(REK.a,REK.b),D=rekHitung(REK.j,REK.a,REK.b),jn=REK.j==='tahfidz'?'Tahfidz':'BTQ';
  const head=`<tr><th class="rkp-n" rowspan="2">Siswa</th>${bl.map(k=>`<th colspan="2">${rekLab(k)}</th>`).join('')}<th rowspan="2">Terbaru saat ini</th></tr><tr>${bl.map(()=>'<th>Awal</th><th>Terbaru</th>').join('')}</tr>`;
  const body=D.map(r=>`<tr><td class="rkp-n"><b>${r.no}.</b> ${esc(r.nama)}</td>${r.bln.map(c=>c?`<td>${rekCel({aw:c.aw})}</td><td>${c.n>1?rekCel({aw:c.tr}):'<span class="mut">sama</span>'}</td>`:'<td><span class="mut">–</span></td><td><span class="mut">–</span></td>').join('')}<td>${r.kini?`${rekCel({aw:r.kini})}`:'<span class="mut">–</span>'}</td></tr>`).join('');
  return `<h1>Rekap Bulanan</h1><div class="card"><div class="seg" id="rkJ"><button data-rj="tahfidz" class="${REK.j==='tahfidz'?'on':''}">Tahfidz</button><button data-rj="btq" class="${REK.j==='btq'?'on':''}">BTQ</button></div>
  <div class="grid" style="margin-top:12px;gap:10px"><label>Dari bulan${rekSel('rkA',op,REK.a)}</label><label>Sampai bulan${rekSel('rkB',op,REK.b)}</label></div>
  <div class="row" style="margin-top:12px"><button class="btn" id="rkX">Unduh Excel</button><button class="btn ghost" id="rkP">Cetak / PDF</button></div>
  <p class="mut" style="margin-top:10px">Hanya setoran maju (status Bertambah) yang dihitung. Awal = posisi setelah setoran pertama bulan itu; Terbaru = posisi setelah setoran terakhir bulan itu ("sama" bila hanya satu setoran). Bulan tanpa setoran tampil –. Bawaan: tahun pelajaran ${esc(S.set.tp)} (Juli–Juni).</p></div>
  <div class="card" style="margin-top:14px"><h3>Rekap ${jn} · ${bl.length} bulan · ${D.length} siswa</h3><div class="rkp-w"><table class="rkp-t"><thead>${head}</thead><tbody>${body}</tbody></table></div></div>`}
function bindRekapBln(){if(!S.ks.length)return;
  const re=()=>{const y=scrollY;render();scrollTo(0,y)};
  document.querySelectorAll('#rkJ [data-rj]').forEach(b=>b.onclick=()=>{REK.j=b.dataset.rj;REK.a=REK.b='';re()});
  $('#rkA').onchange=e=>{REK.a=e.target.value;re()};$('#rkB').onchange=e=>{REK.b=e.target.value;re()};
  $('#rkX').onclick=rekExcel;$('#rkP').onclick=rekPdf}
async function rekExcel(){rekAtur();
  try{await loadX()}catch(_){return toast('Pustaka Excel gagal dimuat. Sambungkan internet sekali, lalu coba lagi.')}
  const j=REK.j,jn=j==='tahfidz'?'TAHFIDZ':'BTQ',bl=rekRange(REK.a,REK.b),D=rekHitung(j,REK.a,REK.b),U=XLSX.utils;
  const h1=['NO','NAMA'],h2=['',''];bl.forEach(k=>{h1.push(rekLab(k),'');h2.push('Awal','Terbaru')});h1.push('TERBARU SAAT INI');h2.push('');
  const x=c=>c?`${rekPos(c)} (${rekTg(c)})`:'–';
  const rows=D.map(r=>{const a=[r.no,r.nama];r.bln.forEach(c=>a.push(c?x(c.aw):'–',c?x(c.tr):'–'));a.push(r.kini?x(r.kini):'–');return a});
  const ws=U.aoa_to_sheet([[`REKAP SETORAN ${jn} BULANAN`],[S.set.madrasah+' · Kelas '+S.set.kelas+' · Tahun Pelajaran '+S.set.tp],['Periode: '+(bl.length?rekLab(bl[0])+' – '+rekLab(bl[bl.length-1]):'-')+' · hanya setoran maju (Bertambah)'],[],h1,h2,...rows]);
  const mg=[{s:{r:4,c:0},e:{r:5,c:0}},{s:{r:4,c:1},e:{r:5,c:1}}];bl.forEach((_,i)=>mg.push({s:{r:4,c:2+2*i},e:{r:4,c:3+2*i}}));const lc=2+2*bl.length;mg.push({s:{r:4,c:lc},e:{r:5,c:lc}});
  ws['!merges']=mg;ws['!cols']=[{wch:5},{wch:30},...bl.flatMap(()=>[{wch:26},{wch:26}]),{wch:28}];
  const wb=U.book_new();U.book_append_sheet(wb,ws,'Rekap '+(j==='tahfidz'?'Tahfidz':'BTQ'));
  XLSX.writeFile(wb,`rekap-${j}-${REK.a}_${REK.b}.xlsx`);toast('Rekap diekspor.')}
function rekHal(j,a,b,sis,per){const jn=j==='tahfidz'?'TAHFIDZ':'BTQ',bl=rekRange(a,b),D=rekHitung(j,a,b,sis),E=esc,G=[];
  for(let i=0;i<bl.length;i+=3)G.push(bl.slice(i,i+3));if(!G.length)G.push([]);
  per=per||28;const pg=[];for(let i=0;i<D.length;i+=per)pg.push(D.slice(i,i+per));if(!pg.length)pg.push([]);
  const out=[];G.forEach((g,gi)=>{const last=gi===G.length-1;pg.forEach((rs,pi)=>{
    const cg=`<col style="width:6mm"><col style="width:31mm">${g.map(()=>'<col style="width:20.5mm"><col style="width:20.5mm">').join('')}${last?'<col style="width:30mm">':''}`;
    const w=37+g.length*41+(last?30:0);
    const hd=`<tr><th rowspan="2">NO</th><th rowspan="2">NAMA</th>${g.map(k=>`<th colspan="2">${rekLab(k).toUpperCase()}</th>`).join('')}${last?'<th rowspan="2">TERBARU SAAT INI</th>':''}</tr><tr>${g.map(()=>'<th>Awal</th><th>Terbaru</th>').join('')}</tr>`;
    const c=(e)=>e?`<td>${E(rekPos(e))}<small>${rekTg(e)}</small></td>`:'<td class="rkp-k">–</td>';
    const bd=rs.map(r=>{const ix=bl.indexOf(g[0]);return `<tr><td>${r.no}</td><td class="rkp-l">${E(r.nama)}</td>${g.map((_,k)=>{const q=r.bln[ix+k];return c(q&&q.aw)+c(q&&q.tr)}).join('')}${last?c(r.kini):''}</tr>`}).join('');
    out.push(`<div class="rkp-pg"><div class="rkp-h">REKAP SETORAN ${jn} BULANAN</div><div class="rkp-s">${E(S.set.madrasah)} · Kelas ${E(S.set.kelas)} · Tahun Pelajaran ${E(S.set.tp)}</div><div class="rkp-s">Bulan ${E(g.length?rekLab(g[0])+(g.length>1?' – '+rekLab(g[g.length-1]):''):'-')} · halaman ${out.length+1}</div><table class="rkp-p" style="width:${w}mm"><colgroup>${cg}</colgroup><thead>${hd}</thead><tbody>${bd}</tbody></table><div class="rkp-f">Hanya setoran maju (status Bertambah). Awal = posisi setelah setoran pertama bulan itu; Terbaru = setelah setoran terakhir bulan itu. – = tidak ada setoran.</div></div>`)})});
  return out}
function rekPdf(){rekAtur();if(!S.ks.length)return toast('Belum ada siswa.');
  const pa=$('#printArea'),mm=96/25.4;let per=28;
  for(;per>=4;per-=4){pa.innerHTML=rekHal(REK.j,REK.a,REK.b,null,per).join('');
    if([...pa.querySelectorAll('.rkp-pg')].every(p=>p.querySelector('.rkp-f').getBoundingClientRect().bottom-p.getBoundingClientRect().top<=288*mm))break}
  const t0=document.title;document.title='Rekap-'+(REK.j==='tahfidz'?'Tahfidz':'BTQ')+'-'+REK.a+'_'+REK.b;
  window.onafterprint=()=>{document.title=t0;pa.innerHTML=''};setTimeout(()=>print(),60)}
