/* ===== v1.34: MULTI-KELAS (1A–6B). S.siswa = semua siswa; S.ks = siswa kelas aktif; pengaturan per kelas di S.set.kls ===== */
S.ks=[];
const KLS_ALL=[1,2,3,4,5,6].flatMap(n=>['A','B'].map(h=>n+h)),KLS_CK=['kelas','guru','guruT','kode','klpNama','target','targetMode'],KLS_LAMA='4A';
const KLS_R=['','I','II','III','IV','V','VI'],KLS_A=['','Satu','Dua','Tiga','Empat','Lima','Enam'];
const klsOk=k=>KLS_ALL.includes(k),klsSis=k=>klsOk(k)||k==='LULUS',klsT=k=>+String(k)[0]||0,klsLabel=k=>`${KLS_R[klsT(k)]} (${KLS_A[klsT(k)]}) ${String(k).slice(1)}`,klsKlon=v=>v===undefined?v:JSON.parse(JSON.stringify(v));
const klsBawaan=k=>({kelas:klsLabel(k),guru:'',guruT:['',''],kode:k,klpNama:{t:['Kelompok 1','Kelompok 2'],b:['Kelompok 1','Kelompok 2']},target:'',targetMode:'auto'});
function kelasSimpan(){const m=S.set,a=m.kelasAktif;if(!klsOk(a))return;m.kls||(m.kls={});const o=m.kls[a]||(m.kls[a]={});KLS_CK.forEach(k=>{if(m[k]!==undefined)o[k]=klsKlon(m[k])})}
function kelasMuat(){const m=S.set,o=(m.kls||{})[m.kelasAktif];if(!o)return;KLS_CK.forEach(k=>{if(o[k]!==undefined)m[k]=klsKlon(o[k])})}
function ksBuat(){S.siswa.forEach(s=>{if(!klsSis(s.kelas))s.kelas=KLS_LAMA});S.ks=S.siswa.filter(s=>s.kelas===S.set.kelasAktif);return S.ks}
function klsTerap(r){const keep={};KLS_CK.concat('kelasAktif').forEach(k=>keep[k]=S.set[k]);const o=JSON.parse(r);if(o.kls){S.set.kls||(S.set.kls={});for(const k in o.kls)if(!S.set.kls[k])S.set.kls[k]=o.kls[k];delete o.kls}Object.assign(S.set,o);Object.assign(S.set,keep);kelasMuat()}
function klsPerlu(){return !klsOk(S.set.kelasAktif)||S.siswa.some(s=>!klsSis(s.kelas))}
async function kelasInit(){
  if(klsPerlu()&&S.siswa.length)try{if(!(await DB.get('cadanganSebelumMultikelas')))await DB.set('cadanganSebelumMultikelas',{tgl:new Date().toISOString(),pengaturan:klsKlon(S.set),siswa:klsKlon(S.siswa)})}catch(_){}
  const ubah=klsPerlu();
  if(!klsOk(S.set.kelasAktif)){S.set.kelasAktif=KLS_LAMA;if(!S.set.kode)S.set.kode=KLS_LAMA}
  S.siswa.forEach(s=>{if(!klsSis(s.kelas))s.kelas=KLS_LAMA});
  S.set.kls||(S.set.kls={});if(!S.set.kls[S.set.kelasAktif])kelasSimpan();else kelasMuat();
  ksBuat();if(ubah){try{await DB.saveSiswa(S.siswa);await DB.set('pengaturan',S.set)}catch(_){}}}
function kelasPilih(k){if(!klsOk(k)||k===S.set.kelasAktif)return;kelasSimpan();S.set.kelasAktif=k;S.set.kls||(S.set.kls={});if(!S.set.kls[k])S.set.kls[k]=klsBawaan(k);kelasMuat();
  S.rp=0;S.in.i=0;S.in.j=0;S.in.cp=false;S.in.fb=false;if(typeof ST!=='undefined'){ST.i=0;ST.mulai=0}S.sel=new Set();ksBuat();autoSet();saved()}
