/* ===== v1.8: RAPOR JUZ 29-1 ===== */
function raporJuzHTML(s,j){const m=S.set,g=RP.lg,R=(s.rj&&s.rj[j])||{},A=Object.fromEntries(BTQ_K.map(k=>[k,btqNilai(s,k)])),T=R.tahap||[],E=esc,
  pcv=(a,b)=>{const q=a&&(a.raw||a.status)?a:b;return q?(q.raw||pcText(q)):''},
  tr=(h,c,x)=>`<tr style="height:${h}mm"${x||''}>${c}</tr>`,
  td=(c,v,cs)=>`<td class="${c}"${cs>1?` colspan="${cs}"`:''}>${v===''||v==null?'':`<span>${E(v)}</span>`}</td>`,
  W=178,tiga=juzTiga(j),nb=tiga.length,bw=W/nb,
  bl=tiga.map(jj=>juzSurat(jj).map(x=>({n:x.n,nm:SN[x.n-1]+(x.lo>1||x.hi<NS[x.n-1]?` (${x.lo}–${x.hi})`:''),v:((s.nj&&s.nj[jj])||{})[x.n]||''}))),
  mx=Math.max(...bl.map(b=>b.length)),
  cg=(a)=>`<colgroup>${a.map(w=>`<col style="width:${w}mm">`).join('')}</colgroup>`,
  tbl=(cols,rows)=>`<table class="rp">${cg(cols)}${rows}</table>`;
  const ttl=tbl([W],tr(5.6,`<td class="s1"><span>LAPORAN HASIL BELAJAR AKHIR SEMESTER BTQ - TAHFIDZ</span></td>`)+tr(5.6,`<td class="s1"><span>${E('TAHUN PELAJARAN '+m.tp)}</span></td>`)).replace('<table class="rp">','<table class="rp" style="margin-bottom:3mm">');
  const id=tbl([31,20,4,56,20,4,43],
    tr(6,td('s2','')+td('s2','NAMA')+td('s3',':')+td('s5',s.nama)+td('s2','KELAS')+td('s3',':')+td('s5',m.kelas))+
    tr(6,td('s2','')+td('s2','NIS/NISN')+td('s3',':')+td('s5',(s.nis||'')+' / '+(s.nisn||''))+td('s2','SEMESTER')+td('s3',':')+td('s5',m.semester))+
    tr(6,td('s2','')+td('s2','Target')+td('s3',':')+td('s5',m.target,4))).replace('<table class="rp">','<table class="rp" style="margin-bottom:2mm">');
  const cA=[];bl.forEach(()=>cA.push(6,bw-22,16));
  let ra=tr(4.6,`<td class="rj-b rj-sec" style="border:0" colspan="${nb*3}"><span>A.  ${E("TAHFIDZ AL-QUR'AN JUZ "+tiga.join(', ').replace(/, (\d+)$/,' & $1'))}</span></td>`);
  ra+=tr(5,tiga.map((jj,i)=>`<td class="rj-b rj-g${i?' rj-bl':' rj-bl'} rj-br" colspan="3"><span>JUZ ${jj}</span></td>`).join(''));
  ra+=tr(6.2,tiga.map(()=>`<td class="rj-b rj-h rj-bl"><span>NO.</span></td><td class="rj-b rj-h"><span>NAMA SURAT</span></td><td class="rj-b rj-h rj-br"><span>PREDIKAT</span></td>`).join(''));
  for(let r=0;r<mx;r++){const L=r===mx-1?' rj-bb':'';
    ra+=tr(4.5,bl.map(b=>{const x=b[r];return `<td class="rj-b rj-bl${L}">${x?`<span>${x.n}</span>`:''}</td><td class="rj-b rj-l rj-nm${L}">${x?`<span>${E(x.nm)}</span>`:''}</td><td class="rj-b rj-br${L}">${x&&x.v?`<span>${E(x.v)}</span>`:''}</td>`}).join(''))}
  const tA=tbl(cA,ra);
  const asp=(h,rows,tail)=>tbl([8,110,28,32],tr(5,`<td class="rj-b rj-sec" style="border:0" colspan="4"><span>${h}</span></td>`)+
    tr(6.2,`<td class="rj-b rj-h rj-bl">NO.</td><td class="rj-b rj-h">ASPEK</td><td class="rj-b rj-h">NILAI</td><td class="rj-b rj-h rj-br">KETERANGAN</td>`.replace(/>(NO\.|ASPEK|NILAI|KETERANGAN)</g,'><span>$1</span><'))+
    rows.map(([n,l,v,pcF],i)=>{const last=i===rows.length-1;
      return pcF?tr(4.5,`<td class="rj-b rj-bl rj-bb"><span>${n}</span></td><td class="rj-b rj-l rj-a rj-pc rj-bb"><span>${E(l)}</span></td><td class="rj-b rj-l rj-a rj-pc rj-br rj-bb" colspan="2"><span class="fit">${E(v)}</span></td>`)
      :tr(4.5,`<td class="rj-b rj-bl"><span>${n}</span></td><td class="rj-b rj-l rj-a"><span>${E(l)}</span></td><td class="rj-b"><span>${E(v)}</span></td><td class="rj-b rj-br"></td>`)}).join('')).replace('<table class="rp">','<table class="rp" style="margin-top:1mm">');
  const tB=ujRaporJuz(s,tbl,tr,E);
  const tC=asp('C.  BTQ',[[1,'Kelancaran',A.kl||''],[2,'Tajwid',A.tjB||''],[3,'Makhroj',A.mkB||''],[4,'Menulis Hijaiyah',A.mn||''],[5,'Membaca Harian',A.mb||''],[6,'P E N C A P A I A N',pcv(pcBtqKini(s)),1]]);
  const rD=tiga.flatMap((jj,ci)=>{const p=tahapJuz(jj),Tj=((s.rj&&s.rj[jj])||{}).tahap||[];
    return [[ci*2+1,`Juz ${jj} – Tahap I ( ${rngTeks(p.t1)} )`,Tj[0]||''],[ci*2+2,`Juz ${jj} – Tahap II ( ${rngTeks(p.t2)} )`,Tj[1]||'']]});
  const tD=asp('D.  TAHAPAN TAHFIDZ',rD);
  const lg=tbl([89,89],tr(4,td('s62','Keterangan :')+td('s62',''))+tr(4,td('s63','90 - 100  =  Mumtaz ( A )')+td('s63','80 - 89  =  Jayyid Jiddan ( A - )'))+tr(4,td('s63','70 - 79  =  Jayyid ( B )')+td('s63','60 - 69  =  Maqbul ( C )'))).replace('<table class="rp">','<table class="rp" style="margin-top:2mm">');
  const sg=tbl([89,89],tr(4.5,td('s3','Mengetahui,')+td('s3',m.tempat))+tr(4.5,td('s3','Kepala '+m.madrasah)+td('s3','Guru Tahfidz'))+tr(17,'')+tr(5,td('s64',m.kepala)+td('s64',m.guru))).replace('<table class="rp">','<table class="rp" style="margin-top:3mm">');
  return `<div class="page"><div class="rj-w">${ttl}${id}${tA}${tB}${tC}${tD}${lg}${sg}</div>
  <img class="lg" alt="" src="${S.set.logo||LOGO_DEF}" style="left:${g[0]}mm;top:${g[1]}mm;width:${g[2]}mm;height:${g[3]}mm"></div>`}
