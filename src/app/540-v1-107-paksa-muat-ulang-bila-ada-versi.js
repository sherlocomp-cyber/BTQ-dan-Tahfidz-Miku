/* ===== v1.107 PAKSA MUAT ULANG BILA ADA VERSI BARU (hanya halaman web, bukan APK).
   Tiap 5 menit, saat aplikasi kembali dilihat, dan saat online: index.html di server diambil tanpa cache, VERSI-nya dibandingkan.
   Bila lebih baru: layar penuh menutupi aplikasi (tidak bisa dipakai), pengaturan tertunda disimpan, lalu halaman dimuat ulang
   dengan ?v= agar cache browser terlewati. Pengaman putaran: bila setelah dimuat ulang versinya masih lama, tidak diulang otomatis;
   guru mengetuk Muat ulang. Data tidak hilang: semuanya sudah di IndexedDB dan terkirim lagi setelah dimuat. ===== */
const VER_N=v=>String(v||'').replace(/^v/,'').split('.').map(x=>+x||0);
const verLebih=(a,b)=>{const x=VER_N(a),y=VER_N(b);for(let i=0;i<Math.max(x.length,y.length);i++){if((x[i]||0)!==(y[i]||0))return (x[i]||0)>(y[i]||0)}return false};
const verWeb=()=>{try{if(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform())return false}catch(_){}return /^https?:$/.test(location.protocol)};
let verSedang=false,verLayar=null;
function verTutup(baru,otomatis){if(!verLayar){verLayar=document.createElement('div');verLayar.id='verBaru';
    verLayar.setAttribute('style','position:fixed;inset:0;z-index:2147483647;background:rgba(15,23,42,.95);color:#fff;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;font:16px/1.5 system-ui,sans-serif');
    document.body.append(verLayar)}
  verLayar.innerHTML=`<div style="max-width:360px"><div style="font-size:40px">⟳</div><h2 style="margin:8px 0">Versi baru ${esc(baru)}</h2><p>Aplikasi ini masih ${esc(VERSI)}. Versi lama tidak bisa dipakai agar data siswa tetap aman.</p>${otomatis?'<p><b>Memuat ulang…</b></p>':''}<button id="verMuat" style="margin-top:12px;padding:12px 20px;font-size:16px;border-radius:10px;border:0;background:#22c55e;color:#fff">Muat ulang sekarang</button><p style="opacity:.75;font-size:13px;margin-top:14px">Bila tetap muncul, tutup tab/aplikasi ini lalu buka lagi.</p></div>`;
  verLayar.querySelector('#verMuat').onclick=()=>verMuat(baru)}
function verMuat(baru){try{flushSet()}catch(_){}try{sessionStorage.setItem('verCoba',baru)}catch(_){}
  setTimeout(()=>{const u=new URL(location.href);u.searchParams.set('v',String(baru).replace(/^v/,'')+'-'+Date.now().toString(36));location.replace(u.toString())},700)}
async function cekVersi(){if(verSedang||!verWeb()||(typeof navigator!=='undefined'&&navigator.onLine===false))return;verSedang=true;
  try{const r=await fetch(location.pathname+'?cekversi='+Date.now(),{cache:'no-store'});if(!r.ok)return;
    const m=/const VERSI='(v[\d.]+)'/.exec(await r.text());if(!m||!verLebih(m[1],VERSI))return;
    let coba='';try{coba=sessionStorage.getItem('verCoba')||''}catch(_){}
    if(coba===m[1]){verTutup(m[1],false);return}
    verTutup(m[1],true);verMuat(m[1])}catch(_){}finally{verSedang=false}}
if(typeof window!=='undefined'&&verWeb()){
  try{const u=new URL(location.href);if(u.searchParams.has('v')){u.searchParams.delete('v');history.replaceState(null,'',u.toString())}}catch(_){}
  setTimeout(cekVersi,4000);setInterval(cekVersi,5*60*1000);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')cekVersi()});
  window.addEventListener('online',()=>setTimeout(cekVersi,1500))}
