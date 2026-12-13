/* ===== v1.12: KELOMPOK TAHFIDZ & BTQ (satu kelas = 2 kelompok tahfidz + 2 kelompok BTQ) ===== */
/* s.kel={t:0|1|2,b:0|1|2} (0 = belum dikelompokkan); S.set.klpNama={t:[n1,n2],b:[n1,n2]}; setoran.harus=true bila "harus setor lagi". */
const KJ=j=>j==='btq'?'b':'t';
let klpOpen=false;
ST.kg={tahfidz:0,btq:0};ST.harus=false;ST.koor=false;ST.kl='';ST.kc=[];
const klpAda=(s,j)=>{const v=s&&s.kel?s.kel[KJ(j)]:0;return v===1||v===2?v:0};
const klpNamaOf=(j,g)=>(((S.set.klpNama||{})[KJ(j)])||[])[g-1]||('Kelompok '+g);
/* g: 0 = semua, 1/2 = kelompok, -1 = belum dikelompokkan, undefined = ikuti pilihan halaman Setoran */
function klpIkut(s,j,g){if(g===undefined||g===null)g=(ST.kg||{})[j]||0;if(!g)return true;if(g===-1)return !klpAda(s,j);return klpAda(s,j)===g}
const sisKlp=(j,g)=>S.ks.filter(s=>klpIkut(s,j,g||0));
function klpHitung(j){const c={1:0,2:0,x:0};S.ks.forEach(s=>{const v=klpAda(s,j);v?c[v]++:c.x++});return c}
function migrasiKlp(){const m=S.set;
  if(!m.klpNama||typeof m.klpNama!=='object')m.klpNama={};
  ['t','b'].forEach(k=>{const a=Array.isArray(m.klpNama[k])?m.klpNama[k]:[];m.klpNama[k]=[String(a[0]||'Kelompok 1'),String(a[1]||'Kelompok 2')]});
  if(m.kode==null)m.kode='';if(m.footer==null)m.footer='Sherlocomp';
  S.siswa.forEach(s=>{const o=s.kel&&typeof s.kel==='object'?s.kel:{},f=v=>(+v===1||+v===2)?+v:0;s.kel={t:f(o.t),b:f(o.b)};
    (s.setoran||[]).forEach(e=>{if(typeof e.harus!=='boolean')e.harus=!!e.harus})})}
function klpBadge(s){const t=klpAda(s,'tahfidz'),b=klpAda(s,'btq');if(!t&&!b)return '';
  return `<span class="klpb">${t?'Tahfidz: '+esc(klpNamaOf('tahfidz',t)):''}${t&&b?' · ':''}${b?'BTQ: '+esc(klpNamaOf('btq',b)):''}</span>`}
function klpSeg(attr,j,cur){const c=klpHitung(j),N=S.ks.length,b=(v,t)=>`<button class="${cur===v?'on':''}" data-${attr}="${v}">${t}</button>`;
  return `<div class="seg klpsg" style="margin-bottom:12px">${b(0,'Semua ('+N+')')}${b(1,esc(klpNamaOf(j,1))+' ('+c[1]+')')}${b(2,esc(klpNamaOf(j,2))+' ('+c[2]+')')}${c.x?b(-1,'Belum ('+c.x+')'):''}</div>`}
/* v1.96: kartu Kelompok Tahfidz & BTQ dirombak: satu jenis per tab (Tahfidz / BTQ), tombol Kelompok 1 | Kelompok 2 selebar baris dan berwarna sama dengan label di daftar, siswa yang belum diatur ditandai, nama kelompok dilipat. */
let klpTab='tahfidz';
function klpCard(){const N=S.ks.length;if(!N)return '';const j=klpTab,k=KJ(j),c=klpHitung(j),Nm=S.set.klpNama,jt=j==='btq'?'BTQ':'Tahfidz',
  cx=klpHitung('tahfidz').x+klpHitung('btq').x,
  tab=x=>{const h=klpHitung(x);return `<button class="${x===j?'on':''}" data-kt="${x}">${x==='btq'?'BTQ':'Tahfidz'}${h.x?` <i class="kbd">${h.x}</i>`:''}</button>`},
  ni=i=>`<label>${esc(jt)} ${i+1}<input type="text" data-kn="${k}${i}" value="${esc(Nm[k][i])}" maxlength="30" autocomplete="off"></label>`,
  row=s=>{const v=klpAda(s,j);return `<div class="kq${v?'':' kx'}"><span class="kn"><b>${s.no}</b>${esc(s.nama)}</span><span class="seg ksg">${[1,2].map(g=>`<button class="g${g}${v===g?' on':''}" data-ks="${s.id}" data-kj="${j}" data-kv="${g}" aria-pressed="${v===g}" aria-label="${jt} ${esc(klpNamaOf(j,g))}" title="${esc(klpNamaOf(j,g))}">${g}</button>`).join('')}</span></div>`};
  return `<div class="card fold"><details id="klpD"${klpOpen?' open':''}><summary>Kelompok Tahfidz &amp; BTQ${cx?` <span class="kbd">${cx} belum diatur</span>`:''}</summary>
  <p class="mut" style="margin:8px 0">Satu kelas dibagi 2 kelompok tahfidz dan 2 kelompok BTQ (anggota boleh berbeda). Dipakai di Setoran, Input Nilai, dan Rekap.</p>
  <div class="seg ktab" role="tablist" style="margin:0 0 10px">${tab('tahfidz')}${tab('btq')}</div>
  <div class="kcnt"><span class="kc g1">${esc(klpNamaOf(j,1))} · ${c[1]}</span><span class="kc g2">${esc(klpNamaOf(j,2))} · ${c[2]}</span>${c.x?`<span class="kc kz">Belum diatur · ${c.x}</span>`:''}</div>
  <div class="row" style="margin:10px 0 6px"><button class="sm" data-kauto="${j}">Bagi dua otomatis</button>${j==='btq'?'<button class="sm" data-kauto="salin">Ikut Tahfidz</button>':''}<button class="sm" data-kauto="reset" data-kj="${j}">Kosongkan</button></div>
  <details class="knm"><summary>Ubah nama kelompok ${esc(jt)}</summary><div class="form" style="grid-template-columns:1fr 1fr;margin:8px 0 4px">${ni(0)}${ni(1)}</div></details>
  <p class="mut" style="margin:8px 0 4px;font-size:13px">Ketuk kelompok untuk memilih; ketuk lagi untuk mengosongkan. Bagi otomatis: separuh pertama menurut nomor absen = kelompok 1.</p>
  <div class="kql">${S.ks.map(row).join('')}</div></details></div>`}