/* v1.124: kolom PREDIKAT surat di rapor selalu huruf. Nilai angka 60-100 ditampilkan sebagai predikatnya (skala keterangan rapor);
   data tersimpan tetap angka. Angka di luar 60-100 dibiarkan apa adanya agar kelihatan dan bisa dibetulkan guru. */
const hurufNilai=v=>{const n=String(v).trim()===''?NaN:+String(v).replace(',','.');return n>=60&&n<=100?(n>=90?'A':n>=80?'A-':n>=70?'B':'C'):v};
const hurufSemua=o=>Object.fromEntries(Object.entries(o||{}).map(([k,v])=>[k,hurufNilai(v)]));
const rapHuruf=s=>({...s,surat:hurufSemua(s.surat),nj:Object.fromEntries(Object.entries(s.nj||{}).map(([j,o])=>[j,hurufSemua(o)]))});
const rapJ=(s,j)=>{const m=S.set,g0=m.guru;m.guru=guruRapor(s);try{return j===30?raporHTML({...rapHuruf(s),pcBTQ:pcBtqKini(s)}):raporJuzHTML(rapHuruf(s),juzLead(j))}finally{m.guru=g0}};
/* v1.118: CETAK SEMUA JUZ TERISI. Rapor paket juz (29-28-27, 26-1-2, ...) dianggap terisi bila ada minimal satu nilai surat (selain "–") di salah satu juz paketnya. */
const nsTerisi=v=>!!v&&v!=='-'&&v!=='–';
const juzTerisi=s=>PKT.map(g=>g[0]).filter(l=>juzTiga(l).some(jj=>Object.values((s.nj&&s.nj[jj])||{}).some(nsTerisi)));
const juz30Terisi=s=>Object.values(s.surat||{}).some(nsTerisi);
const kurangBC=s=>ujKurang(s,29)+BTQ_K.filter(k=>!btqNilai(s,k)).length;
function cetakTerisi(list,j30){autoSet();list=(list||[S.ks[S.rp]]).filter(Boolean);if(!list.length)return toast('Pilih siswa dulu.');
  const hs=[],ada=[],bc=[];
  list.forEach(s=>{const L=juzTerisi(s),a30=j30&&juz30Terisi(s);if(!L.length&&!a30)return;ada.push(s);if(kurangBC(s))bc.push(s);if(a30)hs.push([s,30]);L.forEach(j=>hs.push([s,j]))});
  if(!ada.length)return toast('Belum ada nilai surat yang terisi untuk siswa yang dipilih.');
  const ngs=list.length-ada.length;
  if(!confirm(`Akan mencetak ${hs.length} halaman rapor (${ada.length} siswa, hanya juz yang sudah ada nilai suratnya${j30?', termasuk Juz 30':''}).${ngs?`\n${ngs} siswa dilewati karena belum ada nilai surat yang terisi.`:''}${bc.length?`\n\nBagian B/C belum lengkap: ${bc.slice(0,6).map(s=>s.no+'. '+s.nama).join(', ')}${bc.length>6?` dan ${bc.length-6} lainnya`:''}.`:''}\n\nLanjut cetak?`))return;
  const pa=$('#printArea');pa.innerHTML=hs.map(([s,j])=>rapJ(s,j)).join('');fitText(pa);
  const t0=document.title;document.title=ada.length===1?'Rapor-semua-juz-'+ada[0].nama.replace(/\s+/g,'_'):'Rapor-semua-juz-'+S.set.kelas.split(' ')[0]+'-'+ada.length+'-siswa';
  window.onafterprint=()=>{document.title=t0;pa.innerHTML=''};setTimeout(()=>print(),60)}
