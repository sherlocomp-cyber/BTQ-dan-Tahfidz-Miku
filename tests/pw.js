// Memuat Playwright dari node_modules proyek, atau dari instalasi global bila tidak ada.
const { execSync } = require('child_process');
try { module.exports = require('playwright'); }
catch (_) {
  try { module.exports = require(require('path').join(execSync('npm root -g').toString().trim(), 'playwright')); }
  catch (e) { console.error('Playwright tidak ditemukan. Pasang: npm i -D playwright && npx playwright install chromium'); process.exit(2); }
}
