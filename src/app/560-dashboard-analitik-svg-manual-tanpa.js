/* ===== DASHBOARD & ANALITIK (SVG manual, tanpa pustaka, offline) ===== */
const NILAI={A:95,'A-':85,B:75,C:65,MUMTAZ:95,'JAYYID JIDDAN':85,JAYYID:75,MAQBUL:65},BK={A:'A',MUMTAZ:'A','A-':'A-','JAYYID JIDDAN':'A-',B:'B',JAYYID:'B',C:'C',MAQBUL:'C'};
const BW=[['A','#12b5c4'],['A-','#4c7dff'],['B','#f5a524'],['C','#e5484d']];
const predik=n=>n>=90?'Mumtaz (A)':n>=80?'Jayyid Jiddan (A-)':n>=70?'Jayyid (B)':n>=60?'Maqbul (C)':'–';
const nilaiS=s=>{const v=[];for(let i=1;i<=37;i++)v.push(s.surat[i]);ASPEK.forEach(k=>v.push(s.aspek[k]));s.tahap.forEach(x=>v.push(x));return v.filter(x=>NILAI[x]!==undefined)};
const rata=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const RI=()=>['tahfidz','btq','pc','tahap'].flatMap(k=>TABS.find(t=>t[0]===k)[2]());
function donut(parts){const T=parts.reduce((a,p)=>a+p[1],0);if(!T)return '<p class="mut">Belum ada nilai.</p>';let o=0;const C=251.327;
  const seg=parts.filter(p=>p[1]).map(([l,n,c])=>{const d=n/T*C,r=`<circle cx="60" cy="60" r="40" fill="none" stroke="${c}" stroke-width="18" stroke-dasharray="${d} ${C-d}" stroke-dashoffset="${-o}" transform="rotate(-90 60 60)"/>`;o+=d;return r}).join('');
  return `<div class="dn"><svg viewBox="0 0 120 120" width="130" height="130" role="img" aria-label="Distribusi predikat"><circle cx="60" cy="60" r="40" fill="none" stroke="var(--ln)" stroke-width="18"/>${seg}<text x="60" y="65" text-anchor="middle" font-size="16" font-weight="800" fill="currentColor">${T}</text></svg><div class="lgd">${parts.map(([l,n,c])=>`<span><i style="background:${c}"></i>${l}: <b>${n}</b> (${Math.round(100*n/T)}%)</span>`).join('')}</div></div>`}