/* v1.122: CETAK PER KELOMPOK TAHFIDZ (urut nomor absen). semua=true: semua juz terisi; selain itu juz yang sedang dipilih.
   cetak() ada di berkas terlindungi, jadi nama berkas PDF diberi nama kelompok sesudah dipanggil (hanya bila cetak benar-benar jalan). */
function cetakKlp(g,semua,j30){const t0=document.title;if(semua)cetakTerisi(sisKlp('tahfidz',g),j30);else cetak(sisKlp('tahfidz',g));
  if(document.title!==t0)document.title+='-'+klpNamaOf('tahfidz',g).replace(/[^\p{L}\p{N}]+/gu,'_')}
function klpCetakHTML(){const c=klpHitung('tahfidz');
  if(!(c[1]+c[2]))return '<p class="mut" style="margin:12px 0 6px">Cetak per kelompok tahfidz: atur dulu anggotanya di Siswa › Kelompok Tahfidz & BTQ.</p>';
  return `<p class="mut" style="margin:12px 0 6px"><b>Per kelompok tahfidz</b> (juz yang dipilih di atas, atau semua juz terisi):</p>${[1,2].filter(g=>c[g]).map(g=>`<div class="row" style="margin:0 0 8px"><button class="btn" data-cklp="${g}">Cetak ${esc(klpNamaOf('tahfidz',g))} (${c[g]})</button><button class="btn ghost" data-cklpj="${g}">${esc(klpNamaOf('tahfidz',g))}, semua juz terisi</button></div>`).join('')}${c.x?`<p class="mut" style="margin:0">${c.x} siswa belum berkelompok, tidak ikut tercetak di sini.</p>`:''}`}
