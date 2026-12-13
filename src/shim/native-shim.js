
/* v1.27: jembatan APK (Capacitor). Tidak berbuat apa-apa di browser biasa. */
(function(){
  var C=window.Capacitor;
  if(!C||!C.isNativePlatform||!C.isNativePlatform())return;
  var FS=C.registerPlugin('Filesystem'),SH=C.registerPlugin('Share'),PH=C.registerPlugin('PrintHelper');
  /* v1.76: kunci orientasi native (portrait/landscape/auto); ditolak bila APK belum punya metode setOrientation */
  window.oriNatif=function(m){return PH.setOrientation({mode:m})};
  /* SheetJS lokal (ikut di dalam APK) -> ekspor Excel jalan tanpa internet */
  var s=document.createElement('script');s.src='xlsx.full.min.js';document.head.appendChild(s);
  function bersih(n){return String(n||'berkas').replace(/[\\\/:*?"<>|]+/g,'_')}
  function keB64(b){return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){ok(String(r.result).split(',')[1]||'')};r.onerror=no;r.readAsDataURL(b)})}
  function simpan(blob,nama){
    nama=bersih(nama);
    return keB64(blob).then(function(d){return FS.writeFile({path:nama,data:d,directory:'CACHE'})})
      .then(function(w){return SH.share({title:nama,url:w.uri,dialogTitle:'Simpan / kirim '+nama})})
      .catch(function(e){var m=String(e&&e.message||e);if(!/cancel|dismiss/i.test(m))alert('Gagal menyimpan berkas: '+m)});
  }
  /* SheetJS memakai saveAs() bila ada */
  window.saveAs=function(blob,nama){return simpan(blob,nama)};
  /* unduhan blob lewat <a download> (cadangan JSON, dll.) */
  var klik=HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click=function(){
    if(this.download&&/^blob:/.test(this.href)){
      var n=this.download,h=this.href;
      fetch(h).then(function(r){return r.blob()}).then(function(b){return simpan(b,n)});
      return;
    }
    return klik.apply(this,arguments);
  };
  /* window.print() -> dialog cetak Android (pilih "Simpan sebagai PDF").
     v1.44: bila plugin cetak tidak ada atau gagal, alasannya ditampilkan (dulu diam saja) dan berkas HTML siap cetak dibagikan:
     buka di Chrome > Cetak > Simpan sebagai PDF. */
  function pesan(m){try{alert(m)}catch(_){try{toast(m)}catch(__){}}}
  function htmlMandiri(){
    var pa=document.getElementById('printArea');if(!pa||!pa.innerHTML.trim())return null;
    var css=[].map.call(document.querySelectorAll('style'),function(s){return s.textContent}).join('\n'),
        j=function(x){return String(x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
    return '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+j(document.title||'Dokumen')+'</title><style>'+css+'</style><style>html,body{margin:0;background:#fff}#printArea{position:static!important;left:auto!important}@media screen{body{background:#9aa0aa}#printArea .page,#printArea .rkt-pg,#printArea .rkp-pg{margin:8px auto}}</style></head><body><div id="printArea">'+pa.innerHTML+'</div></body></html>'}
  window.print=function(){
    function selesai(){try{if(typeof window.onafterprint==='function')window.onafterprint()}catch(_){}}
    function gagal(e){var m=String(e&&(e.message||e)||'tidak diketahui'),h=htmlMandiri(),nama=document.title||'Dokumen';
      selesai();
      if(!h){pesan('Cetak gagal: '+m);return}
      simpan(new Blob([h],{type:'text/html'}),nama+'.html');
      pesan('Cetak langsung gagal ('+m+'). Berkas siap cetak dibagikan: buka di Chrome, lalu Cetak, Simpan sebagai PDF.')}
    try{PH.print({name:document.title||'Dokumen'}).then(selesai,gagal)}catch(e){gagal(e)}
  };
})();