function kelasUI(){const e=$('#kelasSel');if(!e)return;const a=S.set.kelasAktif,n={};S.siswa.forEach(s=>n[s.kelas]=(n[s.kelas]||0)+1);
  e.innerHTML=KLS_ALL.map(k=>`<option value="${k}"${k===a?' selected':''}>${k}${n[k]?` (${n[k]})`:''}</option>`).join('')}
{const _s=DB.set;DB.set=(k,v)=>{if(k==='pengaturan'&&v===S.set)kelasSimpan();return _s(k,v)}}
function urutAZ(){ksBuat();const ac=[S.ks[S.rp],S.ks[S.in.i],typeof ST!=='undefined'?S.ks[ST.i]:0];
  S.siswa.sort((a,b)=>cmpNama(a.nama,b.nama)||(a.no||0)-(b.no||0));const c={};S.siswa.forEach(x=>{c[x.kelas]=(c[x.kelas]||0)+1;x.no=c[x.kelas]});
  ksBuat();const f=o=>{const k=S.ks.indexOf(o);return k<0?0:k};if(ac[0])S.rp=f(ac[0]);if(ac[1])S.in.i=f(ac[1]);if(ac[2])ST.i=f(ac[2])}
function cek(d,id){if(!d.nama)return'Nama wajib diisi.';
  if(d.nis&&!/^\d{6}$/.test(d.nis))return'NIS harus 6 angka.';
  if(d.nisn&&!/^\d{9,10}$/.test(d.nisn))return'NISN harus 9–10 angka.';
  if(S.ks.some(s=>s.id!==id&&gdKunci(s.nama)===gdKunci(d.nama)))return'Nama sudah ada di daftar.';
  if(d.nis&&S.ks.some(s=>s.id!==id&&String(s.nis||'').trim()===d.nis))return'NIS sudah dipakai siswa lain di kelas ini.';
  if(d.nisn&&S.ks.some(s=>s.id!==id&&String(s.nisn||'').trim()===d.nisn))return'NISN sudah dipakai siswa lain di kelas ini.';return''}
function form(id){const s=S.ks.find(x=>x.id===id)||{nama:'',nis:'',nisn:''};const d=document.createElement('dialog');
  d.innerHTML=`<form method="dialog" class="dlg"><h3>${id?'Ubah':'Tambah'} siswa</h3>
  <label>Nama<input type="text" name="nama" value="${esc(s.nama)}" autocomplete="off"></label>
  <label>NIS (6 angka, boleh kosong)<input type="text" name="nis" inputmode="numeric" value="${esc(s.nis)}"></label>
  <label>NISN (boleh kosong)<input type="text" name="nisn" inputmode="numeric" value="${esc(s.nisn)}"></label>
  <label>Kelas<select name="kelas">${KLS_ALL.map(k=>`<option value="${k}"${k===(s.kelas||S.set.kelasAktif)?' selected':''}>Kelas ${k}</option>`).join('')}</select></label>
  <p class="err"></p><div class="row"><button class="btn" value="ok">Simpan</button><button class="btn ghost" value="x" formnovalidate>Batal</button></div></form>`;
  const f=d.querySelector('form');
  f.onsubmit=e=>{if(e.submitter.value!=='ok')return;
    const v={nama:nm(f.nama.value),nis:f.nis.value.trim(),nisn:f.nisn.value.trim()},er=cek(v,id),kb=f.kelas.value;
    if(er){e.preventDefault();d.querySelector('.err').textContent=er;return}
    if(id)Object.assign(s,v);else S.siswa.push(Object.assign(blank(),v));const x=id?s:S.siswa[S.siswa.length-1];if(klsOk(kb)&&x.kelas!==kb){x.kelas=kb;toast(`${v.nama} dipindah ke Kelas ${kb}.`)}persist();render()};
  d.onclose=()=>d.remove();document.body.append(d);d.showModal()}
