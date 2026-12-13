#!/usr/bin/env node
// tools/build.js — menyusun index.html dari src/.
//   node tools/build.js           tulis index.html
//   node tools/build.js --check   hanya periksa: index.html di repo == hasil susunan src/ (untuk CI)
// Kerangka: src/index.html berisi penanda {{sisip jalur}}; jalur = berkas, atau folder
// (isi folder digabung urut nama berkas; berkas berawalan _ atau . dilewati).
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), SRC = path.join(ROOT, 'src');

function baca(rel) {
  const p = path.join(SRC, rel);
  if (!fs.existsSync(p)) throw new Error('berkas/folder tidak ada: src/' + rel);
  if (fs.statSync(p).isDirectory())
    return fs.readdirSync(p).filter(f => !/^[._]/.test(f)).sort().map(f => fs.readFileSync(path.join(p, f), 'utf8')).join('');
  return fs.readFileSync(p, 'utf8');
}
function susun() {
  const kerangka = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8');
  return kerangka.replace(/{{sisip ([^}]+)}}/g, (_, rel) => baca(rel.trim()));
}
module.exports = { susun };

if (require.main === module) {
  const out = path.join(ROOT, 'index.html'), hasil = susun();
  if (process.argv.includes('--check')) {
    const ada = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : '';
    if (ada !== hasil) {
      console.error('index.html TIDAK sama dengan hasil susunan src/.\n' +
        '  - bila Anda mengedit src/: jalankan  node tools/build.js\n' +
        '  - bila Anda mengedit index.html langsung: jalankan  node tools/pecah.js --timpa');
      process.exit(1);
    }
    console.log('OK: index.html sama dengan hasil susunan src/'); process.exit(0);
  }
  fs.writeFileSync(out, hasil);
  console.log('index.html ditulis: ' + (Buffer.byteLength(hasil) / 1024).toFixed(0) + ' KB');
}
