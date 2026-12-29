// The playbook's stopwatch test, run by a bot: plays N minutes, prints every new thing and the longest gap.
//   node tools/stopwatch.mjs [minutes=10] [runs=5] [--log]
import { build } from 'esbuild';
import { mkdtempSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path'; import { pathToFileURL } from 'node:url';
const [min = 10, runs = 5] = process.argv.slice(2).filter(a => !a.startsWith('-')).map(Number), log = process.argv.includes('--log');
const out = join(mkdtempSync(join(tmpdir(), 'mcf-')), 'sim.mjs');
await build({ stdin: { contents: `export * from './src/sim'; export * from './src/bot';`, resolveDir: process.cwd(), loader: 'ts' }, bundle: true, format: 'esm', outfile: out, logLevel: 'error' });
const M = await import(pathToFileURL(out));
const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
const res = [];
for (let r = 0; r < runs; r++) {
  M.start(); M.resetBot(); const inc = []; let last = 0, total = 0; M.on('coins', d => { if (r === cur) total += d.n; }); var cur = r;
  for (let i = 0; i < min * 60 * 30; i++) {
    M.bot(1 / 30); M.step(1 / 30);
    if (M.S.t > 63 && !M.S.giftLast && M.S.t > 95) M.claimGift();
    if (i % 1800 === 1799) { inc.push(Math.round((total - last) / 60)); last = total; }
  }
  const L = M.LOG.map(x => ({ ...x })), gaps = L.map((x, i) => ({ gap: x.t - (L[i - 1]?.t || 0), at: L[i - 1]?.t || 0, next: x.what })).sort((a, b) => b.gap - a.gap);
  const first = w => { const x = L.find(e => e.what.includes(w)); return x ? clock(x.t) : '-'; };
  res.push({ things: L.length, min1: L.filter(x => x.t < 60).length, gap: gaps[0].gap, 'gap at': `${clock(gaps[0].at)} ${gaps[0].next}`, over25: gaps.filter(g => g.gap > 25).length, rocket: first('First rocket'), tray: first('tray1'), helper: first('helper1'), auto: first('Lab runs'), ch2: first('Chapter 2'), auto2: first('Shipyard runs'), ch3: first('Chapter 3'), cities: M.S.city, inc: inc.join(' ') });
  if (log && r === 0) for (const x of L) console.log(clock(x.t).padStart(6), x.what);
}
console.table(res.map(r => ({ ...r, gap: +r.gap.toFixed(1) })));
const bad = [];
for (const [i, r] of res.entries()) { if (r.min1 < 8) bad.push(`run ${i}: only ${r.min1} new things in the first minute`); if (r.gap > 30) bad.push(`run ${i}: ${r.gap.toFixed(0)} s with nothing new at ${r['gap at']}`); if (r.ch2 === '-') bad.push(`run ${i}: chapter 2 never opened`); }
if (bad.length) { console.log('FAIL\n ' + bad.join('\n ')); process.exit(1); } console.log('PASS');