function hapus(id){const i=S.siswa.findIndex(x=>x.id===id);if(i<0)return;
  if(!confirm(`Hapus ${S.siswa[i].nama}? Semua nilainya ikut terhapus.`))return;
  const [s]=S.siswa.splice(i,1);try{Cloud.sampah('siswa '+s.nama+' ('+s.kelas+')',[s])}catch(_){}S.sel.delete(s.id);persist();render();toast('Siswa dihapus.',()=>{S.siswa.splice(i,0,s);persist();render()})}
function tempel(){const ok=[];let skip=0;
  $('#bulk').value.split(/\r?\n/).forEach(l=>{if(!l.trim())return;const c=l.split('\t').map(x=>x.trim());
    const d={nama:nm(c.find(x=>/[A-Za-z]/.test(x))),nis:c.find(x=>/^\d{6}$/.test(x))||'',nisn:c.find(x=>/^\d{9,10}$/.test(x))||''};
    if(cek(d,0)||ok.some(x=>gdKunci(x.nama)===gdKunci(d.nama)||(d.nis&&x.nis===d.nis)||(d.nisn&&x.nisn===d.nisn)))return skip++;ok.push(d);S.siswa.push(Object.assign(blank(),d))});
  if(!ok.length)return toast(skip?'Tidak ada nama baru (kosong atau sudah ada).':'Tempel daftar nama dulu.');
  persist();render();toast(`${ok.length} siswa ditambahkan${skip?`, ${skip} baris dilewati`:''}.`)}
function bindSiswa(){bindRekap();bindKlp();$('#add').onclick=()=>form();
  const mnu=$('#mnu'),mb=$('#mnuB'),tutup=()=>{mnu.hidden=true;mb.setAttribute('aria-expanded','false')};
  mb.onclick=()=>{const buka=mnu.hidden;mnu.hidden=!buka;mb.setAttribute('aria-expanded',String(buka))};
  $('#imp').onclick=()=>{tutup();$('#impIn').click()};$('#exp').onclick=()=>{tutup();eksporXl()};$('#impIn').onchange=impor;
  $('#dup').onclick=()=>{tutup();gdDialog()};{const gb=$('#gdBan');if(gb)gb.onclick=gdDialog}
  {const rk=$('#impRk'),f=rk.onclick;rk.onclick=e=>{tutup();f(e)}}
  document.querySelectorAll('.sw[data-r]').forEach(r=>{r.onclick=()=>detail(r.dataset.r);r.onkeydown=e=>{const k=e.key;
    if(k==='Enter'||k===' '){e.preventDefault();detail(r.dataset.r)}
    else if((k==='ArrowDown'||k==='ArrowUp')&&DESK()){e.preventDefault();const L=[...document.querySelectorAll('.sw[data-r]')].filter(x=>!x.hidden),n=L[L.indexOf(r)+(k==='ArrowDown'?1:-1)];if(n){n.focus();detail(n.dataset.r)}}}});panelSis();
  $('#bulkGo').onclick=tempel;const c=$('#cocokNis');if(c)c.onclick=cocokNis}
