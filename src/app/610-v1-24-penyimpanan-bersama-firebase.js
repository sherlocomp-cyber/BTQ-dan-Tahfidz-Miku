/* ===== v1.24: PENYIMPANAN BERSAMA (Firebase Realtime Database, REST + SSE) =====
   Data dipecah per siswa: siswa/<id>/core (JSON string) dan siswa/<id>/setoran/<id setoran> (JSON string),
   jadi dua guru yang menyetor ke siswa yang sama tidak saling menimpa. Penggabungan 3 arah (dasar/lokal/server).
   IndexedDB tetap dipakai sebagai salinan lokal (bekerja offline), server = sumber bersama. */
const Cloud=(()=>{
  const BASE='https://miku-btq-tahfidz-default-rtdb.asia-southeast1.firebasedatabase.app/btq',AUTO_OUT=['semester','tp','tempat','tgl'];
  const J=v=>JSON.stringify(v,(k,x)=>x&&typeof x==='object'&&!Array.isArray(x)?Object.keys(x).sort().reduce((o,y)=>(o[y]=x[y],o),{}):x);
  const kunci=id=>String(id).replace(/[.$#\[\]\/\s]/g,'_'),tidur=ms=>new Promise(r=>setTimeout(r,ms));
  const rawPut=DB.put,rawSave=DB.saveSiswa,rawSet=DB.set;
  let M={},base={},mKotor=true,ready=false,busy=false,kotor=false,st='mulai',es=null,tp,tr,trk,tu,tb,tbs,backoff=0,gen=0,tolakSudah=false;
  const setOut=()=>{kelasSimpan();const o={...S.set};delete o.tema;delete o.kelasAktif;delete o.kls;delete o.gabung;delete o.hapus;KLS_CK.forEach(k=>delete o[k]);if(o.auto!==false)AUTO_OUT.forEach(k=>delete o[k]);return o};
  function lokal(){const L={};S.siswa.forEach(s=>{if(!s.id)s.id=newId();const k=kunci(s.id),{setoran,...core}=s;L[`siswa/${k}/core`]=J(core);
    (setoran||[]).forEach(e=>{if(!e.id)e.id=newId();L[`siswa/${k}/setoran/${kunci(e.id)}`]=J(e)})});L.set=J(setOut());for(const k in (S.set.kls||{}))if(klsOk(k))L['kelas/'+k]=J(S.set.kls[k]);for(const k in (S.set.gabung||{}))L['gabung/'+kunci(k)]=J(S.set.gabung[k]);for(const k in (S.set.hapus||{}))L['hapus/'+kunci(k)]=J(S.set.hapus[k]);return L}
  function kosong(pre){if(pre==='')for(const k in M)delete M[k];else for(const k in M)if(k===pre||k.startsWith(pre+'/'))delete M[k]}
  function isi(pre,d){if(typeof d==='string'){if(/^(siswa\/|kelas\/|gabung\/|hapus\/|set$)/.test(pre))M[pre]=d}else if(d&&typeof d==='object')for(const k in d)isi(pre?pre+'/'+k:k,d[k])}
  function terapkan(path,data,mode){mKotor=true;const P=String(path||'/').replace(/^\/+|\/+$/g,'');
    if(mode==='put'){kosong(P);isi(P,data)}else if(data&&typeof data==='object')for(const k in data){const q=P?P+'/'+k:k;kosong(q);isi(q,data[k])}}
  /* v1.95: kesamaan SEMANTIK (nilai kosong '', null, {}, [] dianggap tidak ada) dan gabung 3 arah rekursif per field.
     Dipakai agar salinan lama/ber-migrasi di satu perangkat tidak menimpa blob 'core' di server (mis. kunci uj, nj, aspek, surat, kel). */
  const kosongV=v=>v==null||v===''||(Array.isArray(v)?v.every(kosongV):(typeof v==='object'&&Object.keys(v).every(k=>kosongV(v[k]))));
  const nrm=v=>{if(kosongV(v))return undefined;if(Array.isArray(v))return v.map(x=>{const n=nrm(x);return n===undefined?'':n});
    if(v&&typeof v==='object'){const o={};for(const k of Object.keys(v).sort()){const n=nrm(v[k]);if(n!==undefined)o[k]=n}return o}return v};
  const sama=(a,b)=>JSON.stringify(nrm(a))===JSON.stringify(nrm(b));
  const objP=x=>x&&typeof x==='object'&&!Array.isArray(x);
  /* b=dasar, l=lokal, r=server. Hanya satu sisi berubah -> sisi itu. Dua-duanya berubah: objek digabung per kunci (rekursif);
     array/nilai tunggal bersifat atomik: yang kosong kalah, bila dua-duanya berisi beda maka lokal menang. */
  function merge3(b,l,r){
    if(sama(l,r))return l;if(sama(l,b))return r;if(sama(r,b))return l;
    if(objP(l)&&objP(r)){const bb=objP(b)?b:{},o={};for(const k of new Set([...Object.keys(l),...Object.keys(r)])){const m=merge3(bb[k],l[k],r[k]);if(m!==undefined)o[k]=m}return o}
    /* v1.109: array berubah di dua sisi. Isi sederhana (tahap, nilai) digabung per posisi; daftar objek (catatan) digabung tanpa kehilangan isi. */
    if(Array.isArray(l)&&Array.isArray(r)){const bb=Array.isArray(b)?b:[];
      if(l.concat(r,bb).every(x=>x==null||typeof x!=='object')){const o=[];for(let i=0;i<Math.max(l.length,r.length);i++){const m=merge3(bb[i],l[i],r[i]);o[i]=m===undefined?'':m}return o}
      const ks=x=>JSON.stringify(nrm(x)),sb=new Set(bb.map(ks)),sl=new Set(l.map(ks));return l.concat(r.filter(x=>!sb.has(ks(x))&&!sl.has(ks(x))))}
    return kosongV(l)?r:l}
  function samaStr(a,b){if(typeof a!=='string'||typeof b!=='string')return false;try{return sama(JSON.parse(a),JSON.parse(b))}catch(_){return false}}
  /* gabung 3 arah: r(server) vs b(dasar) vs l(lokal). Server menang bila lokal belum berubah. v1.95: bila blob core berubah di dua sisi, digabung per field (merge3), bukan "lokal menang" untuk seluruh blob. */
  function rekon(){if(!mKotor)return false;const L=lokal(),ps=[...new Set([...Object.keys(L),...Object.keys(base),...Object.keys(M)])].sort((a,b)=>(+/\/core$/.test(b))-(+/\/core$/.test(a)));let ubah=false,kirimBalik=false;const lw=guardHapus(L,ps);
    for(const p of ps){const b=base[p],l=L[p];let r=M[p];if(r===b||l===r)continue;if(lw&&lw.has(p))continue;
      const lb=l===b||(l!==undefined&&b!==undefined&&samaStr(l,b)); /* v1.109: beda format saja (migrasi, urutan) = tidak berubah */
      if(!lb){if(!/^siswa\/[^/]+\/core$/.test(p)||l===undefined||r===undefined)continue;
        let B={},Lo,R;try{B=b?JSON.parse(b):{};Lo=JSON.parse(l);R=JSON.parse(r)}catch(_){continue}
        if(sama(Lo,R))continue;const G=merge3(B,Lo,R);if(sama(G,Lo))continue;r=J(G)}
      {const mk=/^kelas\/([^/]+)$/.exec(p);if(mk){if(r!==undefined&&klsOk(mk[1]))try{S.set.kls||(S.set.kls={});S.set.kls[mk[1]]=JSON.parse(r);if(mk[1]===S.set.kelasAktif)kelasMuat();ubah=true}catch(_){}continue}}
      if(p==='set'){if(r!==undefined)try{klsTerap(r);ubah=true}catch(_){}continue}
      {const mg=/^gabung\/(.+)$/.exec(p);if(mg){S.set.gabung||(S.set.gabung={});if(r===undefined)delete S.set.gabung[mg[1]];else try{S.set.gabung[mg[1]]=JSON.parse(r)}catch(_){}ubah=true;continue}}
      {const mh=/^hapus\/(.+)$/.exec(p);if(mh){S.set.hapus||(S.set.hapus={});if(r===undefined)delete S.set.hapus[mh[1]];else try{S.set.hapus[mh[1]]=JSON.parse(r)}catch(_){}ubah=true;continue}}
      if(tolak.has(p)){kirimBalik=true;continue}
      const m=/^siswa\/([^/]+)\/(?:core|setoran\/(.+))$/.exec(p);if(!m)continue;const k=m[1];let s=S.siswa.find(x=>kunci(x.id)===k);
      if(m[2]===undefined){
        if(r===undefined){if(s){S.siswa.splice(S.siswa.indexOf(s),1);ubah=true}}
        else{let c;try{c=JSON.parse(r)}catch(_){continue}
          if(!s){S.siswa.push(Object.assign(c,{setoran:[]}))}else{Object.keys(s).forEach(x=>{if(x!=='setoran')delete s[x]});Object.assign(s,c);if(!s.setoran)s.setoran=[]}ubah=true}
      }else{if(!s)continue;s.setoran||(s.setoran=[]);const i=s.setoran.findIndex(e=>kunci(e.id)===m[2]);
        if(r===undefined){if(i>=0){s.setoran.splice(i,1);ubah=true}}
        else{let e;try{e=JSON.parse(r)}catch(_){continue}if(i>=0)s.setoran[i]=e;else s.setoran.push(e);ubah=true}}}
    if(ubah){S.siswa.forEach(s=>s.setoran&&s.setoran.sort((a,b)=>(a.t||0)-(b.t||0)));urutAZ();try{migrasi()}catch(_){}}
    try{if(gdNisan()){ubah=true;try{rawSet('pengaturan',S.set).catch(()=>{})}catch(_){}}}catch(_){}
    base={...M};mKotor=false;
    if(kirimBalik){ubah=true;setTimeout(()=>{try{toast('Ada siswa yang terhapus dari server tanpa catatan penghapusan; data di perangkat ini dikirim kembali agar tidak hilang.')}catch(_){}touch()},60)}
    return ubah}
  const teks=()=>(st==='putus'||st==='offline')?(kotor?'Menunggu kirim':'Offline'):({ok:'Tersinkron',mulai:'Menghubungkan…',ditolak:'Server menolak'}[st]||'Tersinkron');
  function tampil(){if(typeof document==='undefined')return;const e=document.getElementById('saveInd');if(!e)return;const sib=(busy||kotor)&&st==='ok';
    e.classList.toggle('busy',sib);e.lastChild.textContent=sib?'Mengirim…':teks();const i=e.querySelector('i');if(i)i.style.background=st==='ok'||st==='mulai'?'':(st==='ditolak'?'#ef4444':'#f59e0b');
    const c=document.getElementById('cloudInfo');if(c)c.textContent={ok:'Tersambung. Perubahan tersimpan di server dan terlihat oleh semua guru.',mulai:'Menghubungkan ke server…',putus:'Tidak tersambung. Data aman di perangkat dan akan dikirim otomatis saat tersambung.'+(galatKirim?' [Gagal di '+tahapKirim+': '+galatKirim+']':''),offline:'Tidak tersambung. Data aman di perangkat dan akan dikirim otomatis saat tersambung.',ditolak:'Server menolak akses. Atur Rules Firebase (read/write) lalu muat ulang.'}[st]||''}
  const simpanLokal=()=>{try{rawSave(S.siswa).catch(()=>{});rawSet('pengaturan',S.set).catch(()=>{})}catch(_){}};
  const simpanBase=()=>{clearTimeout(tbs);tbs=setTimeout(()=>{try{rawSet('cloudBase',base).catch(()=>{})}catch(_){}},800)};
  function segarUI(){clearTimeout(tu);if(typeof document==='undefined'||!['dashboard','siswa','nilai','rapor','rekap','koordinator'].includes(S.page))return;
    const a=document.activeElement;if((a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))||document.querySelector('dialog[open]')){tu=setTimeout(segarUI,2500);return}
    const y=window.scrollY;try{render()}catch(_){}window.scrollTo(0,y)}
  function pesanTolak(){if(tolakSudah)return;tolakSudah=true;try{toast('Server menolak akses. Atur Rules Firebase agar boleh dibaca dan ditulis. Data tetap aman di perangkat.')}catch(_){}}
  function jadwal(){clearTimeout(trk);trk=setTimeout(()=>{if(!ready)return;let u=false;try{u=rekon()}catch(_){}if(u){simpanLokal();segarUI();touch()}else{try{if(!busy&&Object.keys(selisih()).length)touch()}catch(_){}}simpanBase()},120)}
  function tutup(){clearTimeout(tb);if(es){try{es.close()}catch(_){}es=null}}
  function buka(){tutup();let mine;try{mine=es=new EventSource(BASE+'.json')}catch(_){return}
    mine.onopen=()=>{if(es!==mine)return;st='ok';backoff=0;tampil()};
    mine.onerror=()=>{if(es!==mine)return;st=(typeof navigator!=='undefined'&&navigator.onLine===false)?'offline':'putus';tampil();if(mine.readyState===2){clearTimeout(tb);tb=setTimeout(()=>{if(ready)buka()},5000)}};
    const ev=m=>x=>{if(es!==mine)return;try{const o=JSON.parse(x.data);terapkan(o.path,o.data,m);jadwal()}catch(_){}};
    mine.addEventListener('put',ev('put'));mine.addEventListener('patch',ev('patch'));mine.addEventListener('cancel',()=>{st='ditolak';tampil();tutup()})}
  /* ===== v1.98: REM DARURAT + CADANGAN SERVER + SAMPAH =====
     Penghapusan MASSAL yang datang dari server (>=5 siswa sekaligus, atau semua siswa, atau >=30 setoran/30%) tidak langsung diterapkan di perangkat:
     ditahan, guru ditanya. Pilihan aman (OK) = data perangkat dipertahankan dan dikirim balik ke server. Penghapusan kecil (1-4 siswa) tetap mengalir seperti biasa.
     Cadangan harian seluruh data disimpan di server pada jalur terpisah (btq-cadangan/harian/<tanggal>, 30 hari); siswa/kelas yang dihapus dari aplikasi masuk btq-cadangan/sampah (30 hari).
     Memulihkan dari server hanya MENAMBAH yang hilang (siswa, setoran, pengaturan kelas), tidak menimpa data yang ada. */
  const ROOT=BASE.replace(/\/btq$/,''),CAD=ROOT+'/btq-cadangan',HARI30=30*864e5;
  let galatKirim='',tahapKirim='',tahan=null,tanya=0,tmCad=0,tolak=new Set(),etagOk=true;
  const klon=v=>JSON.parse(JSON.stringify(v));
  function guardHapus(L,ps){
    const c=[],o=[];let nl=0,no=0;const gb=new Set([...Object.keys(S.set.gabung||{}),...Object.keys(S.set.hapus||{})].map(kunci));for(const p in M){const q=/^(?:gabung|hapus)\/(.+)$/.exec(p);if(q)gb.add(q[1])}
    tolak=new Set();
    for(const p in L){if(/\/core$/.test(p))nl++;else if(/\/setoran\//.test(p))no++}
    /* v1.105: penggabungan siswa ganda BUKAN penghapusan. Siswa yang hilang dari server tetapi masih punya kembaran (kelas sama, nama/NIS/NISN sama)
       yang masih ada di server dianggap hasil penggabungan: tidak ditahan, tidak ditanyakan. Tidak bergantung pada catatan gabung yang bisa terlambat tiba. */
    const kmb={},kembar=k=>{if(k in kmb)return kmb[k];let D;try{D=JSON.parse(base['siswa/'+k+'/core'])}catch(_){return kmb[k]=false}
      return kmb[k]=!!D&&S.siswa.some(X=>kunci(X.id)!==k&&M['siswa/'+kunci(X.id)+'/core']!==undefined&&gdKembar(X,D))};
    /* v1.109: siswa yang dihapus di server TANPA catatan hapus/<id> atau gabung/<id> (perangkat lama, kecelakaan, pihak luar) tidak dihapus di sini:
       data perangkat dikirim balik (tolak). Penghapusan resmi dari aplikasi v1.109 selalu mengirim catatan hapus/<id> dalam PATCH yang sama (atomik). */
    const tolakK=new Set();
    const lsb=p=>L[p]===base[p]||(L[p]!==undefined&&samaStr(L[p],base[p]));
    for(const p of ps){const b=base[p];if(b===undefined||M[p]!==undefined||!lsb(p))continue;{const q=/^siswa\/([^/]+)\//.exec(p);if(q&&(gb.has(q[1])||kembar(q[1])))continue}
      const qc=/^siswa\/([^/]+)\/core$/.exec(p);if(qc)tolakK.add(qc[1])}
    for(const p of ps){const b=base[p];if(b===undefined||M[p]!==undefined||!lsb(p))continue;{const q=/^siswa\/([^/]+)\//.exec(p);if(q&&tolakK.has(q[1])){tolak.add(p);continue}if(q&&(gb.has(q[1])||kembar(q[1])))continue}
      if(/^siswa\/[^/]+\/core$/.test(p))c.push(p);else if(/^siswa\/[^/]+\/setoran\//.test(p))o.push(p)}
    const massal=c.length>=5||(nl>=3&&c.length>=nl)||o.length>=Math.max(30,Math.ceil(no*.3));
    if(!tahan&&!massal)return null;
    if(!tahan)tahan={set:new Set()};
    c.concat(o).forEach(p=>tahan.set.add(p));
    if(!tanya)setTimeout(tanyaHapus,60);
    return tahan.set}
  const petaSiswa=arr=>{const L={};(arr||[]).forEach(s=>{if(!s||!s.id)return;const k=kunci(s.id),{setoran,...core}=s;L[`siswa/${k}/core`]=J(core);(setoran||[]).forEach(e=>{if(e&&e.id)L[`siswa/${k}/setoran/${kunci(e.id)}`]=J(e)})});return L};
  const sarang=o=>{const r={};for(const p in o){const ks=p.split('/');let c=r;for(let i=0;i<ks.length-1;i++)c=c[ks[i]]||(c[ks[i]]={});c[ks[ks.length-1]]=o[p]}return r};
  const datar=(d,pre,out)=>{if(typeof d==='string'){out[pre]=d}else if(d&&typeof d==='object')for(const k in d)datar(d[k],pre?pre+'/'+k:k,out);return out};
  async function cadangKv(kunciKv,arr){try{await rawSet(kunciKv,{tgl:new Date().toISOString(),pengaturan:klon(S.set),siswa:klon(arr||S.siswa)})}catch(_){}}
  async function tanyaHapus(){
    if(tanya||!tahan)return;tanya=1;
    try{
      const set=[...tahan.set],kl={},ada=[];let ns=0,nset=0;
      for(const p of set){const m=/^siswa\/([^/]+)\/core$/.exec(p);
        if(m){const s=S.siswa.find(x=>kunci(x.id)===m[1]);if(s){ns++;ada.push(s);kl[s.kelas]=(kl[s.kelas]||0)+1}}
        else if(/^siswa\/[^/]+\/setoran\//.test(p))nset++}
      const rinci=Object.keys(kl).sort().map(k=>k+': '+kl[k]+' siswa').join(', ')||'tidak ada siswa utuh';
      let simpan=!adminOn()||confirm('PERINGATAN KEAMANAN DATA\n\nServer meminta perangkat ini MENGHAPUS '+ns+' siswa dan '+nset+' setoran sekaligus ('+rinci+').\n\nBila ini DISENGAJA (mis. guru menjalankan "Hapus semua siswa" satu kelas), tekan Batal lalu konfirmasi.\nBila TIDAK disengaja, tekan OK: data di perangkat ini DIPERTAHANKAN dan dikirim kembali ke server (jika yang dihapus adalah siswa ganda hasil penggabungan, siswa ganda itu akan muncul lagi di semua perangkat).');
      if(!simpan)simpan=!confirm('(Admin) Yakin menerapkan penghapusan '+ns+' siswa dan '+nset+' setoran di perangkat ini? Salinan cadangan dibuat dulu dan bisa dipulihkan.');
      if(simpan){tahan=null;kotor=true;try{toast('Data di perangkat ini dipertahankan dan dikirim kembali ke server.')}catch(_){}touch();return}
      await cadangKv('cadanganSebelumHapusServer');
      try{sampah('penghapusan massal dari server (sebelum diterapkan)',ada)}catch(_){}
      const T=tahan.set;tahan=null;
      for(const p of T){const m=/^siswa\/([^/]+)\/(?:core|setoran\/(.+))$/.exec(p);if(!m)continue;const s=S.siswa.find(x=>kunci(x.id)===m[1]);if(!s)continue;
        if(m[2]===undefined)S.siswa.splice(S.siswa.indexOf(s),1);else if(s.setoran){const i=s.setoran.findIndex(e=>kunci(e.id)===m[2]);if(i>=0)s.setoran.splice(i,1)}}
      try{urutAZ()}catch(_){}simpanLokal();segarUI();touch()
    }finally{tanya=0}}
  const TT=(u,o)=>fetch(u,o).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r});
  async function sampah(label,arr){
    if(!arr||!arr.length)return false;
    const id=String(Date.now()).padStart(13,'0')+'-'+Math.random().toString(36).slice(2,6),body={t:Date.now(),label:String(label||''),v:VERSI,n:arr.length,data:sarang(petaSiswa(klon(arr)))};
    try{await TT(CAD+'/sampah/'+id+'.json',{method:'PUT',body:JSON.stringify(body)});return true}
    catch(_){try{const a=(await DB.get('sampahTunda'))||[];a.push({id,body});await rawSet('sampahTunda',a.slice(-5))}catch(__){}return false}}
  async function kirimTunda(){let a=[];try{a=(await DB.get('sampahTunda'))||[]}catch(_){}if(!a.length)return;const sisa=[];
    for(const x of a){try{await TT(CAD+'/sampah/'+x.id+'.json',{method:'PUT',body:JSON.stringify(x.body)})}catch(_){sisa.push(x)}}
    try{await rawSet('sampahTunda',sisa)}catch(_){}}
  async function cadangHarian(){
    if(!ready||tahan||!S.siswa.length||(typeof navigator!=='undefined'&&navigator.onLine===false))return false;
    const h=isoHari(new Date()),ls=await(await TT(CAD+'/harian.json?shallow=true')).json()||{};
    if(ls[h])return false;
    const ks=Object.keys(ls).sort();let last=null;
    if(ks.length){try{last=await(await TT(CAD+'/harian/'+ks[ks.length-1]+'/n.json')).json()}catch(_){}}
    const L=lokal(),n=S.siswa.length;
    if(last&&n<last*.5)return false;
    const ns=Object.keys(L).filter(p=>/\/setoran\//.test(p)).length;
    await TT(CAD+'/harian/'+h+'.json',{method:'PUT',body:JSON.stringify({t:Date.now(),n,ns,v:VERSI,data:sarang(L)})});
    const semua=ks.concat(h);while(semua.length>30){const k=semua.shift();try{await fetch(CAD+'/harian/'+k+'.json',{method:'DELETE'})}catch(_){}}
    try{const sp=Object.keys(await(await TT(CAD+'/sampah.json?shallow=true')).json()||{});
      for(const k of sp)if(+k.slice(0,13)<Date.now()-HARI30)try{await fetch(CAD+'/sampah/'+k+'.json',{method:'DELETE'})}catch(_){}}catch(_){}
    return true}
  async function daftar(){
    const out={harian:[],sampah:[]};
    const ambilN=async(jenis,ks,ff)=>{for(const k of ks){const o={k};for(const f of ff){try{o[f]=await(await TT(CAD+'/'+jenis+'/'+k+'/'+f+'.json')).json()}catch(_){}}out[jenis].push(o)}};
    const h=Object.keys(await(await TT(CAD+'/harian.json?shallow=true')).json()||{}).sort().reverse().slice(0,12);
    const s=Object.keys(await(await TT(CAD+'/sampah.json?shallow=true')).json()||{}).sort().reverse().slice(0,12);
    await ambilN('harian',h,['t','n','ns']);await ambilN('sampah',s,['t','n','label']);return out}
  /* v1.116: SIAPA ONLINE. Tiap perangkat menulis denyut ke btq-hadir/<idPerangkat> (tiap 25 dtk saat layar aktif + saat tab berpindah):
     waktu, nama (diisi guru di Pengaturan), kelas aktif, halaman, tab, nama siswa yang dibuka. TANPA nilai. Admin membacanya (hadirDaftar). Online = denyut < 75 dtk. */
  let galatHadir='';
  async function perId(){let id='';try{id=await DB.get('perangkatId')}catch(_){}
    if(!id){id=Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-3);try{await rawSet('perangkatId',id)}catch(_){}}return id}
  const lokasiKini=()=>{try{
    const pg=(PAGES.find(q=>q[0]===S.page)||[S.page,S.page])[1],K=S.ks||[];let tab='',sis='';
    if(S.page==='setoran'){tab=(ST.j==='btq'?'BTQ':'Tahfidz')+(ST.mode==='klp'?' per kelompok':'');if(ST.mode!=='klp'){const s=K[ST.i];if(s)sis=s.nama}}
    else if(S.page==='nilai'){if(S.in.ts){tab='Tasmi';const s=S.siswa.find(x=>x.id===TSM.id);if(s)sis=s.nama}
      else if(S.in.uj)tab='Ujian Tahfidz';
      else{tab='Nilai per juz';if(S.in.mode==='siswa'){const s=K[S.in.i];if(s)sis=s.nama}}}
    else if(S.page==='rapor'){const s=K[S.rp];if(s)sis=s.nama}
    return {hal:pg,tab,sis}}catch(_){return {hal:'',tab:'',sis:''}}};
  async function hadirKirim(st){
    if(typeof navigator!=='undefined'&&navigator.onLine===false)return false;
    try{const id=await perId();let nama='';try{nama=(await DB.get('namaPerangkat'))||''}catch(_){}
      const L=lokasiKini();
      await TT(ROOT+'/btq-hadir/'+id+'.json',{method:'PUT',body:JSON.stringify({t:Date.now(),nama:String(nama).slice(0,40),kelas:(S.set&&S.set.kelasAktif)||'',hal:L.hal,tab:L.tab,sis:L.sis,st:st||'aktif',v:VERSI})});
      galatHadir='';return true}
    catch(e){galatHadir=String(e&&e.message||e);return false}}
  async function hadirDaftar(){
    const d=await(await TT(ROOT+'/btq-hadir.json')).json()||{},out=[],now=Date.now();
    for(const id in d){const x=d[id];if(!x||!x.t)continue;if(now-x.t>3*864e5){try{await fetch(ROOT+'/btq-hadir/'+id+'.json',{method:'DELETE'})}catch(_){}continue}out.push({id,...x})}
    return out.sort((a,b)=>b.t-a.t)}
  /* v1.115: UNGGAH SALINAN PERANGKAT. Tiap HP mengirim salinan data siswa (tanpa setoran) ke btq-cadangan/perangkat/<idPerangkat>/<tanggal>
     bila ada perubahan (maks sekali sehari, disimpan 30 hari). Admin mengumpulkannya (kumpulPerangkat) lalu snPulihkan mengisi HANYA field kosong:
     tidak menambah siswa, tidak menyentuh setoran, tidak menimpa nilai terisi. Butuh Rules Firebase jalur 'perangkat' (docs/firebase-rules.json). */
  let galatPer='';
  const sidikStr=t=>{let h=5381;for(let i=0;i<t.length;i++)h=((h<<5)+h+t.charCodeAt(i))|0;return t.length+':'+(h>>>0).toString(36)};
  async function unggahPerangkat(){
    if(!ready||tahan||!S.siswa.length||(typeof navigator!=='undefined'&&navigator.onLine===false))return false;
    const L={};S.siswa.forEach(s=>{if(!s||!s.id)return;const {setoran,...core}=s;L[`siswa/${kunci(s.id)}/core`]=J(core)});
    const n=Object.keys(L).length;if(!n)return false;
    const h=isoHari(new Date()),sidik=sidikStr(Object.keys(L).sort().map(k=>L[k]).join('|'));
    let lalu=null;try{lalu=await DB.get('perangkatUnggah')}catch(_){}
    if(lalu&&(lalu.tgl===h||lalu.sidik===sidik))return false;
    const id=await perId();
    try{await TT(CAD+'/perangkat/'+id+'/'+h+'.json',{method:'PUT',body:JSON.stringify({t:Date.now(),n,v:VERSI,ua:String((typeof navigator!=='undefined'&&navigator.userAgent)||'').slice(0,80),data:sarang(L)})})}
    catch(e){galatPer=String(e&&e.message||e);return false}
    galatPer='';try{await rawSet('perangkatUnggah',{tgl:h,sidik})}catch(_){}
    try{const ks=Object.keys(await(await TT(CAD+'/perangkat/'+id+'.json?shallow=true')).json()||{}).sort();while(ks.length>30){const k=ks.shift();try{await fetch(CAD+'/perangkat/'+id+'/'+k+'.json',{method:'DELETE'})}catch(_){}}}catch(_){}
    return true}
  /* baca salinan semua perangkat (3 tanggal terbaru per perangkat) -> [{nama:'perangkat <id> <tgl>',siswa:[core...]}], terbaru dulu */
  async function kumpulPerangkat(prog){
    const ids=Object.keys(await(await TT(CAD+'/perangkat.json?shallow=true')).json()||{}),out=[];let i=0;
    for(const id of ids){i++;
      const ts=Object.keys(await(await TT(CAD+'/perangkat/'+id+'.json?shallow=true')).json()||{}).sort().reverse().slice(0,3);
      for(const t of ts){if(prog)prog('Mengambil salinan perangkat '+i+' dari '+ids.length+' ('+t+')...');
        try{const d=await(await TT(CAD+'/perangkat/'+id+'/'+t+'/data.json')).json(),map=datar(d,'',{}),arr=[];
          for(const p in map)if(/^siswa\/[^/]+\/core$/.test(p))try{arr.push(JSON.parse(map[p]))}catch(_){}
          if(arr.length)out.push({nama:'perangkat '+id+' '+t,siswa:arr,t})}catch(_){}}}
    return out.sort((a,b)=>a.t<b.t?1:a.t>b.t?-1:0)}
  /* v1.107: KEMBALIKAN OTOMATIS siswa yang SALAH tergabung (v1.103–v1.105 menggabung siswa berbeda ber-NIS/NISN '-'/'0').
     Sumber: Sampah berlabel 'siswa ganda sebelum digabung' + cadangan harian 10 hari terakhir + kv cadanganGabungSiswa. Siswa D dikembalikan bila:
     tidak ada di perangkat, tidak ada kembaran aslinya (gdKembar) di kelas itu, DAN ada bukti ia tergabung ke siswa lain
     (catatan gabung untuk id-nya, atau setorannya kini dipegang siswa lain, atau ia anggota entri Sampah penggabungan yang anggota lainnya masih ada).
     Siswa yang sengaja dihapus guru tidak memenuhi bukti itu. Setoran D dikeluarkan dari siswa yang menampungnya (per id). Sekali per pemuatan halaman. */
  let pulihJalan=false;
  async function pulihGabung(){
    if(pulihJalan||!ready||tahan||(typeof navigator!=='undefined'&&navigator.onLine===false))return 0;pulihJalan=true;
    const C={};
    const muat=(map,t,gab)=>{const ada={};for(const p in map){const m=/^siswa\/([^/]+)\/core$/.exec(p);if(m)ada[m[1]]=1}
      for(const p in map){const m=/^siswa\/([^/]+)\/core$/.exec(p);
        if(m){let c;try{c=JSON.parse(map[p])}catch(_){continue}const o=C[m[1]]||(C[m[1]]={core:c,t,set:new Map(),gab:false,teman:[]});if(t>=o.t){o.core=c;o.t=t}
          if(gab){o.gab=true;o.teman.push(...Object.keys(ada).filter(k=>k!==m[1]))}}}
      for(const p in map){const m=/^siswa\/([^/]+)\/setoran\/(.+)$/.exec(p);if(m&&ada[m[1]]){const o=C[m[1]];if(o&&!o.set.has(m[2]))try{o.set.set(m[2],JSON.parse(map[p]))}catch(_){}}}};
    let hariIni=true;try{const tk=+(await DB.get('pulihGabungT'))||0;hariIni=Date.now()-tk>20*3600*1000}catch(_){}
    /* v1.108: sumber LOKAL lebih dulu (cadangan otomatis 7 hari di perangkat, Sampah yang belum terkirim). Server cadangan bisa
       tidak terbaca (Rules Firebase belum mengizinkan btq-cadangan); pemulihan tetap jalan dari sumber lokal. */
    try{const a=(await DB.get('snapHarian'))||[];if(Array.isArray(a))a.forEach(x=>{if(x&&Array.isArray(x.siswa))muat(petaSiswa(x.siswa),Date.parse(x.tgl)||x.t||0,false)})}catch(_){}
    try{const a=(await DB.get('sampahTunda'))||[];if(Array.isArray(a))a.forEach(x=>{const bd=x&&x.body;if(bd&&bd.label==='siswa ganda sebelum digabung'&&bd.data)muat(datar(bd.data,'',{}),bd.t||0,true)})}catch(_){}
    try{
      const sp=Object.keys(await(await TT(CAD+'/sampah.json?shallow=true')).json()||{});
      for(const k of sp){let lb='';try{lb=await(await TT(CAD+'/sampah/'+k+'/label.json')).json()}catch(_){}
        if(lb!=='siswa ganda sebelum digabung')continue;
        try{const d=await(await TT(CAD+'/sampah/'+k+'/data.json')).json();muat(datar(d,'',{}),+k.slice(0,13)||0,true)}catch(_){}}
      const hs=hariIni?Object.keys(await(await TT(CAD+'/harian.json?shallow=true')).json()||{}).sort().reverse().slice(0,10):[];
      for(const h of hs){try{const d=await(await TT(CAD+'/harian/'+h+'/data.json')).json();muat(datar(d,'',{}),Date.parse(h)||0,false)}catch(_){}}
      if(hariIni)try{await rawSet('pulihGabungT',Date.now())}catch(_){}
    }catch(_){/* server cadangan tidak terbaca: lanjut dengan sumber lokal */}
    try{const lk=await DB.get('cadanganGabungSiswa');if(lk&&lk.siswa&&lk.siswa.length)muat(petaSiswa(lk.siswa),Date.parse(lk.tgl)||0,true)}catch(_){}
    return pulihTerap(C)}
  function pulihTerap(C){
    const N=S.set.gabung||{},adaId=new Set(S.siswa.map(s=>kunci(s.id))),pemegang=new Map();
    S.siswa.forEach(s=>(s.setoran||[]).forEach(e=>{if(e&&e.id)pemegang.set(kunci(e.id),s)}));
    const balik=[];
    for(const k in C){const o=C[k],D=o.core;if(adaId.has(k)||!D||!D.nama||!klsSis(D.kelas))continue;
      if(S.siswa.some(X=>gdKembar(X,D)||gdKembarLintas(X,D)))continue; /* v1.113: kembaran di KELAS LAIN (gabung lintas kelas) juga berarti sudah tergabung, bukan salah gabung */
      const pegang=[...o.set.keys()].some(sk=>pemegang.has(sk));
      const catat=!!(N[k]&&N[k].ke);
      const teman=o.gab&&o.teman.some(t=>S.siswa.some(X=>kunci(X.id)===t&&X.kelas===D.kelas));
      if(!(catat||pegang||teman))continue;
      const set=[...o.set.values()],ids=new Set(set.map(e=>e&&e.id).filter(Boolean)),kena=new Set();
      S.siswa.forEach(s=>{if(!s.setoran)return;const n=s.setoran.length;s.setoran=s.setoran.filter(e=>!(e&&ids.has(e.id)));if(s.setoran.length!==n)kena.add(s)});
      const B=Object.assign(klon(D),{setoran:set.sort((a,b)=>a.tgl<b.tgl?-1:a.tgl>b.tgl?1:(a.t||0)-(b.t||0))});
      S.siswa.push(B);adaId.add(k);delete N[k];kena.add(B);
      kena.forEach(s=>['tahfidz','btq'].forEach(j=>{try{if(s.pcTah&&s.pcBTQ)applyPc(s,j)}catch(_){}}));
      balik.push(B.nama+' ('+B.kelas+')')}
    if(!balik.length)return 0;
    try{urutAZ()}catch(_){}try{migrasi()}catch(_){}
    Promise.resolve(DB.saveSiswa(S.siswa)).then(()=>DB.set('pengaturan',S.set)).catch(()=>{});
    try{render()}catch(_){}
    try{alert(balik.length+' siswa yang sebelumnya salah tergabung sudah dikembalikan:\n\n'+balik.join('\n')+'\n\nSetoran mereka sudah dipisahkan lagi. Periksa nilainya: nilai yang sempat terisi ke siswa lain tidak ikut dipindah otomatis.')}catch(_){}
    return balik.length}
  /* hanya MENAMBAH yang hilang: siswa (utuh dengan setoran), setoran yang hilang pada siswa yang ada, pengaturan kelas yang belum ada */
  async function pulihkan(jenis,key){
    if(jenis!=='harian'&&jenis!=='sampah')throw new Error('jenis');
    const d=await(await TT(CAD+'/'+jenis+'/'+key+'/data.json')).json(),map=datar(d,'',{});
    await cadangKv('cadanganSebelumPulihServer');
    let ns=0,nset=0,nk=0;
    for(const p of Object.keys(map).sort((a,b)=>(+/\/core$/.test(b))-(+/\/core$/.test(a)))){
      let m=/^siswa\/([^/]+)\/core$/.exec(p);
      if(m){if(!S.siswa.some(x=>kunci(x.id)===m[1]))try{S.siswa.push(Object.assign(JSON.parse(map[p]),{setoran:[]}));ns++}catch(_){}continue}
      m=/^siswa\/([^/]+)\/setoran\/(.+)$/.exec(p);
      if(m){const s=S.siswa.find(x=>kunci(x.id)===m[1]);if(!s)continue;s.setoran||(s.setoran=[]);
        if(!s.setoran.some(e=>kunci(e.id)===m[2]))try{s.setoran.push(JSON.parse(map[p]));nset++}catch(_){}continue}
      m=/^kelas\/([^/]+)$/.exec(p);
      if(m&&klsOk(m[1])){S.set.kls||(S.set.kls={});if(!S.set.kls[m[1]])try{S.set.kls[m[1]]=JSON.parse(map[p]);nk++}catch(_){}}}
    if(ns||nset||nk){S.siswa.forEach(s=>s.setoran&&s.setoran.sort((a,b)=>(a.t||0)-(b.t||0)));try{urutAZ()}catch(_){}try{migrasi()}catch(_){}try{gdNisan()}catch(_){}
      await DB.saveSiswa(S.siswa);await DB.set('pengaturan',S.set)}
    return {siswa:ns,setoran:nset,kelas:nk}}
  function selisih(){const L=lokal(),P={};for(const p in L)if(L[p]!==M[p]){if(tahan&&tahan.set.has(p))continue;if(/^siswa\//.test(p)&&samaStr(L[p],M[p]))continue;P[p]=L[p]}for(const p in M)if(!(p in L))P[p]=null;return P}
  async function dorong(){const g=gen;if(!ready||busy)return;if(typeof navigator!=='undefined'&&navigator.onLine===false){st='offline';tampil();return}
    busy=true;kotor=false;tampil();let lagi=false;
    try{let u=false;try{u=rekon()}catch(_){}if(u){simpanLokal();segarUI()}
      catatHapus();
      /* v1.109 urutan kirim: (1) catatan gabung/hapus + siswa BARU (belum ada di server) lewat PATCH; (2) siswa/kelas/pengaturan yang SUDAH ada di server
         ditulis BERSYARAT (ambil nilai server terbaru, gabung per field, tulis dengan if-match ETag; bila didahului guru lain, ulang) sehingga
         nilai guru lain tidak tertimpa walau koneksi live tertinggal; (3) setoran dan penghapusan lewat PATCH (penghapusan siswa selalu bersama catatannya). */
      const P=selisih(),blob=p=>/^siswa\/[^/]+\/core$/.test(p)||/^kelas\//.test(p)||p==='set';
      const awal=[],aman=[],akhir=[];for(const p of Object.keys(P)){if(/^(gabung|hapus)\//.test(p)||P[p]===null||(blob(p)&&M[p]===undefined&&base[p]===undefined))awal.push(p);else if(blob(p)&&P[p]!==null)aman.push(p);else akhir.push(p)}
      const kirimP=async ks=>{for(let i=0;i<ks.length;){const ch={};let n=0,sz=0;while(i<ks.length&&n<300&&sz<700000){const p=ks[i++];ch[p]=P[p];n++;sz+=(P[p]?P[p].length:4)+p.length}
        const r=await fetch(BASE+'.json?print=silent',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(ch)});
        if(g!==gen)return false;
        if(!r.ok){if(r.status===401||r.status===403){st='ditolak';pesanTolak()}let tx='';try{tx=(await r.text()).slice(0,90)}catch(_){}throw new Error('HTTP '+r.status+' '+tx+' ('+Object.keys(ch).slice(0,2).join(',')+')')}
        for(const p in ch){if(ch[p]===null){delete M[p];delete base[p]}else{M[p]=ch[p];base[p]=ch[p]}}}return true};
      tahapKirim='tahap 1 (catatan gabung/hapus, siswa baru)';if(!await kirimP(awal))return;
      let lokalUbah=false;
      for(let i=0;i<aman.length;i+=4){tahapKirim='tahap 2 (tulis bersyarat) '+aman[i];const hs=await Promise.all(aman.slice(i,i+4).map(p=>tulisAman(p,P[p])));if(g!==gen)return;hs.forEach((v,j)=>{if(v&&v!==P[aman[i+j]]&&terapLokal(aman[i+j],v))lokalUbah=true})}
      if(lokalUbah){simpanLokal();segarUI()}
      tahapKirim='tahap 3 (setoran/hapus)';if(!await kirimP(akhir))return;
      if(st!=='ditolak')st='ok';galatKirim='';backoff=0;simpanBase();lagi=kotor;
    }catch(e){if(g!==gen)return;galatKirim=String((e&&e.message)||e).slice(0,140);if(st!=='ditolak')st=(typeof navigator!=='undefined'&&navigator.onLine===false)?'offline':'putus';kotor=true;backoff=Math.min(30000,(backoff||1000)*2);clearTimeout(tr);tr=setTimeout(dorong,backoff)}
    finally{busy=false;tampil();if(lagi&&g===gen)dorong()}}
  function touch(){kotor=true;tampil();clearTimeout(tp);tp=setTimeout(dorong,350)}
  /* v1.109: tiap siswa yang hilang dari lokal tetapi masih ada di server (= dihapus di perangkat ini) diberi catatan hapus/<id> agar perangkat lain
     menerimanya sebagai penghapusan resmi (bukan kecelakaan). */
  function catatHapus(){const L=lokal();let ada=false;
    for(const p in M){const m=/^siswa\/([^/]+)\/core$/.exec(p);if(!m||p in L)continue;if(tahan&&tahan.set.has(p))continue;const k=m[1];
      if((S.set.hapus&&S.set.hapus[k])||(S.set.gabung&&S.set.gabung[k]))continue;let c={};try{c=JSON.parse(M[p])}catch(_){}
      (S.set.hapus||(S.set.hapus={}))[k]={t:Date.now(),nama:c.nama||'',kelas:c.kelas||''};ada=true}
    if(ada)try{rawSet('pengaturan',S.set).catch(()=>{})}catch(_){}}
  /* v1.109: tulis bersyarat satu blob (siswa core / kelas / set). Mengembalikan nilai yang kini ada di server, atau null bila dilewati. */
  async function tulisAman(p,l){const u=BASE+'/'+p+'.json';
    for(let n=0;n<5;n++){let r;
      try{r=await TT(u,etagOk?{headers:{'X-Firebase-ETag':'true'}}:{})}catch(e){if(etagOk&&e instanceof TypeError){etagOk=false;n--;continue}throw e}
      let et=null;if(etagOk){et=r.headers.get('ETag');if(!et)etagOk=false}
      const sv=await r.json();
      if(sv==null&&base[p]!==undefined)return null; /* dihapus di server sesudah kita tahu: biarkan rekon yang memutuskan */
      let val=l;
      if(sv!=null&&sv!==base[p]&&sv!==l){try{val=J(merge3(base[p]?JSON.parse(base[p]):{},JSON.parse(l),JSON.parse(sv)))}catch(_){}}
      if(sv!=null&&(sv===val||samaStr(sv,val))){M[p]=sv;base[p]=sv;return sv}
      const h={'Content-Type':'application/json'};if(et)h['if-match']=et;
      let w;try{w=await fetch(u+(et?'':'?print=silent'),{method:'PUT',headers:h,body:JSON.stringify(val)})} /* v1.114: Firebase menolak print=silent bersama if-match (HTTP 400) */catch(e){if(et&&e instanceof TypeError){etagOk=false;n--;continue}throw e}
      if(w.status===412)continue;
      if(!w.ok){if(w.status===401||w.status===403){st='ditolak';pesanTolak()}let tx='';try{tx=(await w.text()).slice(0,90)}catch(_){}throw new Error('HTTP '+w.status+' '+tx+' (panjang '+String(JSON.stringify(val)).length+', ETag '+(et?'ya':'tidak')+')')}
      /* tanpa ETag (browser tidak bisa membacanya): baca ulang sebentar kemudian; bila tulisan kita tertimpa guru lain yang membaca
         sebelum kita menulis, perubahan kita (selisih terhadap sv) digabung lagi ke nilai server terbaru lalu ditulis ulang. */
      if(!et){let dasar=sv,kita=val;
        for(let v=0;v<3;v++){await tidur(350+Math.random()*450);let now;try{now=await(await TT(u)).json()}catch(_){break}
          if(now==null||now===kita||samaStr(now,kita))break;
          let g2;try{g2=J(merge3(dasar?JSON.parse(dasar):{},JSON.parse(kita),JSON.parse(now)))}catch(_){break}
          if(samaStr(g2,now)){kita=now;break}
          const w2=await fetch(u+'?print=silent',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(g2)});if(!w2.ok)break;dasar=now;kita=g2}
        val=kita}
      M[p]=val;base[p]=val;return val}
    throw new Error('konflik tulis')}
  /* terapkan hasil gabungan server ke data perangkat */
  function terapLokal(p,v){let c;try{c=JSON.parse(v)}catch(_){return false}
    const m=/^siswa\/([^/]+)\/core$/.exec(p);if(m){const s=S.siswa.find(x=>kunci(x.id)===m[1]);if(!s)return false;Object.keys(s).forEach(x=>{if(x!=='setoran')delete s[x]});Object.assign(s,c);if(!s.setoran)s.setoran=[];return true}
    const mk=/^kelas\/([^/]+)$/.exec(p);if(mk){S.set.kls||(S.set.kls={});S.set.kls[mk[1]]=c;try{if(mk[1]===S.set.kelasAktif)kelasMuat()}catch(_){}return true}
    if(p==='set'){try{klsTerap(v)}catch(_){}return true}return false}
  const pra=[];function siram(){for(const f of pra)try{f()}catch(_){}if(!ready||!kotor)return;try{rekon();catatHapus();const P=selisih(),b=JSON.stringify(P);if(Object.keys(P).length&&b.length<60000)fetch(BASE+'.json?print=silent',{method:'PATCH',keepalive:true,headers:{'Content-Type':'application/json'},body:b})}catch(_){}}
  async function ambil(){const r=await fetch(BASE+'.json');if(r.status===401||r.status===403){st='ditolak';tampil();pesanTolak();throw new Error('ditolak')}if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}
  async function cadangkan(){if(S.siswa.length)try{await DB.set('cadanganSebelumCloud',{tgl:new Date().toISOString(),pengaturan:S.set,siswa:S.siswa})}catch(_){}}
  /* perangkat baru yang bergabung: ambil pengaturan kelas dari server (jangan ditimpa bawaan lokal); semai juga dari blob 'set' lama yang masih memuat kls */
  function terapKelas(){S.set.kls||(S.set.kls={});try{const o=M.set?JSON.parse(M.set).kls:null;if(o)for(const k in o)if(klsOk(k)&&!M['kelas/'+k])S.set.kls[k]=o[k]}catch(_){}
    for(const p in M){const m=/^kelas\/([^/]+)$/.exec(p);if(m&&klsOk(m[1]))try{S.set.kls[m[1]]=JSON.parse(M[p])}catch(_){}}kelasMuat()}
  async function start(){const g=++gen;ready=false;mKotor=true;st='mulai';tampil();
    try{let d=await ambil();if(g!==gen)return;M={};isi('',d);
      let b=null;try{b=await DB.get('cloudBase')}catch(_){}
      let gabung=false;
      if(b&&typeof b==='object'){base=b}
      else if(Object.keys(M).length){await cadangkan();S.siswa=[];base={};gabung=true}
      else if(S.siswa.length){
        const me=newId();await fetch(BASE+'/meta/seeder.json',{method:'PUT',body:JSON.stringify(me)});await tidur(1500);
        const w=await(await fetch(BASE+'/meta/seeder.json')).json();if(g!==gen)return;
        if(w!==me){await tidur(2500);d=await ambil();M={};isi('',d);await cadangkan();S.siswa=[];gabung=true}
        base={}}
      else base={};
      if(g!==gen)return;
      if(gabung)terapKelas();
      let u=false;try{u=rekon()}catch(_){}
      if(gabung){try{ST.mulai=0;S.rp=0;S.in.i=0;S.in.j=0}catch(_){}}
      if(u){simpanLokal();if(gabung)try{render()}catch(_){}else segarUI()}
      ready=true;st='ok';simpanBase();buka();tampil();dorong();clearTimeout(tmCad);tmCad=setTimeout(()=>{pulihGabung().catch(()=>{pulihJalan=false}).then(()=>cadangHarian()).catch(()=>{}).then(()=>unggahPerangkat()).catch(()=>{});kirimTunda().catch(()=>{})},15000);
      if(gabung)try{toast('Terhubung ke server. Data lama di perangkat ini dicadangkan lalu diganti data bersama.')}catch(_){}
    }catch(e){if(g!==gen)return;if(st!=='ditolak')st=(typeof navigator!=='undefined'&&navigator.onLine===false)?'offline':'putus';tampil();backoff=Math.min(30000,(backoff||1500)*2);clearTimeout(tr);tr=setTimeout(start,st==='ditolak'?60000:backoff)}}
  /* v1.95: ada perubahan yang belum terkirim ke server? */
  const belum=()=>{try{for(const f of pra)try{f()}catch(_){}return kotor||busy||Object.keys(selisih()).length>0}catch(_){return false}};
  function jeda(){gen++;ready=false;tutup();clearTimeout(tp);clearTimeout(tr);clearTimeout(trk);clearTimeout(tbs)}
  async function muatUlang(){jeda();try{await DB.set('cloudBase',null)}catch(_){}tolakSudah=false;return start()}
  DB.put=s=>{const r=rawPut(s);touch();return r};
  DB.saveSiswa=a=>{const r=rawSave(a);touch();return r};
  DB.set=(k,v)=>{const r=rawSet(k,v);if(k==='pengaturan')touch();return r};
  if(typeof window!=='undefined'){
    window.addEventListener('online',()=>{if(ready){buka();touch()}else{clearTimeout(tr);start()}});
    window.addEventListener('offline',()=>{st='offline';tampil()});
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')siram();else if(ready){if(!es||es.readyState===2)buka();touch()}});
    window.addEventListener('pagehide',siram)}
  if(typeof window!=='undefined'){setTimeout(()=>hadirKirim('aktif'),4000);setInterval(()=>{if(document.visibilityState==='visible')hadirKirim('aktif')},25000);
    document.addEventListener('visibilitychange',()=>{hadirKirim(document.visibilityState==='visible'?'aktif':'latar')})}
  if(typeof window!=='undefined')setInterval(()=>{if(ready)cadangHarian().catch(()=>{}).then(()=>unggahPerangkat()).catch(()=>{})},6*3600*1000);
  return {start,jeda,touch,tampil,teks,muatUlang,belum,sampah,daftar,pulihkan,pulihGabung,unggahPerangkat,kumpulPerangkat,galatPerangkat:()=>galatPer,hadirKirim,hadirDaftar,idPerangkat:perId,galatHadir:()=>galatHadir,_pulihTerap:pulihTerap,cadangHarian,tertahan:()=>tahan?tahan.set.size:0,sebelumSiram:f=>pra.push(f),status:()=>st,_M:()=>M,_base:()=>base,_ready:()=>ready}
})();
/* Kartu status di Pengaturan */
{const sa=VIEWS.setelan;VIEWS.setelan=function(){return sa()+`<div class="card" style="margin-top:14px"><h3>Penyimpanan bersama (server)</h3><p class="mut" id="cloudInfo">${esc(Cloud.teks())}</p><p class="mut" style="margin:8px 0 10px">Semua guru memakai data yang sama dan perubahan muncul otomatis. Bila data di perangkat ini terasa tidak sama dengan guru lain, muat ulang dari server (data server tidak dihapus).</p><button class="btn" id="cloudMuat">Muat ulang dari server</button><p class="mut" style="margin:14px 0 8px" id="snapInfo">Cadangan otomatis di perangkat ini: memeriksa…</p><p class="mut" style="margin:0 0 10px">Bila ada nilai yang hilang (mis. Ujian Tahfidz), tombol ini mengisi field yang KOSONG dari cadangan otomatis di perangkat ini. Nilai yang sudah terisi tidak diubah.</p><button class="btn" id="snapPulih">Pulihkan dari cadangan otomatis</button></div>`}}
{const bs1=bindSetelan;bindSetelan=function(){bs1();Cloud.tampil();const b=$('#cloudMuat');if(b)b.onclick=async()=>{try{ujFlush()}catch(_){}
    const blm=Cloud.belum();if(!confirm((blm?'PERINGATAN: ada perubahan di perangkat ini yang BELUM terkirim ke server. Bila dimuat ulang sekarang, perubahan itu tidak ikut ke server (hanya tersimpan di cadangan perangkat dan bisa dipulihkan lewat "Pulihkan dari cadangan otomatis").\n\nSebaiknya batalkan, tunggu indikator "Tersinkron", lalu coba lagi.\n\nTetap muat ulang dari server?':'Muat ulang semua data dari server? Salinan di perangkat ini dicadangkan lebih dulu.')))return;await Cloud.muatUlang();toast('Memuat ulang dari server…')};
    {const si=$('#snapInfo');if(si)DB.get(SNAP_K).then(a=>{const x=(Array.isArray(a)?a:[]).map(y=>y.tgl).sort().reverse();si.textContent=x.length?'Cadangan otomatis di perangkat ini: '+x.join(', ')+' (maks '+SNAP_MAX+' hari).':'Cadangan otomatis di perangkat ini: belum ada (dibuat sekali sehari saat aplikasi dibuka).'}).catch(()=>{})}
    const sp=$('#snapPulih');if(sp)sp.onclick=async()=>{const r0=await snPulihkan(false);
      if(!r0.n)return toast(r0.sumber?'Tidak ada field kosong yang bisa diisi dari cadangan otomatis.':'Belum ada cadangan otomatis di perangkat ini.');
      if(!confirm('Cadangan otomatis menemukan '+r0.n+' isian pada '+r0.siswa+' siswa yang kosong sekarang:\n'+r0.nama.slice(0,15).join(', ')+(r0.nama.length>15?' dan '+(r0.nama.length-15)+' lainnya':'')+'.\n\nIsi field kosong tersebut? (Nilai yang sudah terisi tidak diubah; isian yang sengaja dikosongkan akan ikut terisi kembali.)'))return;
      const r=await snPulihkan(true);render();toast('Dipulihkan: '+r.n+' isian pada '+r.siswa+' siswa. Dikirim ke server otomatis.')}}}
