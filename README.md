# BTQ & Tahfidz — Leger & Rapor

Aplikasi web satu file (PWA) untuk mencatat setoran harian, nilai, dan mencetak rapor **BTQ** dan **Tahfidz** di madrasah. Berjalan di browser HP maupun komputer, bisa dipakai tanpa internet, dan bisa dibungkus menjadi APK dengan Capacitor.

Versi saat ini: **v1.125**

## Fitur

- **Siswa & kelompok** — tambah satu per satu, tempel banyak nama, atau impor leger Excel. Satu kelas bisa dibagi 2 kelompok Tahfidz dan 2 kelompok BTQ.
- **Gabungkan siswa ganda** — siswa yang tercatat dua kali di kelas yang sama (nama sama, atau NIS/NISN asli sama dengan nama yang mirip) ditandai di halaman Siswa dan bisa digabung: setoran dan nilai keduanya disatukan tanpa ada yang hilang, data ganda yang kosong cukup dihapus. Bisa diurungkan. Penggabungan tercatat dan tersinkron: bila data ganda dikirim balik oleh perangkat lain, otomatis digabung ulang.
- **Setoran harian** — Tahfidz dan BTQ dengan isian serba dropdown (juz → surat → ayat). Urutan siswa otomatis dari yang paling lama belum setor, ada alasan tidak setor, catatan, mode cepat, dan ringkasan.
- **Input nilai** — nilai surat, aspek, tahapan, dan pencapaian, per siswa atau per kolom.
- **Halaman depan** — saat dibuka di sebuah perangkat, pilih kelas atau Koordinator Tahfidz. Pilihan tersimpan di perangkat itu dan berikutnya langsung masuk; ketuk logo di kiri atas (atau Pengaturan › Halaman awal) untuk mengganti. Kartu menunjukkan jumlah siswa yang menunggu nilai koordinator, total dan per kelas.
- **Koordinator tahfidz** — siswa dari semua kelas yang oleh guru tahfidz dicentang "Harus setor ke koordinator tahfidz" (Setoran satu per satu maupun per kelompok) muncul otomatis untuk diberi nilai surat atau tahap. Ada kotak cari nama (sebagian nama, urutan bebas), saring per kelas dengan jumlahnya, dan kotak cari kosong lagi setelah menilai agar bisa langsung mencari siswa berikutnya. Nilai masuk ke Input Nilai dan rapor; siswa yang sudah dinilai satu koordinator hilang dari antrean koordinator lain.
- **Rapor** — Juz 30 mengikuti format Excel asli; Juz 29–1 per paket 3 juz. Cetak atau simpan PDF untuk satu siswa, siswa terpilih, atau satu kelas.
- **Rekap** — rekap bulanan, antarbulan, dan harian; ekspor Excel dan PDF.
- **Leger Excel** — impor dan ekspor leger.
- **Cadangan** — unduh dan pulihkan cadangan JSON; pengingat cadangan di Dashboard.
- **Penyimpanan** — data disimpan di perangkat (IndexedDB) dan bisa disinkronkan antar guru lewat Firebase Realtime Database. Mulai v1.31 aplikasi meminta browser melindungi data dari penghapusan otomatis (status ada di Pengaturan › Cadangan data).
- **Tema** terang, biru, gelap, Angkasa, dan Dunia (ilustrasi kertas-potong: bola dunia, pesawat, topi toga, awan, dan gedung).

## Cara memakai

1. Buka `index.html` lewat alamat **HTTPS**, misalnya GitHub Pages repo ini: https://sherlocomp-cyber.github.io/BTQ-dan-Tahfidz-Miku/ (aktifkan di Settings › Pages › Deploy from a branch › `main` / root). HTTPS dibutuhkan agar bisa dipasang ke layar utama dan agar perlindungan penyimpanan tersedia.
2. Di HP, pasang ke layar utama lewat menu browser.
3. Isi identitas madrasah di **Pengaturan**, lalu tambahkan siswa di halaman **Siswa**.
4. Unduh **cadangan JSON** secara berkala. Cadangan tidak bisa digantikan oleh perlindungan penyimpanan: data tetap hilang bila data situs atau browser dihapus.

