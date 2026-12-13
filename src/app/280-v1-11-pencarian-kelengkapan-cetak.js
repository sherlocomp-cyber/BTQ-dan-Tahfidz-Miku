/* ===== v1.11: PENCARIAN, KELENGKAPAN CETAK, SETORAN TERTUNDA, PENGINGAT CADANGAN ===== */
const CARI={siswa:'',nilai:'',rapor:''};
const cariCocok=(t,q)=>!q||String(t).toLowerCase().includes(String(q).trim().toLowerCase());
function cariFilter(key,ph,rows,txt,tempat){const d=document.createElement('div');d.className='srch';
  d.innerHTML=`<input type="search" placeholder="${ph}" aria-label="${ph}" autocomplete="off" value="${esc(CARI[key])}">`;
  const inp=d.firstChild,ap=()=>{CARI[key]=inp.value;document.querySelectorAll(rows).forEach(r=>{r.hidden=!cariCocok(txt(r),inp.value)})};
  inp.oninput=ap;tempat(d);ap()}
function cariLompat(fn,tempat){const d=document.createElement('div');d.className='srch';
  d.innerHTML='<input type="search" placeholder="Cari nama siswa…" aria-label="Cari nama siswa" autocomplete="off">';
  tempat(d);ddCari(d.firstChild,k=>{const s=S.ks[k];if(s)fn(k)})}
function pasangCari(){if(!S.ks.length)return;const V=$('#view'),p=S.page,h1=V.querySelector('h1');
  if(p==='siswa'){const r=V.querySelector('.sw');if(r)cariFilter('siswa','Cari nama siswa…','#view .sw',e=>e.querySelector('div').textContent,d=>r.closest('.card').before(d))}
  if(p==='setoran'&&h1)cariLompat(i=>{if(!urutSetor(ST.j).includes(i))ST.kg[ST.j]=0;ST.i=i;prefillSt();render()},d=>h1.after(d));
  if(p==='nilai'){const c=V.querySelector('.chips');if(!c)return;
    if(S.in.mode==='siswa')cariLompat(i=>{S.in.nkg=0;S.in.i=i;render()},d=>c.after(d));
    else if(!S.in.cp)cariFilter('nilai','Cari nama siswa…','#view .it',e=>(e.querySelector('span')||{}).textContent||'',d=>c.after(d))}
  if(p==='rapor'){if(h1)cariLompat(i=>{S.rp=i;render()},d=>h1.after(d));const l=$('#cklist');if(l)cariFilter('rapor','Cari di daftar centang…','#cklist .ckr',e=>e.textContent,d=>l.before(d))}}
const selHari=(a,b)=>{const u=x=>{const [y,m,d]=x.split('-').map(Number);return Date.UTC(y,m-1,d)};return Math.round((u(b)-u(a))/864e5)};
function belumSetor(j,min,hr){hr=hr||hari();const u=ST.urut,t=ST.tgl;ST.urut='auto';ST.tgl=hr;
  try{return urutSetor(j,0).map(i=>{const s=S.ks[i],a=tglAkhir(s,j);return {s,a,h:a?selHari(a,hr):null}}).filter(x=>x.h===null||x.h>=min)}finally{ST.urut=u;ST.tgl=t}}
function kartuSetor(){const bag=(j,t)=>{const L=belumSetor(j,7);return `<div class="tg"><b>${t}</b> <span class="mut">${L.length} siswa</span>${L.length?L.slice(0,5).map(x=>`<div class="att"><div><b>${x.s.no}. ${esc(x.s.nama)}</b><span class="mut">${x.a?x.h+' hari lalu ('+tglF(x.a)+')':'belum pernah setor'}</span></div></div>`).join('')+(L.length>5?`<p class="mut">dan ${L.length-5} lainnya.</p>`:''):'<p class="mut">Semua sudah setor dalam 7 hari terakhir. 👍</p>'}</div>`};
  return `<div class="card" style="margin-top:16px"><h3>Belum setor ≥ 7 hari</h3>${bag('tahfidz','Tahfidz')}<div style="height:10px"></div>${bag('btq','BTQ')}<div class="row" style="margin-top:10px"><button class="sm" data-go="setoran">Buka Setoran</button></div></div>`}
function kartuCad(){if(!S.ks.length)return '';const c=S.cad,h=c?selHari(c.slice(0,10),hari()):null;if(c&&h<=14)return '';
  return `<div class="card cad" style="margin-bottom:16px"><h3>Pengingat cadangan</h3><p>${c?`Cadangan terakhir ${h} hari lalu (${tglF(c.slice(0,10))}).`:'Data belum pernah dicadangkan.'} Unduh cadangan agar data aman bila perangkat bermasalah.</p><div class="row"><button class="sm" id="bkNow">Unduh cadangan</button></div></div>`}
function cekLengkap(list,juz){const j0=S.in.juz,rs=[];
  try{const its=[];
    if(juz===30){S.in.juz=30;['tahfidz','btq','pc','tahap'].forEach(k=>its.push(...itemsJuz(k)))}
    else{S.in.juz=juz;['tahfidz','btq','pc','tahap'].forEach(k=>its.push(...itemsJuz(k)))}
    list.forEach(s=>{const n=its.filter(it=>!(val(s,it)||(it.pc&&it.jz&&(s[it.ob]||{}).status))).length+ujKurang(s,juz);if(n)rs.push({s,n})})}
  finally{S.in.juz=j0}
  if(!rs.length)return true;
  return confirm(`${rs.length} dari ${list.length} siswa belum lengkap untuk rapor Juz ${juzLbl(juz)}:\n\n${rs.slice(0,8).map(r=>`${r.s.no}. ${r.s.nama} (kurang ${r.n} item)`).join('\n')}${rs.length>8?`\n…dan ${rs.length-8} lainnya`:''}\n\nTetap cetak?`)}
