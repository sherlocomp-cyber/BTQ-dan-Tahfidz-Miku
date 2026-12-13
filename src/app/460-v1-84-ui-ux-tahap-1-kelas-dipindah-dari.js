/* ===== v1.84 (UI/UX Tahap 1): Kelas dipindah dari header ke Pengaturan (kartu di atas). Tautan umum: elemen ber-atribut data-golink membuka halaman itu. ===== */
{const _kl=VIEWS.setelan;VIEWS.setelan=function(){const h=_kl.apply(this,arguments);
  return h.replace('</h1>','</h1><div class="card" id="klKartu" style="margin-top:12px"><div class="klk"><b>Kelas &amp; kenaikan kelas</b><span class="mut">Tambah siswa per kelas, atur guru tiap kelompok, naikkan kelas di akhir tahun, dan lihat alumni.</span></div><button class="btn" data-golink="kelas">Buka halaman Kelas</button></div>')}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-golink]');if(b)go(b.dataset.golink)});