document.addEventListener('click',e=>{const m=document.getElementById('mnu');if(m&&!m.hidden&&!e.target.closest('.mw')){m.hidden=true;const b=document.getElementById('mnuB');if(b)b.setAttribute('aria-expanded','false')}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const m=document.getElementById('mnu');if(m&&!m.hidden)m.hidden=true}});
const kChip=(s,j)=>{const g=klpAda(s,j);return g?`<span class="kc g${g}">${esc(klpNamaOf(j,g))}</span>`:'<span class="mut">–</span>'};
function panelSis(){const P=$('#sisPanel');if(!P)return;const s=S.ks.find(x=>x.id===SELS);
  document.querySelectorAll('.sw[data-r]').forEach(r=>r.classList.toggle('sel',!!s&&DESK()&&r.dataset.r===SELS));
  if(!DESK()){P.innerHTML='';return}
  if(!s){SELS='';P.innerHTML='<div class="card"><p class="mut">Pilih siswa di daftar untuk melihat detail. Tombol ↑/↓ memindahkan pilihan.</p></div>';return}
  const sd=j=>(s.setoran||[]).filter(e=>e.j===j).length,ln=j=>{const x=lastSet(s,j);return x?esc(x.pos)+' · '+tglF(x.tgl):'Belum ada setoran'};
  P.innerHTML=`<div class="card"><h3>${esc(s.nama)}</h3><p class="mut">No. absen ${s.no}<br>NIS ${esc(s.nis)||'–'} · NISN ${esc(s.nisn)||'–'}</p>
  <div class="rsm"><p><b>Tahfidz</b> (${sd('tahfidz')} setoran)<br><span class="mut">${ln('tahfidz')}</span></p><p><b>BTQ</b> (${sd('btq')} setoran)<br><span class="mut">${ln('btq')}</span></p></div>
  <div class="row"><button class="btn" data-pa="u">Ubah</button><button class="btn ghost" data-pa="x">Tutup</button></div>
  <div style="border-top:1px solid var(--ln);padding-top:12px;margin-top:12px"><button class="btn red" data-pa="h">Hapus siswa</button></div></div>`;
  P.onclick=e=>{const a=e.target.closest('button');if(!a)return;const k=a.dataset.pa;if(k==='u')form(SELS);else if(k==='h')hapus(SELS);else{SELS='';panelSis()}}}
function gsIsi(){}
/* v1.95: pencarian siswa berupa dropdown sendiri (daftar nama yang bisa diketuk) di kotak header dan kotak per halaman; pengganti datalist bawaan browser yang tidak muncul di sebagian tablet */
function ddCari(inp,pick){if(!inp||inp._dd)return;inp._dd=1;const w=inp.parentNode;w.classList.add('ddw');
  const box=document.createElement('div');box.className='ddl';box.setAttribute('role','listbox');box.hidden=true;w.appendChild(box);inp.autocomplete='off';
  let hit=[],cur=-1;
  const jn=()=>((S.page==='nilai'&&S.in.tab==='btq')||(S.page==='setoran'&&ST.j==='btq'))?'btq':'tahfidz';
  const cari=q=>{q=q.trim().toLowerCase();const w=q.split(/\s+/).filter(Boolean);
    return S.ks.map((x,k)=>[x,k]).filter(([x])=>!w.length||w.every(t=>x.nama.toLowerCase().includes(t))||String(x.no)===q)
      .sort((a,b)=>{const pa=a[0].nama.toLowerCase().startsWith(q)?0:1,pb=b[0].nama.toLowerCase().startsWith(q)?0:1;return pa-pb||a[0].no-b[0].no}).slice(0,60)};
  const tutup=()=>{box.hidden=true;cur=-1};
  const gambar=()=>{hit=cari(inp.value);cur=hit.length&&inp.value.trim()?0:-1;
    box.innerHTML=hit.length?hit.map(([x,k],n)=>`<button type="button" role="option" data-dk="${k}" class="${n===cur?'on':''}"><b>${x.no}</b><span>${esc(x.nama)}</span>${kChip(x,jn())}</button>`).join(''):'<p class="mut" style="margin:8px 10px">Siswa tidak ditemukan.</p>';box.hidden=false};
  const sorot=n=>{const b=[...box.querySelectorAll('button')];if(!b.length)return;cur=(n+b.length)%b.length;b.forEach((x,i)=>x.classList.toggle('on',i===cur));b[cur].scrollIntoView({block:'nearest'})};
  const ambil=k=>{inp.value='';tutup();inp.blur();pick(+k)};
  inp.addEventListener('focus',gambar);inp.addEventListener('input',gambar);
  inp.addEventListener('keydown',e=>{if(e.key==='Escape'){tutup();return}if(box.hidden&&(e.key==='ArrowDown'||e.key==='ArrowUp'))gambar();
    if(e.key==='ArrowDown'){e.preventDefault();sorot(cur+1)}else if(e.key==='ArrowUp'){e.preventDefault();sorot(cur-1)}
    else if(e.key==='Enter'){e.preventDefault();const h=hit[cur<0?0:cur];if(h)ambil(h[1]);else if(inp.value.trim())toast('Siswa tidak ditemukan.')}});
  inp.addEventListener('blur',()=>setTimeout(tutup,160));
  box.addEventListener('mousedown',e=>e.preventDefault());
  box.addEventListener('click',e=>{const b=e.target.closest('button[data-dk]');if(b)ambil(b.dataset.dk)})}
