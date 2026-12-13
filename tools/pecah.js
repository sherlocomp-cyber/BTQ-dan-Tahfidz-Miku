#!/usr/bin/env node
// tools/pecah.js — memecah index.html (satu berkas) menjadi folder src/ yang kecil-kecil.
//
// Kapan dipakai:
//   * migrasi sekali (sudah dilakukan), atau
//   * jembatan bila ada yang mengedit index.html langsung (mis. sesi lama): jalankan
//       node tools/pecah.js --timpa
//     lalu node tools/build.js --check harus lulus.
//
// Pemakaian: node tools/pecah.js [index.html] [--timpa] [--buang-blok-proyek]
//   --timpa              hapus src/ lama lalu tulis ulang
//   --buang-blok-proyek  pindahkan dua blok <script type="text/plain" id="proyek-*"> ke docs/arsip/
//                        dan buang dari index.html (sama dengan "rilis bersih" di instruksi lama)
//
// Jaminan: build.js(src/) == index.html asal, byte per byte (diperiksa di akhir).
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2);
const IN = args.find(a => !a.startsWith('--')) || path.join(ROOT, 'index.html');
const TIMPA = args.includes('--timpa'), BUANG = args.includes('--buang-blok-proyek');
const SRC = path.join(ROOT, 'src');

let html = fs.readFileSync(IN, 'utf8');
if (fs.existsSync(SRC)) {
  if (!TIMPA) { console.error('src/ sudah ada. Pakai --timpa untuk menimpa.'); process.exit(1); }
  fs.rmSync(SRC, { recursive: true, force: true });
}

// ---- blok proyek lama (instruksi + handoff yang dulu ditanam di index.html)
const POLA_BLOK = /\n?<script type="text\/plain" id="proyek-[a-z]+">.*?<\/script>\n?/gs;
if (BUANG) {
  const dir = path.join(ROOT, 'docs', 'arsip'); fs.mkdirSync(dir, { recursive: true });
  for (const m of html.matchAll(/<script type="text\/plain" id="(proyek-[a-z]+)">\n(.*?)\n<\/script>/gs)) {
    fs.writeFileSync(path.join(dir, m[1] + '-lama.md'), m[2] + '\n');
    console.log('arsip  docs/arsip/' + m[1] + '-lama.md');
  }
  html = html.replace(POLA_BLOK, '');
}

// ---- pemindai: seperti peramban, isi <script>/<style> berakhir di penutup pertama
const re = /<(style|script)\b([^>]*)>/gi;
const el = []; let pos = 0, m;
while ((m = (re.lastIndex = pos, re.exec(html)))) {
  const tag = m[1].toLowerCase(), tutup = '</' + tag + '>';
  const end = html.indexOf(tutup, m.index + m[0].length);
  if (end < 0) throw new Error('penutup ' + tutup + ' tidak ditemukan');
  el.push({ tag, attr: m[2], bukaMulai: m.index, isiMulai: m.index + m[0].length, isiAkhir: end });
  pos = end + tutup.length;
}