Fitur impor dan ekspor Excel memuat SheetJS dari internet satu kali (di APK sudah ikut di dalam aplikasi).

## Struktur repo

Kode sumber ada di `src/` (berkas kecil); `index.html` adalah **hasil susunan** `src/` dan tetap di-commit karena GitHub Pages dan APK memakainya.

| Berkas / folder | Fungsi |
| --- | --- |
| `src/app/` | Seluruh JavaScript aplikasi, dipecah per fitur (`NNN-nama.js`, urut nama = urut di halaman) |
| `src/css/` | `01-dasar/` (CSS dasar + rapor), lapisan `NN-*.css`, dan `90-tambahan.css` untuk CSS baru |
| `src/index.html`, `src/pwa/`, `src/shim/` | Kerangka halaman, pembuat manifest PWA, jembatan plugin native APK |
| `index.html` | Hasil `npm run build` (jangan diedit langsung) |
| `tools/` | `build.js` (susun), `cek.js` (pemeriksaan cepat), `peta.js` (peta kode), `sidik.js` (penjaga bagian terlindungi), `pecah.js` (pecah `index.html` kembali ke `src/`) |
| `tests/` | `run-semua.js` (`npm test`), uji asap, uji multi-guru, uji gabung lintas kelas, Firebase tiruan |
| `docs/` | `PETA-KODE.md` (otomatis), `DEBUG.md`, rencana lama, `arsip/` |
| `CLAUDE.md` | Panduan kerja untuk Claude (alur, aturan emas, peta fitur) |
| `HANDOFF.md` | Sisa tindakan pengguna dan catatan serah terima terakhir |
| `package.json`, `capacitor.config.json` | Dependensi Capacitor dan script (`build`, `cek`, `test`, `peta`, build APK) |
| `.github/workflows/` | `pages.yml` (deploy situs), `build-apk.yml` (APK), `cek.yml` (pemeriksaan otomatis) |
| `prepare-www.js`, `prepare-android.js`, `PrintHelperPlugin.java`, `android-plugins/` | Penyiapan build APK dan plugin cetak |
| `.nojekyll`, `.gitignore`, `.gitattributes` | Pengaturan Pages dan git |

Folder `www/`, `android/`, dan `node_modules/` dibuat saat build dan tidak disimpan di repo.

## Mengembangkan

```bash
npm run build      # src/ -> index.html
npm run cek        # pemeriksaan cepat (±1 detik)
npm test           # semua uji (butuh Playwright + Chromium)
npm run peta       # perbarui docs/PETA-KODE.md
```

Mulai dari `CLAUDE.md` dan `docs/PETA-KODE.md`. Jangan mengedit `index.html` langsung.

## Membuat APK (Capacitor)

```bash
npm install
npm run build:web      # menyalin index.html dan xlsx.full.min.js ke www/
npx cap add android    # sekali saja
npm run cap:sync       # build:web + cap sync android
```

Setelah itu buka folder `android/` di Android Studio, atau jalankan `./gradlew assembleDebug` di dalamnya.

Catatan: kode aplikasi memanggil plugin native `PrintHelper` (dialog cetak Android) selain plugin Filesystem dan Share. Karena `android/` tidak disimpan di repo, pastikan plugin `PrintHelper` ikut dibuat di proyek Android saat build.

## Keamanan dan data siswa

- Jangan menaruh data siswa asli (nama, NIS, NISN, file Excel, file cadangan) di repo, terutama bila repo publik. `.gitignore` sudah mengabaikan `*.xlsx`, `*.xls`, dan `cadangan-btq-tahfidz-*.json`.
- Atur **Rules** Firebase Realtime Database agar akses dibatasi sesuai kebutuhan sekolah.

## Catatan pengembang

