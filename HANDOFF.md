# HANDOFF — Aplikasi BTQ & Tahfidz (repo `sherlocomp-cyber/BTQ-dan-Tahfidz-Miku`)

Untuk Claude di akun lain: baca file ini sampai habis, lalu lanjutkan dari **Bagian 4 (Langkah berikutnya)**. Bekerja hemat kuota. Berhenti dan tulis ulang handoff ini sebelum kuota habis.

## 1. Konteks singkat
- Aplikasi web satu file `index.html` (JS murni, tanpa framework), dipakai **banyak guru kelas 1A–6B lewat GitHub Pages** (bukan APK): https://sherlocomp-cyber.github.io/BTQ-dan-Tahfidz-Miku/
- Data: IndexedDB di HP + sinkron ke Firebase Realtime Database `https://miku-btq-tahfidz-default-rtdb.asia-southeast1.firebasedatabase.app/btq` (tanpa login). Modul sinkron = `Cloud` di `index.html` (cari `const BASE=`): `lokal()`, `isi()`, `rekon()`, `merge3()`, `guardHapus()`, `dorong()`, `selisih()`, `buka()` (EventSource).
- Aturan kerja repo ada di catatan dalam `index.html` (cari `Catatan sesi`): edit lewat patch terarah (Python + assert jumlah kemunculan), naikkan `const VERSI` tiap rilis, jangan ubah skema IndexedDB, CSS baru di elemen `<style>` kedua tepat setelah `</style>` pertama, JS baru sebelum `const ALAB=['Tajwid'`.
- Alur rilis: cabang → PR lewat `gh api repos/sherlocomp-cyber/BTQ-dan-Tahfidz-Miku/pulls` (GraphQL `gh pr create` tidak bisa) → merge `gh api -X PUT .../pulls/<n>/merge` → workflow **Deploy Pages** otomatis (~1 menit).
- Bahasa ke pengguna: Indonesia, ringkas.

## 2. Yang SUDAH selesai dan sudah tayang (main)
| Versi | PR | Isi |
|---|---|---|
| v1.106 | #11 | Detektor siswa ganda tidak lagi memakai NIS/NISN pengisi (`-`, `0`). `gdIdSah` + `gdKembar` (nama sama, atau NIS/NISN asli sama DAN nama yang satu memuat yang lain). `gdNisan` membatalkan catatan gabung yang salah (`gdLepas`). Dialog: kelompok bernama beda tidak dicentang otomatis. |
| v1.107 | #12 | `Cloud.pulihGabung`: siswa yang salah tergabung dikembalikan otomatis (sekali per pemuatan, 15 dtk setelah tersambung). `cekVersi`: halaman web dipaksa muat ulang bila ada VERSI baru di server (tiap 5 menit / saat dibuka / saat online; layar penuh `#verBaru`). |
| v1.108 | #13 | `pulihGabung` juga membaca cadangan otomatis di HP (`snapHarian`, 7 hari) dan `sampahTunda`, karena server menolak jalur `btq-cadangan` (lihat 3.2). |

## 3. Yang SEDANG dikerjakan — v1.109, cabang `fix/data-aman-multiguru` (sudah di-push, BELUM PR/merge)
Permintaan pengguna: "Beberapa minggu ini banyak error, siswa double, nilai yang sudah diisi hilang. Aplikasi diakses banyak guru. Buat semua data aman tanpa menambah autentikasi Firebase. Kunci fitur berbahaya untuk admin, sandi sederhana `gurumiku`."

### 3.1 Akar masalah yang ditemukan
1. **Nilai hilang**: tiap simpan mengirim SELURUH blob `siswa/<id>/core`. Bila dua guru mengubah siswa yang sama, atau EventSource satu HP tertinggal/mati diam-diam, kiriman terakhir menimpa nilai guru lain. (Terbukti: uji v1.108 gagal di skenario ini.)
2. `merge3` memperlakukan array (mis. `tahap`) atomik → dua guru mengisi tahap berbeda, satu kalah.
3. Penghapusan siswa dari server (perangkat lama/kecelakaan) langsung diterapkan; perbedaan FORMAT JSON (bukan isi) membuat HP mengira dirinya mengubah siswa sehingga penghapusan resmi tidak diterapkan.
4. Fitur berbahaya (impor, hapus, gabung, pulihkan, naik kelas, tempel/salin kelas, reset) bisa dijalankan siapa saja → siswa dobel/hilang.