const valid = {
  js: kode => { try { new vm.Script(kode); return true; } catch (e) { return false; } },
  css: kode => { const k = kode.replace(/\/\*.*?\*\//gs, ''); return (k.match(/{/g) || []).length === (k.match(/}/g) || []).length; },
};
const slug = (t, n = 40) => {
  let s = t.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (s.length > n) s = s.slice(0, n).replace(/-[^-]*$/, '');
  return s || 'bagian';
};

// memecah teks menjadi potongan di batas-batas aman; gabungan potongan == teks asli
function pecahBagian(teks, jenis) {
  const L = teks.split('\n');
  const kand = new Set([0]);
  L.forEach((l, i) => {
    if (/^\/\* =====(?! \/)/.test(l)) kand.add(i);
    if (jenis === 'js' && l.length > 3000) { kand.add(i); kand.add(i + 1); }
  });
  const B = [...kand].filter(i => i < L.length).sort((a, b) => a - b);
  const teksDari = (a, b) => L.slice(a, b).join('\n') + (b < L.length ? '\n' : '');
  const out = []; let s = 0;
  for (let k = 1; k <= B.length; k++) {
    const b = k < B.length ? B[k] : L.length;
    if (b === s) continue;
    const t = teksDari(s, b);
    if (valid[jenis](t) || k === B.length) { out.push({ a: s, b }); s = b; }
  }
  if (s < L.length) out.push({ a: s, b: L.length });
  // potongan terakhir yang tidak valid digabung ke sebelumnya
  while (out.length > 1 && !valid[jenis](teksDari(out[out.length - 1].a, out[out.length - 1].b))) {
    const x = out.pop(); out[out.length - 1].b = x.b;
  }
  return out.map(({ a, b }, i) => {
    const t = teksDari(a, b), l1 = L[a];
    let nama;
    const mk = /^\/\* =====\s*(.*?)(\s*=*\s*\*\/)?$/.exec(l1);
    const dt = /^const ([A-Za-z_]\w*)\s*=/.exec(l1);
    if (jenis === 'js' && l1.length > 3000 && dt) nama = 'data-' + slug(dt[1]);
    else if (jenis === 'css' && /@font-face/.test(t)) nama = 'fonts-carlito';
    else if (mk && mk[1]) nama = slug(mk[1]);
    else nama = i === 0 ? 'awal' : 'lanjutan';
    return { nama, teks: t, lanjut: !mk && !(dt && l1.length > 3000) && i > 0 };
  }).map((p, i, arr) => {
    // potongan tanpa penanda (kelanjutan bagian di atasnya yang terselip data besar) memakai nama bagian itu
    if (p.lanjut) { let j = i - 1; while (j > 0 && /^data-/.test(arr[j].nama)) j--; p.nama = arr[j].nama.replace(/-lanjutan$/, '') + '-lanjutan'; }
    return p;
  });
}

function tulisPotongan(dirRel, potongan, ext) {
  const dir = path.join(SRC, dirRel); fs.mkdirSync(dir, { recursive: true });
  const lebar = String(potongan.length * 10).length < 3 ? 3 : String(potongan.length * 10).length;
  potongan.forEach((p, i) => fs.writeFileSync(path.join(dir, String((i + 1) * 10).padStart(lebar, '0') + '-' + p.nama + ext), p.teks));
  console.log(('src/' + dirRel + '/').padEnd(26), potongan.length + ' berkas');
}
function tulisBerkas(rel, teks) {
  fs.mkdirSync(path.dirname(path.join(SRC, rel)), { recursive: true });
  fs.writeFileSync(path.join(SRC, rel), teks);
  console.log(('src/' + rel).padEnd(26), (teks.length / 1024).toFixed(1) + ' KB');
}

// ---- tentukan kerangka + berkas
let kerangka = '', cur = 0, nCss = 0, nLain = 0;
const utama = el.filter(e => e.tag === 'script' && !/type=/.test(e.attr) && !/id=/.test(e.attr))
  .reduce((a, b) => (b.isiAkhir - b.isiMulai > (a ? a.isiAkhir - a.isiMulai : -1) ? b : a), null);
el.forEach((e, k) => {
  const isi = html.slice(e.isiMulai, e.isiAkhir);
  const id = (/id="([^"]+)"/.exec(e.attr) || [])[1];
  let tanda;
  if (e.tag === 'style') {
    nCss++;
    const nm = String(nCss).padStart(2, '0') + '-' + (id || (nCss === 1 ? 'dasar' : 'tanpa-id'));
    if (nCss === 1) { tulisPotongan('css/' + nm, pecahBagian(isi, 'css'), '.css'); tanda = 'css/' + nm; }
    else { tulisBerkas('css/' + nm + '.css', isi); tanda = 'css/' + nm + '.css'; }
  } else if (e === utama) {
    tulisPotongan('app', pecahBagian(isi, 'js'), '.js'); tanda = 'app';
  } else if (id === 'native-shim') {
    tulisBerkas('shim/native-shim.js', isi); tanda = 'shim/native-shim.js';
  } else if (k === 0 && !id && !/type=/.test(e.attr)) {
    tulisBerkas('pwa/manifest.js', isi); tanda = 'pwa/manifest.js';
  } else {
    nLain++; const ext = /text\/plain/.test(e.attr) ? '.md' : '.js';
    const rel = 'lain/' + String(nLain).padStart(2, '0') + '-' + (id || 'tanpa-id') + ext;
    tulisBerkas(rel, isi); tanda = rel;
  }
  kerangka += html.slice(cur, e.isiMulai) + '{{sisip ' + tanda + '}}';
  cur = e.isiAkhir;
});
kerangka += html.slice(cur);
fs.writeFileSync(path.join(SRC, 'index.html'), kerangka);
console.log('src/index.html'.padEnd(26), 'kerangka (' + (kerangka.match(/{{sisip /g) || []).length + ' sisipan)');

// ---- bukti: susun ulang dan bandingkan
const hasil = require('./build.js').susun();
if (hasil !== html) { console.error('GAGAL: hasil susunan berbeda dari index.html asal'); process.exit(2); }
console.log('OK: susunan src/ identik dengan index.html asal (' + html.length + ' karakter)');
