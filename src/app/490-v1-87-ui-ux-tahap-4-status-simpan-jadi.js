/* ===== v1.87 (UI/UX Tahap 4): status simpan jadi dua keadaan yang jelas. Lencana header menampilkan "Tersinkron HH.MM" / "Belum terkirim"; Pengaturan › Cadangan menjelaskan dua baris: di perangkat dan di server. Diturunkan dari teks Cloud.tampil (MutationObserver), jadi logika sinkron tidak disentuh. ===== */
{const si=document.getElementById('saveInd');let lastSync=null,kirim=false,raw='';
 const jam=d=>String(d.getHours()).padStart(2,'0')+'.'+String(d.getMinutes()).padStart(2,'0');
 const dua=()=>{const e=document.getElementById('simpanDua');if(!e)return;
  const s=raw==='Tersinkron'||raw==='Mengirim…'?(raw==='Mengirim…'?'sedang dikirim.':'tersinkron'+(lastSync?' pukul '+jam(lastSync):'')+'.'):raw==='Menunggu kirim'?'belum terkirim; dikirim otomatis saat tersambung.':raw==='Offline'?'tidak tersambung.':raw==='Menghubungkan…'?'menghubungkan…':raw==='Server menolak'?'ditolak server.':'';
  e.textContent='Di perangkat ini: tersimpan. Di server: '+(s||'-')};
 if(si&&window.MutationObserver){let sedang=false;
  const ob=new MutationObserver(()=>{if(sedang)return;const sp=si.lastChild;if(!sp)return;const x=sp.textContent;
   const m=/^(Tersinkron)( \d\d\.\d\d)?$/.exec(x);let t=x,j;
   if(m){if(kirim||!lastSync){lastSync=new Date();kirim=false}raw='Tersinkron';t='Tersinkron '+jam(lastSync);j='Tersimpan di perangkat. Tersinkron ke server pukul '+jam(lastSync)+'.'}
   else if(x==='Mengirim…'||x==='Menyimpan…'){raw='Mengirim…';kirim=true;j='Tersimpan di perangkat; sedang dikirim ke server.'}
   else if(x==='Menunggu kirim'||x==='Belum terkirim'){raw='Menunggu kirim';t='Belum terkirim';j='Tersimpan di perangkat, belum terkirim ke server. Dikirim otomatis saat tersambung.'}
   else{raw=x;j='Tersimpan di perangkat. '+x+'.'}
   si.title=j;sedang=true;if(sp.textContent!==t)sp.textContent=t;sedang=false;dua()});
  ob.observe(si,{childList:true,characterData:true,subtree:true})}
 {const _bs=bindSetelan;bindSetelan=function(){_bs.apply(this,arguments);dua()}}}
