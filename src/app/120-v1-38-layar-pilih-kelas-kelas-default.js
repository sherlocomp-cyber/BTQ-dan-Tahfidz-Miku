/* ===== v1.38: LAYAR PILIH KELAS, KELAS DEFAULT PER PERANGKAT (localStorage, tidak disinkron), ATUR PEMBAGIAN A/B ===== */
const kdGet=()=>{try{const v=localStorage.getItem('btqKelasDefault');return klsOk(v)?v:''}catch(_){return ''}};
const kdSet=v=>{try{v?localStorage.setItem('btqKelasDefault',v):localStorage.removeItem('btqKelasDefault')}catch(_){}korMode(false)};
function gerbangTutup(){const e=$('#gerbang');if(e)e.remove();document.body.style.overflow=''}
function gerbangPilih(k,ingat){if(ingat)kdSet(k);if(k!==S.set.kelasAktif)kelasPilih(k);gerbangTutup();if(S.page==='koordinator')go('dashboard');else render()}
function gerbangKoor(){if(!korOk())return;kdSet('');korMode(true);gerbangTutup();go('koordinator')}
/* v1.57: halaman depan = pilih kelas atau Koordinator Tahfidz; pilihan langsung disimpan di perangkat (kdSet / korMode) */
function gerbangBuka(){gerbangTutup();const n={};S.siswa.forEach(s=>n[s.kelas]=(n[s.kelas]||0)+1);const d=kdGet(),a=S.set.kelasAktif,kr=korAktif(),A=korAntrean(S.siswa).p,kp=korPerKelas(A);
  const tile=k=>{const g=klsGuruT(k).filter(Boolean),w=String(klsData(k).guru||'').trim(),gur=(g.length?g:(w?[w]:[])).join(' / ');
    return `<button class="card pkt${k===a&&!kr?' on':''}${n[k]?'':' kosong'}" data-pk="${k}"><span class="pkh"><b>${k}</b>${k===d?'<span class="kcb">dibuka otomatis</span>':''}</span><span class="mut">${n[k]?n[k]+' siswa':'Belum ada siswa'}</span>${kp[k]?`<span class="pkm">${kp[k]} menunggu koordinator</span>`:''}${gur?`<span class="mut pkg">${esc(gur)}</span>`:''}</button>`};
  const ada0=KLS_ALL.filter(k=>n[k]||k===a||k===d),ada=KLS_ALL.some(k=>n[k])?ada0:KLS_ALL,kos=KLS_ALL.filter(k=>!ada.includes(k));/* v1.62: kelas berisi dulu; bila belum ada siswa sama sekali, semua kelas tampil */
  const kor=!korOk()?'':`<button class="card pkk${kr?' on':''}" data-pk="KOOR"><span class="pkh"><b>Koordinator Tahfidz</b>${kr?'<span class="kcb">dibuka otomatis</span>':''}</span><span class="pkk-t">${A.length?'<b>'+A.length+' siswa</b> menunggu nilai':'Belum ada siswa yang menunggu nilai'}</span>${A.length?`<span class="pkk-k">${KLS_ALL.filter(k=>kp[k]).map(k=>`<span><b>${k}</b> ${kp[k]}</span>`).join('')}</span>`:''}</button>`;
  const e=document.createElement('div');e.id='gerbang';e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');e.setAttribute('aria-label','Pilih kelas atau koordinator');
  e.innerHTML=`<div class="pkw"><h1>Pilih kelas atau koordinator</h1><p class="mut">Pilihan disimpan di perangkat ini, jadi berikutnya langsung masuk. Untuk mengganti, ketuk logo di kiri atas.</p>${kor}<h2 class="pks">Kelas</h2><div class="pkg2">${ada.map(tile).join('')}</div>${kos.length?`<details class="pkd"><summary>Kelas belum berisi siswa (${kos.length})</summary><div class="pkg2">${kos.map(tile).join('')}</div></details>`:''}<div class="row"><button class="btn ghost" id="pkLanjut">Tutup</button></div></div>`;
  document.body.append(e);document.body.style.overflow='hidden';
  e.onclick=ev=>{const b=ev.target.closest('[data-pk]');if(b)return b.dataset.pk==='KOOR'?gerbangKoor():gerbangPilih(b.dataset.pk,true);if(ev.target.closest('#pkLanjut'))gerbangTutup()};
  e.onkeydown=ev=>{if(ev.key==='Escape')gerbangTutup()};
  const f=e.querySelector('.pkt.on,.pkk.on')||e.querySelector('.pkk');if(f)f.focus()}