- JS murni tanpa framework, satu skrip utama diawali `'use strict'` dan `const VERSI`.
- Penyimpanan lokal: IndexedDB `btq-tahfidz` versi 1 (store `kv` dan `siswa`). Jangan menaikkan versi DB; field baru cukup ditambahkan pada objek siswa atau pengaturan.
- Bagian cetak rapor Juz 30 **dilindungi** dan diperiksa dengan sidik jari (`npm run sidik`). Jangan mengubah isi di antara `const RP={` dan `function cetak(`.
- Instruksi kerja ada di `CLAUDE.md`. Instruksi dan riwayat sesi lama (dulu tertanam di `index.html`) diarsipkan di `docs/arsip/`.
- Naikkan `VERSI` (`src/app/010-awal.js`) pada setiap perubahan, samakan angka "Versi saat ini" di atas, dan perbarui panduan singkat di Pengaturan bila ada fitur baru.

## Riwayat singkat

- **v1.125** — Status Tercapai/Melampaui/Tidak (tahfidz dan BTQ) hanya pilihan guru; posisi tetap otomatis dari setoran.
- **v1.124** — Rapor: nilai surat berupa angka (60-100) ditampilkan sebagai huruf predikat (A, A-, B, C) agar seragam; data tidak diubah.
- **v1.123** — Rapor Juz 29 ke bawah: teks Pencapaian BTQ yang panjang otomatis mengecil agar tetap di dalam tabel.
- **v1.122** — Halaman Rapor: cetak per kelompok tahfidz (juz terpilih atau semua juz terisi).
- **v1.121** — Posisi hafalan tahfidz di rapor otomatis mengikuti setoran terakhir; status tahfidz (Melampaui/Tercapai/Tidak tercapai) tetap diisi guru. Pencapaian BTQ (posisi dan status) sepenuhnya otomatis dari setoran BTQ terakhir.
- **v1.120** — "Cetak semua juz terisi" mencetak semua juz yang terisi sekaligus per siswa: Juz 30 (bila ada nilai surat) dan Juz 29 ke bawah; Juz 30 bisa dimatikan lewat kotak centang.

- **v1.118** — Bagian C (BTQ) kini sama untuk rapor semua juz (diisi sekali di Input Nilai › C · BTQ; nilai lama per paket juz otomatis dipakai bila masih kosong). Halaman Rapor: tombol "Cetak semua juz terisi" (satu siswa, satu kelas, atau terpilih) mencetak semua rapor Juz 29 ke bawah yang sudah ada nilai suratnya.

- **v1.117** — Halaman Rapor mendapat daftar "Isi rapor" untuk melompat ke tempat pengisian tiap bagian; kolom Pencapaian diisi manual oleh guru (setoran tidak lagi mengubahnya).
_Riwayat v1.110–v1.116 (pengaman data banyak guru, gabung siswa ganda lintas kelas, cek versi) ada di `HANDOFF.md` dan riwayat commit._

