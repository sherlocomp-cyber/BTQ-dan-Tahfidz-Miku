/* ===== v1.78: HALAMAN ALUMNI (hanya baca): siswa berstatus LULUS (hasil Kenaikan kelas dari kelas 6). Dibuka dari halaman Kelas; tidak ada di bilah navigasi. ===== */
const ALM={q:''};
const almSar=()=>{const q=korNorm(ALM.q).split(' ').filter(Boolean);return S.siswa.filter(s=>s.kelas==='LULUS'&&q.every(w=>korNorm(s.nama).includes(w))).sort((a,b)=>String(b.lulus||'').localeCompare(String(a.lulus||''))||cmpNama(a.nama,b.nama))};
function almBaris(s){const t=lastSet(s,'tahfidz'),b=lastSet(s,'btq'),n=(s.setoran||[]).length,
  r=(s.setoran||[]).slice().sort((x,y)=>x.tgl<y.tgl?1:x.tgl>y.tgl?-1:(y.t||0)-(x.t||0)).slice(0,6);
  return `<details class="card alm-r" style="margin-bottom:8px"><summary><b>${esc(s.nama)}</b><span class="mut"> · ${s.kelasLama?'dari '+esc(s.kelasLama)+' · ':''}${n} setoran</span></summary>
  <p class="mut" style="margin:8px 0 0">NIS ${esc(s.nis||'–')} · NISN ${esc(s.nisn||'–')}</p>
  <p style="margin:8px 0 0"><b>Tahfidz:</b> ${t?esc(t.pos)+' <span class="mut">('+esc(tglF(t.tgl))+')</span>':'<span class="mut">belum ada setoran</span>'}${s.pcTah&&s.pcTah.status?`<br><span class="mut">Di rapor: ${esc(pcText(pcTahKini(s)))}</span>`:''}</p>
  <p style="margin:8px 0 0"><b>BTQ:</b> ${b?esc(b.pos)+' <span class="mut">('+esc(tglF(b.tgl))+')</span>':'<span class="mut">belum ada setoran</span>'}${s.pcBTQ&&s.pcBTQ.status?`<br><span class="mut">Di rapor: ${esc(pcText(s.pcBTQ))}</span>`:''}</p>
  ${r.length?`<p class="mut" style="margin:10px 0 4px">Setoran terakhir</p>${r.map(e=>`<div class="att"><div><b>${e.j==='btq'?'BTQ':'Tahfidz'} · ${esc(e.pos||'')}</b><span class="mut">${esc(tglF(e.tgl))}${e.ket?' • '+esc(e.ket):''}</span></div></div>`).join('')}`:''}</details>`}
function almIsi(){const L=almSar(),tot=S.siswa.filter(s=>s.kelas==='LULUS').length;
  if(!tot)return '<div class="card"><p class="mut">Belum ada alumni. Siswa kelas 6 berstatus alumni setelah Kenaikan kelas akhir tahun (halaman Kelas).</p></div>';
  if(!L.length)return `<p class="mut">Tidak ada alumni bernama “${esc(ALM.q.trim())}”.</p>`;
  return `<p class="mut" style="margin:0 0 8px">${ALM.q.trim()?L.length+' dari '+tot+' alumni cocok':tot+' alumni'}</p>${(y=>L.slice(0,100).map(s=>{const g=String(s.lulus||'');const h=g!==y?(y=g,`<h3 style="margin:14px 0 6px">${g?'Lulus '+esc(g):'Tahun lulus belum tercatat'}</h3>`):'';return h+almBaris(s)}).join(''))(null)}${L.length>100?'<p class="mut">Menampilkan 100 pertama. Ketik nama untuk mempersempit.</p>':''}`}
VIEWS.alumni=()=>`<div class="row" style="margin-bottom:10px"><button class="sm" data-al="kembali">‹ Kelas</button></div><h1>Alumni</h1>
  <label class="kor-q"><span class="kor-sr">Cari nama alumni</span><input type="search" id="almQ" placeholder="Cari nama alumni…" autocomplete="off" enterkeyhint="search" value="${esc(ALM.q)}"></label><div id="almList">${almIsi()}</div>`;
function bindAlumni(){const V=$('#view'),q=$('#almQ');
  V.onclick=e=>{if(e.target.closest('[data-al=kembali]'))go('kelas')};
  if(q)q.oninput=()=>{ALM.q=q.value;$('#almList').innerHTML=almIsi()}}
function bindKelas(){const V=$('#view');
  V.onclick=e=>{const b=e.target.closest('[data-ka]');if(!b)return;const k=b.dataset.k,a=b.dataset.ka;
    if(a==='salin'){const src=V.querySelector(`[data-ks="${k}"]`).value;if(!src)return toast('Pilih kelas sumber dulu.');if(!confirm(`Salin guru dan nama kelompok dari Kelas ${src} ke Kelas ${k}? Isian Kelas ${k} akan diganti.`))return;
      const o=klsData(src),d=S.set.kls[k]||(S.set.kls[k]=klsBawaan(k));['guru','guruT','klpNama'].forEach(x=>{if(o[x]!==undefined)d[x]=klsKlon(o[x])});if(k===S.set.kelasAktif)kelasMuat();saved();render();return toast('Tersalin.')}
    if(a==='naik')return kelasNaik();
    if(a==='hapus')return kelasHapus(k);
    if(a==='alumni')return go('alumni');
    if(a==='implama'){const i=$('#klIn');return i&&i.click()}
    if(a==='implxl'){const i=$('#klXl');return i&&i.click()}
    kelasPilih(k);go('siswa');
    if(a==='xls'){const f=$('#impIn');if(f)f.click()}
    else if(a==='tempel'){const t=$('#bulk');if(t){const d=t.closest('details');if(d)d.open=true;t.focus()}}};
  V.onchange=e=>{if(e.target.id==='klIn')klImpor(e);else if(e.target.id==='klXl')klXlsx(e)};
  V.oninput=e=>{const t=e.target;if(!t.dataset.kg)return;const k=t.dataset.kg,o=S.set.kls[k]||(S.set.kls[k]=klsBawaan(k)),i=t.dataset.gi;
    if(i==='w')o.guru=t.value;else{const g=[...(o.guruT||['',''])];g[+i]=t.value;o.guruT=g}
    if(k===S.set.kelasAktif)kelasMuat();saved()}}
{const _r=VIEWS.rapor;VIEWS.rapor=()=>{const mis=S.ks.filter(s=>!String(guruRapor(s)||'').trim()).length;
  return (mis?`<div class="card kcw2"><b>${mis} siswa belum punya nama guru untuk tanda tangan rapor.</b> Isi guru tahfidz kelas ${esc(S.set.kelasAktif)} di halaman Kelas.</div>`:'')+_r()}}
