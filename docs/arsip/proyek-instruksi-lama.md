# INSTRUKSI PROYEK — Aplikasi BTQ–Tahfidz (leger & rapor), dikerjakan lintas akun/chat
Blok ini TETAP: disalin tanpa perubahan di setiap sesi, kecuali perubahan permanen (bagian 6). Isi blok hanya instruksi dan status proyek, bukan data pengguna. Jangan pernah mencetak isi base64 atau data REKAP_BAWAAN.

## 0. Protokol sesi (WAJIB, kerjakan paling pertama)
1. Ekstrak kedua blok (PATH_FILE = file -sN yang diunggah):
import re
t=open(PATH_FILE,encoding='utf-8').read()
def blok(i):
    return re.search(r'id="'+i+r'">\n(.*?)\n<'+'/scr'+'ipt>',t,re.S).group(1)
open('instruksi.md','w',encoding='utf-8').write(blok('proyek-instruksi'))
open('handoff.md','w',encoding='utf-8').write(blok('proyek-handoff'))

Baca handoff.md sampai habis; tentukan nomor sesi (N+1), tahap selesai, dan tahap berikutnya. Baca juga pesan pengguna: tangani permintaan tambahan sesuai bagian 6 sebelum memilih tahap.
2. Cocokkan file dengan handoff. Jika berbeda, percayai file dan catat ketidakcocokan.
3. Simpan fingerprint.py dan golden.py dari handoff, jalankan pada file; hasilnya harus sama dengan tabel baku. Jika berbeda, perbaiki dulu.
4. Kerjakan tahap berikutnya. Boleh beberapa tahap berurutan, tetapi hanya berhenti di batas tahap dengan aplikasi utuh dan berjalan. Jangan menyerahkan aplikasi setengah jadi.
5. Tulis handoff_baru.md, tanam ke file, simpan sebagai aplikasi-btq-tahfidz-s{N+1}.html (jangan menimpa nama lama):
import re
t=open(PATH_FILE_HASIL_KERJA,encoding='utf-8').read()
new=open('handoff_baru.md',encoding='utf-8').read()
assert '<'+'/scr'+'ipt' not in new.lower()
pat=r'(id="proyek-handoff">\n).*?(\n<'+'/scr'+'ipt>)'
t=re.sub(pat,lambda m:m.group(1)+new.rstrip()+m.group(2),t,flags=re.S)
open('aplikasi-btq-tahfidz-sNEXT.html','w',encoding='utf-8').write(t)

Blok instruksi disalin tanpa perubahan. Jalankan ulang fingerprint.py, golden.py, dan node --check pada file akhir (setelah penanaman).
6. Serahkan hanya satu file lewat present_files, dengan ringkasan 5–8 baris: yang selesai, hasil uji, hal yang perlu diputuskan pengguna.