- **v1.88** — UI/UX Tahap 5: tema bawaan Terang (perangkat baru); menu tema bernama di HP; "Dashboard" → "Dasbor"; teks minimum 12 px (label) dan 14 px (bantu); petunjuk isian terpisah dari label.
- **v1.87** — UI/UX Tahap 4: "Reset data di perangkat ini" jadi kartu sendiri dengan ketik-konfirmasi RESET; status simpan dua keadaan (Tersinkron HH.MM / Belum terkirim) dan dua baris penjelasan di Pengaturan.
- **v1.86** — UI/UX Tahap 3: kartu Bantuan (langkah awal + panduan terlipat) dan tombol ? kontekstual di tiap halaman.
- **v1.85** — UI/UX Tahap 2: layar Setoran lebih ringan. Dua centang diganti satu pilihan "Setelah setoran ini" (BTQ: Lancar / Ulang lagi / Koordinator; Tahfidz: Lanjut dengan guru / Ke koordinator); Keterangan, Tidak setor, Mundurkan, dan Per tahap dilipat di "Lainnya" (terbuka sendiri bila sudah terisi). Data dan rekap tidak berubah.
- **v1.84** — UI/UX Tahap 1: tab bawah berurutan Setoran, Siswa, Nilai, Rapor, Rekap; Kelas pindah dari header HP ke kartu "Kelas & kenaikan kelas" di puncak Pengaturan (tetap ada di sidebar desktop).
- **v1.81** — Impor data kelas lama juga memuat aspek, pencapaian, tahap, dan nilai paket Juz 26-1-2 (hanya sel kosong yang diisi).
- **v1.80** — Impor data kelas lama juga memuat nilai surat Juz 29–27 (hanya sel kosong yang diisi).
- **v1.79** — Impor data kelas lama (halaman Kelas): memuat file .json siswa tahun lalu yang sudah dibagi per kelas baru; siswa yang sudah ada tidak dipindah/ditimpa (hanya melengkapi NIS, NISN, nilai yang kosong), aman diulang, cadangan otomatis. Kelas 6 menjadi alumni dengan tahun lulus (halaman Alumni dikelompokkan per tahun; Kenaikan kelas menanyakan tahun kelulusan). Data siswa tidak disimpan di repo ini.
- **v1.78** — Halaman Alumni (hanya baca): tombol “Lihat alumni” di halaman Kelas (muncul bila ada siswa berstatus lulus) membuka daftar alumni dengan kotak cari nama, jumlah setoran, capaian terakhir Tahfidz dan BTQ, serta enam setoran terakhir.
- **v1.77** — Hapus siswa satu kelas: tombol “Hapus semua siswa…” di kartu kelas (halaman Kelas) menghapus semua siswa kelas itu beserta setoran dan nilainya; kelasnya tetap ada. Pengaman: konfirmasi, ketik kode kelas, cadangan otomatis di perangkat, tombol Urungkan. Pengaturan guru kelas tidak ikut terhapus. Penghapusan ikut tersinkron ke guru lain.
- **v1.76** — Orientasi layar di APK terkunci langsung saat aplikasi dibuka (tanpa ketukan pertama; perlu APK baru). Di HP, orientasi bawaan Potret selama belum dipilih di Pengaturan.
- **v1.75** — Ekspor leger + rapor Excel (Siswa › menu ⋯): sheet `ledger 30` + `Rapot 30` persis seperti berkas contoh; di Rapot pilih nama di kolom NAMA dan seluruh rapor berubah otomatis (siap cetak A4). Hanya juz yang sudah terisi yang dibuat (paket Juz 29–1 menjadi sheet `ledger N` / `Rapot N`).
- **v1.74** — Perbaikan orientasi: pilihan Potret/Lanskap kini diterapkan ulang saat aplikasi dibuka atau kembali ke depan (sebelumnya hanya saat tombol di Pengaturan diketuk); bila peramban menolak tanpa sentuhan, ketukan pertama menerapkannya.
- **v1.73** — Setoran Tahfidz: tombol − surat / + surat untuk pindah ke surat sebelumnya/berikutnya dalam juz terpilih.
- **v1.72** — Tahap 6a: Rekap › Semua kelas (ringkasan lintas kelas untuk koordinator/kepala madrasah; cetak landscape dan Excel).
- **v1.65** — Panduan singkat: teks "Pilih kelas & default" disesuaikan dengan halaman depan.
- **v1.64** — UI/UX Tahap 6 (QA akhir): 5 tema pada 360/412/768/1280 px tanpa gulir mendatar; paragraf Tampilan HP dan nomor versi di Panduan singkat kini ikut masuk lipatan. Seri perbaikan UI/UX v1.60–v1.64 selesai.
- **v1.63** — UI/UX Tahap 4: kartu di Pengaturan bisa dilipat (status tersimpan per perangkat); paragraf Panduan singkat yang bocor keluar lipatan dirapikan.
- **v1.62** — UI/UX Tahap 3: halaman depan menampilkan kelas berisi dulu (kelas kosong dilipat) dan kartu Pengingat cadangan di Dashboard lebih ringan.
- **v1.61** — UI/UX Tahap 2: di HP, filter kelompok Setoran satu baris yang bisa digeser dan tombol Simpan setoran selalu terlihat di atas bilah bawah.
- **v1.60** — UI/UX Tahap 1: chip tidak terpotong, tombol kecil jadi 44 px di HP, latar Angkasa lebih redup di HP, status simpan punya tooltip.
- **v1.59** — Perbaikan tampilan HP: tidak lagi tetap mengecil setelah memakai mode Desktop (viewport dihitung ulang).
- **v1.58** — Koordinator: sakelar Aktif/Nonaktif per perangkat (Pengaturan › Pilihan Koordinator tahfidz) agar guru kelas tidak masuk ke Koordinator; tombol Batalkan nilai di tab Sudah dinilai (nilai kembali seperti sebelumnya, siswa kembali ke antrean Menunggu).
- **v1.57** — Halaman depan (pilih kelas atau Koordinator, pilihan tersimpan per perangkat, logo = Beranda). Koordinator: kotak cari nama, saring per kelas dengan jumlah, fokus kembali ke kotak cari setelah menilai. Kartu Koordinator dan kartu kelas menampilkan jumlah yang menunggu. Kartu "Mode koordinator" di Pengaturan diganti "Halaman awal perangkat ini".
- **v1.56** — Halaman Koordinator Tahfidz: antrean otomatis lintas kelas dari centang "Harus setor ke koordinator tahfidz", input nilai surat/tahap dengan Urungkan, tab Sudah dinilai. Centang yang sama ditambahkan di Setoran Per kelompok. Mode koordinator di Pengaturan (per perangkat); menu muncul di bilah bawah.
- **v1.54** — Tema Dunia: gaya kertas-potong bertema wisata dan pendidikan, dengan palet teal, navy, koral, dan kuning. Kontras teks tetap memenuhi WCAG AA. Tombol tema ke-5 di header.
- **v1.37** — Pengaturan › Tampilan: mode Otomatis/HP/Desktop dan perbesar/perkecil tampilan (per perangkat).
- **v1.36** — Pindah kelas, salin guru/kelompok antarkelas, kenaikan kelas akhir tahun, sinkron pengaturan per kelas.
- **v1.35** — Multi-kelas 1A–6B: halaman Kelas (impor/tempel siswa per kelas, guru tahfidz per kelompok per kelas, peringatan tanda tangan). Data lama otomatis masuk Kelas 4A. Rencana tahap berikutnya: `docs/RENCANA-MULTIKELAS.md`.
- **v1.33** — Input Nilai: penanda "belum dinilai" (surat selesai di Setoran tanpa nilai) dengan filter dan penghitung, Mode cepat satu item per layar, tombol Urungkan setelah Isi massal/Salin, ringkasan kelas di mode Per kolom, header lengket, dan pembaruan satu baris tanpa render ulang.
- **v1.31** — perlindungan penyimpanan (`navigator.storage.persist`), status dan tombol di Pengaturan.
- **v1.30** — setoran minimal 3 ayat (+3), alasan tidak setor, catatan siswa, mode cepat, ringkasan, rekap harian.
- **v1.29** — Setoran per kelompok diurutkan otomatis dari yang terlama belum setor.
- **v1.24** — sinkronisasi antar guru lewat Firebase.
- **v1.27** — jembatan APK (Capacitor).

## Pengaman data (v1.98)
Untuk pemakaian banyak guru sekaligus: rem darurat penghapusan massal dari server, cadangan harian dan Sampah 30 hari di server (`btq-cadangan`), serta pemulihan yang hanya menambah data hilang (Pengaturan › Cadangan & sampah di server). Rincian dan langkah untuk pemilik database (Rules Firebase): `docs/RENCANA-DATA-AMAN.md` dan `docs/firebase-rules.json`.
