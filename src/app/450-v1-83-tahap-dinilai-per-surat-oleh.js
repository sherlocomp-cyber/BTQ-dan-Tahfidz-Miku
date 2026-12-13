/* ===== v1.83: Tahap dinilai per surat oleh koordinator. Nilai tiap surat langsung masuk s.surat (nilai surat di rapor); rata-rata surat dalam tahap (A=95, A-=85, B=75, C=65; surat "-" tidak dihitung) menjadi predikat s.tahap[t-1] (Mumtaz >=90, Jayyid Jiddan >=80, Jayyid >=70, Maqbul >=60). Tahap V (Sambung Ayat) tetap satu nilai. Siswa keluar dari antrean setelah semua surat tahap itu terisi. ===== */
const TH_SR={1:[26,37],2:[14,25],3:[7,13],4:[1,6]},THK=[[90,'MUMTAZ'],[80,'JAYYID JIDDAN'],[70,'JAYYID'],[60,'MAQBUL']];
const thIdx=t=>{const r=TH_SR[+t];return r?rng(r[0],r[1]).reverse():[]};
function thRata(s,t){const v=thIdx(t).map(i=>NILAI[(s.surat||{})[i]]).filter(n=>n!=null);return v.length?rata(v):null}
function thKunci(m){if(m==null)return '';const k=THK.find(x=>m>=x[0]);return k?k[1]:''}
/* v1.99: predikat tahap otomatis HANYA bila siswa sudah sampai tahap itu (ada setoran tahfidz bertahap >= t). Selain itu predikat diisi manual. */
function thSampai(s,t){return (s.setoran||[]).some(e=>e.j==='tahfidz'&&e.tahap&&+e.tahap>=+t)}
const TH_OTO=false;/* v1.100: nilai tahap SEMUA manual; ubah ke true untuk mengaktifkan lagi hitung otomatis (hanya bila thSampai) */
function thHitung(s,t){if(!TH_OTO||!thSampai(s,t))return '';const k=thKunci(thRata(s,t));if(k)(s.tahap||(s.tahap=['','','','','']))[+t-1]=k;return k}
function thBersih(L){const sn=[];L.forEach(s=>{const th=s.tahap;if(!th)return;[1,2,3,4].forEach(t=>{if(th[t-1]&&th[t-1]===thKunci(thRata(s,t)))sn.push([s,t,th[t-1]])})});sn.forEach(([s,t])=>{s.tahap[t-1]=''});return sn}
function thLengkap(s,t){return thIdx(t).every(i=>!!(s.surat||{})[i])}
function thSetSurat(s,i,v){if(!s.surat)s.surat={};if(v)s.surat[i]=v;else delete s.surat[i]}
function thNilai(s,e,i,v){if(!s||!e||!e.tahap||!TH_SR[+e.tahap]||!thIdx(e.tahap).includes(i)||!SO.some(x=>x[0]===v))return null;
  const t=+e.tahap,U={th:1,surat:{[i]:(s.surat||{})[i]||''},ksb:e.ksb?{...e.ksb}:undefined,sb0:e.sb0,kor:e.kor?{...e.kor}:undefined,tahap:(s.tahap||[])[t-1]||''};
  if(!e.ksb){e.ksb={};e.sb0=(s.tahap||[])[t-1]||''}
  if(e.ksb[i]===undefined)e.ksb[i]=(s.surat||{})[i]||'';
  thSetSurat(s,i,v);const k=thHitung(s,t);
  if(thLengkap(s,t))e.kor=e.kor?{...e.kor,nilai:k||''}:{nilai:k||'',t:Date.now(),sb:e.sb0};
  return U}