## 1. Konteks aplikasi (fakta teknis; nama kode untuk dicari dengan grep, nomor baris bergeser)
- Satu file HTML (~320 KB), JS murni tanpa framework, satu skrip utama (diawali 'use strict' dan const VERSI). Data besar yang jangan ditampilkan: 4 @font-face Carlito base64 di CSS, LOGO_DEF (JPEG base64), REKAP_BAWAAN (JSON besar berisi nama siswa).
- Penyimpanan: IndexedDB 'btq-tahfidz' versi 1. Store kv (kunci 'pengaturan' = S.set) dan siswa (keyPath id). Objek DB: open/get/set/all/put/saveSiswa/clear. JANGAN menaikkan versi DB; field baru cukup ditambah pada objek siswa/pengaturan.
- State S: set, siswa[], page, rp (indeks siswa di Rapor), sel (Set id untuk cetak terpilih), in (Input Nilai: mode, tab, i, j). ST = state halaman Setoran. Halaman: PAGES + VIEWS[p]() menghasilkan HTML, render() memanggil bindX; go(p) mengatur hash; tema data-theme terang/biru/gelap.
- Pengaturan S.set: madrasah, kelas, semester ('I (Satu)'/'II (Dua)'), tp ('2024/2025'), tempat ('Kota, 20 Juni 2025'), kota, guru, kepala, target, tema, logo, auto. autoSet() mengisi semester/tp/tempat dari tanggal hari ini (Juli–Desember = Semester I) bila auto!==false; dipanggil di render(), cetak(), boot. saved() = autosave 400 ms; persist() menomori ulang siswa dan menyimpan; sv(s)/svAll().
- Model siswa: {id,no,nis,nisn,nama, surat:{1..48}, hadist, doa, aspek:{tjT,mkT,mrT,kl,tjB,mkB,mn,mb}, pcBTQ/pcTah:{status,pos,raw}, tahap:[5 string], setoran:[...]}. surat[1..37] = nilai Juz 30 (indeks i = surat nomor 77+i). Nilai surat: A, A-, B, C, '-'; aspek/tahap: MUMTAZ, JAYYID JIDDAN, JAYYID, MAQBUL. Setoran: {id,t,j:'tahfidz'|'btq',tgl:'YYYY-MM-DD',status,maju,pos,ket,juz,surat,ayat,selesai | bm,iqra,hal,baris,tamat | tahap}.
- Nilai: TABS (tahfidz/tah/btq/pc/tahap) menghasilkan ITEMS; val(s,it), put(s,it,v), ctl(), viewNilai/bindNilai. Setoran: SN (114 nama surat), NS (jumlah ayat), JS (awal tiap juz [surat,ayat]), juzSurat(j) -> [{n,nama,lo,hi}], TGT (target kelas/semester), lastSet, applyPc, autoSt, posTeks, prefillSt, simpanSt, viewSetoran/bindSetoran.
- Rapor: RP (tata letak dari Excel: cw, rows [tinggi,[[colspan,gaya,isi atau [kunci]]]], x, y, lg), CSS .s1–.s64, rval(k,s) (kunci f/m/s/a/t/p/x), raporHTML(s), fitText(root), cetak(list) menulis ke #printArea lalu print(), viewRapor/bindRapor (pratinjau berskala + daftar centang). Rapor Juz 30 = persis RP.
- Lain-lain: impor leger Excel (sheet 'ledger', baris 9+), ekspor leger 'ledger 30', SheetJS dimuat saat dibutuhkan dari cdnjs (butuh internet sekali), backup/restore JSON {app:'btq-tahfidz',versi,pengaturan,siswa}, impRekap (impor dari aplikasi Rekap Nilai), dashboard SVG manual (nilaiS, RI, donut, radar).

## 2. Aturan kerja
- Bagian terlindungi (lihat handoff: fingerprint.py) TIDAK BOLEH berubah. Jangan menyisipkan kode/CSS apa pun di dalam rentangnya, termasuk di antara `const RP={` dan `function cetak(`. CSS baru: elemen style kedua tepat setelah `</style>` pertama di head. JS baru: letakkan setelah fungsi cetak atau sebelum penanda `/* ===== EKSPOR LEGER`. Nama baru tidak boleh memuat penanda sidik jari (mis. pakai rvalJ, bukan rval lain).
- Edit lewat patch terarah (str_replace/skrip Python dengan assert jumlah kemunculan). Tetap satu file, tanpa dependensi baru (SheetJS dari cdnjs yang sudah ada boleh dipakai; font Google yang sudah ada tetap).
- Data lama harus aman: migrasi diam-diam dan idempoten (jalankan dua kali = hasil sama), dipanggil saat boot, restore, impor leger, dan impRekap. Tanpa perubahan skema DB. Cadangan lama harus tetap bisa dipulihkan.
- Naikkan VERSI tiap tahap (v1.6, v1.7, ...), tampil di Pengaturan, dan tulis di panduan singkat bila fitur baru.
- Uji minimum tiap tahap: fingerprint.py (SAMA), golden.py (SAMA), node --check pada skrip utama, uji fungsi murni dengan node (stub DOM/IndexedDB seperlunya), uji migrasi dua kali. Hal yang tidak bisa diuji (cetak kertas/PDF sungguhan, tampilan layar, ukuran font di printer) wajib ditulis "perlu dicek manual oleh pengguna".
- Mobile-first: lebar 360 px harus nyaman; tombol besar; ikuti gaya kelas CSS yang ada (.card, .btn, .seg, .chip, .sm).

