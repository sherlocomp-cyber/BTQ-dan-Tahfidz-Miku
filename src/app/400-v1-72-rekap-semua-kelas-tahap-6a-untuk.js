/* ===== v1.72: REKAP SEMUA KELAS (Tahap 6a, untuk koordinator / kepala madrasah) =====
   Ringkasan per kelas dari S.siswa (semua kelas di perangkat ini; kelas tanpa siswa tidak ditampilkan). Memakai rtHitung/rtTarget yang sama
   dengan Rekap bulan (target menurut nomor kelas), jadi angkanya identik. Tanpa perubahan skema DB. */
const LK={j:'tahfidz',ym:''};
const LK_H=['No','Kelas','Guru','Siswa','Sudah setor','Belum setor','Ke koordinator','Total setoran','Melampaui','Tercapai','Proses','Tertinggal','Tanpa data'],LK_W=[8,14,46,14,18,18,22,20,22,22,22,22,25];
function lkOpsi(){const st=new Set([hari().slice(0,7)]);S.siswa.forEach(s=>(s.setoran||[]).forEach(e=>{if(/^\d{4}-\d{2}/.test(e.tgl||''))st.add(rekYm(e.tgl))}));return [...st].sort()}
function lkGuru(k){const o=k===S.set.kelasAktif?S.set:((S.set.kls||{})[k]||{});return [...new Set([o.guru,...(o.guruT||[])].map(x=>String(x||'').trim()).filter(Boolean))].join(', ')}
function lkData(){const j=LK.j,ym=LK.ym,rows=[],T={n:0,sudah:0,belum:0,kor:0,tot:0,mel:0,ter:0,pro:0,tg:0,tan:0};
  KLS_ALL.forEach(k=>{const sis=S.siswa.filter(x=>x.kelas===k);if(!sis.length)return;
    const R=rtHitung(j,ym,sis,klsT(k)),c={k,guru:lkGuru(k),n:R.length,belum:0,kor:0,tot:0,mel:0,ter:0,pro:0,tg:0,tan:0};
    R.forEach(r=>{if(r.status==='Belum Setor')c.belum++;if(r.status==='Harus Setor'||r.status==='Setor ke Koordinator')c.kor++;c.tot+=r.n;
      const t=r.target;if(t==='Melampaui Target')c.mel++;else if(t==='Tercapai')c.ter++;else if(/^Belum Tercapai/.test(t))c.pro++;else if(/^Prioritas/.test(t))c.tg++;else c.tan++});
    c.sudah=c.n-c.belum;rows.push(c);Object.keys(T).forEach(x=>T[x]+=c[x])});
  return {j,ym,rows,tot:T}}
const lkJudul=D=>`Rekap Semua Kelas - ${D.j==='btq'?'BTQ':'Tahfidz'} - ${D.ym}`;
const lkSel=(c,i,tot)=>[tot?'':i+1,tot?'Total':c.k,tot?'':c.guru,c.n,c.sudah,c.belum,c.kor,c.tot,c.mel,c.ter,c.pro,c.tg,c.tan];
function lkBaris(c,i,tot){const v=lkSel(c,i,tot);return `<tr${tot?' style="font-weight:700"':''}>${v.map((x,n)=>`<td class="${n===2?'':'c'}${n===1?' nm':''}">${esc(String(x))}</td>`).join('')}${tot?'':''}</tr>`}
function viewRekapLk(){const j=LK.j,op=lkOpsi();if(!LK.ym||!op.includes(LK.ym))LK.ym=hari().slice(0,7);
  const D=lkData(),sw=(k,t)=>`<button class="${j===k?'on':''}" data-lkj="${k}">${t}</button>`;
  if(!D.rows.length)return `<h1>Rekap Bulan</h1><div class="card"><p class="mut">Belum ada siswa di kelas mana pun di perangkat ini.</p></div>`;
  return `<h1>Rekap Bulan</h1><div class="card"><div class="seg" style="margin-bottom:12px">${sw('tahfidz','Tahfidz')}${sw('btq','BTQ')}</div>
  <label>Bulan<select id="lkB">${op.map(k=>`<option value="${k}"${k===LK.ym?' selected':''}>${rekLab(k)}</option>`).join('')}</select></label>
  <div class="row" style="margin-top:12px"><button class="btn" id="lkP">Cetak / PDF</button><button class="btn ghost" id="lkX">Unduh Excel</button></div>
  <p class="mut" style="margin-top:10px">Ringkasan semua kelas untuk koordinator dan kepala madrasah. PDF dicetak landscape A4. Kelas yang belum punya siswa di perangkat ini tidak ditampilkan.</p></div>
  <div class="card" style="margin-top:14px"><h3>${esc(lkJudul(D))}</h3><p class="mut" style="margin-bottom:6px">${D.rows.length} kelas · ${D.tot.n} siswa · ${D.tot.tot} setoran bulan ini · ${D.tot.belum} belum setor</p>
  <div class="rt-w"><table class="rt-t"><thead><tr>${LK_H.map(h=>`<th>${esc(h)}</th>`).join('')}<th>Rincian</th></tr></thead><tbody>${D.rows.map((c,i)=>lkBaris(c,i).replace('</tr>',`<td class="c"><button class="sm" data-lkb="${c.k}">Buka</button></td></tr>`)).join('')}${lkBaris(D.tot,0,1).replace('</tr>','<td></td></tr>')}</tbody></table></div>
  <details style="margin-top:12px"><summary>Cara membaca</summary><div class="mut" style="margin-top:8px"><p>Angka dihitung sama dengan Rekap bulan tiap kelas. <b>Ke koordinator</b> = siswa yang setoran terakhir bulan itu bertanda harus setor ke koordinator (tahfidz) atau harus setor lagi (BTQ). <b>Melampaui / Tercapai / Proses / Tertinggal</b> = status target menurut kelas dan semester; <b>Tanpa data</b> = belum ada setoran sampai akhir bulan itu. Tombol Buka membuka kelas tersebut di Rekap bulan.</p></div></details></div>`}
