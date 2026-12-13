/* ===== v1.102: PENILAIAN TASMI (Input Nilai › Tasmi). Nilai Tajwid 1–25, Makhroj 1–25, Kelancaran 25–50 per bagian/surah untuk Juz 1, 2, 3, 27–30. Disimpan di s.tasmi[juz]={p,t,S:[{t,m,k}],u} (field baru pada objek siswa; tanpa perubahan skema DB). Dokumen Word (.docx) per siswa dibuat dengan xlZip (tanpa pustaka baru). ===== */
const TSM_J={
1:["AL-BAQARAH AYAT 1 – 37","AL-BAQARAH AYAT 38 – 76","AL-BAQARAH AYAT 77 – 105","AL-BAQARAH AYAT 106 – 141"],
2:["AL-BAQARAH AYAT 142 – 176","AL-BAQARAH AYAT 177 – 202","AL-BAQARAH AYAT 203 – 230","AL-BAQARAH AYAT 231 – 252"],
3:["AL-BAQARAH AYAT 253 – 274","AL-BAQARAH AYAT 275 – 286","ALI IMRAN AYAT 1 – 56","ALI IMRAN AYAT 57 – 91"],
27:["ADZ-DZARIYAT","ATH-THUR","AN-NAJM","AL-QAMAR","AR-RAHMAN","AL-WAQI’AH","AL-HADID"],
28:["AL-MUJADILAH","AL-HASYR","AL-MUMTAHANAH","ASH-SHAF","AL-JUMU’AH","AL-MUNAFIQUN","AT-TAGHABUN","AT-THALAQ","AT-TAHRIM"],
29:["AL-MULK","AL-QALAM","AL-HAQQAH","AL-MA’ARIJ","NUH","AL-JIN","AL-MUZZAMMIL","AL-MUDDATSTSIR","AL-QIYAMAH","AL-INSAN","AL-MURSALAT"],
30:["AN-NABA","AN-NAZIAT","ABASA","AT-TAKWIR","AL-INFITHAR","AL-MUTHAFFIFIN","AL-INSYIQAQ","AL-BURUJ","AT-THARIQ","AL-A’LA","AL-GHASYIAH","AL-FAJR","AL-BALAD","ASY-SYAM","AL-LAIL","AD-DUHA","AL-INSYIRAH","AT-TIIN","AL-ALAQ","AL-QADR","AL-BAYYINAH","AL-ZALZALAH","AL-ADIYAT","AL-QARI’AH","AT-TAKATSUR","AL-ASHR","AL-HUMAZAH","AL-FIIL","AL-QURAISY","AL-MAUN","AL-KAUTSAR","AL-KAFIRUN","AN-NASR","AL-LAHAB","AL-IKHLAS","AL-FALAQ","AN-NAS"]};
const TSM_C=[['t','Tajwid',1,25],['m','Makhroj',1,25],['k','Kelancaran',25,50]];
const TSM_JUDUL='TASMI JUZ 1, 2, 26, 28, 29 dan 30';
const TSM_MIME='application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const TSM={id:'',juz:'30',peng:'',tgl:isoHari(new Date())};
try{TSM.peng=localStorage.getItem('btqTasmiPeng')||''}catch(e){}
const tsmGrade=n=>n>=90?['A','Mumtaz']:n>=80?['B','Jayyid Jiddan']:n>=70?['C','Jayyid']:n>=60?['D','Maqbul']:['–','Di bawah 60'];
const tsmFmt=n=>Number.isInteger(n)?String(n):n.toFixed(1);
const tsmN=(v,lo,hi)=>{v=Number(v);return Number.isFinite(v)?Math.min(hi,Math.max(lo,Math.round(v))):hi};
const tsmBaru=j=>TSM_J[j].map(()=>({t:25,m:25,k:50}));
const tsmJml=x=>x.t+x.m+x.k;
function tsmSis(){const L=S.ks;if(!L.length)return null;let s=L.find(z=>z.id===TSM.id);if(!s){s=L[0];TSM.id=s.id}return s}
const tsmRec=(s,j)=>{const r=s&&s.tasmi&&s.tasmi[j];return r&&Array.isArray(r.S)?r:null};
const tsmSkor=(r,j)=>TSM_J[j].map((_,i)=>{const x=(r&&r.S[i])||{};return {t:tsmN(x.t,1,25),m:tsmN(x.m,1,25),k:tsmN(x.k,25,50)}});
const tsmRata=(r,j)=>{const a=tsmSkor(r,j);return a.reduce((t,x)=>t+tsmJml(x),0)/a.length};
const tsmHari=v=>{if(!v)return '';const [y,m,d]=v.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'})};
function tsmTotalHTML(s,j){const r=tsmRec(s,j);if(!r)return '<span class="mut">Belum dinilai. Ketuk − atau + untuk mulai.</span>';const a=tsmRata(r,j),g=tsmGrade(a);return `<b>${tsmFmt(a)}</b> · ${g[0]} (${g[1]})`}
function tsmRekapHTML(){const j=TSM.juz,L=S.ks,n=L.filter(z=>tsmRec(z,j)).length;
  return `<h3 style="margin:0 0 4px">Rekap Juz ${j}</h3><p class="mut" style="margin:0 0 8px">${n} dari ${L.length} siswa sudah dinilai</p>`+
  L.map(z=>{const r=tsmRec(z,j),a=r?tsmRata(r,j):0;
    return `<div class="tsm-rk${z.id===TSM.id?' on':''}"><div class="i"><b>${esc(z.nama)}</b><small>${r?tsmFmt(a)+' ('+tsmGrade(a)[0]+')'+(r.t?' · '+tglF(r.t):''):'belum dinilai'}</small></div><button class="sm" data-tsx="buka" data-id="${esc(z.id)}">Buka</button>${r?`<button class="sm" data-tsx="wordid" data-id="${esc(z.id)}">Word</button>`:''}</div>`}).join('')}
function tsmIsi(){const s=tsmSis();
  if(!s)return '<div class="card"><p class="mut">Belum ada siswa. Tambahkan atau impor dulu di halaman Siswa.</p></div>';
  if(!TSM_J[TSM.juz])TSM.juz='30';
  const j=TSM.juz,r=tsmRec(s,j),sk=tsmSkor(r,j),p=r?(r.p||''):TSM.peng,t=(r&&r.t)||TSM.tgl;
  const top=`<div class="card"><p class="mut" style="margin:0 0 10px">Penilaian Tasmi per siswa dan juz. Mulai dari nilai penuh; kurangi sesuai kesalahan. Tersimpan otomatis di data siswa dan bisa diekspor ke dokumen Word.</p><div class="tsm-top">
  <label style="grid-column:1/-1">Siswa<select id="tsmS">${S.ks.map(z=>`<option value="${esc(z.id)}"${z.id===s.id?' selected':''}>${z.no}. ${esc(z.nama)}${tsmRec(z,j)?' ✓':''}</option>`).join('')}</select></label>
  <div class="row" style="margin:0;grid-column:1/-1"><button class="sm" data-tsx="prev">‹ Sebelumnya</button><button class="sm" data-tsx="next">Berikutnya ›</button></div>
  <label>Juz<select id="tsmJ">${Object.keys(TSM_J).map(k=>`<option value="${k}"${k===j?' selected':''}>Juz ${k}</option>`).join('')}</select></label>
  <label>Hari / tanggal<input type="date" id="tsmT" value="${esc(t)}"></label>
  <label style="grid-column:1/-1">Penguji<input type="text" id="tsmP" value="${esc(p)}" placeholder="Nama penguji" autocomplete="off"></label></div></div>`;
  const tot=`<div class="card tsm-tot"><span class="mut">Nilai total (rata-rata)</span><div id="tsmTot" class="tsm-tv">${tsmTotalHTML(s,j)}</div><div class="row"><button class="btn" data-tsx="word">Export Dokumen (Word)</button><button class="sm" id="tsmHapus" data-tsx="hapus"${r?'':' disabled'}>Hapus nilai juz ini</button></div></div>`;
  const sur=TSM_J[j].map((n,i)=>{const x=sk[i],jm=tsmJml(x);
    return `<div class="card tsm-sur" data-i="${i}"><div class="tsm-h"><span class="tsm-n">${i+1}. ${esc(n)}</span><span class="mut"><b data-tsm-s>${jm}</b> · <span data-tsm-g>${tsmGrade(jm)[0]}</span></span></div>`+
    TSM_C.map(([k,nm,lo,hi])=>`<div class="tsm-r"><div class="l">${nm}<small>${lo} – ${hi}</small></div><button class="tsm-b m" data-tk="${k}" data-d="-1" aria-label="Kurangi ${nm}"${x[k]<=lo?' disabled':''}>−</button><span class="tsm-v" data-tv="${k}">${x[k]}</span><button class="tsm-b" data-tk="${k}" data-d="1" aria-label="Tambah ${nm}"${x[k]>=hi?' disabled':''}>+</button></div>`).join('')+'</div>'}).join('');
  return top+tot+sur+`<div class="card" id="tsmRek" style="margin-top:12px">${tsmRekapHTML()}</div>`}
function tsmMeta(s){const j=TSM.juz,t=$('#tsmTot'),h=$('#tsmHapus'),rk=$('#tsmRek'),sel=$('#tsmS');
  if(t)t.innerHTML=tsmTotalHTML(s,j);if(h)h.disabled=!tsmRec(s,j);if(rk)rk.innerHTML=tsmRekapHTML();
  if(sel)[...sel.options].forEach(o=>{const z=S.ks.find(q=>q.id===o.value);if(z)o.textContent=`${z.no}. ${z.nama}${tsmRec(z,j)?' ✓':''}`})}
function tsmKartu(card,s,i){const j=TSM.juz,x=tsmSkor(tsmRec(s,j),j)[i],jm=tsmJml(x);
  TSM_C.forEach(([k,,lo,hi])=>{const v=card.querySelector(`[data-tv="${k}"]`);if(v)v.textContent=x[k];
    const a=card.querySelector(`[data-tk="${k}"][data-d="-1"]`),b=card.querySelector(`[data-tk="${k}"][data-d="1"]`);if(a)a.disabled=x[k]<=lo;if(b)b.disabled=x[k]>=hi});
  const a=card.querySelector('[data-tsm-s]'),g=card.querySelector('[data-tsm-g]');if(a)a.textContent=jm;if(g)g.textContent=tsmGrade(jm)[0]}
function tsmWord(s,j){const r=tsmRec(s,j);if(!r)return toast('Belum ada nilai Tasmi untuk siswa ini (Juz '+j+').');
  try{const sk=tsmSkor(r,j),nm=String(s.nama||'').trim(),pg=String(r.p||'').trim(),n=sk.length,a=tsmRata(r,j),G=tsmGrade(a),
    h=Math.max(260,Math.min(640,Math.floor((15300-3100)/(n+1)))),X=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'),
    run=(t,o)=>`<w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>${o.b?'<w:b/>':''}<w:sz w:val="${o.sz||20}"/></w:rPr><w:t xml:space="preserve">${X(t)}</w:t></w:r>`,
    par=(t,o={})=>`<w:p><w:pPr><w:spacing w:after="${o.after||0}" w:line="${o.lh||240}" w:lineRule="exact"/><w:jc w:val="${o.jc||'left'}"/></w:pPr>${[].concat(t).map(x=>run(x,o)).join('<w:r><w:br/></w:r>')}</w:p>`,
    tc=(w,t,o={})=>`<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${o.span?`<w:gridSpan w:val="${o.span}"/>`:''}<w:vAlign w:val="${o.va||'center'}"/></w:tcPr>${par(t,o)}</w:tc>`,
    tr=(cells,hh)=>`<w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="${hh||240}" w:hRule="${hh?'exact':'atLeast'}"/></w:trPr>${cells}</w:tr>`,
    tbl=(cols,rows,bd)=>`<w:tbl><w:tblPr><w:tblW w:w="${cols.reduce((x,y)=>x+y)}" w:type="dxa"/>${bd?`<w:tblBorders>${['top','left','bottom','right','insideH','insideV'].map(k=>`<w:${k} w:val="single" w:sz="6" w:space="0" w:color="000000"/>`).join('')}</w:tblBorders>`:''}<w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>${cols.map(c=>`<w:gridCol w:w="${c}"/>`).join('')}</w:tblGrid>${rows}</w:tbl>`,
    C7=[560,3200,1400,1400,1800,1200,1212],B={b:1,jc:'center'},
    head=tr(tc(560,'NO',B)+tc(3200,'SURAH',B)+tc(1400,['TAJWID','1 - 25'],B)+tc(1400,['MAKHROJ','1 - 25'],B)+tc(1800,['KELANCARAN','25 - 50'],B)+tc(1200,'NILAI TOTAL',B)+tc(1212,['GRADE','A, B, C, D'],{b:1,jc:'center',sz:18}),540),
    rows=TSM_J[j].map((nmS,i)=>{const x=sk[i];return tr(tc(560,String(i+1),{jc:'center'})+tc(3200,nmS)+tc(1400,String(x.t),{jc:'center'})+tc(1400,String(x.m),{jc:'center'})+tc(1800,String(x.k),{jc:'center'})+tc(1200,String(tsmJml(x)),{jc:'center'})+tc(1212,tsmGrade(tsmJml(x))[0],{jc:'center'}),h)}).join(''),
    tot=tr(tc(8360,'NILAI TOTAL',{span:5,jc:'center'})+tc(1200,String(tsmFmt(a)),{jc:'center'})+tc(1212,G[0],{jc:'center'}),h),
    info=tbl([5386,5386],tr(tc(5386,'NAMA        : '+nm)+tc(5386,'PENGUJI : '+pg))+tr(tc(5386,'HARI/TGL : '+tsmHari(r.t))+tc(5386,'JUZ            : '+j))),
    cat=tbl([5900,4872],tr(tc(5900,['CATATAN','A 90 - 100 = Mumtaz','B 80 – 89  = Jayyid Jiddan','C 70 – 79  = Jayyid','D 60 – 69  = Maqbul'],{va:'top'})+tc(4872,['Tanda tangan penguji','','','',pg||'............................'],{jc:'center',va:'top'}))),
    body=par('MADRASAH IBTIDAIYYAH KHOIRU UMMAH',{b:1,sz:24,jc:'center',lh:280})+par(TSM_JUDUL+' TAHUN PELAJARAN '+(S.set.tp||''),{b:1,sz:24,jc:'center',after:120,lh:280})+info+par('',{lh:100})+tbl(C7,head+rows+tot,1)+par('',{lh:100})+cat,
    NS='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"',
    doc=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${NS}><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="567" w:right="567" w:bottom="567" w:left="567" w:header="709" w:footer="709" w:gutter="0"/></w:sectPr></w:body></w:document>`,
    z=xlZip([{n:'[Content_Types].xml',d:'<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'},
      {n:'_rels/.rels',d:'<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'},
      {n:'word/document.xml',d:doc}]),
    b=new Blob([z],{type:TSM_MIME}),el=document.createElement('a');
    el.href=URL.createObjectURL(b);el.download=`Tasmi_${(nm||'siswa').replace(/[\\/:*?"<>|]+/g,'').replace(/\s+/g,'_')}_Juz${j}.docx`;document.body.append(el);el.click();setTimeout(()=>{el.remove();URL.revokeObjectURL(el.href)},4000);
    toast('Dokumen Tasmi '+(nm||'siswa')+' (Juz '+j+') dibuat.')}
  catch(e){toast('Ekspor gagal: '+(e&&e.message||e))}}
function tsmBind(){const V=$('#view');V.ontouchstart=V.ontouchend=null;
  const aktif=()=>S.page==='nilai'&&S.in.ts,atas=()=>{render();scrollTo(0,0)};
  V.onclick=e=>{if(!aktif())return;
    const m=e.target.closest('[data-ujm]');if(m){const v=m.dataset.ujm;S.in.uj=v==='1';S.in.ts=v==='2';const y=scrollY;render();scrollTo(0,y);return}
    const b=e.target.closest('[data-tk]');
    if(b){const s=tsmSis(),card=b.closest('[data-i]');if(!s||!card)return;const j=TSM.juz,i=+card.dataset.i,k=b.dataset.tk,C=TSM_C.find(c=>c[0]===k);
      let r=tsmRec(s,j);
      if(!r){r={p:TSM.peng,t:TSM.tgl,S:tsmBaru(j),u:Date.now()};(s.tasmi||(s.tasmi={}))[j]=r}
      else if(r.S.length!==TSM_J[j].length)r.S=tsmSkor(r,j);
      const x=r.S[i]||(r.S[i]={t:25,m:25,k:50});x[k]=Math.min(C[3],Math.max(C[2],tsmN(x[k],C[2],C[3])+ +b.dataset.d));
      r.u=Date.now();sv(s);tsmKartu(card,s,i);tsmMeta(s);return}
    const a=e.target.closest('[data-tsx]');if(!a)return;const w=a.dataset.tsx,L=S.ks,s=tsmSis();
    if(w==='prev'||w==='next'){if(!s)return;const n=L.indexOf(s)+(w==='next'?1:-1);if(n<0||n>=L.length)return toast(w==='next'?'Ini siswa terakhir.':'Ini siswa pertama.');TSM.id=L[n].id;return atas()}
    if(w==='buka'){TSM.id=a.dataset.id;return atas()}
    if(w==='word')return s&&tsmWord(s,TSM.juz);
    if(w==='wordid'){const z=L.find(q=>q.id===a.dataset.id);return z&&tsmWord(z,TSM.juz)}
    if(w==='hapus'){const j=TSM.juz,r=tsmRec(s,j);if(!r)return;
      if(!confirm('Hapus nilai Tasmi Juz '+j+' untuk '+s.nama+'?'))return;
      const lama=JSON.parse(JSON.stringify(r));delete s.tasmi[j];if(!Object.keys(s.tasmi).length)delete s.tasmi;sv(s);render();
      toast('Nilai Tasmi dihapus.',()=>{(s.tasmi||(s.tasmi={}))[j]=lama;sv(s);if(S.page==='nilai'&&S.in.ts)render()})}};
  V.onchange=e=>{if(!aktif())return;const t=e.target;
    if(t.id==='tsmS'){TSM.id=t.value;return atas()}
    if(t.id==='tsmJ'){TSM.juz=t.value;return atas()}
    if(t.id==='tsmT'){const s=tsmSis(),v=t.value;if(!v)return;TSM.tgl=v;const r=tsmRec(s,TSM.juz);if(r){r.t=v;sv(s);tsmMeta(s)}}};
  V.oninput=e=>{if(!aktif())return;const t=e.target;
    if(t.id==='tsmP'){TSM.peng=t.value;try{localStorage.setItem('btqTasmiPeng',t.value)}catch(x){}const s=tsmSis(),r=tsmRec(s,TSM.juz);if(r){r.p=t.value;sv(s)}}};
  V.onkeydown=e=>{if(aktif()&&e.key==='Enter'&&e.target.id==='tsmP'){e.preventDefault();e.target.blur()}}}

