// Uji asap: membuka aplikasi di Chromium tanpa jaringan, mengunjungi semua halaman pada
// lebar HP (390) dan desktop (1280), memeriksa: tanpa galat JS, halaman terisi, tanpa gulir mendatar,
// rapor Juz 30 dan Juz 29-1 bisa dirender. Pemakaian: node tests/tsmoke.js [../index.html]
const { chromium } = require('./pw.js');
const path = require('path');
const SRC = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
// Masalah yang sudah diketahui (ada sebelum uji ini dibuat): dilaporkan sebagai DIKETAHUI, tidak menggagalkan uji.
// Hapus barisnya setelah diperbaiki, agar uji menjaga agar tidak kambuh.
const DIKETAHUI = ['HP 390 · halaman rekap tanpa gulir mendatar']; // halaman melebar ±7 px; tabel .rt-t lebar 980 px
let gagal = 0;
const cek = (ok, m) => {
  if (!ok && DIKETAHUI.some(d => m.startsWith(d))) return console.log('DIKETAHUI ' + m);
  if (!ok) gagal++; console.log((ok ? 'LULUS ' : 'GAGAL ') + m);
};
const core = (id, nama, kelas, ex = {}) => ({ id, nama, kelas, nis: '', nisn: '', no: 0, surat: {}, hadist: {}, doa: {}, aspek: {}, pcBTQ: { status: '', pos: '', raw: '' }, pcTah: { status: '', pos: '', raw: '' }, tahap: ['', '', '', '', ''], nj: {}, ...ex });

(async () => {
  const b = await chromium.launch();
  for (const [lebar, tinggi, nama] of [[390, 800, 'HP 390'], [1280, 800, 'desktop 1280']]) {
    const c = await b.newContext({ viewport: { width: lebar, height: tinggi } });
    await c.route(u => !u.toString().startsWith('file:'), r => r.abort()); // tanpa jaringan (Firebase, CDN)
    await c.addInitScript(() => { try { localStorage.setItem('btqKelasDefault', '4A'); } catch (_) { } });
    const p = await c.newPage(), galat = [];
    p.on('pageerror', e => galat.push(e.message));
    p.on('dialog', d => d.accept());
    await p.goto('file://' + SRC);
    await p.waitForFunction(() => typeof S !== 'undefined' && S.set && typeof go === 'function', null, { timeout: 20000 });
    // data uji kecil di kelas 4A (fungsi core dikirim sebagai teks karena evaluate hanya menerima data)
    await p.evaluate(src => {
      const core = (new Function('return ' + src))();
      S.siswa = [1, 2, 3].map(i => core('u' + i, 'SISWA ' + i, '4A', i === 1 ? { surat: { 1: 'A', 2: 'B' } } : {}));
      try { kelasMuat(); } catch (e) { }
      render();
    }, core.toString());
    const halaman = await p.evaluate(() => PAGES.map(x => x[0]));
    for (const h of halaman) {
      await p.evaluate(h => go(h), h); await p.waitForTimeout(250);
      const r = await p.evaluate(() => ({ teks: document.body.innerText.length, lebar: document.documentElement.scrollWidth, vw: innerWidth }));
      cek(r.teks > 40, `${nama} · halaman ${h} terisi (${r.teks} karakter)`);
      cek(r.lebar <= r.vw + 1, `${nama} · halaman ${h} tanpa gulir mendatar (${r.lebar} ≤ ${r.vw})`);
    }
    const rapor = await p.evaluate(() => { const s = S.siswa[0]; return { j30: raporHTML(s).length, j29: raporJuzHTML(s, 29).length, j1: raporJuzHTML(s, 1).length }; }).catch(e => ({ galat: e.message }));
    cek(rapor.j30 > 5000 && rapor.j29 > 1000 && rapor.j1 > 500, `${nama} · rapor Juz 30/29/1 dirender ${JSON.stringify(rapor)}`);
    cek(galat.length === 0, `${nama} · tanpa galat JS ${galat.length ? JSON.stringify(galat.slice(0, 3)) : ''}`);
    await c.close();
  }
  await b.close();
  console.log(gagal ? `\n${gagal} GAGAL` : '\nSEMUA LULUS'); process.exit(gagal ? 1 : 0);
})();
