#!/usr/bin/env node
// tools/sidik.js — sidik jari "bagian terlindungi" (cetak rapor Juz 30). Pengganti fingerprint.py lama.
//   node tools/sidik.js            periksa index.html terhadap tools/sidik-baku.json (keluar 1 bila beda)
//   node tools/sidik.js --catat    tulis baku baru (HANYA bila pengguna mengizinkan bagian itu diubah)
// Bagian terlindungi: CSS halaman/cetak/.s1–.s64 dan JS dari `const RP={` sampai `function cetak(`
// (tata letak rapor, LOGO_DEF, rval, raporHTML, fitText). Di src/: css/01-dasar/ (rapor), app/190-data-rp.js
// sampai app/210-*.js. Jangan menyisipkan apa pun di antaranya.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..'), BAKU = path.join(__dirname, 'sidik-baku.json');
const BAGIAN = [ // [nama, penanda awal (termasuk), penanda akhir (tidak termasuk)]; kemunculan pertama
  ['css-halaman', '.pvw{margin:14px auto 0', '.dn{display:flex'],
  ['css-cetak', '@media print{#printArea .page{height:296.5mm', '.s1{font-size:11.33pt'],
  ['css-gaya-s1-s64', '.s1{font-size:11.33pt', '</style>'],
  ['js-RP-LOGO', 'const RP={', 'function rval('],
  ['js-rval-raporHTML-fitText', 'function rval(k,s)', 'function cetak('],
];
function sidik(t) {
  const r = {};
  for (const [n, a, b] of BAGIAN) {
    const i = t.indexOf(a); if (i < 0) throw new Error('penanda awal hilang: ' + n);
    const j = t.indexOf(b, i + a.length); if (j < 0) throw new Error('penanda akhir hilang: ' + n);
    r[n] = crypto.createHash('sha256').update(t.slice(i, j), 'utf8').digest('hex').slice(0, 16);
  }
  return r;
}
module.exports = { sidik, BAKU };
if (require.main === module) {
  const r = sidik(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'));
  if (process.argv.includes('--catat')) {
    fs.writeFileSync(BAKU, JSON.stringify(r, null, 2) + '\n'); console.log('baku baru ditulis:', r); process.exit(0);
  }
  const baku = JSON.parse(fs.readFileSync(BAKU, 'utf8')); let ok = true;
  for (const n of Object.keys(r)) { const sama = baku[n] === r[n]; ok = ok && sama; console.log(n.padEnd(28), r[n], sama ? 'OK' : 'BEDA (baku ' + baku[n] + ')'); }
  console.log(ok ? 'HASIL: bagian terlindungi SAMA dengan baku' : 'HASIL: bagian terlindungi BERBEDA dari baku');
  process.exit(ok ? 0 : 1);
}
