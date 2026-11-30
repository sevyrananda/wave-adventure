const fs = require('fs');
const path = require('path');

const dir = 'c:\\Users\\Dell\\Downloads\\crypty';
const tplDir = path.join(dir, 'js', 'templates');
const tplHtml = fs.existsSync(tplDir)
  ? fs.readdirSync(tplDir).filter((f) => f.endsWith('.js')).sort().map((f) => fs.readFileSync(path.join(tplDir, f), 'utf8')).join('\n')
  : '';
const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8') + '\n' + tplHtml;
const jsDir = path.join(dir, 'js');
const js = fs.readdirSync(jsDir).filter((f) => f.endsWith('.js')).sort().map((f) => fs.readFileSync(path.join(jsDir, f), 'utf8')).join('\n');

let errors = 0;

// 1. Check all getElementById calls in script.js exist in index.html
const idMatches = [...js.matchAll(/getElementById\(['"`]([^'"`${}]+)['"`]\)/g)].map(m => m[1]);
const uniqueIds = [...new Set(idMatches)];
for (const id of uniqueIds) {
  if (!html.includes(`id="${id}"`)) {
    console.error(`MISSING DOM ID in index.html: #${id}`);
    errors++;
  }
}

// 2. Check all data-action attributes in index.html are handled in script.js
const htmlActions = [...html.matchAll(/data-action="([^"]+)"/g)].map(m => m[1]);
for (const act of [...new Set(htmlActions)]) {
  if (!js.includes(`case '${act}':`)) {
    console.error(`UNHANDLED data-action in script.js: ${act}`);
    errors++;
  }
}

// 3. Check all data-modal attributes exist in index.html and modalIds
const htmlModals = [...html.matchAll(/data-modal="([^"]+)"/g)].map(m => m[1]);
for (const mid of [...new Set(htmlModals)]) {
  if (!html.includes(`id="${mid}"`)) {
    console.error(`MISSING MODAL in index.html: #${mid}`);
    errors++;
  }
  if (!js.includes(`'${mid}'`)) {
    console.error(`MISSING MODAL in script.js modalIds: ${mid}`);
    errors++;
  }
}

// 4. Check all asset files referenced exist on disk
const assetRefs = [
  ...[...html.matchAll(/assets\/[a-zA-Z0-9._-]+/g)].map(m => m[0]),
  ...[...js.matchAll(/assets\/[a-zA-Z0-9._-]+/g)].map(m => m[0]),
];
for (const ref of [...new Set(assetRefs)]) {
  const full = path.join(dir, ref);
  if (!fs.existsSync(full)) {
    console.error(`MISSING ASSET FILE: ${full}`);
    errors++;
  }
}

// 5. Physics non-inversion check for Longitudinal slinky across all parameter extremes
const L = 6.5;
const N = 32;
const dx0 = L / N;
let minDxRatio = Infinity;
for (let f = 0.4; f <= 2.01; f += 0.2) {
  for (let v = 1.5; v <= 6.01; v += 0.5) {
    const lam = v / f;
    const k = (2 * Math.PI) / lam;
    const maxA = Math.max(0.05, Math.min(0.28, Math.floor((0.72 / k) * 100) / 100));
    for (let t = 0; t < 1.0; t += 0.2) {
      const omega = 2 * Math.PI * f;
      let prevX = 0 + maxA * Math.sin(-omega * t);
      for (let i = 1; i <= N; i++) {
        const x0 = i * dx0;
        const curX = x0 + maxA * Math.sin(k * x0 - omega * t);
        const ratio = (curX - prevX) / dx0;
        if (ratio < minDxRatio) minDxRatio = ratio;
        if (ratio <= 0.15) {
          console.error(`COIL OVERLAP RISK: f=${f}, v=${v}, maxA=${maxA}, ratio=${ratio}`);
          errors++;
        }
        prevX = curX;
      }
    }
  }
}

console.log(`Checked ${uniqueIds.length} DOM IDs, ${new Set(htmlActions).size} actions, ${new Set(htmlModals).size} modals, ${new Set(assetRefs).size} assets.`);
console.log(`Longitudinal min coil gap ratio across all extremes: ${(minDxRatio * 100).toFixed(1)}% (always > 0%, zero inversion!)`);
console.log(errors === 0 ? 'AUDIT PASSED WITH 0 ERRORS!' : `AUDIT FOUND ${errors} ERROR(S).`);
process.exit(errors === 0 ? 0 : 1);

