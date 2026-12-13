# CLAUDE.md — panduan kerja untuk Claude di repo ini

Aplikasi web **BTQ & Tahfidz — Leger & Rapor** (JS murni, PWA, bisa dibungkus APK lewat Capacitor), dipakai banyak guru
madrasah (kelas 1A–6B) lewat GitHub Pages. Data: IndexedDB di perangkat + sinkron Firebase Realtime Database (tanpa login).
Bahasa ke pengguna: **Indonesia, ringkas**. Pengguna bukan programmer: jelaskan hasil, bukan proses.

## Mulai di sini (baca berurutan, jangan buka berkas besar)
1. Berkas ini → 2. `docs/PETA-KODE.md` (daftar berkas + fungsi, dibuat otomatis) → 3. `grep -rn "namaFungsi" src/` → buka **hanya** berkas yang relevan.
`index.html` (±950 KB) adalah **hasil susunan**; jangan dibaca/diedit langsung. Data besar (font, logo, `XL_TPL`, `REKAP_BAWAAN`, ikon) ada di berkas bertanda **DATA BESAR** di peta: jangan dicetak ke layar (`head -c 200` saja).

## Struktur
```
src/index.html        kerangka halaman; penanda {{sisip jalur}} diganti isi berkas/folder
src/app/NNN-*.js      seluruh JS aplikasi, urut nama = urut di halaman; SATU lingkup global (tanpa import/export)
src/css/01-dasar/     CSS dasar (+ bagian rapor terlindungi); src/css/NN-*.css = lapisan override berurutan
src/css/90-tambahan.css  tempat CSS fitur baru (dimuat paling akhir)
src/shim/ src/pwa/    jembatan native APK; pembuat manifest PWA
tools/                build.js · cek.js · peta.js · sidik.js · pecah.js
tests/                run-semua.js · tsmoke.js · tmulti.js · tlintas.js · mockfb.js (Firebase tiruan)
docs/                 PETA-KODE.md (otomatis) · DEBUG.md · RENCANA-*.md · arsip/ (instruksi & handoff lama)
index.html            HASIL build — tetap di-commit (GitHub Pages dan APK memakainya)
```

## Alur kerja setiap perubahan
1. Cari tempatnya: peta → `grep -rn`. Edit **berkas kecil di `src/`** (patch terarah, jangan tulis ulang berkas besar).
2. `npm run build` (menulis `index.html`). Berkas baru/diganti nama → `npm run peta`.
3. `npm run cek` (±1 dtk): susunan, sintaks seluruh JS, `</script`, bagian terlindungi, peta. Lalu `npm test` (±1 menit, butuh Playwright; lihat `tests/pw.js`).
4. Naikkan `const VERSI` di `src/app/010-awal.js`, ubah "Versi saat ini" di `README.md` (cek.js memperingatkan bila beda), dan tambah baris riwayat di README. Fitur baru → perbarui Panduan singkat di Pengaturan.
5. Commit **`src/` + `index.html` + `docs/PETA-KODE.md` bersama-sama**. Cabang → PR → merge ke `main` → workflow *Deploy Pages* (~1 menit). `.github/workflows/cek.yml` menolak bila `index.html` tak sesuai `src/`.
6. Jika ternyata `index.html` diedit langsung (mis. sesi lama): `node tools/pecah.js --timpa` lalu `npm run cek`.

Tanpa akses push (mis. sesi chat): serahkan berkas yang berubah + ringkas langkah unggahnya; jangan menyerahkan hanya `index.html` bila `src/` ikut berubah.

