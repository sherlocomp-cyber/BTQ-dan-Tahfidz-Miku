/* ===== v1.7: INPUT NILAI JUZ 29-1 ===== */
/* v1.16: juz dipasangkan tetap 3-3 (Juz 30 sendiri): 29-28-27, 26-1-2, 3-4-5, ... , 24-25. Kunci data paket = juz pertama (lead). */
const PKT=[[29,28,27],[26,1,2],[3,4,5],[6,7,8],[9,10,11],[12,13,14],[15,16,17],[18,19,20],[21,22,23],[24,25]],
juzTiga=j=>(PKT.find(g=>g.includes(+j))||[+j]).slice(),juzLead=j=>juzTiga(j)[0],juzLbl=j=>juzTiga(j).join(', ').replace(/, (\d+)$/,' & $1'),rjOpsi=()=>[30,...PKT.map(g=>g[0])],
jzIn=()=>juzLead(S.in.juz||30),juzInfo=j=>juzSurat(j);
function rjGet(s,j){s.rj||(s.rj={});return s.rj[j]||(s.rj[j]={aspek:{},pcTah:{status:'',pos:'',raw:''},pcBTQ:{status:'',pos:'',raw:''},tahap:['','']})}
function ob(s,it){if(!it.jz)return s[it.ob];const r=rjGet(s,it.jz);
  if(it.ob==='surat'){s.nj||(s.nj={});return s.nj[it.jz]||(s.nj[it.jz]={})}return r[it.ob]}
function tahapJuz(j){const L=juzSurat(j),tot=L.reduce((a,x)=>a+x.hi-x.lo+1,0),h=Math.ceil(tot/2);let c=0,k=0;
  for(;k<L.length;k++){const n=L[k].hi-L[k].lo+1;if(c+n>=h)break;c+=n}
  const x=L[k],m={n:x.n,ayat:x.lo+(h-c)-1},nx=m.ayat<x.hi?{n:m.n,ayat:m.ayat+1}:{n:L[k+1].n,ayat:L[k+1].lo},aw=L[0],ak=L[L.length-1];
  return {total:tot,t1:{jml:h,a:{n:aw.n,ayat:aw.lo},b:m},t2:{jml:tot-h,a:nx,b:{n:ak.n,ayat:ak.hi}}}}
const rngTeks=r=>`${SN[r.a.n-1]} ${r.a.ayat} – ${SN[r.b.n-1]} ${r.b.ayat}`;
function itemsJuz(tab){const j=jzIn(),T=TABS.find(x=>x[0]===tab)[2];if(j===30||tab==='pc'||tab==='btq')return T();
  const jz=o=>Object.assign(o,{jz:j});
  if(tab==='tahfidz')return juzTiga(j).flatMap(jj=>juzSurat(jj).map(x=>Object.assign(I1(`Juz ${jj} · ${x.n}. ${x.nama}${x.lo>1||x.hi<NS[x.n-1]?` (ayat ${x.lo}–${x.hi})`:''}`,'surat',x.n,SO),{jz:jj})));
  if(tab==='tahap')return juzTiga(j).flatMap(jj=>{const p=tahapJuz(jj);return [['Tahap I',p.t1],['Tahap II',p.t2]].map(([l,r],i)=>Object.assign(I1(`Juz ${jj} · ${l} (${rngTeks(r)})`,'tahap',i,AO),{jz:jj}))});
  return T().map(jz)}
/* v1.118: Bagian C (BTQ: Kelancaran, Tajwid, Makhroj, Menulis, Membaca) sama untuk rapor SEMUA juz: dibaca/diisi di s.aspek (sama dengan Juz 30).
   Nilai lama per paket juz (s.rj[juz].aspek) hanya dipakai bila s.aspek masih kosong (btqMigrasi menyalinnya, idempoten, tanpa menimpa). */
const BTQ_K=['kl','tjB','mkB','mn','mb'];
function btqLama(s,k){for(const g of PKT){const v=(((s.rj||{})[g[0]]||{}).aspek||{})[k];if(v)return v}return ''}
const btqNilai=(s,k)=>(s.aspek||{})[k]||btqLama(s,k);
function btqMigrasi(s){let ch=false;BTQ_K.forEach(k=>{if(!(s.aspek||{})[k]){const v=btqLama(s,k);if(v){(s.aspek||(s.aspek={}))[k]=v;ch=true}}});return ch}
