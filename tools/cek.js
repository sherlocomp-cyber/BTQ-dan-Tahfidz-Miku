#!/usr/bin/env node
// tools/cek.js — pemeriksaan cepat tanpa peramban (±1 detik). Jalankan sebelum commit:  npm run cek
//   1. index.html == hasil susunan src/            (bila gagal: lupa build / edit index.html langsung)
//   2. seluruh JS aplikasi bisa dikompilasi         (SyntaxError, const/let ganda → aplikasi mati total)
//   3. tidak ada "</script" di dalam JS             (mematikan halaman diam-diam)
//   4. bagian terlindungi rapor tidak berubah       (tools/sidik.js)
//   5. docs/PETA-KODE.md mutakhir
//   6. peringatan: nama fungsi ganda (yang terakhir menang, diam-diam), versi README != VERSI
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), SRC = path.join(ROOT, 'src');
let gagal = 0, peringatan = 0;
const ok = m => console.log('  OK   ' + m), no = m => { gagal++; console.log('  GAGAL ' + m); }, w = m => { peringatan++; console.log('  peringatan ' + m); };

const { susun } = require('./build.js');
const hasil = susun(), ada = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
hasil === ada ? ok('index.html sama dengan hasil susunan src/') : no('index.html BEDA dari src/ → jalankan `node tools/build.js` (atau `node tools/pecah.js --timpa` bila Anda mengedit index.html langsung)');

const app = fs.readdirSync(path.join(SRC, 'app')).filter(f => !/^[._]/.test(f)).sort();
const kode = app.map(f => fs.readFileSync(path.join(SRC, 'app', f), 'utf8')).join('');
try { new vm.Script(kode, { filename: 'src/app/*' }); ok('JS aplikasi (' + app.length + ' berkas) bisa dikompilasi'); }
catch (e) {
  // cari berkas pemicu: kompilasi kumulatif
  let acc = '', pemicu = '?'; for (const f of app) { acc += fs.readFileSync(path.join(SRC, 'app', f), 'utf8'); try { new vm.Script(acc); } catch (e2) { pemicu = f; break; } }
  no('JS tidak valid: ' + e.message + '  (mulai muncul di src/app/' + pemicu + ')');
}
for (const dir of ['app', 'shim', 'pwa']) for (const f of fs.readdirSync(path.join(SRC, dir))) {
  const isi = fs.readFileSync(path.join(SRC, dir, f), 'utf8');
  if (/<\/script/i.test(isi)) no('src/' + dir + '/' + f + ' memuat "</script" (tulis "<\\/script" di dalam string)');
}
for (const f of app) { if (!/^\d{3}-.+\.js$/.test(f)) w('nama berkas app tidak berpola NNN-nama.js: ' + f); }

try {
  const { sidik, BAKU } = require('./sidik.js'), r = sidik(ada), b = JSON.parse(fs.readFileSync(BAKU, 'utf8'));
  const beda = Object.keys(r).filter(k => r[k] !== b[k]);
  beda.length ? no('bagian terlindungi (rapor Juz 30) BERUBAH: ' + beda.join(', ') + ' — kembalikan, atau catat baku baru (node tools/sidik.js --catat) bila pengguna mengizinkan') : ok('bagian terlindungi rapor Juz 30 tidak berubah');
} catch (e) { no('sidik: ' + e.message); }

try { require('./peta.js').susun() === fs.readFileSync(path.join(ROOT, 'docs', 'PETA-KODE.md'), 'utf8') ? ok('docs/PETA-KODE.md mutakhir') : no('docs/PETA-KODE.md usang → `node tools/peta.js`'); }
catch (e) { no('peta: ' + e.message); }

// nama fungsi top-level ganda
const lihat = {};
for (const f of app) for (const m of fs.readFileSync(path.join(SRC, 'app', f), 'utf8').matchAll(/^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)/gm)) (lihat[m[1]] = lihat[m[1]] || []).push(f.slice(0, 3));
const ganda = Object.entries(lihat).filter(([, v]) => v.length > 1);
if (ganda.length) w('fungsi dengan nama sama di >1 tempat (yang terakhir dipakai): ' + ganda.map(([n, v]) => n + '[' + v.join(',') + ']').join(' '));

const ver = /const VERSI='([^']+)'/.exec(kode), rd = /Versi saat ini: \*\*([^*]+)\*\*/.exec(fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8'));
if (!ver) no('const VERSI tidak ditemukan'); else if (rd && rd[1] !== ver[1]) w('README menyebut ' + rd[1] + ' tetapi VERSI = ' + ver[1]); else ok('VERSI ' + ver[1] + (rd ? ' sama dengan README' : ''));

console.log(gagal ? '\nHASIL: ' + gagal + ' GAGAL' : '\nHASIL: LULUS' + (peringatan ? ' (' + peringatan + ' peringatan)' : ''));
process.exit(gagal ? 1 : 0);