### 3.2 Yang sudah ditulis di v1.109 (semua di `index.html`)
- **Tulis bersyarat** `tulisAman(p,l)` di `Cloud`: untuk blob yang sudah ada di server (`siswa/*/core`, `kelas/*`, `set`): GET dengan `X-Firebase-ETag: true` → `merge3(base, lokal, server)` → PUT dengan `if-match`; 412 → ulang (maks 5). Bila ETag tidak terbaca (CORS) → `etagOk=false`, PUT biasa lalu **verifikasi**: baca ulang 0,35–0,8 dtk kemudian, gabung lagi bila tertimpa (maks 3). Hasil gabungan diterapkan ke HP via `terapLokal`.
- **Urutan kirim di `dorong`**: (1) PATCH `awal` = catatan `gabung/`/`hapus/` + semua penghapusan (null) + blob baru (atomik); (2) `tulisAman` untuk blob yang sudah ada, 4 paralel; (3) PATCH sisanya (setoran).
- **Catatan hapus** `S.set.hapus` ↔ server `hapus/<id>` (dicerminkan seperti `gabung/`): `catatHapus()` dipanggil di `dorong` dan `siram`. `guardHapus`: siswa yang hilang di server TANPA catatan hapus/gabung dan bukan kembaran → `tolak` → data HP dikirim balik (tanpa dialog). Perbandingan lokal-vs-dasar memakai `samaStr` (isi, bukan format).
- `merge3`: array primitif digabung per posisi; array objek digabung tanpa kehilangan isi.
- `jadwal()`: bila masih ada selisih yang belum terkirim, `touch()`.
- Rem darurat (`tanyaHapus`): guru biasa otomatis "pertahankan"; hanya admin yang bisa menerapkan penghapusan massal.
- **Mode admin** (sebelum `const ALAB=`): `ADMIN_H='f266aisnkb'` (hash cyrb53 dari `gurumiku`), `adminOn()`, `adminMasuk()`, `adminKeluar()`, status per tab (sessionStorage). Penjaga klik fase capture untuk `ADMIN_SEL` = `#dup,#gdBan,#imp,#impRk,#impBw,#cocokNis,#rs,#rst,#snapPulih,[data-cd],[data-ka="hapus"|"naik"|"implama"|"implxl"|"xls"|"salin"|"tempel"],[data-pa="h"],[data-a="h"]`. Kartu **Admin** (Masuk/Keluar) disisipkan di bawah judul Pengaturan (`VIEWS.setelan`). CSS `<style id="v1109">` menambah 🔒 pada tombol terkunci bila bukan admin.
- `VERSI='v1.109'`, README diperbarui.

### 3.3 Uji yang sudah LULUS
- `tests/tmulti.js` + `tests/mockfb.js` (server Firebase tiruan: SSE, PATCH, PUT if-match/412, ETag, `btq-cadangan`=401). 10 skenario: dua guru + koneksi live tertinggal, tahap berbeda, hapus tanpa catatan (1 dan 5 siswa) dikirim balik, sandi salah ditolak, `gurumiku` membuka admin, hapus admin + catatan atomik, HP lain menerima. **Lulus dengan ETag dan tanpa ETag (NOETAG=1), diulang 2×, tanpa galat JS.** Versi lama v1.108 gagal di 5 skenario pertama.
- Cara jalan: `cd tests && NODE_PATH=$(npm root -g) node tmulti.js ../index.html` (Playwright + Chromium sudah ada di lingkungan cloud). `NOETAG=1` untuk mode tanpa ETag.