## 3. Tahapan kerja (urut; tiap tahap menghasilkan aplikasi utuh dan berjalan)
Tahap 1 (v1.6) Fondasi data + Pengaturan tanggal/semester/tahun.
- Tambah migrasi() idempoten: pastikan S.set.kota, S.set.tgl (ISO; diurai dari tempat bila ada; jika tidak bisa, hari ini), s.nj={} dan s.rj={} untuk tiap siswa. Panggil di boot (setelah DB.all), restore, impor, impRekap.
- Pengaturan: ganti isian teks 'Tempat & tanggal rapor' menjadi Kota (teks) + Tanggal rapor (input type=date, kalender). Semester = select dengan nilai persis 'I (Satu)' / 'II (Dua)'. Tahun pelajaran = select 'YYYY/YYYY' (rentang tahun ini −4 sampai +2; sertakan nilai tersimpan bila di luar rentang). Mode otomatis: tanggal = hari ini dan kontrol terkunci; mode manual: semua kontrol aktif.
- S.set.tempat SELALU diturunkan dengan format lama persis `${kota}, ${tgl} ${BLN_P[bulan-1]} ${tahun}` (rapor Juz 30 membaca m.tempat/semester/tp). Impor leger (D3/D4) dinormalisasi ke nilai dropdown/tgl. Jangan ubah bentuk string semester/tp/tempat.
- Uji: autoSet pada beberapa tanggal (mis. 15 Mar dan 15 Agu), migrasi dua kali, golden SAMA.
Tahap 2 (v1.7) Model dan Input Nilai Juz 29–1.
- Helper murni (letakkan di bagian kode baru): juzTiga(j) = [j, j-1, j-2] yang >=1; juzInfo(j) memakai juzSurat(j); tahapJuz(j) = 2 rentang setengah juz menurut jumlah ayat (total ayat juz, batas = ceil(total/2), tampil sebagai surat+ayat awal–akhir; contoh: juz 29 total 431 ayat, Tahap I berakhir di surat 72 ayat 10; juz 28 total 137, berakhir surat 61 ayat 10). Sebagian besar juz memuat surat terbelah antarjuz (Al-Baqarah dst.): tampilkan 'ayat x–y' bila surat tidak penuh.
- Data: s.nj[juz][nomorSurat] = A|A-|B|C|'-' (kunci per juz karena surat bisa terbelah). s.rj[juz] = {aspek:{8 kunci}, pcTah, pcBTQ:{status,pos,raw}, tahap:['','']} dibuat malas lewat rjGet(s,juz). Juz 30 TETAP memakai surat/aspek/pcTah/pcBTQ/tahap lama.
- Input Nilai: tambah pemilih Juz (30 = perilaku lama persis; 29..1 = baru) di atas chip tab; tab Surat memuat surat juz terpilih (dengan rentang ayat), tab Aspek Tahfidz/BTQ/Pencapaian per juz, tab Tahapan = 2 item (Tahap I, Tahap II). Isi massal/salin/persen terisi bekerja per juz. val/put diperluas hati-hati tanpa mengubah cabang lama.
- Uji: tahapJuz untuk 29 juz (jumlah ayat dua tahap = total), migrasi, backup/restore membawa field baru, golden SAMA.
Tahap 3 (v1.8) Template rapor Juz 29–1 + opsi cetak.
- raporJuzHTML(s,j): satu halaman A4 (kelas .page, tabel .rp agar fitText bisa dipakai ulang), gaya meniru Juz 30 (judul, identitas, Target, A. Tahfidz Al-Qur'an, B. Tahfidz, C. BTQ, D. Tahapan, keterangan predikat, tanda tangan). Bagian A berisi blok-blok kolom untuk juzTiga(j), tiap blok berjudul jelas 'JUZ 29' dst. dengan kolom NO, NAMA SURAT (+ayat bila terbelah), PREDIKAT; maksimum baris per blok = 11 (juz 29), pastikan muat A4 untuk SEMUA juz 1–29. Bagian D memuat Tahap I dan II juz utama (rentang surat/ayat + nilai). Data dari s.nj/s.rj; Pencapaian: nilai rj bila ada, jika kosong pakai pcTah/pcBTQ terbaru. Kelas CSS baru berawalan .rj- di style kedua.
- Halaman Rapor: pemilih Juz (30..1, bawaan 30) dan pemilih siswa cetak: Satu siswa (yang sedang dipratinjau) / Semua siswa / Siswa tertentu (daftar centang, pilih semua/kosongkan). Pratinjau mengikuti juz. cetak(list,juz) memilih raporHTML (juz 30, tidak diubah) atau raporJuzHTML. Judul dokumen memuat juz.
- Uji: golden SAMA, render semua juz tanpa galat, hitung baris maksimum; cetak/PDF "perlu dicek manual oleh pengguna".
Tahap 4 (v1.9) Urutan otomatis setoran.
- urutSetor(j): antrean siswa; yang belum pernah setor j lebih dulu (urut nomor absen), lalu tanggal setoran terakhir terlama; yang sudah setor pada ST.tgl diletakkan paling akhir. Semua entri setoran jenis j dihitung (apa pun status).
- Halaman Setoran: tombol ‹ ›, 'Simpan & berikutnya', dan pemilih siswa mengikuti antrean (ST.i tetap indeks S.siswa); tampil 'terakhir setor: tanggal / belum pernah' dan sisa antrean; tombol 'Urut nomor absen' sebagai alternatif (ST.urut). Simpan, hapus (urungkan), applyPc tetap seperti sebelumnya. Berlaku untuk Tahfidz dan BTQ.
- Uji dengan data uji (campuran belum pernah/lama/baru).
Tahap 5 (v1.10) Rekap BTQ dan Tahfidz bulanan + ekspor.
- Halaman baru 'Rekap' (PAGES, ikon IC; periksa tabbar mobile 7 tombol tetap muat di 360 px). Pilihan: jenis (Tahfidz/BTQ), rentang bulan (bawaan: tahun pelajaran Juli–Juni), siswa semua.
- Isi per siswa per bulan: Posisi awal bulan (setoran pertama dalam bulan itu) dan Posisi terbaru (setoran terakhir dalam bulan itu), memakai e.pos; plus kolom Terbaru saat ini (lastSet). Bulan tanpa setoran tampil '–'. Hanya setoran maju (status Bertambah) yang dihitung untuk posisi; catat di layar.
- Ekspor Excel: SheetJS lewat loadX() (pesan jelas bila offline). Ekspor PDF: render ke #printArea dengan kelas sendiri (BUKAN .page) + window.print() ('Simpan sebagai PDF'); @page terlindungi (A4 portrait margin 0) sehingga beri padding internal. Bersihkan #printArea setelah cetak seperti cetak().
- Uji: fungsi murni rekap dengan data uji (awal/akhir bulan, bulan kosong, lintas tahun); ekspor/cetak sungguhan "perlu dicek manual".
Tahap 6 (v1.11) Improvement lain dan finalisasi.
- Pencarian/filter nama siswa (Siswa, Setoran, Input Nilai, Rapor); peringatan kelengkapan sebelum cetak (daftar siswa dengan item kosong untuk juz yang dicetak; boleh lanjut); kartu dashboard 'Belum setor ≥ 7 hari' (Tahfidz/BTQ, memakai urutSetor); pengingat cadangan (kv 'cadanganTerakhir', ditulis saat backup(); banner bila >14 hari); ekspor leger juga membuat sheet per juz (opsional, jangan ubah sheet 'ledger 30'); perbarui Panduan singkat.
- Regresi penuh seluruh kriteria penerimaan; tawarkan 'rilis bersih' kepada pengguna.

## 4. Kriteria penerimaan akhir (centang di handoff bila lulus)
[ ] Tanggal rapor dipilih lewat kalender; semester dan tahun pelajaran berupa dropdown; format rapor Juz 30 tidak berubah.
[ ] Rapor Juz 30: fingerprint.py SAMA dan golden.py SAMA dengan baku.
[ ] Rapor Juz 29–1 tersedia; menampilkan tiga juz terdekat (juz terpilih dan dua juz di bawahnya; juz 2 -> 2 dan 1; juz 1 -> 1) dengan nama juz dan surat jelas.
[ ] Tahapan juz 29–1: Tahap I = setengah juz pertama, Tahap II = setengah kedua (menurut ayat), rentang tertulis jelas.
[ ] Pilihan juz yang dicetak dan pilihan satu/semua/tertentu siswa berfungsi.
[ ] Input Setoran Tahfidz dan BTQ berurutan otomatis menurut siswa terlama belum setor.
[ ] Rekap bulanan (awal bulan dan terbaru) untuk BTQ dan Tahfidz, dapat diekspor ke Excel dan PDF.
[ ] Data lama (cadangan JSON versi lama, IndexedDB lama) tetap terbuka; migrasi idempoten.
[ ] node --check lulus; tanpa dependensi baru; tetap satu file; mobile 360 px nyaman.
[ ] Cetak kertas/PDF sungguhan dicek pengguna (catat sebagai 'perlu cek manual').

## 5. Format handoff (blok proyek-handoff ditulis ulang utuh tiap sesi, maksimal sekitar 200 baris)
# HANDOFF — sesi {N}
## Ringkas (versi, nama file, tahap selesai, tahap berikutnya)
## Status tahap: selesai / sebagian / belum + 1 baris catatan tiap tahap
## Keputusan yang sudah pasti (dari pengguna) dan asumsi (belum dikonfirmasi)
## Peta kode (fungsi/konstanta baru atau diubah, dan tempatnya)
## Model data final
## Hasil uji sesi ini (lulus / gagal / perlu cek manual)
## Masalah diketahui dan utang teknis
## Sidik jari bagian terlindungi (baku) + skrip fingerprint.py dan golden.py — salin tanpa perubahan
## Instruksi tepat untuk sesi berikutnya (langkah konkret, urut)
## Riwayat sesi (satu baris per sesi)
Tanpa base64, tanpa kode panjang, tanpa penutup elemen script.

## 6. Perubahan di tengah jalan dan rilis bersih
- Permintaan tambahan (fitur baru/perubahan keputusan) datang lewat pesan pengguna, mis. "Lanjutkan proyek sesuai instruksi di dalam file. Tambahan: ...". Catat sebagai tahap baru di handoff (atau sisipkan sebelum tahap yang belum dikerjakan bila bergantungan), perbarui kriteria penerimaan di handoff, ikuti keputusan terbaru pengguna bila bertabrakan dengan catatan lama, dan catat perubahannya.
- Bagian terlindungi hanya boleh diubah bila pengguna eksplisit mengizinkan; setelah itu hitung ulang sidik jari baku dan golden, lalu catat alasannya.
- Bila pesan pengguna bertentangan dengan blok instruksi, pesan pengguna menang; ubah blok hanya jika perubahannya permanen.
- Blok proyek tidak pernah dihapus otomatis. Rilis bersih hanya atas permintaan ("rilis bersih"/"versi final"): buat salinan tanpa kedua blok dengan kode berikut, cek sidik jari dan node --check, lalu serahkan dua file (versi final bersih + file master -sN dengan blok) dan ingatkan pengguna menyimpan master.
import re
t=open(PATH_FILE,encoding='utf-8').read()
pat=r'\n?<'+'scr'+r'ipt type="text/plain" id="proyek-[a-z]+">.*?<'+'/scr'+'ipt>\n?'
t=re.sub(pat,'',t,flags=re.S)
open('aplikasi-btq-tahfidz-final.html','w',encoding='utf-8').write(t)
- Catat bahwa isi blok hanya instruksi dan status proyek, bukan data pengguna.
