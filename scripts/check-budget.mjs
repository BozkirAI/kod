import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const INDEX_HTML = path.join(DIST_DIR, 'index.html');

const MAX_INITIAL_JS_KB = 65;
const MAX_CSS_KB = 20;

if (!fs.existsSync(INDEX_HTML)) {
  console.error('Hata: dist/index.html bulunamadı. Önce `npm run build` çalıştırın.');
  process.exit(1);
}

const html = fs.readFileSync(INDEX_HTML, 'utf8');

function extractRefs(pattern) {
  const refs = new Set();
  let match;
  while ((match = pattern.exec(html)) !== null) {
    const clean = match[1].replace(/^\//, '');
    refs.add(clean);
  }
  return Array.from(refs);
}

const initialJsFiles = extractRefs(/(?:src|href)="(\/assets\/[^"]+\.js)"/g);
const initialCssFiles = extractRefs(/href="(\/assets\/[^"]+\.css)"/g);

function measureFiles(files) {
  let rawBytes = 0;
  let gzipBytes = 0;
  const details = [];
  for (const rel of files) {
    const abs = path.join(DIST_DIR, rel);
    if (!fs.existsSync(abs)) continue;
    const buf = fs.readFileSync(abs);
    const gz = zlib.gzipSync(buf, { level: 9 }).length;
    rawBytes += buf.length;
    gzipBytes += gz;
    details.push({ file: rel, rawKb: buf.length / 1024, gzipKb: gz / 1024 });
  }
  return { rawKb: rawBytes / 1024, gzipKb: gzipBytes / 1024, details };
}

const jsStats = measureFiles(initialJsFiles);
const cssStats = measureFiles(initialCssFiles);

console.log('\nBozkırEdu Kod — Performans Bütçesi Raporu');
console.log('==========================================');
console.log('Başlangıç JS Dosyaları:');
for (const d of jsStats.details) {
  console.log(`  - ${d.file}: ${d.rawKb.toFixed(2)} kB raw | ${d.gzipKb.toFixed(2)} kB gzip`);
}
console.log(`  TOPLAM BAŞLANGIÇ JS: ${jsStats.gzipKb.toFixed(2)} kB gzip (Bütçe: < ${MAX_INITIAL_JS_KB} kB)`);

console.log('\nBaşlangıç CSS Dosyaları:');
for (const d of cssStats.details) {
  console.log(`  - ${d.file}: ${d.rawKb.toFixed(2)} kB raw | ${d.gzipKb.toFixed(2)} kB gzip`);
}
console.log(`  TOPLAM CSS: ${cssStats.gzipKb.toFixed(2)} kB gzip (Bütçe: < ${MAX_CSS_KB} kB)\n`);

let failed = false;
if (jsStats.gzipKb >= MAX_INITIAL_JS_KB) {
  console.error(`BAŞARISIZ: Başlangıç JS gzip (${jsStats.gzipKb.toFixed(2)} kB) >= ${MAX_INITIAL_JS_KB} kB bütçesi!`);
  failed = true;
}
if (cssStats.gzipKb >= MAX_CSS_KB) {
  console.error(`BAŞARISIZ: CSS gzip (${cssStats.gzipKb.toFixed(2)} kB) >= ${MAX_CSS_KB} kB bütçesi!`);
  failed = true;
}

if (failed) {
  process.exit(1);
}
console.log('BAŞARILI: Tüm başlangıç paket bütçeleri sınır içinde.');