function viewRapor(){const N=S.ks.length;
  if(!N)return `<h1>Rapor</h1><div class="card"><p class="mut">Belum ada siswa. Tambahkan atau impor dulu di halaman Siswa.</p></div>`;
  S.rp=Math.min(S.rp,N-1);
  return `<h1>Rapor</h1><div class="card"><label>Juz rapor<select id="rjz">${rjOpsi().map(j=>`<option value="${j}"${j===juzLead(S.rjuz||30)?' selected':''}>Juz ${juzLbl(j)}${j===30?' (format asli)':''}</option>`).join('')}</select></label><div class="nav" style="margin-top:12px"><button class="sm" data-rn="-1" aria-label="Sebelumnya">‹</button><div class="mid"><select id="rsel">${S.ks.map((s,i)=>`<option value="${i}"${i===S.rp?' selected':''}>${s.no}. ${esc(s.nama)}</option>`).join('')}</select></div><button class="sm" data-rn="1" aria-label="Berikutnya">›</button></div>
  <div class="row"><button class="btn" id="pr">Cetak</button><button class="btn ghost" id="pdf">Unduh PDF</button><button class="btn ghost rfOnly" id="prFull">Lihat penuh</button></div><div class="row" style="margin-top:8px"><button class="btn ghost" id="prJz">Cetak semua juz terisi</button></div><p class="mut" id="prJzN" style="margin-top:6px"></p><label class="ckr"><input type="checkbox" id="inc30" checked> Sertakan Juz 30 (bila terisi)</label><p class="mut" style="margin-top:10px">Di jendela cetak: kertas A4, margin "Tidak ada", skala 100%.</p></div><div class="card isi" id="isiRp" style="margin-bottom:14px"></div><div class="pvw" id="pvw"><div id="pv"></div></div>
  <div class="card" style="margin-top:14px"><details><summary>Cetak banyak siswa / per kelompok / satu kelas</summary><div class="row"><button class="btn" id="prAll">Cetak satu kelas (${N})</button></div>${klpCetakHTML()}<p class="mut" style="margin:12px 0 6px"><b>Semua juz terisi</b> (Juz 30 dan Juz 29 ke bawah yang sudah ada nilai suratnya):</p><div class="row"><button class="btn ghost" id="prAllJz">Satu kelas, semua juz terisi</button><button class="btn ghost" id="prSelJz">Terpilih, semua juz terisi</button></div><p class="mut" style="margin:12px 0 6px">Atau pilih siswa tertentu (urutan sesuai nomor absen):</p><div class="row" style="margin:0 0 6px"><button class="sm" id="ckAll">Pilih semua</button><button class="sm" id="ckNone">Kosongkan</button></div><div id="cklist">${S.ks.map(s=>`<label class="ckr"><input type="checkbox" class="ck" value="${s.id}"${S.sel.has(s.id)?' checked':''}> ${s.no}. ${esc(s.nama)}</label>`).join('')}</div><button class="btn" id="prSel">Cetak terpilih (<span id="nsel">0</span>)</button><p class="mut" style="margin-top:10px">Di jendela cetak, pilih "Simpan sebagai PDF" untuk mendapat satu file berisi semua halaman.</p></details></div>`}
function bindRapor(){if(!S.ks.length)return;
  const sh=()=>{const s=S.ks[S.rp],pv=$('#pv');if(!s||!pv)return;pv.innerHTML=rapJ(s,S.rjuz||30);fitText(pv);isiRapor(s);
    {const L=juzTerisi(s),n=$('#prJzN');if(n){const T=[...(juz30Terisi(s)?['30']:[]),...L.map(juzLbl)];n.textContent=T.length?`Siswa ini: ${T.length} rapor terisi (Juz ${T.join('; ')}).`:'Siswa ini belum punya nilai surat yang terisi.'}}
    const k=Math.min(1,($('#view').clientWidth-32)/793.7);pv.style.cssText=`transform:scale(${k});transform-origin:0 0;width:793.7px`;
    const w=$('#pvw');w.style.width=793.7*k+'px';w.style.height=1122.5*k+'px'};
  sh();$('#rsel').onchange=e=>{S.rp=+e.target.value;sh()};$('#rjz').onchange=e=>{S.rjuz=+e.target.value;sh()};
  document.querySelectorAll('[data-rn]').forEach(b=>b.onclick=()=>{const N=S.ks.length;S.rp=(S.rp+ +b.dataset.rn+N)%N;render()});
  {const pf=$('#prFull');if(pf)pf.onclick=rpFull;const pw=$('#pvw');if(pw)pw.onclick=()=>{if(innerWidth<820)rpFull()}}
  $('#pr').onclick=()=>cetak();$('#pdf').onclick=()=>{cetak();toast('Di jendela cetak, pilih "Simpan sebagai PDF".')};
  const selL=()=>S.ks.filter(s=>S.sel.has(s.id)),ns=()=>{$('#nsel').textContent=selL().length};ns();
  $('#cklist').onchange=e=>{const t=e.target;if(!t.classList.contains('ck'))return;t.checked?S.sel.add(t.value):S.sel.delete(t.value);ns()};
  $('#ckAll').onclick=()=>{S.ks.forEach(s=>S.sel.add(s.id));document.querySelectorAll('.ck').forEach(c=>c.checked=true);ns()};
  $('#ckNone').onclick=()=>{S.sel.clear();document.querySelectorAll('.ck').forEach(c=>c.checked=false);ns()};
  $('#prAll').onclick=()=>cetak(S.ks);
  {const i30=()=>!!($('#inc30')||{}).checked;document.querySelectorAll('[data-cklp]').forEach(b=>b.onclick=()=>cetakKlp(+b.dataset.cklp));document.querySelectorAll('[data-cklpj]').forEach(b=>b.onclick=()=>cetakKlp(+b.dataset.cklpj,true,i30()))}$('#prSel').onclick=()=>cetak(selL());
  {const i30=()=>!!($('#inc30')||{}).checked;$('#prJz').onclick=()=>cetakTerisi([S.ks[S.rp]],i30());$('#prAllJz').onclick=()=>cetakTerisi(S.ks,i30());$('#prSelJz').onclick=()=>cetakTerisi(selL(),i30())}
  window.onresize=()=>{if(S.page==='rapor')sh()}}