function kdKartu(){const d=kdGet(),kr=korAktif();return `<div class="card" style="margin-bottom:16px"><h3>Halaman awal perangkat ini</h3><p class="mut" style="margin-bottom:10px">Aplikasi langsung membuka pilihan ini setiap dibuka. Berlaku di perangkat ini saja, tidak ikut tersinkron ke guru lain.</p><select id="kdSel" aria-label="Halaman awal"><option value="">Tanya setiap kali dibuka</option>${korOk()?`<option value="KOOR"${kr?' selected':''}>Koordinator tahfidz</option>`:''}${KLS_ALL.map(k=>`<option value="${k}"${k===d&&!kr?' selected':''}>Kelas ${k}</option>`).join('')}</select><div class="row"><button class="sm" id="kdTampil">Tampilkan halaman depan</button></div></div>`+korKartu()}
const AB={t:0};
const abTingkat=()=>AB.t>=1&&AB.t<=6?AB.t:(klsT(S.set.kelasAktif)||4);
const abSis=t=>S.siswa.filter(s=>s.kelas===t+'A'||s.kelas===t+'B').sort((x,y)=>cmpNama(x.nama,y.nama));
function abKartu(){const t=abTingkat(),L=abSis(t),na=L.filter(s=>s.kelas===t+'A').length,jml=n=>S.siswa.filter(s=>s.kelas===n+'A'||s.kelas===n+'B').length;
  return `<div class="card" id="abKartu" style="margin-top:14px"><h3>Atur pembagian kelas A/B</h3><p class="mut">Untuk tahun ajaran baru: pilih tingkat, lalu ketuk A atau B pada tiap siswa. Kelompok tahfidz/BTQ ikut siswa; atur ulang di Siswa › Kelompok bila perlu.</p>
  <div class="seg abt" style="margin:10px 0">${[1,2,3,4,5,6].map(n=>`<button class="${n===t?'on':''}" data-ab="t" data-v="${n}" aria-label="Tingkat ${n}">${n}<small>${jml(n)}</small></button>`).join('')}</div>
  ${L.length?`<p class="mut"><b>Kelas ${t}A</b>: ${na} siswa · <b>Kelas ${t}B</b>: ${L.length-na} siswa</p><div class="row" style="margin:6px 0"><button class="sm" data-ab="tukar">Tukar seluruh A ↔ B</button><button class="sm" data-ab="acak">Bagi rata (acak)</button></div><div>${L.map(s=>`<div class="kr abr"><span class="kn">${esc(s.nama)}</span><span class="seg">${['A','B'].map(h=>`<button class="${s.kelas===t+h?'on':''}" data-ab="s" data-id="${s.id}" data-h="${h}" aria-label="${esc(s.nama)} ke kelas ${t}${h}">${h}</button>`).join('')}</span></div>`).join('')}</div>`:`<p class="mut">Belum ada siswa di tingkat ${t}.</p>`}</div>`}
function abRender(y){render();if(y!==undefined)scrollTo(0,y)}
function abAksi(b){const a=b.dataset.ab,t=abTingkat(),y=scrollY;
  if(a==='t'){AB.t=+b.dataset.v;return abRender(y)}
  if(a==='s'){const s=S.siswa.find(x=>x.id===b.dataset.id),k=t+b.dataset.h;if(!s||s.kelas===k)return;s.kelas=k;persist();return abRender(y)}
  const sn=abSis(t).map(s=>[s.id,s.kelas]);if(!sn.length)return;
  if(a==='tukar')S.siswa.forEach(s=>{if(s.kelas===t+'A')s.kelas=t+'B';else if(s.kelas===t+'B')s.kelas=t+'A'});
  else if(a==='acak'){const L=abSis(t);for(let i=L.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[L[i],L[j]]=[L[j],L[i]]}L.forEach((s,i)=>{s.kelas=t+(i<Math.ceil(L.length/2)?'A':'B')})}
  persist();abRender(y);
  toast(a==='tukar'?'A dan B ditukar.':'Siswa dibagi rata secara acak.',()=>{const m=new Map(sn);S.siswa.forEach(s=>{if(m.has(s.id))s.kelas=m.get(s.id)});persist();abRender()})}
{const _bk=bindKelas;bindKelas=function(){_bk();const V=$('#view'),oc=V.onclick;V.onclick=e=>{const b=e.target.closest('[data-ab]');if(b)return abAksi(b);if(oc)oc(e)}}}
{const _bs=bindSetelan;bindSetelan=function(){_bs();const e=$('#kdSel');if(e)e.onchange=()=>{const v=e.value;if(v==='KOOR'){kdSet('');korMode(true);toast('Perangkat ini langsung membuka halaman Koordinator.')}else{kdSet(v);toast(v?'Kelas default: '+v+'.':'Pilihan dihapus; halaman depan tampil saat dibuka.')}};const t=$('#kdTampil');if(t)t.onclick=gerbangBuka;document.querySelectorAll('[data-ko]').forEach(b=>b.onclick=()=>{const on=b.dataset.ko==='1';if(on===korOk())return;if(on&&!confirm('Aktifkan pilihan Koordinator di perangkat ini? Sebaiknya hanya di perangkat koordinator tahfidz.'))return;korOkSet(on);render()})}}
