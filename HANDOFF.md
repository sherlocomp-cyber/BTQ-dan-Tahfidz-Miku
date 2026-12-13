# HANDOFF — Aplikasi BTQ & Tahfidz (repo `sherlocomp-cyber/BTQ-dan-Tahfidz-Miku`)

> **Catatan (struktur repo baru):** kode kini dikerjakan di `src/` dan disusun ke `index.html` (`npm run build`). Alur kerja, aturan, dan peta kode: lihat `CLAUDE.md`. Instruksi "ekstrak blok dari index.html" dan `fingerprint.py`/`golden.py` di bawah sudah digantikan oleh `tools/sidik.js`; arsip lama di `docs/arsip/`. Versi di bagian 2 tertinggal: versi sebenarnya = `const VERSI` di `src/app/010-awal.js`.

**Cara melanjutkan di akun Claude lain:** pengguna cukup menulis *"lanjutkan handoff repo btq tahfidz"*. Baca file ini sampai habis, lanjutkan dari **Bagian 4**. Hemat kuota. **Setiap perbaikan baru WAJIB dicatat di Bagian 2/3 file ini lalu di-commit/push sebelum lanjut.** Bila kuota hampir habis, tulis ulang bagian 3–4 dulu.
**Hapus file ini HANYA bila semua item Bagian 4 selesai dan sudah divalidasi pengguna** (lihat Bagian 7).

## 1. Konteks singkat
- Aplikasi web satu file `index.html` (JS murni), dipakai banyak guru kelas 1A–6B lewat GitHub Pages: https://sherlocomp-cyber.github.io/BTQ-dan-Tahfidz-Miku/
- Data: IndexedDB di HP + sinkron ke Firebase Realtime Database `https://miku-btq-tahfidz-default-rtdb.asia-southeast1.firebasedatabase.app/btq` (tanpa login). Modul `Cloud` (cari `const BASE=`): `lokal()`, `isi()`, `rekon()`, `merge3()`, `guardHapus()`, `dorong()`, `tulisAman()`, `selisih()`, `buka()`.
- Aturan repo (lihat `Catatan sesi` di `index.html`): patch terarah (Python + assert jumlah kemunculan), naikkan `const VERSI` tiap rilis, jangan ubah skema IndexedDB, CSS baru di `<style>` kedua, JS baru sebelum `const ALAB=['Tajwid'`.
- Rilis: cabang → PR via `gh api repos/sherlocomp-cyber/BTQ-dan-Tahfidz-Miku/pulls` (`gh pr create` tidak bisa) → merge `gh api -X PUT .../pulls/<n>/merge` → workflow **Deploy Pages** (~1 menit).
- Bahasa ke pengguna: Indonesia, ringkas.

## 2. Sudah tayang di main
v1.106 (#11) detektor ganda tanpa NIS pengisi · v1.107 (#12) pulihGabung + cekVersi · v1.108 (#13) pulihGabung baca cadangan HP.

v1.109 (#14) dan v1.110 (#15) sudah tayang di main. v1.111: diagnostik kirim, Pengaturan › Penyimpanan bersama menampilkan tahap dan pesan galat bila 'Belum terkirim' terus (kasus: gabung siswa ganda terkirim tahap 1, tahap 2 tulisAman diduga gagal di Firebase asli; lihat pesannya).
v1.113: BUG v1.110 diperbaiki: pulihGabung/pulihTerap (jalan tiap aplikasi dibuka) mengembalikan siswa yang digabung LINTAS KELAS karena cek kembaran hanya gdKembar (satu kelas); kini juga gdKembarLintas. Uji regresi di tests/tlintas.js. Setelah rilis, guru perlu menggabung ulang kelompok BEDA KELAS sekali lagi.

## 3. (riwayat) Cabang `fix/data-aman-multiguru`, sudah di main
- **v1.109**: tulis bersyarat `tulisAman` (ETag/verifikasi), catatan hapus `hapus/<id>`, `merge3` array, rem darurat hanya admin, **mode admin** (sandi `gurumiku`, hash `ADMIN_H`, penjaga klik `ADMIN_SEL`, kartu di Pengaturan).
- **v1.110** (sesi ini): (a) **ganda beda kelas** (4A/4B): `gdKembarLintas`, `gdCariLintas`, `gdSemua`; utama = data terbanyak (`gdSkor`), kelas utama dipertahankan; auto-centang hanya bila nama identik & satu tingkat; `gdNisan` tidak membatalkan gabung lintas kelas. (b) **pemulihan nilai hilang**: `snSumber` + `cadanganGabungSiswa`, `snCari` lebih ketat (id → NIS/NISN asli+nama → nama bila kelas sama/satu-satunya), dialog menyebut nama siswa. (c) panduan Mode admin di bantuan. 
- **Uji lulus**: `tests/tmulti.js` (10 skenario, ETag dan `NOETAG=1`), `tests/tlintas.js` (11 skenario). Jalan: `cd tests && NODE_PATH=$(npm root -g) node tlintas.js ../index.html`.

## 4. Langkah berikutnya (urut)
1. Dapatkan cabang ini ter-push (sesi sebelumnya tidak punya kredensial push; bila patch ada di `btq-v1.110.patch`, terapkan `git am`). Jalankan `node --check` + kedua tes → harus SEMUA LULUS.
2. **Tampilan 390 px**: SELESAI & lulus (sesi 62): banner ganda, dialog 'BEDA KELAS', 🔒 di menu ⋯, kartu Admin, tanpa overflow/galat.
3. **Hapus siswa tunggal** (`[data-a="h"]`): SELESAI & lulus: sandi dibatalkan → siswa tetap ada; sandi benar → terhapus.
4. (SATU-SATUNYA yang tersisa untuk kode) Push cabang, PR, merge, tunggu Deploy Pages sukses; guru v1.107+ dimuat ulang otomatis.
5. Laporkan ke pengguna + Bagian 5.
6. Rekomendasi (tanya pengguna): cek apakah browser bisa membaca `ETag` di Firebase asli; pertimbangkan nilai per-field di server bila nilai hilang masih muncul.

## 5. Yang harus dilakukan pengguna
1. **Rules Firebase**: jalur `btq-cadangan` ditolak server → cadangan harian server dan Sampah tidak tersimpan. Tambahkan bagian `btq-cadangan` dari `docs/firebase-rules.json` ke Rules → Publish. **Belum dikonfirmasi.**
2. Abid 4B: sudah kembali (dikonfirmasi). Tiara 3B: belum dikonfirmasi.
3. Setelah rilis: admin → Pengaturan › Admin › Masuk admin (`gurumiku`) → Gabungkan siswa ganda (kelompok BEDA KELAS) → di Pengaturan, "Pulihkan dari cadangan otomatis" di tiap HP guru untuk mencari nilai yang hilang (cadangan HP hanya 7 hari).

## 6. Catatan lingkungan
- Container cloud: host Firebase diblokir (403); semua uji memakai `tests/mockfb.js`. Mock menyisakan `{}` setelah PATCH null; periksa `.../core`, bukan node induk.
- Push: `git -c push.negotiate=true push -u origin <cabang>`.

## 7. Aturan penghapusan handoff
Hapus `HANDOFF.md` (commit `Hapus HANDOFF.md: semua selesai & tervalidasi`) hanya bila: v1.110+ sudah di main & Deploy Pages sukses, Bagian 4 tuntas, dan pengguna mengonfirmasi tidak ada lagi siswa ganda/nilai hilang. Sebelum itu, jangan dihapus.
