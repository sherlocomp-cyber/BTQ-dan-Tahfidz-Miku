/* ===== v1.86 (UI/UX Tahap 3): bantuan kontekstual per halaman. Tombol ? di samping judul membuka 2-3 kalimat; status buka diingat selama aplikasi terbuka. ===== */
const HELP={
 dashboard:'Ringkasan kelas aktif. Siswa yang belum setor 7 hari atau lebih dan pengingat cadangan (bila sudah lebih dari 14 hari) tampil di sini. Ganti kelas aktif lewat pilihan kelas di header.',
 kelas:'Kelola kelas: tambah atau impor siswa per kelas, atur guru tiap kelompok, naikkan kelas di akhir tahun, dan buka daftar alumni. Unduh cadangan dulu sebelum menaikkan kelas atau menghapus siswa.',
 siswa:'Tambah siswa satu per satu, tempel banyak nama, atau impor leger Excel lewat menu ⋯. Daftar otomatis berurutan A–Z dan nomor absen mengikuti urutan itu. Ketuk baris siswa untuk membuka detail; Ubah dan Hapus ada di sana.',
 setoran:'Pilih Tahfidz atau BTQ, lalu isi juz, surat, dan ayat. Siswa tampil berurutan otomatis; geser layar ke kiri atau kanan untuk pindah siswa. Salah simpan? Ketuk Urungkan di notifikasi yang muncul sekitar 7 detik.',
 nilai:'Isi nilai per siswa (ketuk nama untuk memilih siswa, atau tombol ‹ ›) atau per kolom; ketuk nilai lagi untuk mengosongkan. Tersimpan otomatis. Tanda “belum dinilai” muncul pada surat yang sudah selesai di Setoran tetapi belum bernilai.',
 rapor:'Pilih juz dan siswa, cek pratinjau, lalu Cetak atau simpan sebagai PDF. Di HP, ketuk pratinjau atau Lihat penuh untuk melihat rapor lebih besar. Aplikasi memberi peringatan bila ada nilai yang belum lengkap. Tombol “Cetak semua juz terisi” mencetak sekaligus semua rapor yang sudah ada nilai suratnya (Juz 30 dan Juz 29 ke bawah).',
 rekap:'Rekap bulanan Tahfidz dan BTQ: pilih jenis, kelompok, dan bulan, lalu Cetak / PDF atau Unduh Excel. Tab Semua kelas meringkas satu bulan untuk koordinator dan kepala madrasah.',
 setelan:'Isi identitas madrasah, guru, kepala, dan logo. Unduh cadangan secara berkala. Langkah awal dan panduan lengkap ada di kartu Bantuan.',
 koordinator:'Siswa dari semua kelas yang bertanda setor ke koordinator muncul di tab Menunggu. Cari nama atau saring per kelas, lalu ketuk nilai untuk menyimpan. Nilai masih bisa diganti atau dibatalkan di tab Sudah dinilai.'};
const HLP_BUKA={};
function helpPasang(){const v=document.getElementById('view'),h=v&&v.querySelector('h1'),t=HELP[S.page];if(!h||!t||h.querySelector('.hlp'))return;
  const b=document.createElement('button'),k=document.createElement('div'),id='hlp-'+S.page;
  b.type='button';b.className='hlp';b.textContent='?';b.setAttribute('aria-label','Bantuan halaman ini');b.setAttribute('aria-controls',id);
  k.className='hlpBox';k.id=id;k.setAttribute('role','note');k.textContent=t;
  const set=o=>{HLP_BUKA[S.page]=o;k.hidden=!o;b.setAttribute('aria-expanded',String(o))};
  b.onclick=()=>set(k.hidden);h.append(b);h.after(k);set(!!HLP_BUKA[S.page])}
{const _rb=render;render=function(){const r=_rb.apply(this,arguments);try{helpPasang()}catch(_){}return r}}