## 4. Langkah berikutnya (urut, jangan dilompati)
1. **Clone & cek cabang**: `git clone --depth 1 -b fix/data-aman-multiguru https://github.com/sherlocomp-cyber/btq-dan-tahfidz-miku`; `node --check` skrip utama (ekstrak `<script>` yang memuat `const VERSI`); jalankan `tests/tmulti.js` (dua mode). Harus SEMUA LULUS.
2. **Cek tampilan (belum dilakukan, terputus di sini)**: Playwright 390 px: buka Pengaturan (`go('setelan')`) → kartu Admin di bawah judul; halaman Siswa → menu ⋯ (`#mnuB`) → tombol bertanda 🔒; klik `#dup` dengan prompt dibatalkan → dialog gabung TIDAK terbuka; dengan sandi `gurumiku` → terbuka. Periksa tidak ada overflow/galat.
3. **Cek tombol hapus siswa tunggal**: `[data-a="h"]` ada di dalam `<dialog>` form; pastikan penjaga capture memblokirnya (dialog bisa tertutup karena `method=dialog` — bila tertutup tanpa menghapus, itu dapat diterima).
4. Tambah catatan sesi di `index.html` (sebelum `- Catatan sesi 61:`) dan kalimat panduan singkat tentang Admin (cari teks `<b>Siswa ganda</b>`); tambahkan juga `docs/RENCANA-DATA-AMAN.md` bagian v1.109.
5. Commit, PR, merge, tunggu **Deploy Pages** sukses. Semua guru v1.107+ otomatis dimuat ulang (cekVersi).
6. Laporkan ke pengguna (Indonesia, ringkas) + yang perlu mereka lakukan (Bagian 5).

### Rekomendasi sesudahnya (tanyakan pengguna dulu)
- Uji di Firebase ASLI apakah browser bisa membaca header `ETag` (buka konsol di halaman Pages: `fetch(BASE+'/set.json',{headers:{'X-Firebase-ETag':'true'}}).then(r=>console.log(r.headers.get('ETag')))`). Bila null → jalur verifikasi yang dipakai (tetap aman, tetapi ada celah kecil bila dua guru menulis siswa sama di milidetik yang sama).
- Pertimbangkan menyimpan nilai per-field di server (mis. `siswa/<id>/nilai/<kunci>`) agar tidak ada blob besar — perubahan skema server, perlu migrasi; hanya bila masalah masih muncul.
- Tombol "Tambah siswa" satu per satu sengaja TIDAK dikunci (cek nama ganda sudah ada di `cek()`).

## 5. Yang harus dilakukan pengguna (tidak bisa dari kode)
1. **Rules Firebase**: jalur `btq-cadangan` DITOLAK di server asli (tangkapan layar: "Gagal memuat dari server … Rules Firebase belum mengizinkan jalur btq-cadangan"). Akibatnya cadangan harian server dan Sampah tidak pernah tersimpan. Firebase Console › Realtime Database › Rules → tambahkan bagian `btq-cadangan` dari `docs/firebase-rules.json` di samping bagian `btq` yang sudah ada → Publish.
2. Siswa yang hilang karena salah gabung (contoh: **Abid kelas 4B**, **Tiara kelas 3B**): buka aplikasi v1.108+ di HP guru kelas itu dengan internet menyala, tunggu ±30 detik → pesan "… siswa … dikembalikan". Cadangan di HP hanya 7 hari (sejak sekitar 30 Nov). **Belum dikonfirmasi pengguna apakah Abid/Tiara sudah kembali — tanyakan.**
3. Sesudah v1.109 tayang: admin masuk lewat Pengaturan › Admin › Masuk admin, sandi `gurumiku`.

## 6. Catatan lingkungan
- Dari container cloud, host Firebase diblokir proxy (403) dan WebFetch tidak boleh membuka alamat itu → data asli tidak bisa dibaca; semua uji memakai server tiruan.
- Stop hook meminta cabang di-push dengan upstream: pakai `git -c push.negotiate=true push -u origin <cabang>`.
