/* ===== INPUT NILAI: per siswa (geser) & per kolom ===== */
const SURAT=["An-Naba","An-Naazi'aat","'Abasa","At-Takwir","Al-Infithaar","Al-Muthaffifin","Al-Insyiqaaq","Al-Buruuj","At-Thaariq","Al-A'laa","Al-Ghaasyiyah","Al-Fajr","Al-Balad","Asy-Syams","Al-Lail","Ad-Dhuhaa","Al-Insyirah","At-Tiin","Al-'Alaq","Al-Qadr","Al-Bayyinah","Az-Zalzalah","Al-'Adiyat","Al-Qori'ah","At-Takatsur","Al-'Asr","Al-Humazah","Al-Fiil","Al-Quraisy","Al-Ma'un","Al-Kautsar","Al-Kaafirun","An-Nasr","Al-Lahab","Al-Ikhlas","Al-Falaq","An-Naas"];
const SO=[['A','A'],['A-','A-'],['B','B'],['C','C'],['-','–']],AO=[['MUMTAZ','Mumtaz'],['JAYYID JIDDAN','Jayyid Jiddan'],['JAYYID','Jayyid'],['MAQBUL','Maqbul']],PO=[['Tercapai','Tercapai'],['Melampaui','Melampaui target'],['Tidak','Tidak tercapai']];
const rng=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i),I1=(l,ob,k,o)=>({l,ob,k,o});
const TABS=[['tahfidz','A · Surat Juz 30',()=>SURAT.map((n,i)=>I1(`${i+1}. ${n}`,'surat',i+1,SO))],
 ['tah','Aspek Tahfidz',()=>[['tjT','Tajwid'],['mkT','Makhroj'],['mrT','Murojaah Harian']].map(([k,l])=>I1(l,'aspek',k,AO))],
 ['btq','C · BTQ',()=>[['kl','Kelancaran'],['tjB','Tajwid'],['mkB','Makhroj'],['mn','Menulis Hijaiyah'],['mb','Membaca Harian']].map(([k,l])=>I1(l,'aspek',k,AO))],
 ['pc','B & C · Pencapaian',()=>[{l:'Pencapaian target tahfidz',ob:'pcTah',pc:1},{l:'Pencapaian BTQ',ob:'pcBTQ',pc:1}]],
 ['tahap','D · Tahapan',()=>['Tahap I (An Nash – Al ‘Asr)','Tahap II (At Takatsur – Asy Syams)','Tahap III (Al Balad – Al Insiqaaq)','Tahap IV (Al Muthofifin – An Naba)','Tahap V (Sambung Ayat)'].map((l,i)=>I1(l,'tahap',i,AO))]];
let ITEMS=[];
const pcText=p=>p.status?(p.status==='Tidak'?'TIDAK TERCAPAI':p.status==='Melampaui'?'MELAMPAUI TARGET':'TERCAPAI')+(p.pos?` (${p.pos})`:''):'';
const val=(s,it)=>it.pc?((btqOto(s,it)?pcBtqKini(s):ob(s,it)).status||''):((ob(s,it)||{})[it.k]||'');
function put(s,it,v){if(btqOto(s,it))return;if(it.pc){const p=ob(s,it);p.status=v;p.raw=pcText(p);return}
  const o=ob(s,it)||(s[it.ob]={});if(Array.isArray(o))o[it.k]=v;else if(v)o[it.k]=v;else delete o[it.k]}
const sv=s=>{DB.put(s);saved()},svAll=()=>{DB.saveSiswa(S.siswa);saved()};
const pcent=(L,its)=>{const t=L.length*its.length;return t?Math.round(100*L.reduce((a,s)=>a+its.filter(it=>val(s,it)).length,0)/t):0};
function ctl(s,j){const it=ITEMS[j],a=`data-s="${s.id}" data-j="${j}"`,cur=val(s,it);
  const seg=(it.pc?PO:it.o).map(([v,l])=>`<button class="${cur===v?'on':''}" ${a} data-v="${esc(v)}"${btqOto(s,it)?' disabled':''}>${l}</button>`).join('');
  return `<div><div class="seg">${seg}</div>${it.pc?`<input type="text" class="pos" ${a} placeholder="Posisi, mis. Iqra 5 hal 20 atau At-Tiin" value="${esc((btqOto(s,it)?pcBtqKini(s):pcOto(s,it)?pcTahKini(s):ob(s,it)).pos)}"${pcOto(s,it)?' readonly aria-label="Posisi otomatis dari setoran terakhir"':''}>${pcOto(s,it)?'<p class="mut" style="margin:4px 0 0">'+(btqOto(s,it)?'Status dan posisi':'Posisi')+' otomatis dari setoran terakhir.</p>':''}`:''}</div>`}
