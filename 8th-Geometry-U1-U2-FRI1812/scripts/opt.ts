import { FIGS } from '../src/geo/figures';
import { labelPositions, distSeg, dist, lerp, sub, unit, nrm, add, mul, P } from '../src/geo/engine';
const s = FIGS.q7;
const L = labelPositions(s);
const segs = s.segs.map(([a, b]) => [s.pts[a], s.pts[b]] as [P, P]);
const ticks = s.marks.filter((m) => m.k === 'eq').map((m: any) => lerp(s.pts[m.a], s.pts[m.b], 0.5));
for (const [a, b] of [['A', 'C'], ['B', 'D']]) {
  let best: any = null;
  for (let t = 0.1; t <= 0.9; t += 0.02) for (const sg of [1, -1]) {
    const A = s.pts[a], B = s.pts[b];
    const c = lerp(A, B, t), n = nrm(unit(sub(B, A)));
    const q = add(c, mul(n, sg * 16));
    let cl = 99;
    for (const x of [-18, 0, 18]) {
      const p: P = [q[0] + x, q[1]];
      segs.forEach(([x1, y1], i) => { const [,] = [0]; const d = distSeg(p, x1, segs[i][1]); const own = (s.segs[i][0] === a && s.segs[i][1] === b); if (!own) cl = Math.min(cl, d); });
      for (const k of Object.keys(L)) cl = Math.min(cl, dist(p, L[k]) - 4);
      for (const k of ticks) cl = Math.min(cl, dist(p, k) - 4);
    }
    if (!best || cl > best.cl) best = { t: +t.toFixed(2), sg, cl };
  }
  const A=s.pts[a],B=s.pts[b];const c=lerp(A,B,best.t);const n=nrm(unit(sub(B,A)));
const vs=Object.keys(s.pts).map(k=>s.pts[k]);const cen:P=[vs.reduce((x,p)=>x+p[0],0)/vs.length,vs.reduce((x,p)=>x+p[1],0)/vs.length];
const out=((n[0]*(c[0]-cen[0])+n[1]*(c[1]-cen[1]))>=0?1:-1);
console.log(a+b,best,'side',best.sg*out);
}
