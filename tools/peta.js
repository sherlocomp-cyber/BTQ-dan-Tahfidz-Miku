#!/usr/bin/env node
// tools/peta.js — membuat docs/PETA-KODE.md otomatis dari src/ (supaya peta tidak pernah usang).
//   node tools/peta.js           tulis docs/PETA-KODE.md
//   node tools/peta.js --check   gagal (keluar 1) bila peta di repo sudah usang
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), SRC = path.join(ROOT, 'src'), OUT = path.join(ROOT, 'docs', 'PETA-KODE.md');
const TERLINDUNG = new Set(['190-data-rp.js', '200-data-logo-def.js', '210-rapor-render-persis-tata-letak-excel-lanjutan.js', '080-rapor-dibangun-dari-spesifikasi-excel.css']);
const kb = n => (n / 1024).toFixed(1) + ' KB';

function ringkas(file, jenis) {
  const t = fs.readFileSync(file, 'utf8'), baris = t.split('\n').length;
  const data = Math.max(...t.split('\n').map(l => l.length)) > 3000;
  let topik = '';
  const mk = /^\/\* =====\s*(.*?)(\s*=*\s*\*\/)?$/m.exec(t);
  if (mk) topik = mk[1].replace(/\s+/g, ' ').slice(0, 110);
  let simbol = [];
  if (jenis === 'js' && !data) {
    for (const m of t.matchAll(/^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)|^(?:const|let|var)\s+([A-Za-z_$][\w$]*)/gm)) simbol.push(m[1] || m[2]);
    simbol = [...new Set(simbol)];
  }
  return { ukuran: Buffer.byteLength(t), baris, data, topik, simbol };
}
function bagian(dirRel, jenis) {
  const dir = path.join(SRC, dirRel); let s = '';
  s += '| Berkas | Ukuran | Isi |\n|---|---|---|\n';
  for (const f of fs.readdirSync(dir).filter(f => !/^[._]/.test(f)).sort()) {
    const r = ringkas(path.join(dir, f), jenis);
    let isi;
    if (r.data) isi = '**DATA BESAR — jangan dibuka/dicetak** (`grep -c`/`head -c 200` saja)';
    else {
      const sim = r.simbol.slice(0, 9).map(x => '`' + x + '`').join(' ') + (r.simbol.length > 9 ? ' …(+' + (r.simbol.length - 9) + ')' : '');
      isi = [r.topik && '_' + r.topik + '_', sim].filter(Boolean).join(' — ');
    }
    if (TERLINDUNG.has(f)) isi = '🔒 **TERLINDUNGI** (cetak rapor Juz 30). ' + isi;
    s += `| \`${dirRel}/${f}\` | ${kb(r.ukuran)} | ${isi} |\n`;
  }
  return s + '\n';
}
function susun() {
  let o = '# Peta kode (dibuat otomatis — jangan diedit tangan)\n\n';
  o += 'Dibuat oleh `node tools/peta.js` dari isi `src/`. Jalankan ulang setelah menambah/memindah/menamai berkas.\n';
  o += 'Urutan berkas di folder = urutan di `index.html` (nama berawalan angka; sisipkan `015-…` di antara `010` dan `020`).\n';
  o += 'Semua berkas `src/app/` berbagi **satu lingkup global** (satu `<script>`): tidak ada import/export.\n\n';
  const ver = /const VERSI='([^']+)'/.exec(fs.readFileSync(path.join(SRC, 'app', fs.readdirSync(path.join(SRC, 'app')).sort()[0]), 'utf8'));
  o += 'Versi aplikasi saat peta dibuat: **' + (ver ? ver[1] : '?') + '**\n\n';
  o += '## JavaScript aplikasi — `src/app/`\n\n' + bagian('app', 'js');
  o += '## CSS — `src/css/`\n\n';
  for (const d of fs.readdirSync(path.join(SRC, 'css')).sort()) {
    const p = path.join(SRC, 'css', d);
    if (fs.statSync(p).isDirectory()) o += '### `css/' + d + '/` (CSS dasar; berisi bagian rapor terlindungi)\n\n' + bagian('css/' + d, 'css');
  }
  o += '### Lapisan CSS tambahan (berkas tunggal, dimuat berurutan setelah dasar)\n\n| Berkas | Ukuran |\n|---|---|\n';
  for (const f of fs.readdirSync(path.join(SRC, 'css')).sort()) {
    const p = path.join(SRC, 'css', f);
    if (!fs.statSync(p).isDirectory()) o += `| \`css/${f}\` | ${kb(fs.statSync(p).size)} |\n`;
  }
  o += '\n## Lain-lain\n\n| Berkas | Fungsi |\n|---|---|\n';
  o += '| `src/index.html` | Kerangka halaman; penanda `{{sisip …}}` diganti isi berkas/folder oleh `tools/build.js` |\n';
  o += '| `src/pwa/manifest.js` | Pembuat manifest PWA saat halaman dibuka (berisi ikon base64 — data besar) |\n';
  o += '| `src/shim/native-shim.js` | Jembatan plugin native Capacitor (APK) |\n';
  return o;
}
module.exports = { susun };
if (require.main === module) {
  const hasil = susun();
  if (process.argv.includes('--check')) {
    const ada = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
    if (ada !== hasil) { console.error('docs/PETA-KODE.md usang. Jalankan: node tools/peta.js'); process.exit(1); }
    console.log('OK: docs/PETA-KODE.md mutakhir'); process.exit(0);
  }
  fs.writeFileSync(OUT, hasil); console.log('docs/PETA-KODE.md ditulis (' + hasil.split('\n').length + ' baris)');
}