const btqOto=(s,it)=>it.ob==='pcBTQ'&&!!lastSet(s,'btq');
const pcOto=(s,it)=>btqOto(s,it)||(it.ob==='pcTah'&&!!lastSet(s,'tahfidz'));
/* v1.33: penanda belum dinilai, mode cepat, urungkan, ringkasan kolom, pembaruan baris saja */
const nbSurat=(s,it)=>it.ob==='surat'&&(s.setoran||[]).some(e=>e.j==='tahfidz'&&!e.tahap&&e.selesai&&+e.surat===(it.jz?+it.k:77+ +it.k));
const nbTahap=(s,it)=>it.ob==='tahap'&&!it.jz&&(s.setoran||[]).some(e=>e.tahap&&e.selesai&&+e.tahap===+it.k+1);
const belumNilai=(s,it)=>!!it&&!it.pc&&!val(s,it)&&(nbSurat(s,it)||nbTahap(s,it));
const nbBisa=t=>t==='tahfidz'||(t==='tahap'&&jzIn()===30);
/* v1.95: Input Nilai per juz bisa disaring per kelompok (Semua / Kelompok 1 / 2 / Belum). Tab BTQ memakai kelompok BTQ, tab lain kelompok Tahfidz. S.in.nkg: 0 semua, 1/2 kelompok, -1 belum. NK() = daftar siswa yang tampil; S.in.i = indeks di dalam NK() */
const nkJ=()=>S.in.tab==='btq'?'btq':'tahfidz',NK=()=>sisKlp(nkJ(),S.in.nkg||0);
const nbHitung=(L,its)=>L.reduce((a,s)=>a+its.filter(it=>belumNilai(s,it)).length,0);
const nbTag='<b class="nbt">belum dinilai</b>';
const fbOn=()=>!!S.in.fb&&nbBisa(S.in.tab);
const chipIn=(k,t)=>{const its=itemsJuz(k),n=nbBisa(k)?nbHitung(NK(),its):0;
  return `${t.replace('Juz 30','Juz '+juzLbl(jzIn()))} <small>${pcent(NK(),its)}%</small>${n?`<small class="nbc">⚠${n}</small>`:''}`};
/* v1.97: Nilai Tahap I-IV (Juz 30) otomatis = rata-rata nilai surat di tahap itu (thRata/thKunci). Tahap V tetap manual. Berjalan saat nilai surat diubah (Input Nilai, isi massal, Setoran) dan mengisi tahap yang masih kosong saat tab Tahapan dibuka; tombol "Hitung dari nilai surat" menimpa ulang. */
const thOf=i=>{for(const t in TH_SR)if(i>=TH_SR[t][0]&&i<=TH_SR[t][1])return +t;return 0};
const thAuto=(s,i)=>{const t=thOf(i);if(t)thHitung(s,t)},thAll=s=>{[1,2,3,4].forEach(t=>thHitung(s,t))};
function thIsiKosong(L){L.forEach(s=>{let ch=false;const th=s.tahap||(s.tahap=['','','','','']);[1,2,3,4].forEach(t=>{if(TH_OTO&&!th[t-1]&&thSampai(s,t)){const k=thKunci(thRata(s,t));if(k){th[t-1]=k;ch=true}}});if(ch)sv(s)})}
const thInfo=(s,j)=>{if(!TH_OTO)return '';if(S.in.tab!=='tahap'||jzIn()!==30||j>3)return '';const ix=thIdx(j+1),n=ix.filter(i=>NILAI[(s.surat||{})[i]]!==undefined).length,r=thRata(s,j+1);
  if(!thSampai(s,j+1))return `<small class="thi">belum sampai tahap ini · isi manual${n?` (rata-rata surat ${Math.round(r)} tidak dipakai)`:''}</small>`;
  return `<small class="thi">${n?`otomatis dari ${n}/${ix.length} surat · rata-rata ${Math.round(r)}`:'belum ada nilai surat'}</small>`};
