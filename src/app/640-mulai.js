/* ===== MULAI ===== */
(async()=>{
  tampilMuat();oriBuka();korPasang();buildNav();korBrand();
  document.querySelectorAll('#themes button').forEach(b=>b.onclick=()=>{theme(b.dataset.t);saved()});
  try{await DB.open();const p=await DB.get('pengaturan');if(p)S.set={...DEFAULT,...p};S.cad=(await DB.get('cadanganTerakhir'))||'';S.siswa=await DB.all()}
  catch(_){toast('Penyimpanan perangkat tidak tersedia; data tidak akan tersimpan.')}
  try{await snapHarian()}catch(_){}
  migrasi();await kelasInit();try{if(gdNisan())DB.saveSiswa(S.siswa)}catch(_){}{const t=S.siswa.map(s=>s.id+s.no).join();urutAZ();if(S.siswa.map(s=>s.id+s.no).join()!==t)DB.saveSiswa(S.siswa)}autoSet();theme(S.set.tema);{const d=kdGet();if(d&&d!==S.set.kelasAktif)kelasPilih(d)}
  const h=location.hash.slice(1);go(PAGES.some(p=>p[0]===h)?h:(korAktif()?'koordinator':'dashboard'));
  Cloud.start();
  if(!kdGet()&&!korAktif())gerbangBuka();
  psBoot();
})();
