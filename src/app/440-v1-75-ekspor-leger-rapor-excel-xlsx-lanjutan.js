const xlN2C=n=>{let s='';while(n){const r=(n-1)%26;s=String.fromCharCode(65+r)+s;n=(n-1-r)/26}return s},xlC2N=c=>[...c].reduce((a,ch)=>a*26+ch.charCodeAt(0)-64,0),
  xlX=t=>String(t).replace(/[&<>"\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]||'')),
  xlCell=(ref,s,k,v)=>k==='n'?`<c r="${ref}" s="${s}"><v>${v}</v></c>`:k==='f'?`<c r="${ref}" s="${s}" t="str"><f>${xlX(v)}</f></c>`:(k==='s'&&v!=='')?`<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${xlX(v)}</t></is></c>`:`<c r="${ref}" s="${s}"/>`,
  xlRows=rows=>rows.map(r=>`<row r="${r.r}"${r.h?` ht="${r.h}" customHeight="1"`:''}>${r.c.slice().sort((a,b)=>xlC2N(a[0])-xlC2N(b[0])).map(c=>xlCell(c[0]+r.r,c[1],c[2],c[3])).join('')}</row>`).join('');
function xlSheet(o){return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">${o.pr||''}<sheetViews>${o.view}</sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>${o.cols.map(c=>`<col min="${c[0]}" max="${c[1]}" width="${c[2]}" customWidth="1"${c[3]?' hidden="1"':''}/>`).join('')}</cols><sheetData>${xlRows(o.rows)}</sheetData>${o.merges.length?`<mergeCells count="${o.merges.length}">${o.merges.map(m=>`<mergeCell ref="${m}"/>`).join('')}</mergeCells>`:''}${o.tail||''}</worksheet>`}
/* juz yang sudah ada isiannya */
const xlAda30=()=>S.ks.some(s=>[s.surat,s.hadist,s.doa,s.aspek].some(o=>o&&Object.values(o).some(Boolean))||(s.tahap||[]).some(Boolean)||(s.pcBTQ&&(s.pcBTQ.raw||s.pcBTQ.status))||(s.pcTah&&(s.pcTah.raw||s.pcTah.status)));
const xlAdaP=l=>S.ks.some(s=>{const R=(s.rj&&s.rj[l])||{};return juzTiga(l).some(jj=>Object.values((s.nj&&s.nj[jj])||{}).some(Boolean)||(((s.rj&&s.rj[jj])||{}).tahap||[]).some(Boolean))||Object.values(R.aspek||{}).some(Boolean)||BTQ_K.some(k=>btqNilai(s,k))||!!(R.pcBTQ&&(R.pcBTQ.raw||R.pcBTQ.status))});
/* sheet ledger: G=30 (kolom sama dengan leger asli, bisa diimpor ulang) atau juz pertama paket (kolom = surat ketiga juz) */
function xlLedger(G){const sis=S.ks,cols=[],grp=[],add=(h,w,key,s8,s9,g,hid)=>cols.push({h,w,key,s8,s9,g,hid:!!hid});
  const has=f=>sis.some(s=>f(s)),idx={};
  if(G===30){
    for(let i=0;i<48;i++)add(i+1,2.71,s=>(s.surat||{})[i+1],41,68,'surat',!has(s=>(s.surat||{})[i+1]));grp.push(['Tahfidz',5,52,17,19,22]);
    for(let i=0;i<14;i++)add(i+1,2.71,s=>(s.hadist||{})[i+1],48,75,'hadist',!has(s=>(s.hadist||{})[i+1]));grp.push(['Hadist',53,66,25,19,19]);
    for(let i=0;i<11;i++)add(i+1,3.43,s=>(s.doa||{})[i+1],51,76,'doa',!has(s=>(s.doa||{})[i+1]));grp.push(['DOA',67,77,28,19,19]);
    const AL=['Tajwid','Makhroj','Murojaah','KELANCARAN','TAJWID','MAKHROJ','MENULIS','MEMBACA'],AW=[9.43,9.86,10.29,10.57,9.71,10,11.29,10.29];
    AL.forEach((l,i)=>add(l,AW[i],s=>(s.aspek||{})[ASPEK[i]],i<3?52:55,i<3?52:55));grp.push(['TAHFIDZ',78,80,31,19,19],['BTQ',81,85,32,19,19]);
    add('BTQ',22,s=>(pcBtqKini(s).raw||pcText(pcBtqKini(s))),51,77);add('Tahfidz',23.43,s=>(pcTahKini(s).raw||pcText(pcTahKini(s))),51,77);grp.push(['Pencapaian',86,87,34,22,22]);
    for(let i=0;i<5;i++)add('Tahap '+(i+1),9.14,s=>(s.tahap||[])[i],57,57);grp.push(['Tahapan',88,92,37,19,22]);
  }else{
    const tg=juzTiga(G);let c=5;idx.surat={};idx.tahap={};
    tg.forEach(jj=>{const a=c;juzSurat(jj).forEach(x=>{idx.surat[jj+':'+x.n]=c++;add(x.n,4.7,s=>((s.nj&&s.nj[jj])||{})[x.n],41,68,'surat')});grp.push(['Juz '+jj,a,c-1,17,19,22])});
    const R=s=>(s.rj&&s.rj[G])||{},a0=c;
    [['Tajwid','tjT'],['Makhroj','mkT'],['Murojaah','mrT'],['KELANCARAN','kl'],['TAJWID','tjB'],['MAKHROJ','mkB'],['MENULIS','mn'],['MEMBACA','mb']].forEach(([l,k],i)=>{(idx.asp||(idx.asp={}))[k]=c++;add(l,10,s=>BTQ_K.includes(k)?btqNilai(s,k):(R(s).aspek||{})[k],i<3?52:55,i<3?52:55)});
    grp.push(['TAHFIDZ',a0,a0+2,31,19,19],['BTQ',a0+3,a0+7,32,19,19]);
    idx.pcB=c++;add('BTQ',22,s=>(pcBtqKini(s).raw||pcText(pcBtqKini(s))),51,77);idx.pcT=c++;add('Tahfidz',23.43,s=>(pcTahKini(s).raw||pcText(pcTahKini(s))),51,77);grp.push(['Pencapaian',c-2,c-1,34,22,22]);
    const t0=c;tg.forEach(jj=>{idx.tahap[jj]=[c,c+1];[0,1].forEach(i=>{c++;add(`Juz ${jj} T${i+1}`,10,s=>(((s.rj&&s.rj[jj])||{}).tahap||[])[i],57,57)})});grp.push(['Tahapan',t0,c-1,37,19,22]);
  }
  const nc=4+cols.length+1,gc=nc;/* kolom terakhir = guru tahfidz (tanda tangan rapor per kelompok) */
  const rows=[],name='ledger '+G,last=Math.max(9,8+sis.length),m=S.set,R=(r,c)=>{const o={r,h:14.25,c};rows.push(o);return o};
  const info=[['KELAS',m.kelas],['Guru Tahfidz',m.guru],['Semester',m.semester],['Tanggal',m.tempat],['Target Tahfidz',m.target]];
  info.forEach(([a,v],i)=>R(i+1,[['A',2,'s',a],['B',1],['C',1],['D',7,'s',v||'']]));
  R(6,Array.from({length:gc},(_,i)=>[xlN2C(i+1),3,'n',i+1]));
  const r7=[['A',12,'s','NO'],['B',13,'s','NIS'],['C',12,'s','NISN'],['D',14,'s','NAMA']],r8=[['A',38],['B',39],['C',38],['D',40]],merges=['A7:A8','B7:B8','C7:C8','D7:D8'];
  grp.forEach(([t,a,b,s1,s2,s3])=>{for(let k=a;k<=b;k++)r7.push([xlN2C(k),k===a?s1:k===b?s3:s2,...(k===a?['s',t]:[])]);if(b>a)merges.push(`${xlN2C(a)}7:${xlN2C(b)}7`)});
  r7.push([xlN2C(gc),14,'s','GURU TAHFIDZ (TTD RAPOR)']);r8.push([xlN2C(gc),40]);merges.push(xlN2C(gc)+'7:'+xlN2C(gc)+'8');
  cols.forEach((c,i)=>r8.push([xlN2C(5+i),c.s8,typeof c.h==='number'?'n':'s',c.h]));
  R(7,r7);R(8,r8);
  sis.forEach((s,k)=>{const r=9+k,cs=[['A',60,'n',s.no||k+1],['B',63,'s',s.nis||''],['C',64,'s',s.nisn||''],['D',66,'s',s.nama]];
    cols.forEach((c,i)=>{const v=c.key(s);cs.push([xlN2C(5+i),c.s9,...(v!==undefined&&v!==null&&v!==''?['s',String(v)]:[])])});cs.push([xlN2C(gc),66,'s',guruRapor(s)||'']);R(r,cs)});
  const cw=[[1,1,7.29],[2,2,13.43],[3,3,13.86],[4,4,33.43]];cols.forEach((c,i)=>cw.push([5+i,5+i,c.w,c.hid]));cw.push([gc,gc,34]);
  const view=`<sheetView workbookViewId="0"><pane xSplit="4" ySplit="8" topLeftCell="E9" activePane="bottomRight" state="frozen"/><selection pane="topRight" activeCell="E1" sqref="E1"/><selection pane="bottomLeft" activeCell="A9" sqref="A9"/><selection pane="bottomRight" activeCell="E9" sqref="E9"/></sheetView>`;
  const xml=xlSheet({pr:'<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>',view,cols:cw,rows,merges,tail:'<pageMargins left="0.3" right="0.3" top="0.4" bottom="0.4" header="0.2" footer="0.2"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/>'});
  return {name,xml,last,nc:gc,idx,G,names:sis.map(s=>s.nama)}}
/* sheet Rapot: tata letak dari berkas contoh; nama dipilih di J5, isi diambil dengan rumus dari sheet ledger */
function xlRapot(G,led){const T=JSON.parse(JSON.stringify(XL_TPL.rap)),m=S.set,rows=T.rows,merges=T.merges.slice(),sh=led.name,L=led.last,rng=`'${sh}'!$A$9:$${xlN2C(led.nc)}$${L}`;
  const F=c=>`IFERROR(INDEX(${rng},MATCH($J$5,'${sh}'!$D$9:$D$${L},0),${c})&"","")`;
  const get=r=>rows.find(x=>x.r===r),put=(ref,k,v)=>{const q=/^([A-Z]+)(\d+)$/.exec(ref),row=get(+q[2]);if(!row)return;let c=row.c.find(x=>x[0]===q[1]);if(!c){c=[q[1],0];row.c.push(c)}c.length=2;if(k)c.push(k,v)};
  put('B3','s','TAHUN PELAJARAN '+(m.tp||''));put('J5','s',led.names[0]||'');put('T54','s',m.tempat||'');put('D55','s','Kepala '+(m.madrasah||''));put('D59','s',m.kepala||'');put('X59','f',F(led.nc));
  rows.forEach(r=>r.c.forEach(c=>{if(c[2]==='f'){const q=/VLOOKUP\(#REF!,'ledger 30'!\$A\$9:\$C[A-Z]\$32,(\d+),0\)/.exec(c[3]);if(q)c[3]=F(+q[1])}}));
  if(G!==30){const tg=juzTiga(G),nb=tg.length,B=[['A','B','G'],['J','L','T'],['W','Y','AD']],hd=['B12','L12','Y12'];
    if(nb>=3){/* satu baris tahap tambahan (6 baris tahap): sisipkan setelah baris 49, geser baris di bawahnya */
      const at=50,sh1=ref=>ref.replace(/([A-Z]+)(\d+)/g,(a,c,r)=>c+(+r>=at?+r+1:+r));
      rows.forEach(r=>{if(r.r>=at)r.r++});for(let i=0;i<merges.length;i++)merges[i]=sh1(merges[i]);
      const pr=get(49),nr={r:at,h:pr.h,c:pr.c.map(c=>[c[0],c[1]])};rows.push(nr);rows.sort((a,b)=>a.r-b.r);
      merges.filter(x=>/^[A-Z]+49:[A-Z]+49$/.test(x)).forEach(x=>merges.push(x.replace(/49/g,String(at))))}
    put('B10','s',"TAHFIDZ ALQUR'AN JUZ "+juzLbl(G));
    for(let r=13;r<=25;r++)B.forEach(b=>b.forEach(c=>put(c+r,null)));
    B.forEach((b,bi)=>{const jj=tg[bi];if(!jj){put(hd[bi],'s','NAMA SURAT');return}put(hd[bi],'s','NAMA SURAT - JUZ '+jj);
      juzSurat(jj).slice(0,13).forEach((x,k)=>{const r=13+k;put(b[0]+r,'n',x.n);put(b[1]+r,'s',SN[x.n-1]+(x.lo>1||x.hi<NS[x.n-1]?` (${x.lo}–${x.hi})`:''));put(b[2]+r,'f',F(led.idx.surat[jj+':'+x.n]))})});
    [['tjT',29],['mkT',30],['mrT',31]].forEach(([k,r])=>put('T'+r,'f',F(led.idx.asp[k])));put('T32','f',F(led.idx.pcT));
    [['kl',36],['tjB',37],['mkB',38],['mn',39],['mb',40]].forEach(([k,r])=>put('T'+r,'f',F(led.idx.asp[k])));put('T41','f',F(led.idx.pcB));
    for(let i=0;i<(nb>=3?6:5);i++){const r=45+i;if(i>=nb*2){put('A'+r,null);put('B'+r,null);put('T'+r,null);continue}const jj=tg[i>>1],p=tahapJuz(jj),q=i&1;
      put('A'+r,'n',i+1);put('B'+r,'s',`Juz ${jj} – Tahap ${q?'II':'I'} ( ${rngTeks(q?p.t2:p.t1)} )`);put('T'+r,'f',F(led.idx.tahap[jj][q]))}
  }
  const lastRow=rows[rows.length-1].r;
  const dv=`<dataValidations count="1"><dataValidation type="list" allowBlank="0" showInputMessage="1" showErrorMessage="1" promptTitle="Pilih nama siswa" prompt="Pilih nama dari daftar; leger dan rapor berubah otomatis." errorTitle="Nama tidak ada" error="Pilih nama dari daftar." sqref="J5"><formula1>'${sh}'!$D$9:$D$${L}</formula1></dataValidation></dataValidations>`;
  const xml=xlSheet({pr:'<sheetPr><pageSetUpPr/></sheetPr>',view:'<sheetView showGridLines="0" workbookViewId="0"/>',cols:T.cols,rows,merges,tail:dv+'<printOptions horizontalCentered="1"/><pageMargins left="0.31496062992126" right="0.30571668957367326" top="0.354330708661417" bottom="0.5511855981297602" header="0" footer="0"/><pageSetup paperSize="9" scale="80" orientation="portrait"/><drawing r:id="rId1"/>'});
  return {name:'Rapot '+G,xml,lastRow}}
/* zip tanpa kompresi (store) + CRC32, supaya tidak butuh pustaka */
const XL_CRC=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function xlCrc(d){let c=0xFFFFFFFF;for(let i=0;i<d.length;i++)c=XL_CRC[(c^d[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0}
function xlZip(files){const en=new TextEncoder(),out=[],cen=[],u16=v=>[v&255,(v>>8)&255],u32=v=>[v&255,(v>>8)&255,(v>>16)&255,(v>>>24)&255];let off=0;
  files.forEach(f=>{const nm=en.encode(f.n),d=typeof f.d==='string'?en.encode(f.d):f.d,crc=xlCrc(d),n=d.length,
    lh=new Uint8Array([0x50,0x4b,3,4,...u16(20),...u16(0x800),...u16(0),...u16(0),...u16(0x21),...u32(crc),...u32(n),...u32(n),...u16(nm.length),...u16(0)]);
    out.push(lh,nm,d);cen.push(new Uint8Array([0x50,0x4b,1,2,...u16(20),...u16(20),...u16(0x800),...u16(0),...u16(0),...u16(0x21),...u32(crc),...u32(n),...u32(n),...u16(nm.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(off)]),nm);
    off+=lh.length+nm.length+n});
  const cl=cen.reduce((a,b)=>a+b.length,0),end=new Uint8Array([0x50,0x4b,5,6,0,0,0,0,...u16(files.length),...u16(files.length),...u32(cl),...u32(off),0,0]);
  return new Blob([...out,...cen,end],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})}
function xlLogo(){let m=/^data:image\/(png|jpeg|jpg);base64,(.*)$/.exec(S.set.logo||'')||/^data:image\/(png|jpeg|jpg);base64,(.*)$/.exec(LOGO_DEF);
  const b=atob(m[2]),d=new Uint8Array(b.length);for(let i=0;i<b.length;i++)d[i]=b.charCodeAt(i);return {ext:m[1]==='png'?'png':'jpg',d}}
function xlBuku(gs){const NS_='xmlns="http://schemas.openxmlformats.org/package/2006/relationships"',H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',lg=xlLogo(),files=[],sh=[];
  gs.forEach(G=>{const led=xlLedger(G),rp=xlRapot(G,led);sh.push({n:led.name,xml:led.xml},{n:rp.name,xml:rp.xml,rap:rp.lastRow})});
  files.push({n:'[Content_Types].xml',d:`${H}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="${lg.ext}" ContentType="image/${lg.ext==='png'?'png':'jpeg'}"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sh.map((s,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`+(s.rap?`<Override PartName="/xl/drawings/drawing${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>`:'')).join('')}</Types>`});
  files.push({n:'_rels/.rels',d:`${H}<Relationships ${NS_}><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`});
  files.push({n:'xl/workbook.xml',d:`${H}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView activeTab="1"/></bookViews><sheets>${sh.map((s,i)=>`<sheet name="${xlX(s.n)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets><definedNames>${sh.map((s,i)=>s.rap?`<definedName name="_xlnm.Print_Area" localSheetId="${i}">'${s.n}'!$A$1:$AG$${s.rap}</definedName>`:'').join('')}</definedNames><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`});
  files.push({n:'xl/_rels/workbook.xml.rels',d:`${H}<Relationships ${NS_}>${sh.map((s,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${sh.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`});
  files.push({n:'xl/styles.xml',d:XL_STY});
  const dr=`${H}<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><xdr:oneCellAnchor><xdr:from><xdr:col>0</xdr:col><xdr:colOff>171450</xdr:colOff><xdr:row>1</xdr:row><xdr:rowOff>104775</xdr:rowOff></xdr:from><xdr:ext cx="1019175" cy="981075"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="2" name="logo"/><xdr:cNvPicPr preferRelativeResize="0"/></xdr:nvPicPr><xdr:blipFill><a:blip r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill><xdr:spPr><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor></xdr:wsDr>`;
  sh.forEach((s,i)=>{files.push({n:`xl/worksheets/sheet${i+1}.xml`,d:s.xml});
    if(s.rap){files.push({n:`xl/worksheets/_rels/sheet${i+1}.xml.rels`,d:`${H}<Relationships ${NS_}><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing${i+1}.xml"/></Relationships>`},{n:`xl/drawings/drawing${i+1}.xml`,d:dr},{n:`xl/drawings/_rels/drawing${i+1}.xml.rels`,d:`${H}<Relationships ${NS_}><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/logo.${lg.ext}"/></Relationships>`})}});
  files.push({n:'xl/media/logo.'+lg.ext,d:lg.d});return xlZip(files)}
function eksporXl(){if(!S.ks.length)return toast('Belum ada siswa untuk diekspor.');
  try{const lain=rjOpsi().slice(1).filter(xlAdaP),gs=(xlAda30()||!lain.length)?[30,...lain]:lain,b=xlBuku(gs),a=document.createElement('a');
    a.href=URL.createObjectURL(b);a.download=`leger-rapor-btq-tahfidz-${kodeKelas()||'kelas'}-${new Date().toISOString().slice(0,10)}.xlsx`;document.body.append(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(a.href)},4000);
    toast(`Leger + rapor diekspor (${gs.map(g=>'Juz '+juzLbl(g)).join(', ')}). Buka sheet Rapot, pilih nama di kolom NAMA.`)}
  catch(e){toast('Ekspor gagal: '+(e&&e.message||e))}}