const row=(l,s,j)=>`<div class="it"><span>${esc(l)}${belumNilai(s,ITEMS[j])?nbTag:''}${thInfo(s,j)}</span>${ctl(s,j)}</div>`;
const nlWrn={A:'#12b5c4','A-':'#4c7dff',B:'#f5a524',C:'#e5484d','-':'#8b93a7',Tercapai:'#12b5c4',Melampaui:'#4c7dff',Tidak:'#e5484d'};
function infoNl(){const I=S.in,ks=NK(),N=ks.length,n=nbBisa(I.tab)?nbHitung(I.mode==='siswa'?[ks[I.i]]:ks,I.mode==='siswa'?ITEMS:[ITEMS[I.j]]):0,x=n?` · ${n} belum dinilai`:'';
  return I.mode==='siswa'?`${I.i+1} dari ${N} · terisi ${pcent([ks[I.i]],ITEMS)}%${x}`:`Terisi ${pcent(ks,[ITEMS[I.j]])}% · ketuk nilai lagi untuk mengosongkan.${x}`}
const fbLabel=()=>`Hanya belum dinilai (${nbHitung(NK(),ITEMS)})`;
function ringkasKolom(){const I=S.in,it=ITEMS[I.j],ks=NK(),pc=!!it.pc,ord=pc?['Melampaui','Tercapai','Tidak']:['A','A-','B','C','-'];
  const vs=ks.map(s=>val(s,it)),cnt={},kos=vs.filter(v=>!v).length;ord.forEach(k=>cnt[k]=0);
  vs.forEach(v=>{if(!v)return;const k=pc?v:(BK[v]||v);cnt[k]=(cnt[k]||0)+1});
  const bar=ord.filter(k=>cnt[k]).map(k=>`<span style="flex:${cnt[k]};background:${nlWrn[k]||'#8b93a7'}" title="${esc(k)}: ${cnt[k]}"></span>`).join('')+(kos?`<span style="flex:${kos};background:var(--ln)" title="Kosong: ${kos}"></span>`:'');
  const leg=ord.filter(k=>cnt[k]).map(k=>`<span class="rsl"><i style="background:${nlWrn[k]||'#8b93a7'}"></i>${esc(k)} ${cnt[k]}</span>`).join('')+(kos?`<span class="rsl"><i style="background:var(--ln)"></i>Kosong ${kos}</span>`:'');
  let rt='',low='',wi='';
  if(!pc){const nums=vs.map(v=>NILAI[v]).filter(n=>n!=null),m=rata(nums);if(m!=null)rt=`<p class="mut" style="margin:6px 0">Rata-rata kelas ${Math.round(m)} · ${predik(m)}</p>`;
    const L=ks.map((s,i)=>[s,NILAI[vs[i]]]).filter(a=>a[1]!=null&&a[1]<=75).sort((a,b)=>a[1]-b[1]).slice(0,8);
    if(L.length)low=`<p class="mut" style="margin:8px 0 4px">Nilai terendah:</p><div class="nsb">${L.map(([s,n])=>`<button class="sm" data-jump="${s.id}">${esc(s.nama)} (${BK[val(s,it)]||val(s,it)})</button>`).join('')}</div>`}
  else{const L=ks.filter((s,i)=>vs[i]==='Tidak');if(L.length)low=`<p class="mut" style="margin:8px 0 4px">Tidak tercapai:</p><div class="nsb">${L.map(s=>`<button class="sm" data-jump="${s.id}">${esc(s.nama)}</button>`).join('')}</div>`}
  if(!ITEMS.some(x=>x.pc)){const W=ITEMS.map((x,j)=>[j,ks.filter(s=>{const n=NILAI[val(s,x)];return n!=null&&n<=65}).length]).filter(a=>a[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,3);
    if(W.length)wi=`<p class="mut" style="margin:8px 0 4px">Item paling banyak nilai C/Maqbul:</p><div class="nsb">${W.map(([j,n])=>`<button class="sm" data-colgo="${j}">${esc(ITEMS[j].l)} (${n})</button>`).join('')}</div>`}
  return `<div class="nbar">${bar}</div><div class="nleg">${leg}</div>${rt}${low}${wi}`}
const cpIdx=()=>{const I=S.in,N=NK().length,M=ITEMS.length;return I.mode==='siswa'?I.i*M+I.j:I.j*N+I.i};
function cpGo(k){const I=S.in,N=NK().length,M=ITEMS.length,t=N*M;k=((k%t)+t)%t;if(I.mode==='siswa'){I.i=Math.floor(k/M);I.j=k%M}else{I.j=Math.floor(k/N);I.i=k%N}}
function cpOk(k){const I=S.in,N=NK().length,M=ITEMS.length;let i,j;if(I.mode==='siswa'){i=Math.floor(k/M);j=k%M}else{j=Math.floor(k/N);i=k%N}
  const s=NK()[i],it=ITEMS[j];return fbOn()?belumNilai(s,it):!val(s,it)}
function cpCari(from,dir){const t=NK().length*ITEMS.length;for(let n=1;n<=t;n++){const k=(((from+dir*n)%t)+t)%t;if(cpOk(k))return k}return -1}
function viewCepat(){const I=S.in,N=NK().length,M=ITEMS.length,s=NK()[I.i],it=ITEMS[I.j];
  return `<div class="card cpw"><div class="cph"><span class="mut">${cpIdx()+1} / ${N*M}${fbOn()?' · hanya belum dinilai':''}</span><b>${esc(s.nama)}</b></div><div class="cpi">${esc(it.l)}${belumNilai(s,it)?nbTag:''}</div>${ctl(s,I.j)}<div class="row cpn"><button class="btn ghost" data-qn="-1">‹ Sebelumnya</button><button class="btn ghost" data-qn="1">Berikutnya ›</button></div><button class="btn" data-qe="1" style="width:100%;margin-top:8px">${fbOn()?'Lompat ke yang belum dinilai':'Lompat ke yang masih kosong'}</button></div>`}
function nlSnap(L,its){const r=[];L.forEach(s=>its.forEach(it=>r.push([s,it,it.pc?{status:ob(s,it).status,pos:ob(s,it).pos,raw:ob(s,it).raw}:val(s,it)])));return r}
function nlUndo(sn){sn.forEach(([s,it,p])=>{if(it.pc)Object.assign(ob(s,it),p);else put(s,it,p)});svAll();if(S.page==='nilai')render()}
function nilaiMeta(){const I=S.in;TABS.forEach(([k,t])=>{const c=document.querySelector(`.chip[data-tab="${k}"]`);if(c)c.innerHTML=chipIn(k,t)});
  const a=$('#nlInfo');if(a)a.textContent=infoNl();const f=document.querySelector('[data-fb]');if(f)f.textContent=fbLabel();
  const m=$('#nlSum');if(m&&I.mode==='kolom')m.innerHTML=ringkasKolom();
  const c=$('#colsel');if(c)[...c.options].forEach((o,j)=>{const it=ITEMS[j],n=nbBisa(I.tab)?nbHitung(NK(),[it]):0;o.textContent=it.l+(n?` ⚠${n}`:'')})}
function nilaiSegar(b,s){const I=S.in,e=b.closest('.it'),j=+b.dataset.j;if(!e)return render();
  e.outerHTML=row(I.mode==='siswa'?ITEMS[j].l:`${s.no}. ${s.nama}`,s,j);nilaiMeta()}
function viewNilai(){const N=NK().length;
  if(!S.ks.length)return `<h1>Input Nilai</h1><div class="card"><p class="mut">Belum ada siswa. Tambahkan atau impor dulu di halaman Siswa.</p></div>`;
  if(!N)return `<h1>Input Nilai</h1>${klpSeg('nkg',nkJ(),S.in.nkg||0)}<div class="card"><p class="mut">Tidak ada siswa di pilihan kelompok ini. Atur anggota di Siswa › Kelompok Tahfidz & BTQ, atau pilih "Semua".</p></div>`;
  const I=S.in,ks=NK();I.i=Math.min(I.i,N-1);if(I.tab==='tah')I.tab='tahfidz';ITEMS=itemsJuz(I.tab);I.j=Math.min(I.j,ITEMS.length-1);if(I.tab==='tahap'&&jzIn()===30)thIsiKosong(NK());
  const chips=TABS.filter(x=>x[0]!=='tah'&&true).map(([k,t])=>`<button class="chip${k===I.tab?' on':''}" data-tab="${k}">${chipIn(k,t)}</button>`).join('');
  const sw=m=>`<button class="${I.mode===m?'on':''}" data-mode="${m}">${m==='siswa'?'Per siswa':'Per kolom'}</button>`;
  const o=ITEMS[I.mode==='siswa'?0:I.j],fill=`<div class="seg">${(o.pc?PO:o.o).map(([v,l])=>`<button data-fill="${esc(v)}">${l}</button>`).join('')}</div>`;
  const fb=fbOn(),tools=`<div class="gtool"><button class="sm${I.cp?' on':''}" data-qm="1">⚡ Mode cepat${I.cp?' (aktif)':''}</button>${nbBisa(I.tab)?`<button class="sm${I.fb?' on':''}" data-fb="1">${fbLabel()}</button>`:''}${I.tab==='tahap'&&jzIn()===30?'<button class="sm" data-thbersih="1">Kosongkan tahap hasil hitung otomatis lama</button>':''}</div>`;
  let body;
  if(I.cp)body=viewCepat();
  else if(I.mode==='siswa'){const s=ks[I.i],R=ITEMS.map((it,j)=>[it,j]).filter(([it])=>!fb||belumNilai(s,it));
    body=`<div class="card"><div class="nav stk"><button class="sm" data-nav="-1" aria-label="Sebelumnya">‹</button><button type="button" class="mid nlpick" data-pick="1" aria-haspopup="dialog" aria-label="Pilih siswa"><b>${esc(s.nama)} ▾</b><span class="mut" id="nlInfo">${infoNl()}</span></button><button class="sm" data-nav="1" aria-label="Berikutnya">›</button></div>${R.length?R.map(([it,j])=>row(it.l,s,j)).join(''):'<p class="mut">Semua item siswa ini sudah dinilai.</p>'}</div>
    <div class="card" style="margin-top:14px"><details><summary>Isi massal & salin</summary><p class="mut" style="margin:8px 0">Isi semua item tab ini untuk ${esc(s.nama)}:</p>${fill}<p class="mut" style="margin:12px 0 6px">Salin dari siswa lain:</p><div class="row"><select id="cp"><option value="">Pilih siswa…</option>${ks.filter(x=>x!==s).map(x=>`<option value="${x.id}">${esc(x.nama)}</option>`).join('')}</select><button class="btn ghost" data-cp="1">Salin</button></div></details></div>`}
  else{const it=ITEMS[I.j],R=ks.filter(s=>!fb||belumNilai(s,it)),n0=nbBisa(I.tab)?nbHitung(ks,[it]):0;
    body=`<div class="card"><label class="stk">Kolom<select id="colsel">${ITEMS.map((x,j)=>{const n=nbBisa(I.tab)?nbHitung(ks,[x]):0;return `<option value="${j}"${j===I.j?' selected':''}>${esc(x.l)}${n?` ⚠${n}`:''}</option>`}).join('')}</select></label><p class="mut" style="margin-top:6px" id="nlInfo">${infoNl()}</p>${R.length?R.map(s=>row(`${s.no}. ${s.nama}`,s,I.j)).join(''):'<p class="mut">Semua siswa sudah dinilai untuk kolom ini.</p>'}</div>
    <details class="nsum card" open style="margin-top:14px"><summary>Ringkasan kolom</summary><div id="nlSum">${ringkasKolom()}</div></details>
    <div class="card" style="margin-top:14px"><details><summary>Isi massal & salin</summary><p class="mut" style="margin:8px 0">Isi semua siswa untuk "${esc(it.l)}":</p>${fill}${it.pc?'':`<p class="mut" style="margin:12px 0 6px">Salin dari kolom lain:</p><div class="row"><select id="cp"><option value="">Pilih kolom…</option>${ITEMS.map((x,j)=>j===I.j?'':`<option value="${j}">${esc(x.l)}</option>`).join('')}</select><button class="btn ghost" data-cp="1">Salin</button></div>`}</details></div>`}
  return `<h1>Input Nilai</h1><div class="seg" style="margin-bottom:12px">${sw('siswa')}${sw('kolom')}</div>${klpSeg('nkg',nkJ(),I.nkg||0)}<label style="margin-bottom:10px">Juz<select id="juzsel">${rjOpsi().map(n=>`<option value="${n}"${n===jzIn()?' selected':''}>Juz ${juzLbl(n)}${n===30?' (rapor lama)':''}</option>`).join('')}</select></label><div class="chips">${chips}</div>${tools}${I.tab==='pc'?'<p class="mut" style="margin:0 0 10px">Tahfidz: status dipilih guru, posisi dari setoran terakhir. BTQ: status dan posisi otomatis dari setoran terakhir. Berlaku untuk rapor semua juz.</p>':I.tab==='btq'?'<p class="mut" style="margin:0 0 10px">Nilai BTQ (C) sama untuk rapor semua juz: cukup diisi sekali.</p>':''}${jzIn()!==30?'':I.tab==='tahap'?'<p class="mut" style="margin:0 0 10px">Predikat Tahap I–V diisi manual (ketuk pilihan; ketuk lagi untuk mengosongkan). Tidak dihitung otomatis dari nilai surat.</p>':''}${body}`}
/* v1.101: pemilih siswa Input Nilai (Per siswa). Ketuk nama -> lembar daftar siswa dengan pencarian, persen terisi tab ini, penanda belum dinilai, dan saringan "belum lengkap". Pengganti gestur geser. */
function nlPilih(){const I=S.in,ks=NK(),d=document.createElement('dialog');d.className='nlsheet';
  d.innerHTML=`<div class="nlsh"><b>Pilih siswa</b><button type="button" class="sm" data-x="1" aria-label="Tutup">✕</button></div><input type="search" class="nlq" placeholder="Cari nama atau nomor…" autocomplete="off"><label class="nlf"><input type="checkbox" class="nlk"> Hanya yang belum lengkap</label><div class="nll"></div>`;
  const q=d.querySelector('.nlq'),k=d.querySelector('.nlk'),L=d.querySelector('.nll');
  const gambar=()=>{const t=q.value.trim().toLowerCase(),w=t.split(/\s+/).filter(Boolean);
    const h=ks.map((s,i)=>[s,i,pcent([s],ITEMS)]).filter(([s,,p])=>(!w.length||w.every(x=>s.nama.toLowerCase().includes(x))||String(s.no)===t)&&(!k.checked||p<100));
    L.innerHTML=h.length?h.map(([s,i,p])=>{const n=nbBisa(I.tab)?nbHitung([s],ITEMS):0;return `<button type="button" data-i="${i}" class="${i===I.i?'on':''}"><b>${s.no}</b><span>${esc(s.nama)}</span>${n?`<small class="nbc">⚠${n}</small>`:''}<small class="nlp${p>=100?' ok':''}">${p>=100?'✓':p+'%'}</small></button>`}).join(''):'<p class="mut" style="margin:10px">Tidak ada siswa yang cocok.</p>';
    const on=L.querySelector('button.on');if(on)on.scrollIntoView({block:'center'})};
  q.oninput=k.onchange=gambar;
  d.onclick=e=>{if(e.target===d||e.target.closest('[data-x]'))return d.close();const b=e.target.closest('button[data-i]');if(!b)return;I.i=+b.dataset.i;d.close();render();scrollTo(0,0)};
  d.onclose=()=>d.remove();document.body.append(d);d.showModal();gambar()}
function bindNilai(){const V=$('#view');
  V.onclick=e=>{if(S.page!=='nilai')return;const b=e.target.closest('button');if(!b)return;const I=S.in,d=b.dataset,N=NK().length,sy=scrollY,re=()=>{render();scrollTo(0,sy)};
    if(d.nkg!==undefined){I.nkg=+d.nkg;I.i=0;return re()}
    if(d.tab){I.tab=d.tab;I.j=0;return re()}
    if(d.mode){I.mode=d.mode;return re()}
    if(d.qm){I.cp=!I.cp;return re()}
    if(d.thauto){const L=NK(),sn=nlSnap(L,ITEMS);L.forEach(thAll);svAll();re();return toast('Tahap I–IV dihitung dari rata-rata nilai surat.',()=>nlUndo(sn))}
    if(d.thbersih){const L=S.ks,n=L.reduce((a,s)=>a+[1,2,3,4].filter(t=>(s.tahap||[])[t-1]&&s.tahap[t-1]===thKunci(thRata(s,t))).length,0);
      if(!n)return toast('Tidak ada predikat tahap hasil hitung otomatis lama.');
      if(!confirm(`Kosongkan ${n} predikat tahap yang sama persis dengan hasil hitung otomatis lama (rata-rata nilai surat)? Predikat yang Anda ketik berbeda dari rata-rata tidak disentuh. Bisa diurungkan.`))return;
      const sn=thBersih(L);svAll();re();return toast(`${sn.length} predikat tahap dikosongkan.`,()=>{sn.forEach(([s,t,v])=>{(s.tahap||(s.tahap=['','','','','']))[t-1]=v});svAll();if(S.page==='nilai')render()})}
    if(d.fb){I.fb=!I.fb;return re()}
    if(d.qn){cpGo(cpIdx()+ +d.qn);return re()}
    if(d.qe){const k=cpCari(cpIdx(),1);if(k<0)return toast(fbOn()?'Semua sudah dinilai.':'Semua terisi.');cpGo(k);return re()}
    if(d.jump){const i=NK().findIndex(z=>z.id===d.jump);if(i<0)return;I.mode='siswa';I.i=i;I.cp=false;return re()}
    if(d.colgo!==undefined){I.mode='kolom';I.j=+d.colgo;I.cp=false;return re()}
    if(d.pick)return nlPilih();
    if(d.nav){I.i=(I.i+ +d.nav+N)%N;return re()}
    if(d.s&&d.v!==undefined){const s=NK().find(z=>z.id===d.s),it=ITEMS[+d.j];put(s,it,val(s,it)===d.v?'':d.v);if(it.ob==='surat'&&!it.jz&&it.k)thAuto(s,it.k);sv(s);
      if(I.cp){if(val(s,it)&&!it.pc){const k=cpCari(cpIdx(),1);if(k<0)toast(fbOn()?'Semua sudah dinilai.':'Semua terisi.');else cpGo(k)}return re()}
      return nilaiSegar(b,s)}
    if(d.fill!==undefined){const L=I.mode==='siswa'?[NK()[I.i]]:NK(),its=I.mode==='siswa'?ITEMS:[ITEMS[I.j]];
      if(L.some(s=>its.some(it=>val(s,it)))&&!confirm('Sebagian sudah terisi. Timpa semuanya?'))return;
      const sn=nlSnap(L,its);L.forEach(s=>its.forEach(it=>put(s,it,d.fill)));if(jzIn()===30&&I.tab==='tahfidz')L.forEach(thAll);svAll();re();return toast('Terisi.',()=>nlUndo(sn))}
    if(d.cp){const v=$('#cp').value;if(v==='')return toast('Pilih sumber salinan dulu.');let sn;
      if(I.mode==='siswa'){const src=NK().find(z=>z.id===v),t=NK()[I.i];if(!confirm(`Salin semua nilai tab ini dari ${src.nama}?`))return;sn=nlSnap([t],ITEMS);
        ITEMS.forEach(it=>{if(it.pc)Object.assign(ob(t,it),{status:ob(src,it).status,pos:ob(src,it).pos,raw:ob(src,it).raw});else put(t,it,val(src,it))})}
      else{const a=ITEMS[+v],t=ITEMS[I.j];if(!confirm(`Salin "${a.l}" ke "${t.l}" untuk semua siswa?`))return;sn=nlSnap(NK(),[t]);NK().forEach(s=>put(s,t,val(s,a)));if(jzIn()===30&&I.tab==='tahfidz')NK().forEach(thAll)}
      svAll();re();return toast('Tersalin.',()=>nlUndo(sn))}};
  V.oninput=e=>{const t=e.target;if(S.page!=='nilai'||!t.classList.contains('pos'))return;
    const s=NK().find(z=>z.id===t.dataset.s),p=ob(s,ITEMS[+t.dataset.j]);p.pos=t.value.trim();p.raw=pcText(p);sv(s)};
  V.onchange=e=>{if(S.page==='nilai'&&e.target.id==='colsel'){S.in.j=+e.target.value;render()}
    if(S.page==='nilai'&&e.target.id==='juzsel'){S.in.juz=+e.target.value;S.in.j=0;render()}};
  /* v1.101: geser kiri/kanan untuk pindah siswa DIHAPUS (terlalu sensitif saat mengisi); pindah siswa lewat pemilih (ketuk nama) atau tombol ‹ › */
  V.ontouchstart=V.ontouchend=null}
