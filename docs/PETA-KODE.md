# Peta kode (dibuat otomatis — jangan diedit tangan)

Dibuat oleh `node tools/peta.js` dari isi `src/`. Jalankan ulang setelah menambah/memindah/menamai berkas.
Urutan berkas di folder = urutan di `index.html` (nama berawalan angka; sisipkan `015-…` di antara `010` dan `020`).
Semua berkas `src/app/` berbagi **satu lingkup global** (satu `<script>`): tidak ada import/export.

Versi aplikasi saat peta dibuat: **v1.122**

## JavaScript aplikasi — `src/app/`

| Berkas | Ukuran | Isi |
|---|---|---|
| `app/010-awal.js` | 0.0 KB | `VERSI` |
| `app/020-data-indexeddb-stores-kv-pengaturan.js` | 1.8 KB | _DATA: IndexedDB (stores: kv = pengaturan, siswa)_ — `DB` `DEFAULT` `FIELDS` |
| `app/030-otomatis-semester-tahun-pelajaran.js` | 1.1 KB | _OTOMATIS: semester, tahun pelajaran, tanggal rapor (mengikuti tanggal hari ini)_ — `AUTO_K` `isoHari` `tglParse` `autoSet` |
| `app/040-state.js` | 0.1 KB | _STATE_ — `S` |
| `app/050-ui.js` | 25.3 KB | _UI_ — `$` `IC` `TAMPIL` `NAV_INTI` `PAGES` `buildNav` `go` `TEMA_OK` `theme` …(+8) |
| `app/060-siswa-crud-tempel-impor-excel.js` | 0.8 KB | _SISWA: CRUD, tempel, impor Excel_ — `newId` `ALIAS_NAMA` `nm` `blank` `cmpNama` `persist` |
| `app/070-v1-34-multi-kelas-1a-6b-s-siswa-semua.js` | 16.4 KB | _v1.34: MULTI-KELAS (1A–6B). S.siswa = semua siswa; S.ks = siswa kelas aktif; pengaturan per kelas di S.set.kls_ — `KLS_ALL` `KLS_R` `klsOk` `klsBawaan` `kelasSimpan` `kelasMuat` `ksBuat` `klsTerap` `klsPerlu` …(+21) |
| `app/080-v1-35-halaman-kelas-12-kartu-1a-6b.js` | 7.2 KB | _v1.35: halaman KELAS (12 kartu 1A–6B), impor/tambah siswa per kelas, guru per kelompok per kelas_ — `klsData` `klsGuruT` `klsJml` `klsKartu` `kelasNaik` `kelasHapus` |
| `app/090-v1-79-impor-data-kelas-lama-file-json.js` | 4.0 KB | _v1.79: IMPOR DATA KELAS LAMA. File .json (app 'btq-tahfidz-kelas-lama') disusun di luar aplikasi dari leger ta_ — `klIsi` `klKunci` `klRencana` `klImpor` `klProses` |
| `app/100-v1-82-impor-template-leger-kelas-lama.js` | 4.7 KB | _v1.82: IMPOR TEMPLATE LEGER KELAS LAMA (.xlsx). Template dibuat di luar aplikasi: baris 4 tersembunyi memuat k_ — `KL_N` `klXlsxBaca` `klXlsx` |
| `app/110-v1-78-halaman-alumni-hanya-baca-siswa.js` | 4.7 KB | _v1.78: HALAMAN ALUMNI (hanya baca): siswa berstatus LULUS (hasil Kenaikan kelas dari kelas 6). Dibuka dari hal_ — `ALM` `almSar` `almBaris` `almIsi` `bindAlumni` `bindKelas` |
| `app/120-v1-38-layar-pilih-kelas-kelas-default.js` | 7.0 KB | _v1.38: LAYAR PILIH KELAS, KELAS DEFAULT PER PERANGKAT (localStorage, tidak disinkron), ATUR PEMBAGIAN A/B_ — `kdGet` `kdSet` `gerbangTutup` `gerbangPilih` `gerbangKoor` `gerbangBuka` `kdKartu` `AB` `abTingkat` …(+4) |
| `app/130-v1-41-orientasi-layar-otomatis-potret.js` | 2.1 KB | _v1.41: ORIENTASI LAYAR: Otomatis/Potret/Lanskap (per perangkat, ikut btqTampil). Screen Orientation API:_ — `ORI_MSG` `oriHP` `oriNote` `oriTerap` |
| `app/140-v1-37-tampilan-mode-otomatis-hp-desktop.js` | 3.7 KB | _v1.37: TAMPILAN: mode Otomatis/HP/Desktop + perbesar/perkecil (per perangkat, disimpan di localStorage)_ — `TP_MQ` `tampilMq` `tampilTerap` `tampilSet` `tampilMuat` |
| `app/150-input-nilai-per-siswa-geser-per-kolom.js` | 20.2 KB | _INPUT NILAI: per siswa (geser) & per kolom_ — `SURAT` `SO` `rng` `TABS` `ITEMS` `pcText` `val` `put` `sv` …(+34) |
| `app/160-setoran-harian-tahfidz-btq-otomatis-ke.js` | 3.3 KB | _SETORAN HARIAN (tahfidz & BTQ) -> otomatis ke Pencapaian rapor_ — `NS` `SN` `JS` `juzSurat` `TGT` `kelasNo` `smtNo` `targetNow` |
| `app/170-v1-18-target-juz-30-otomatis-dropdown.js` | 19.3 KB | _v1.18: target Juz 30 otomatis/dropdown, guru per kelompok tahfidz, pencapaian Juz 29-1_ — `targetTeks` `targetOto` `guruRapor` `guruDaftar` `kontrolGuru` `kontrolTarget` `pcBtqSetoran` `tahProg` `autoSt` …(+13) |
| `app/180-rapor-render-persis-tata-letak-excel.js` | 0.1 KB | _RAPOR: render persis tata letak Excel (data tata letak = RP)_ |
| `app/190-data-rp.js` | 7.5 KB | 🔒 **TERLINDUNGI** (cetak rapor Juz 30). **DATA BESAR — jangan dibuka/dicetak** (`grep -c`/`head -c 200` saja) |
| `app/200-data-logo-def.js` | 32.7 KB | 🔒 **TERLINDUNGI** (cetak rapor Juz 30). **DATA BESAR — jangan dibuka/dicetak** (`grep -c`/`head -c 200` saja) |
| `app/210-rapor-render-persis-tata-letak-excel-lanjutan.js` | 2.7 KB | 🔒 **TERLINDUNGI** (cetak rapor Juz 30). `rval` `raporHTML` `fitText` `cetak` |
| `app/220-v1-8-rapor-juz-29-1.js` | 12.3 KB | _v1.8: RAPOR JUZ 29-1_ — `raporJuzHTML` `rapJ` `nsTerisi` `juzTerisi` `juz30Terisi` `kurangBC` `cetakTerisi` `cetakKlp` `klpCetakHTML` …(+2) |
| `app/230-v1-89-ujian-tahfidz-semester-rapor.js` | 13.2 KB | _v1.89: UJIAN TAHFIDZ SEMESTER (rapor Bagian B + input bergaya form) =====_ — `UJ_MAX` `UJ_SKALA` `UJ_NOTE` `ujNum` `ujFmt` `ujPos` `ujStatus` `ujMel` `ujVal` …(+21) |
| `app/240-v1-6-migrasi-kontrol-tanggal-semester.js` | 1.2 KB | _v1.6: MIGRASI + KONTROL TANGGAL/SEMESTER/TAHUN (idempoten)_ — `migrasi` `kontrolTgl` |
| `app/250-v1-7-input-nilai-juz-29-1.js` | 2.5 KB | _v1.7: INPUT NILAI JUZ 29-1_ — `PKT` `rjGet` `ob` `tahapJuz` `rngTeks` `itemsJuz` `BTQ_K` `btqLama` `btqNilai` …(+1) |
| `app/260-v1-9-urutan-otomatis-setoran.js` | 1.7 KB | _v1.9: URUTAN OTOMATIS SETORAN_ — `sdHari` `KL_OPSI` `KC_T` `KC_B` `ketGab` `mdr` `urutSetor` `nextSt` |
| `app/270-v1-10-rekap-bulanan-btq-tahfidz.js` | 7.9 KB | _v1.10: REKAP BULANAN BTQ/TAHFIDZ_ — `REK` `rekYm` `rekLab` `rekLabS` `rekRange` `rekTp` `rekOpsi` `rekPos` `rekTg` …(+9) |
| `app/280-v1-11-pencarian-kelengkapan-cetak.js` | 4.0 KB | _v1.11: PENCARIAN, KELENGKAPAN CETAK, SETORAN TERTUNDA, PENGINGAT CADANGAN_ — `CARI` `cariCocok` `cariFilter` `cariLompat` `pasangCari` `selHari` `belumSetor` `kartuSetor` `kartuCad` …(+1) |
| `app/290-v1-12-kelompok-tahfidz-btq-satu-kelas-2.js` | 6.6 KB | _v1.12: KELOMPOK TAHFIDZ & BTQ (satu kelas = 2 kelompok tahfidz + 2 kelompok BTQ)_ — `KJ` `klpOpen` `klpAda` `klpNamaOf` `klpIkut` `sisKlp` `klpHitung` `migrasiKlp` `klpBadge` …(+7) |
| `app/300-v1-23-nis-nisn-resmi-dari-rapor-digital.js` | 2.3 KB | _v1.23: NIS/NISN resmi dari Rapor_Digital_Madrasah.xlsx; cocokkan nama (huruf besar, ejaan resmi) dan isi NIS/N_ — `NIS_RESMI` `cocokNis` |
| `app/310-v1-13-nilai-surat-di-halaman-setoran-a.js` | 1.4 KB | _v1.13: NILAI SURAT DI HALAMAN SETORAN (A, A-, B, C, –)_ — `nilaiAmbil` `nilaiSimpan` `fldNilai` `nilaiTerap` |
| `app/320-v1-14-rekap-bulan-format-tabel-no-nama.js` | 10.4 KB | _v1.14: REKAP BULAN FORMAT TABEL (No, Nama, Hafalan Awal Bulan, Tgl Awal, Hafalan Saat Ini, Tgl Terbaru, Status_ — `RT` `bulanSmt` `kodeKelas` `rtOpsi` `rtTarget` `rtPos` `rtHead` `rtHitung` `rtData` …(+11) |
| `app/330-v1-15-isian-tahap-di-setoran-tahfidz.js` | 1.5 KB | _v1.15: ISIAN TAHAP DI SETORAN TAHFIDZ (Tahap I–V, selesai, nilai tahap)_ — `TH_L` `tmSeg` `fldTahap` |
| `app/340-v1-31-perlindungan-penyimpanan.js` | 2.8 KB | _v1.31: PERLINDUNGAN PENYIMPANAN (navigator.storage.persist) =====_ — `PS` `psCek` `psMinta` `psBoot` `psTampil` |
| `app/350-v1-46-setoran-satu-per-satu-urungkan.js` | 2.1 KB | _v1.46: Setoran satu per satu - Urungkan setelah Simpan + Tidak setor (alasan)_ — `stAda` `ALASAN_ST` `stSnap` `stUrung` `stSetAl` `stAlasanUI` `stAlasan` |
| `app/360-v1-55-tombol-kembali-judul-aria-halaman.js` | 2.7 KB | _v1.55: tombol Kembali, judul/aria halaman, toast, fokus tetap setelah render, simpan saat ditutup, kartu targe_ — `JUDUL0` |
| `app/370-v1-56-koordinator-tahfidz.js` | 12.4 KB | _v1.56: KOORDINATOR TAHFIDZ =====_ — `KOR` `korAktif` `korOk` `korOkSet` `korKartu` `korPasang` `korNilaiOk` `korGuru` `korAntrean` …(+17) |
| `app/380-v1-69-rapor-di-hp-lihat-penuh-lapisan.js` | 1.7 KB | _v1.69: Rapor di HP: "Lihat penuh" (lapisan layar penuh, bisa digulir dan diperbesar; tidak menyentuh rapor/cet_ — `rpFullTutup` `rpFull` |
| `app/390-v1-71-tombol-tema-di-header-hp-berputar.js` | 0.5 KB | _v1.71: tombol tema di header HP berputar satu-satu; sebut nama tema yang dipilih (tidak menyentuh data)_ |
| `app/400-v1-72-rekap-semua-kelas-tahap-6a-untuk.js` | 6.3 KB | _v1.72: REKAP SEMUA KELAS (Tahap 6a, untuk koordinator / kepala madrasah) =====_ — `LK` `LK_H` `lkOpsi` `lkGuru` `lkData` `lkJudul` `lkSel` `lkBaris` `viewRekapLk` …(+4) |
| `app/410-v1-74-orientasi-diterapkan-ulang-saat.js` | 1.1 KB | _v1.74: ORIENTASI diterapkan ulang saat aplikasi dibuka / kembali ke depan =====_ — `ORI_ARM` `oriPasang` `oriBuka` |
| `app/420-v1-75-ekspor-leger-rapor-excel-xlsx.js` | 0.6 KB | _v1.75: EKSPOR LEGER + RAPOR (Excel .xlsx): sheet "ledger N" dan "Rapot N" persis seperti berkas contoh penggun_ |
| `app/430-data-xl-tpl.js` | 66.3 KB | **DATA BESAR — jangan dibuka/dicetak** (`grep -c`/`head -c 200` saja) |
| `app/440-v1-75-ekspor-leger-rapor-excel-xlsx-lanjutan.js` | 15.8 KB | `xlN2C` `xlSheet` `xlAda30` `xlAdaP` `xlLedger` `xlRapot` `XL_CRC` `xlCrc` `xlZip` …(+3) |
| `app/450-v1-83-tahap-dinilai-per-surat-oleh.js` | 5.0 KB | _v1.83: Tahap dinilai per surat oleh koordinator. Nilai tiap surat langsung masuk s.surat (nilai surat di rapor_ — `TH_SR` `thIdx` `thRata` `thKunci` `thSampai` `TH_OTO` `thHitung` `thBersih` `thLengkap` …(+3) |
| `app/460-v1-84-ui-ux-tahap-1-kelas-dipindah-dari.js` | 0.7 KB | _v1.84 (UI/UX Tahap 1): Kelas dipindah dari header ke Pengaturan (kartu di atas). Tautan umum: elemen ber-atrib_ |
| `app/470-v1-85-ui-ux-tahap-2-layar-setoran-lebih.js` | 2.7 KB | _v1.85 (UI/UX Tahap 2): layar Setoran lebih ringan. Satu pilihan "Setelah setoran ini" menggantikan dua centang_ — `stHk` `stLain` |
| `app/480-v1-86-ui-ux-tahap-3-bantuan-kontekstual.js` | 2.9 KB | _v1.86 (UI/UX Tahap 3): bantuan kontekstual per halaman. Tombol ? di samping judul membuka 2-3 kalimat; status _ — `HELP` `HLP_BUKA` `helpPasang` |
| `app/490-v1-87-ui-ux-tahap-4-status-simpan-jadi.js` | 2.0 KB | _v1.87 (UI/UX Tahap 4): status simpan jadi dua keadaan yang jelas. Lencana header menampilkan "Tersinkron HH.MM_ |
| `app/500-v1-88-ui-ux-tahap-5-di-hp-480-px-tombol.js` | 2.3 KB | _v1.88 (UI/UX Tahap 5): di HP (<=480 px) tombol tema aktif membuka daftar bernama (menggantikan pemutar yang be_ |
| `app/510-v1-102-penilaian-tasmi-input-nilai.js` | 13.6 KB | _v1.102: PENILAIAN TASMI (Input Nilai › Tasmi). Nilai Tajwid 1–25, Makhroj 1–25, Kelancaran 25–50 per bagian/su_ — `TSM_J` `TSM_C` `TSM_JUDUL` `TSM_MIME` `TSM` `tsmGrade` `tsmFmt` `tsmN` `tsmBaru` …(+13) |
| `app/520-v1-103-gabungkan-siswa-ganda-nama-sama.js` | 12.8 KB | _v1.103 GABUNGKAN SISWA GANDA (nama sama atau NIS/NISN sama dalam satu kelas)._ — `GD_ID` `gdKos` `gdKlon` `gdKunci` `gdIdSah` `gdKembar` `gdSkor` `gdCari` `gdKembarLintas` …(+9) |
| `app/530-ekspor-leger-format-sama-dengan-sheet.js` | 0.1 KB | _EKSPOR LEGER (format sama dengan sheet 'ledger 30', bisa diimpor ulang)_ |
| `app/540-v1-107-paksa-muat-ulang-bila-ada-versi.js` | 3.2 KB | _v1.107 PAKSA MUAT ULANG BILA ADA VERSI BARU (hanya halaman web, bukan APK)._ — `VER_N` `verLebih` `verWeb` `verSedang` `verTutup` `verMuat` `cekVersi` |
| `app/550-v1-109-mode-admin-tanpa-firebase-auth.js` | 6.5 KB | _v1.109 MODE ADMIN (tanpa Firebase Auth). Fitur yang bisa merusak data SEMUA guru hanya bisa dibuka dengan kata_ — `ADMIN_H` `adminHash` `ADM_MEM` `adminOn` `adminMasuk` `adminKeluar` `ADMIN_SEL` `isiRapor` `_renderIsi` …(+2) |
| `app/560-dashboard-analitik-svg-manual-tanpa.js` | 7.1 KB | _DASHBOARD & ANALITIK (SVG manual, tanpa pustaka, offline)_ — `NILAI` `BW` `predik` `nilaiS` `rata` `RI` `donut` `radar` `targetBar` …(+2) |
| `app/570-backup-restore.js` | 1.9 KB | _BACKUP / RESTORE_ — `backup` `restore` |
| `app/580-impor-dari-aplikasi-rekap-nilai-siswa.js` | 0.1 KB | _IMPOR DARI APLIKASI REKAP NILAI (siswa + setoran tahfidz & BTQ)_ |
| `app/590-data-rekap-bawaan.js` | 31.2 KB | **DATA BESAR — jangan dibuka/dicetak** (`grep -c`/`head -c 200` saja) |
| `app/600-impor-dari-aplikasi-rekap-nilai-siswa-lanjutan.js` | 3.2 KB | `juzDari` `konvRekap` `impRekap` `bindRekap` |
| `app/610-v1-24-penyimpanan-bersama-firebase.js` | 42.5 KB | _v1.24: PENYIMPANAN BERSAMA (Firebase Realtime Database, REST + SSE) =====_ — `Cloud` |
| `app/620-v1-28-setoran-per-kelompok-daftar-satu.js` | 24.4 KB | _v1.28: SETORAN PER KELOMPOK (daftar satu layar) + teks status simpan_ — `GM` `juzDari` `urutNo` `nxt` `gInit` `gGet` `gQ` `gDelta` `gBackSave` …(+33) |
| `app/630-v1-95-cadangan-otomatis-harian-lokal.js` | 11.0 KB | _v1.95: CADANGAN OTOMATIS HARIAN (lokal, maks 7 hari) + PULIHKAN FIELD KOSONG_ — `SNAP_K` `snKosong` `snKlon` `snapHarian` `snIsi` `snHitung` `snNorm` `snCari` `snSumber` …(+2) |
| `app/640-mulai.js` | 0.9 KB | _MULAI_ |

## CSS — `src/css/`

### `css/01-dasar/` (CSS dasar; berisi bagian rapor terlindungi)

| Berkas | Ukuran | Isi |
|---|---|---|
| `css/01-dasar/010-fonts-carlito.css` | 171.7 KB | **DATA BESAR — jangan dibuka/dicetak** (`grep -c`/`head -c 200` saja) |
| `css/01-dasar/020-tema-4-mode-angkasa-di-style-v132.css` | 1.0 KB | _TEMA (4 mode; angkasa di style v132)_ |
| `css/01-dasar/030-kerangka.css` | 2.3 KB | _KERANGKA_ |
| `css/01-dasar/040-form.css` | 0.9 KB | _FORM_ |
| `css/01-dasar/050-siswa.css` | 0.8 KB | _SISWA_ |
| `css/01-dasar/060-input-nilai.css` | 1.3 KB | _INPUT NILAI_ |
| `css/01-dasar/070-setoran.css` | 0.5 KB | _SETORAN_ |
| `css/01-dasar/080-rapor-dibangun-dari-spesifikasi-excel.css` | 10.9 KB | 🔒 **TERLINDUNGI** (cetak rapor Juz 30). _RAPOR (dibangun dari spesifikasi Excel)_ |

### Lapisan CSS tambahan (berkas tunggal, dimuat berurutan setelah dasar)

| Berkas | Ukuran |
|---|---|
| `css/02-v1109.css` | 0.8 KB |
| `css/03-v132.css` | 39.2 KB |
| `css/04-v128.css` | 3.2 KB |
| `css/05-tanpa-id.css` | 16.1 KB |
| `css/06-v140.css` | 51.6 KB |
| `css/07-v155.css` | 0.8 KB |
| `css/08-v156.css` | 1.8 KB |
| `css/09-v160.css` | 1.8 KB |
| `css/10-v166.css` | 4.9 KB |
| `css/11-v177.css` | 0.2 KB |
| `css/12-v184.css` | 6.9 KB |
| `css/13-v1103.css` | 0.7 KB |
| `css/14-v1102.css` | 1.2 KB |
| `css/90-tambahan.css` | 0.3 KB |

## Lain-lain

| Berkas | Fungsi |
|---|---|
| `src/index.html` | Kerangka halaman; penanda `{{sisip …}}` diganti isi berkas/folder oleh `tools/build.js` |
| `src/pwa/manifest.js` | Pembuat manifest PWA saat halaman dibuka (berisi ikon base64 — data besar) |
| `src/shim/native-shim.js` | Jembatan plugin native Capacitor (APK) |