function gsPilih(k){const s=S.ks[k];if(!s)return;
  if(S.page==='setoran'){if(!urutSetor(ST.j).includes(k))ST.kg[ST.j]=0;ST.i=k;ST.ket='';prefillSt();render()}
  else if(S.page==='nilai'&&S.in.mode==='siswa'){S.in.nkg=0;S.in.i=k;render()}
  else if(S.page==='nilai'){S.in.nkg=0;render();const b=document.querySelector(`#view [data-s="${s.id}"]`);if(b){const r=b.closest('.it')||b;r.scrollIntoView({block:'center'});r.classList.add('ddhi');setTimeout(()=>r.classList.remove('ddhi'),1800)}}
  else if(S.page==='rapor'){S.rp=k;render()}
  else{if(S.page!=='siswa')go('siswa');SELS=s.id;render();const r=document.querySelector(`.sw[data-r="${s.id}"]`);if(r)r.scrollIntoView({block:'center'})}}
function gsLompat(){const i=$('#gsIn'),q=i.value.trim();if(!q)return;const f=S.ks.map((s,k)=>[s,k]).find(([s])=>cariCocok(s.nama,q));if(!f)return toast('Siswa tidak ditemukan.');i.value='';gsPilih(f[1])}
function stQueue(){return '<div class="stq-h">↑/↓ ganti siswa · Enter simpan</div>'+urutSetor(ST.j).map(k=>{const x=S.ks[k],ok=sdHari(x,ST.j);return `<button class="stqi${k===ST.i?' on':''}${ok?' ok':''}" data-sq="${k}"><b>${x.no}</b><span>${esc(x.nama)}</span><i>${ok?'✓':stAda(x,ST.j)?'✗':mdr(x,ST.j)?'⏭':''}</i></button>`}).join('')}
document.addEventListener('keydown',e=>{if(S.page!=='setoran'||!DESK()||document.querySelector('dialog[open]'))return;const T=e.target.tagName;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){if(T!=='BODY'&&T!=='BUTTON')return;const q=urutSetor(ST.j);if(q.length<2)return;e.preventDefault();
    ST.i=q[(q.indexOf(ST.i)+(e.key==='ArrowDown'?1:-1)+q.length)%q.length];ST.ket='';prefillSt();const y=scrollY;render();scrollTo(0,y)}
  else if(e.key==='Enter'&&!e.shiftKey&&(T==='BODY'||(T==='INPUT'&&e.target.type!=='checkbox'))){e.preventDefault();simpanSt()}});
matchMedia('(min-width:1024px)').addEventListener('change',()=>{if(S.page==='siswa'||S.page==='setoran')render()});
/* Detail siswa: ketuk baris; Ubah dan Hapus ada di sini */
function detail(id){const s=S.ks.find(x=>x.id===id);if(!s)return;if(DESK()){SELS=id;return panelSis()}const d=document.createElement('dialog');
  d.innerHTML=`<div class="dlg"><h3>${esc(s.nama)}</h3>
  <p class="mut">No. absen ${s.no}<br>NIS ${esc(s.nis)||'–'} · NISN ${esc(s.nisn)||'–'}</p>${klpBadge(s)}
  <div class="row" style="margin-top:4px"><button class="btn" data-a="u">Ubah</button><button class="btn ghost" data-a="x">Tutup</button></div>
  <div style="border-top:1px solid var(--ln);padding-top:12px;margin-top:4px"><button class="btn red" data-a="h">Hapus siswa</button></div></div>`;
  d.onclick=e=>{const a=e.target.closest('button');if(!a)return;const k=a.dataset.a;d.close();if(k==='u')form(id);else if(k==='h')hapus(id)};
  d.onclose=()=>d.remove();document.body.append(d);d.showModal()}
