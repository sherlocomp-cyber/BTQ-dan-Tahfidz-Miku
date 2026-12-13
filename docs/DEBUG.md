# Debug cepat

## 1. Jalankan aplikasi tanpa jaringan dan tangkap galat (Playwright)
Playwright dimuat oleh `tests/pw.js` (lokal atau global). Kerangka paling ringkas:
```js
const { chromium } = require('./tests/pw.js');
(async () => {
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 800 } });
  await c.route(u => !u.toString().startsWith('file:'), r => r.abort());          // tanpa Firebase/CDN
  await c.addInitScript(() => localStorage.setItem('btqKelasDefault', '4A'));     // lewati layar pilih kelas
  const p = await c.newPage(); p.on('pageerror', e => console.log('GALAT', e.message));
  p.on('console', m => m.type() === 'error' && console.log('console.error', m.text()));
  await p.goto('file://' + process.cwd() + '/index.html');
  await p.waitForFunction(() => typeof go === 'function' && S.set);
  console.log(await p.evaluate(() => ({ versi: VERSI, halaman: S.page, siswa: S.siswa.length, kelas: S.set.kelasAktif })));
  await p.screenshot({ path: '/tmp/layar.png' });                                 // lalu lihat gambarnya
  await b.close();
})();
```
`tests/tsmoke.js` sudah memuat data uji 3 siswa dan mengunjungi semua halaman; salin polanya.

## 2. Objek global yang berguna di konsol/`page.evaluate`
`S` (state: `S.set` pengaturan, `S.siswa` semua siswa, `S.ks` siswa kelas aktif, `S.page`) · `DB` (IndexedDB: `get/set/all/saveSiswa`) · `go('rapor')` pindah halaman · `render()` gambar ulang ·
`Cloud.status()` status Firebase · `raporHTML(s)` / `raporJuzHTML(s,29)` HTML rapor · `PAGES` daftar halaman. Seluruh fungsi di `src/app/` adalah global.

## 3. Firebase tiruan
`tests/mockfb.js` menjalankan server REST+SSE tiruan; `tmulti.js`/`tlintas.js` mengganti alamat Firebase di salinan `index.html` (`tests/webm/`) ke server itu. Salin pola `tlintas.js` untuk skenario baru (dua "HP" = dua halaman, satu server). Container cloud memblokir host Firebase asli (403), jadi semua uji memakai tiruan.

## 4. Gejala → berkas yang dicurigai
| Gejala | Lihat |
|---|---|
| Aplikasi putih/mati total setelah edit | `npm run cek` (SyntaxError, const/let ganda; menyebut berkas pemicu) |
| Fungsi berperilaku aneh setelah menambah fungsi | nama ganda: `grep -rn "function nama" src/app` |
| Data tak tersinkron / "Belum terkirim" | `610` (`Cloud`: `dorong`, `tulisAman`, `selisih`, `rekon`, `merge3`); kartu Pengaturan › Penyimpanan bersama menampilkan tahap & galat |
| Siswa hilang/ganda setelah gabung | `520` (`gd*`), pemulihan di `610`/`630` (`pulihGabung`, `snCari`), uji `tlintas.js` |
| Penghapusan massal memunculkan dialog | `610` `guardHapus`/`tanyaHapus` (rem darurat), mode admin `550` |
| Nilai tak muncul di rapor | `150` (`val`/`put`), rapor `190–210` (🔒) dan `220` (Juz 29–1), `230` (Ujian Tahfidz) |
| Rekap salah | `270`, `320`, `400` |
| Ekspor Excel tak rapi / beda dari contoh | `420`, `440` (`xlLedger`, `xlRapot`, `XL_TPL` = data) |
| Tampilan HP/desktop berantakan | CSS: `grep -rn ".namaKelas" src/css`; urutan lapisan = urutan di `src/index.html`; uji `tsmoke.js` mengukur gulir mendatar |
| Pengaturan/tema/orientasi tak tersimpan | `050`, `130`, `140` (disimpan di localStorage per perangkat, bukan Firebase) |
| Versi baru tak termuat di HP guru | `540` (`cekVersi`), pastikan Deploy Pages sukses dan `VERSI` naik |

## 5. Kebiasaan yang menghemat waktu
- Reproduksi dengan Playwright dulu, perbaiki, lalu jadikan skenarionya uji (`tests/`).
- Setelah memperbaiki bug yang pernah muncul, tambahkan uji regresi singkat (lihat `tlintas.js`, satu `cek(...)` per perilaku).
- Jangan mengutak-atik bagian terlindungi untuk "memperbaiki" rapor Juz 30 tanpa izin; tanya pengguna.