function thUndo(s,e,U){Object.keys(U.surat).forEach(i=>thSetSurat(s,+i,U.surat[i]));
  if(U.ksb)e.ksb=U.ksb;else delete e.ksb;if(U.sb0!==undefined)e.sb0=U.sb0;else delete e.sb0;
  if(U.kor)e.kor=U.kor;else delete e.kor;
  (s.tahap||(s.tahap=['','','','','']))[+e.tahap-1]=U.tahap}
{const b0=korBatal;korBatal=function(s,e){
  if(!(s&&e&&e.kor&&e.tahap&&TH_SR[+e.tahap]&&e.ksb))return b0(s,e);
  const t=+e.tahap,U={th:1,surat:{},ksb:{...e.ksb},sb0:e.sb0,kor:{...e.kor},tahap:(s.tahap||[])[t-1]||''};
  Object.keys(e.ksb).forEach(i=>{U.surat[i]=(s.surat||{})[i]||'';thSetSurat(s,+i,e.ksb[i])});
  (s.tahap||(s.tahap=['','','','','']))[t-1]=e.sb0||'';delete e.kor;delete e.ksb;delete e.sb0;return U}}
{const u0=korUrung;korUrung=function(s,e,U){if(U&&U.th)return thUndo(s,e,U);return u0(s,e,U)}}
{const r0=korRow;korRow=function(x){const {s,e}=x;if(!(e.tahap&&TH_SR[+e.tahap]))return r0(x);
  const t=+e.tahap,idx=thIdx(t),gu=korGuru(s),m=thRata(s,t),k=thKunci(m),lab=(AO.find(a=>a[0]===k)||[])[1]||'–',n=idx.filter(i=>(s.surat||{})[i]).length,done=!!e.kor;
  const rows=idx.map(i=>{const cur=(s.surat||{})[i]||'';return `<div class="it"><span>${i}. ${esc(SURAT[i-1])}</span><div class="seg" role="group" aria-label="Nilai ${esc(SURAT[i-1])}">${SO.map(([v,l])=>`<button class="${cur===v?'on':''}" data-kp="${esc(s.id)}" data-ke="${esc(e.id)}" data-i="${i}" data-v="${esc(v)}">${l}</button>`).join('')}</div></div>`}).join('');
  return `<li class="kor-r"><div class="kor-h"><b>${esc(s.nama)}</b><span class="kor-k">Kelas ${esc(s.kelas)}</span></div>
    <p class="mut kor-m">${esc(e.pos||'')} • setor ${esc(tglF(e.tgl))}${gu?' • guru '+esc(gu):''}${done&&e.kor.t?' • dinilai '+esc(new Date(e.kor.t).toLocaleDateString('id-ID',{day:'numeric',month:'short'})):''}</p>
    <p class="kor-rt">Tahap ${['I','II','III','IV'][t-1]}: ${n}/${idx.length} surat terisi · rata-rata ${m==null?'–':Math.round(m)} → ${lab}</p>${rows}${done?`<button class="sm kor-b" data-kb="${esc(s.id)}" data-ke="${esc(e.id)}">Batalkan nilai</button>`:''}</li>`}}
{const b0=korBindRows;korBindRows=function(){b0();$('#korList').querySelectorAll('[data-kp]').forEach(b=>b.onclick=()=>{
  const s=S.siswa.find(x=>String(x.id)===b.dataset.kp),e=s&&(s.setoran||[]).find(x=>String(x.id)===b.dataset.ke),v=b.dataset.v,baru=!(e&&e.kor);
  const U=thNilai(s,e,+b.dataset.i,v);if(!U)return toast('Nilai tidak bisa disimpan untuk setoran ini.');sv(s);
  const k=(s.tahap||[])[+e.tahap-1],lab=(AO.find(a=>a[0]===k)||[])[1]||'–';
  toast(`${s.nama.split(' ')[0]}: ${SURAT[+b.dataset.i-1]} ${v==='-'?'–':v} · Tahap ${['I','II','III','IV'][+e.tahap-1]} ${lab}${e.kor&&baru?' tersimpan lengkap':''}`,()=>{thUndo(s,e,U);sv(s);render()});
  if(baru&&e.kor&&KOR.tab!=='sudah')KOR.q='';render();if(baru&&e.kor){const q=$('#korQ');if(q)q.focus()}})}}