function bindRekapLk(){const re=()=>{const y=scrollY;render();scrollTo(0,y)};
  document.querySelectorAll('[data-lkj]').forEach(b=>b.onclick=()=>{LK.j=b.dataset.lkj;re()});
  const B=$('#lkB');if(!B)return;B.onchange=e=>{LK.ym=e.target.value;re()};$('#lkP').onclick=lkCetak;$('#lkX').onclick=lkExcel;
  document.querySelectorAll('[data-lkb]').forEach(b=>b.onclick=()=>{kelasPilih(b.dataset.lkb);kelasUI();RT.j=LK.j;RT.ym=LK.ym;RT.k=0;REK.m='tabel';render();scrollTo(0,0)})}
function lkHal(D){const E=esc,lg=S.set.logo||LOGO_DEF,ft=E(S.set.footer||'');
  return `<div class="rkt-pg"><div class="rkt-top"><div class="rkt-dt">${E(rtDicetak())}</div><img class="rkt-lg" alt="" src="${lg}"><div class="rkt-ti">${E(lkJudul(D))}</div></div><div class="rkt-ln"></div><table class="rkt-tb"><colgroup>${LK_W.map(w=>`<col style="width:${w}mm">`).join('')}</colgroup><thead><tr>${LK_H.map(h=>`<th>${E(h)}</th>`).join('')}</tr></thead><tbody>${D.rows.map((c,i)=>lkBaris(c,i)).join('')}${lkBaris(D.tot,0,1)}</tbody></table><div class="rkt-ft"><span>${ft}</span><span>Halaman 1 dari 1</span></div></div>`}
function lkCetak(){const D=lkData();if(!D.rows.length)return toast('Belum ada siswa.');
  const pa=$('#printArea');pa.innerHTML=lkHal(D);
  const old=document.getElementById('rtLand');if(old)old.remove();
  const st=document.createElement('style');st.id='rtLand';st.textContent='@page{size:A4 landscape;margin:0}';document.head.append(st);
  const t0=document.title;document.title='Rekap-Semua-Kelas-'+(D.j==='btq'?'BTQ':'Tahfidz')+'-'+D.ym;
  window.onafterprint=()=>{document.title=t0;pa.innerHTML='';st.remove()};setTimeout(()=>print(),60)}
async function lkExcel(){try{await loadX()}catch(_){return toast('Pustaka Excel gagal dimuat. Sambungkan internet sekali, lalu coba lagi.')}
  const D=lkData(),U=XLSX.utils,rows=[...D.rows.map((c,i)=>lkSel(c,i,0)),lkSel(D.tot,0,1)],ws=U.aoa_to_sheet([[lkJudul(D)],[rtDicetak()],[],LK_H,...rows]);
  ws['!merges']=[{s:{r:0,c:0},e:{r:0,c:12}},{s:{r:1,c:0},e:{r:1,c:12}}];ws['!cols']=[{wch:5},{wch:8},{wch:30},...Array(10).fill({wch:13})];
  const wb=U.book_new();U.book_append_sheet(wb,ws,'Semua kelas');XLSX.writeFile(wb,`rekap-semua-kelas-${D.j}-${D.ym}.xlsx`);toast('Rekap diekspor.')}