function klpBagi(j){const k=KJ(j),h=Math.ceil(S.ks.length/2);
  if(S.ks.some(s=>klpAda(s,j))&&!confirm('Kelompok '+(j==='btq'?'BTQ':'tahfidz')+' yang sudah diatur akan diganti. Lanjut?'))return false;
  S.ks.forEach((s,i)=>{s.kel[k]=i<h?1:2});return true}
function bindKlp(){const D=$('#klpD');if(!D)return;D.ontoggle=()=>{klpOpen=D.open};
  const re=()=>{const y=scrollY;render();scrollTo(0,y)};
  D.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
    if(d.kt){klpTab=d.kt;klpOpen=true;return re()}
    if(d.ks){const s=S.ks.find(x=>x.id===d.ks),k=KJ(d.kj),v=+d.kv;s.kel[k]=s.kel[k]===v?0:v;sv(s);return re()}
    if(d.kauto){const a=d.kauto;
      if(a==='tahfidz'||a==='btq'){if(!klpBagi(a))return}
      else if(a==='salin'){if(S.ks.some(s=>klpAda(s,'btq'))&&!confirm('Kelompok BTQ yang sudah diatur akan diganti mengikuti kelompok tahfidz. Lanjut?'))return;S.ks.forEach(s=>{s.kel.b=s.kel.t})}
      else if(a==='reset'){const jj=d.kj==='btq'?'btq':'tahfidz';if(!confirm('Kosongkan semua kelompok '+(jj==='btq'?'BTQ':'tahfidz')+'?'))return;S.ks.forEach(s=>{s.kel[KJ(jj)]=0})}
      svAll();klpOpen=true;return re()}};
  D.oninput=e=>{const t=e.target;if(!t.dataset.kn)return;const k=t.dataset.kn[0],i=+t.dataset.kn[1];S.set.klpNama[k][i]=t.value.trim()||('Kelompok '+(i+1));saved()}}
/* Impor Rekap Nilai: siswa yang ada di daftar tahfidz/BTQ sumber = kelompok 1, sisanya kelompok 2 (hanya yang belum punya kelompok) */
function klpImpor(db,kid,kl){const T=((db.tahfidzSiswa||{})[kid]||[]).map(nm),B=((db.btqSiswa||{})[kid]||[]).map(nm),all=(kl.siswa||[]).map(x=>nm(x.nama));let n=0;
  const pasang=(arr,k)=>{if(!arr.length)return;const ids=new Set(arr);all.forEach(a=>{const s=S.ks.find(x=>x.nama===a);if(!s)return;s.kel||(s.kel={t:0,b:0});if(!s.kel[k]){s.kel[k]=ids.has(a)?1:2;n++}})};
  pasang(T,'t');pasang(B,'b');return n}
function viewSetoranKosong(){const sw=(k,t)=>`<button class="${ST.j===k?'on':''}" data-j="${k}">${t}</button>`;
  return `<h1>Setoran Harian</h1><div class="seg" style="margin-bottom:12px">${sw('tahfidz','Tahfidz')}${sw('btq','BTQ')}</div>${klpSeg('kg',ST.j,ST.kg[ST.j])}<div class="card"><p class="mut">Belum ada siswa di pilihan kelompok ini. Atur anggota di Siswa › Kelompok Tahfidz & BTQ, atau pilih "Semua".</p></div>`}