## Aturan emas (melanggar = data/rapor guru rusak)
- **Bagian terlindungi** (cetak rapor Juz 30): `src/app/190-data-rp.js`, `200-data-logo-def.js`, `210-…-lanjutan.js` dan `src/css/01-dasar/080-rapor-*.css`. Jangan diubah/disisipi. Dijaga `tools/sidik.js` (baku di `tools/sidik-baku.json`). Hanya bila pengguna **eksplisit** mengizinkan: ubah, lalu `node tools/sidik.js --catat` dan tulis alasannya di commit. Nama baru jangan memuat `rval`/`RP` persis; pakai awalan lain (mis. `rvalJ`).
- **Skema IndexedDB tetap versi 1** (`btq-tahfidz`: store `kv`, `siswa`). Field baru cukup ditambah pada objek siswa/pengaturan. Data lama dan cadangan JSON lama harus tetap terbuka: migrasi **diam-diam dan idempoten** (dua kali jalan = hasil sama), dipanggil di boot, restore, impor.
- **Satu lingkup global**: nama `const/let/function` yang bentrok = `SyntaxError` (aplikasi mati total) atau fungsi lama tertimpa diam-diam. Cek dengan `grep -rn "function namaBaru\|const namaBaru" src/app` sebelum memakai nama; `npm run cek` melaporkan fungsi ganda.
- Dilarang `</script` di dalam JS (tulis `<\/script`). Tanpa dependensi/pustaka baru; SheetJS hanya lewat `loadX()` (di APK sudah terpasang lokal).
- **Mobile-first**: lebar 360 px nyaman, tombol ≥44 px, ikuti kelas yang ada (`.card .btn .seg .chip .sm`), tema terang/biru/gelap/Angkasa/Dunia. Jangan buat gulir mendatar di halaman.
- Perubahan yang menyentuh **sinkron Firebase / hapus / gabung siswa** (`610-…firebase`, `520-…gabungkan`, `630-…cadangan`): wajib jalankan `tmulti` dan `tlintas`; data banyak guru bisa hilang. Jangan melonggarkan pengaman (rem darurat, Sampah 30 hari, mode admin).
- **Jangan memasukkan data siswa asli** (nama, NIS/NISN, Excel, cadangan JSON) ke repo/dokumen/tes. Repo ini publik. Jangan menulis kata sandi/kunci apa pun di dokumen.
- Hal yang tak bisa diuji otomatis (cetak kertas/PDF, ukuran font printer, APK di HP) → tulis jelas **"perlu dicek manual oleh pengguna"**.

## Mencari fitur → berkas
Siswa & kelas: `060`,`070`,`080`,`090–110`,`120` · Input nilai: `150`, Juz 29–1 `250`, Ujian Tahfidz `230`, Tasmi `510` · Setoran: `160`,`170`,`260`,`310`,`330`,`350`,`450`,`470`, per kelompok `620` · Koordinator: `370` ·
Rapor: Juz 30 `190–210` (🔒), Juz 29–1 `220`, HP penuh `380` · Rekap: `270`,`320`,`400` · Ekspor Excel: `420`,`440` · Dasbor: `560` ·
Cadangan/pulihkan: `570`,`630` · Impor Rekap Nilai: `580–600` · Firebase (`Cloud`): `610` · Gabung ganda: `520` · Cek versi web: `540` · Mode admin: `550` · Boot: `640` ·
Tampilan/orientasi/tema/bantuan: `050`,`130`,`140`,`410`,`480`,`490`,`500`. (Nomor = awalan nama berkas di `src/app/`.)

## Debug cepat
Lihat `docs/DEBUG.md`: menjalankan aplikasi tanpa jaringan di Chromium, menangkap galat JS, memeriksa `S`/IndexedDB, Firebase tiruan, dan "gejala → berkas yang dicurigai".

## Yang masih menunggu pengguna
`HANDOFF.md` (sisa tindakan pengguna: Rules Firebase `btq-cadangan`, konfirmasi siswa ganda). Jangan menghapus berkas itu sebelum pengguna mengonfirmasi.
Riwayat keputusan lama (instruksi tahap 1–16, sidik jari lama) ada di `docs/arsip/` dan `docs/RENCANA-*.md`: hanya untuk rujukan, bukan aturan kerja saat ini.
