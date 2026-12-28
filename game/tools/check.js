// Sanity checks: node tools/check.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.join(__dirname, '..');
const sandbox = { window: {} };
vm.createContext(sandbox);
for (const f of ['js/data/manifest.js', 'js/data/mazes.js', 'js/data/dialogue.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), sandbox);
}
const { MAZES, ASSET_MANIFEST, LINES } = sandbox.window;
let bad = 0;
const check = (ok, msg) => { if (!ok) { bad++; console.log('FAIL', msg); } };

for (const file of Object.values(ASSET_MANIFEST)) check(fs.existsSync(path.join(root, file)), 'missing ' + file);
for (const [key, lines] of Object.entries(LINES)) {
  for (const [who, mood] of lines) check(ASSET_MANIFEST[`${who}_face_${mood}`], `${key}: no face ${who}_${mood}`);
}
for (let i = 0; i < MAZES.count; i++) {
  const m = MAZES.build(i);
  const dist = MAZES.distances(m.grid, m.start);
  check(m.flowers.every(([c, r]) => dist[r][c] > 0), `stage ${i + 1}: unreachable flower`);
  check(dist[m.gate[1]][m.gate[0]] > 0, `stage ${i + 1}: unreachable gate`);
  console.log(`stage ${i + 1}: ${m.cols}x${m.rows}, ${m.flowers.length} flowers, ${m.bees.length} bees`);
  console.log(m.grid.map((row, r) => row.map((v, c) =>
    m.flowers.some(f => f[0] === c && f[1] === r) ? '*' : m.start[0] === c && m.start[1] === r ? 'P'
      : m.gate[0] === c && m.gate[1] === r ? 'G' : v ? '#' : '.').join('')).join('\n'));
}
console.log(bad ? `${bad} problem(s)` : 'All checks passed');
process.exit(bad ? 1 : 0);
