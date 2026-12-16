import { FIGS } from '../src/geo/figures';
import { runChecks, labelClearance } from '../src/geo/engine';
let bad = 0;
for (const [k, f] of Object.entries(FIGS)) {
  const r = runChecks(f);
  const fails = r.filter((x) => !x.ok);
  const cl = labelClearance(f).filter((c) => c.seg < 9 || c.other < 12);
  console.log(k, `checks ${r.length - fails.length}/${r.length}`, fails.map((x) => x.desc).join(' | '), cl.map((c) => `${c.name}:seg${c.seg.toFixed(1)}/oth${c.other.toFixed(1)}`).join(' '));
  bad += fails.length + cl.length;
}
console.log('problems', bad);
