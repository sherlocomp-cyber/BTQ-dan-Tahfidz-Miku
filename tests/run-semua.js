// Menjalankan semua uji berurutan: pemeriksaan cepat (tools/cek.js), uji asap, uji multi-guru (ETag dan tanpa ETag),
// uji gabung lintas kelas. Pemakaian:  npm test   (atau: node tests/run-semua.js [--cepat])
// --cepat = hanya pemeriksaan tools/cek.js (tanpa peramban).
const { spawnSync } = require('child_process'), path = require('path');
const T = __dirname, R = path.join(T, '..'), idx = path.join(R, 'index.html');
const cepat = process.argv.includes('--cepat');
const daftar = [
  ['cek (susunan, sintaks, terlindungi, peta)', 'node', [path.join(R, 'tools', 'cek.js')], {}],
  ...(cepat ? [] : [
    ['asap: semua halaman, HP & desktop', 'node', [path.join(T, 'tsmoke.js'), idx], {}],
    ['multi-guru (dengan ETag)', 'node', [path.join(T, 'tmulti.js'), idx], {}],
    ['multi-guru (tanpa ETag)', 'node', [path.join(T, 'tmulti.js'), idx], { NOETAG: '1' }],
    ['gabung siswa ganda lintas kelas', 'node', [path.join(T, 'tlintas.js'), idx], {}],
  ]),
];
let gagal = 0;
for (const [nama, cmd, arg, env] of daftar) {
  const t0 = Date.now(), r = spawnSync(cmd, arg, { encoding: 'utf8', env: { ...process.env, ...env }, cwd: T });
  const ok = r.status === 0;
  if (!ok) { gagal++; console.log((r.stdout || '').split('\n').filter(l => /GAGAL|galat|Error|HASIL/.test(l)).slice(-12).join('\n') + (r.stderr || '').slice(-600)); }
  console.log((ok ? 'LULUS  ' : 'GAGAL  ') + nama + '  (' + ((Date.now() - t0) / 1000).toFixed(1) + ' dtk)');
}
console.log(gagal ? '\n' + gagal + ' kelompok uji GAGAL' : '\nSEMUA UJI LULUS'); process.exit(gagal ? 1 : 0);