function radar(vals,labs){const cx=120,cy=108,R=70,n=vals.length,pt=(i,r)=>[cx+r*Math.sin(2*Math.PI*i/n),cy-r*Math.cos(2*Math.PI*i/n)];
  const poly=a=>a.map(p=>p.map(x=>x.toFixed(1)).join(',')).join(' ');
  const rings=[60,70,80,90,100].map(v=>`<polygon points="${poly(vals.map((_,i)=>pt(i,(v-50)/50*R)))}" fill="none" stroke="var(--ln)"/>`).join('');
  const ax=vals.map((_,i)=>{const [x,y]=pt(i,R);return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="var(--ln)"/>`}).join('');
  const lb=labs.map((t,i)=>{const [x,y]=pt(i,R+14);return `<text x="${x}" y="${y+3}" text-anchor="${x<cx-5?'end':x>cx+5?'start':'middle'}" font-size="9.5" fill="var(--mu)">${t}</text>`}).join('');
  return `<svg viewBox="0 0 240 216" style="width:100%;max-width:340px;display:block;margin:0 auto" role="img" aria-label="Radar aspek">${rings}${ax}<polygon points="${poly(vals.map((v,i)=>pt(i,Math.max(0,(v-50)/50)*R)))}" fill="var(--ac)" fill-opacity=".28" stroke="var(--ac)" stroke-width="2"/>${lb}</svg>`}
function targetBar(l,k){const c={Tercapai:0,Melampaui:0,Tidak:0,'':0};S.ks.forEach(s=>c[(k==='pcBTQ'?pcBtqKini(s):s[k]).status||'']++);const N=S.ks.length;
  return `<p style="font-weight:600;font-size:14px;margin-top:10px">${l}</p><div class="bar"><span style="width:${100*(c.Tercapai+c.Melampaui)/N}%;background:var(--ac)"></span><span style="width:${100*c.Tidak/N}%;background:#e5484d"></span></div><p class="mut">Tercapai ${c.Tercapai}${c.Melampaui?` · Melampaui ${c.Melampaui}`:''} · Tidak tercapai ${c.Tidak} · Belum diisi ${c['']}</p>`}
function viewDash(){const N=S.ks.length,kls=esc(S.set.kelas);
  const hero=`<div class="card hero"><h3>Kelas</h3><div class="big">${esc(S.set.kelas.split(' ')[0])}</div><p>${kls}<br>Semester ${esc(S.set.semester)} · ${esc(S.set.tp)}</p><p style="margin-top:8px;font-size:13px;opacity:.85">Guru: ${esc(guruDaftar())}<br>Target: ${esc(S.set.target)}</p></div>`;
  if(!N)return `<h1>Dasbor</h1><div class="grid">${hero}<div class="card"><h3>Jumlah siswa</h3><div class="big">0</div><p class="mut">Belum ada siswa. Tambah atau impor leger Excel di halaman Siswa; grafik muncul setelah ada nilai.</p></div></div>`;
  const all=S.ks.map(s=>({s,v:nilaiS(s).map(x=>NILAI[x]),pct:pcent([s],RI())})),ar=rata(all.flatMap(a=>a.v)),prog=pcent(S.ks,RI());
  const cnt={A:0,'A-':0,B:0,C:0};S.ks.forEach(s=>nilaiS(s).forEach(x=>cnt[BK[x]]++));
  const av=ASPEK.map(k=>rata(S.ks.map(s=>NILAI[s.aspek[k]]).filter(x=>x!==undefined)));
  const perlu=all.map(a=>{const r=[],s=a.s,m=rata(a.v);if(a.pct<100)r.push(`terisi ${a.pct}%`);if(m!==null&&m<75)r.push(`rata-rata ${Math.round(m)}`);
    if(s.pcTah.status==='Tidak')r.push('target tahfidz belum tercapai');if(pcBtqKini(s).status==='Tidak')r.push('target BTQ belum tercapai');return {...a,r,m}}).filter(a=>a.r.length).sort((a,b)=>a.pct-b.pct||b.r.length-a.r.length);
  const top=all.filter(a=>a.v.length).map(a=>({s:a.s,m:rata(a.v)})).sort((a,b)=>b.m-a.m).slice(0,5);
  return `<h1>Dasbor</h1>${kartuCad()}<div class="grid">${hero}
  <div class="card"><h3>Jumlah siswa</h3><div class="big">${N}</div><p class="mut">Data tersimpan di perangkat ini.</p></div>
  <div class="card"><h3>Rata-rata kelas</h3><div class="big">${ar===null?'–':ar.toFixed(1)}</div><p class="mut">${ar===null?'Belum ada nilai.':predik(ar)}</p></div>
  <div class="card"><h3>Progres input leger</h3><div class="big">${prog}%</div><div class="pg"><span style="width:${prog}%"></span></div><p class="mut" style="margin-top:6px">Item yang tampil di rapor (surat 1–37, aspek, pencapaian, tahapan).</p></div></div>
  <div class="grid" style="margin-top:16px">
  <div class="card"><h3>Distribusi predikat</h3>${donut(BW.map(([l,c])=>[l,cnt[l],c]))}</div>
  <div class="card"><h3>Capaian target</h3>${S.ks.every(s=>!(s.pcTah&&s.pcTah.status)&&!pcBtqKini(s).status)?'<p class="mut">Belum ada data pencapaian. Isi di Input Nilai › Pencapaian.</p>':targetBar('Target tahfidz','pcTah')+targetBar('Target BTQ','pcBTQ')}</div>
  <div class="card"><h3>Radar aspek (rata-rata kelas, skala 50–100)</h3>${av.every(v=>v===null)?'<p class="mut">Belum ada nilai aspek. Radar muncul setelah nilai aspek (Tajwid, Makhroj, dst.) diisi.</p>':radar(av.map(v=>v===null?50:v),['Tajwid (T)','Makhroj (T)','Murojaah','Kelancaran','Tajwid (B)','Makhroj (B)','Menulis','Membaca'])}${av.every(v=>v===null)?'':'<p class="mut" style="text-align:center">T = Tahfidz · B = BTQ</p>'}</div></div>
  ${kartuSetor()}
  <div class="card" style="margin-top:16px"><h3>Perlu perhatian (${perlu.length})</h3>${perlu.length?perlu.slice(0,8).map(a=>`<div class="att"><div><b>${a.s.no}. ${esc(a.s.nama)}</b><span class="mut">${a.r.join(' · ')}</span></div><button class="sm" data-fix="${a.s.id}">Isi</button></div>`).join('')+(perlu.length>8?`<p class="mut" style="margin-top:8px">dan ${perlu.length-8} siswa lainnya.</p>`:''):'<p class="mut">Semua siswa lengkap dan tanpa catatan. 👍</p>'}</div>
  <div class="card" style="margin-top:16px"><details><summary>Peringkat 5 teratas (opsional)</summary><div style="margin-top:8px">${top.length?top.map((a,i)=>`<div class="rk"><b>${i+1}</b><span>${esc(a.s.nama)}</span><span>${a.m.toFixed(1)}</span></div>`).join(''):'<p class="mut">Belum ada nilai.</p>'}</div></details></div>`}
function bindDash(){document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));const bk=$('#bkNow');if(bk)bk.onclick=backup;document.querySelectorAll('[data-fix]').forEach(b=>b.onclick=()=>{const i=S.ks.findIndex(s=>s.id===b.dataset.fix);S.in.nkg=0;S.in.mode='siswa';S.in.i=Math.max(0,i);S.in.cp=false;S.in.fb=false;S.in.tab='tahfidz';go('nilai')})}