/* Impor leger Excel (SheetJS dimuat saat dibutuhkan) */
const loadX=()=>window.XLSX?Promise.resolve():new Promise((ok,no)=>{const e=document.createElement('script');
  e.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';e.onload=ok;e.onerror=no;document.head.append(e)});
const pcParse=t=>{const m=/^\s*(TIDAK\s+TERCAPAI|MELAMPAUI(?:\s+TARGET)?|TERCAPAI)\s*\(?\s*(.*?)\s*\)?\s*$/i.exec(t||'');
  return m?{status:/^TIDAK/i.test(m[1])?'Tidak':/^MELAMPAUI/i.test(m[1])?'Melampaui':'Tercapai',pos:m[2].replace(/\s+/g,' '),raw:t}:{status:'',pos:'',raw:t||''}};
const ASPEK=['tjT','mkT','mrT','kl','tjB','mkB','mn','mb'];
async function impor(e){const f=e.target.files[0];e.target.value='';if(!f)return;
  try{await loadX()}catch(_){return toast('Pustaka Excel gagal dimuat. Sambungkan internet sekali, lalu coba lagi.')}
  try{const wb=XLSX.read(await f.arrayBuffer(),{type:'array'}),U=XLSX.utils;
    const sh=wb.Sheets[wb.SheetNames.find(n=>/ledger/i.test(n))||wb.SheetNames[0]];
    const T=a=>{const x=sh[a];if(!x||x.v==null)return'';return typeof x.v==='number'?String(Math.round(x.v)):String(x.v).trim()};
    const C=(c0,i)=>U.encode_col(U.decode_col(c0)+i),list=[];let warn=0;
    for(let r=9;r<=60;r++){const nama=nm(T('D'+r));if(!nama)continue;const s=blank();
      Object.assign(s,{nama,nis:T('B'+r),nisn:T('C'+r)});if(cek({nama:'x',nis:s.nis,nisn:s.nisn},0))warn++;
      [['E',48,'surat'],['BA',14,'hadist'],['BO',11,'doa']].forEach(([c0,n,k])=>{for(let i=0;i<n;i++){const v=T(C(c0,i)+r);if(v)s[k][i+1]=v}});
      ASPEK.forEach((k,i)=>{const v=T(C('BZ',i)+r).toUpperCase();if(v)s.aspek[k]=v});
      s.pcBTQ=pcParse(T('CH'+r));s.pcTah=pcParse(T('CI'+r));s.tahap=[0,1,2,3,4].map(i=>T(C('CJ',i)+r).toUpperCase());list.push(s)}
    if(!list.length)return toast('Tidak ada siswa ditemukan di sheet leger (kolom NAMA, mulai baris 9).');
    if(!confirm(`Impor ${list.length} siswa dari "${f.name}"?\nData siswa dan identitas kelas saat ini akan diganti.`))return;
    S.siswa=S.siswa.filter(s=>s.kelas!==S.set.kelasAktif).concat(list);[['kelas','D1'],['guru','D2'],['semester','D3'],['tempat','D4'],['target','D5']].forEach(([k,a])=>{if(T(a))S.set[k]=T(a)});if(T('D4')){delete S.set.kota;delete S.set.tgl}migrasi();
    persist();render();toast(`${list.length} siswa diimpor${warn?`; ${warn} NIS/NISN perlu dicek`:''}.`)
  }catch(_){toast('File tidak dapat dibaca. Pastikan ini file leger .xlsx.')}}
