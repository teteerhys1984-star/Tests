import { useState, useMemo, type ReactElement } from 'react';
import { FigSpec, P, add, sub, mul, unit, nrm, mid, lerp, dot, labelPositions } from '../geo/engine';

const INK = '#12365f', HI = '#0b7a75', MARK = '#c2410c', GRIDC = '#d3dde9';
const fmt = (n: number) => n.toFixed(2);
const pt = (p: P) => `${fmt(p[0])},${fmt(p[1])}`;
const disp = (n: string) => n.replace(/'/g, '′');

export function FigContent({ spec }: { spec: FigSpec }) {
  const g = (n: string) => spec.pts[n] ?? spec.extra![n];
  const L = useMemo(() => labelPositions(spec), [spec]);
  const names = Object.keys(spec.pts).filter((n) => !spec.hid?.includes(n));
  const all = names.map((n) => spec.pts[n]);
  const cen: P = [all.reduce((s, p) => s + p[0], 0) / all.length, all.reduce((s, p) => s + p[1], 0) / all.length];
  const els: ReactElement[] = [];
  let key = 0;
  const K = () => key++;

  if (spec.grid) {
    const { s, ox, oy, x0, x1, y0, y1 } = spec.grid;
    const X = (x: number) => ox + s * x, Y = (y: number) => oy - s * y;
    for (let x = x0; x <= x1; x++) els.push(<line key={K()} x1={X(x)} y1={Y(y1)} x2={X(x)} y2={Y(y0)} stroke={x === 0 ? INK : GRIDC} strokeWidth={x === 0 ? 1.6 : 1} />);
    for (let y = y0; y <= y1; y++) els.push(<line key={K()} x1={X(x0)} y1={Y(y)} x2={X(x1)} y2={Y(y)} stroke={y === 0 ? INK : GRIDC} strokeWidth={y === 0 ? 1.6 : 1} />);
    for (let x = x0; x <= x1; x++) if (x !== 0) els.push(<text key={K()} x={X(x)} y={Y(0) + 15} textAnchor="middle" fontSize={11} fill="#52627a" className="fnum">{x}</text>);
    for (let y = y0; y <= y1; y++) if (y !== 0) els.push(<text key={K()} x={X(0) - 8} y={Y(y)} textAnchor="end" dominantBaseline="central" fontSize={11} fill="#52627a" className="fnum">{y}</text>);
    els.push(<text key={K()} x={X(x1) + 2} y={Y(0) - 8} fontSize={14} fill={INK} className="fnum" fontStyle="italic">x</text>);
    els.push(<text key={K()} x={X(0) + 8} y={Y(y1) - 2} fontSize={14} fill={INK} className="fnum" fontStyle="italic">y</text>);
  }
  for (const f of spec.fills ?? []) els.push(<polygon key={K()} points={f.map((n) => pt(g(n))).join(' ')} fill="#dbeafe" opacity={0.6} />);

  for (const sg of spec.segs) {
    const [a, b, st] = sg as [string, string, string?];
    const style = st === 'd' ? { dash: '6 5', c: '#4b5d78', w: 1.7 } : st === 'g' ? { dash: undefined, c: '#8b9ab0', w: 1.4 } : st === 't' ? { dash: undefined, c: '#6b7d96', w: 1.5 } : st === 'h' ? { dash: undefined, c: HI, w: 2.6 } : { dash: undefined, c: INK, w: 2.4 };
    els.push(<line key={K()} x1={g(a)[0]} y1={g(a)[1]} x2={g(b)[0]} y2={g(b)[1]} stroke={style.c} strokeWidth={style.w} strokeDasharray={style.dash} strokeLinecap="round" />);
  }

  for (const m of spec.marks) {
    if (m.k === 'eq') {
      const a = g(m.a), b = g(m.b), c = mid(a, b), u = unit(sub(b, a)), nn = nrm(u), n = m.n ?? 1;
      let d = '';
      for (let i = 0; i < n; i++) {
        const o = add(c, mul(u, (i - (n - 1) / 2) * 5.5));
        d += `M${pt(add(o, mul(nn, 7)))}L${pt(sub(o, mul(nn, 7)))}`;
      }
      els.push(<path key={K()} d={d} stroke={MARK} strokeWidth={2.2} fill="none" strokeLinecap="round" />);
    } else if (m.k === 'par') {
      const a = g(m.a), b = g(m.b), c = mid(a, b), u = unit(sub(b, a)), nn = nrm(u), n = m.n ?? 1;
      let d = '';
      for (let i = 0; i < n; i++) {
        const o = add(c, mul(u, (i - (n - 1) / 2) * 7));
        d += `M${pt(add(add(o, mul(nn, 6)), mul(u, -3)))}L${pt(add(o, mul(u, 4)))}L${pt(add(sub(o, mul(nn, 6)), mul(u, -3)))}`;
      }
      els.push(<path key={K()} d={d} stroke={MARK} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />);
    } else if (m.k === 'rt') {
      const v = g(m.v), u1 = unit(sub(g(m.a), v)), u2 = unit(sub(g(m.b), v)), s = 12;
      els.push(<path key={K()} d={`M${pt(add(v, mul(u1, s)))}L${pt(add(v, mul(add(u1, u2), s)))}L${pt(add(v, mul(u2, s)))}`} stroke={MARK} strokeWidth={2} fill="none" />);
    } else if (m.k === 'arc') {
      const v = g(m.v), u1 = unit(sub(g(m.a), v)), u2 = unit(sub(g(m.b), v)), r = 22;
      const cr = u1[0] * u2[1] - u1[1] * u2[0];
      els.push(<path key={K()} d={`M${pt(add(v, mul(u1, r)))}A${r},${r} 0 0 ${cr > 0 ? 1 : 0} ${pt(add(v, mul(u2, r)))}`} stroke={MARK} strokeWidth={2} fill="none" />);
      if (m.txt) { const p = add(v, mul(unit(add(u1, u2)), r + 16)); els.push(<text key={K()} x={p[0]} y={p[1]} textAnchor="middle" dominantBaseline="central" fontSize={13} fill={MARK} className="fnum">{m.txt}</text>); }
    } else if (m.k === 'len') {
      const a = g(m.a), b = g(m.b), c = lerp(a, b, m.t ?? 0.5), nn = nrm(unit(sub(b, a)));
      const sign = (dot(nn, sub(c, cen)) >= 0 ? 1 : -1) * (m.side ?? 1);
      const p = add(c, mul(nn, sign * (m.off ?? 15)));
      els.push(<text key={K()} x={p[0]} y={p[1]} textAnchor="middle" dominantBaseline="central" fontSize={14.5} fill={INK} className="fnum flen" style={{ direction: 'ltr' }}>{m.txt}</text>);
    } else if (m.k === 'arrow') {
      const a = g(m.a), b = g(m.b), u = unit(sub(b, a)), nn = nrm(u), tip = sub(b, mul(u, 5));
      els.push(<g key={K()} stroke={MARK} fill={MARK}><line x1={a[0]} y1={a[1]} x2={tip[0]} y2={tip[1]} strokeWidth={2.4} strokeDasharray="7 4" /><polygon points={`${pt(b)} ${pt(add(sub(b, mul(u, 12)), mul(nn, 5.5)))} ${pt(sub(sub(b, mul(u, 12)), mul(nn, 5.5)))}`} stroke="none" /></g>);
    }
  }
  for (const n of names) els.push(<circle key={K()} cx={spec.pts[n][0]} cy={spec.pts[n][1]} r={3.6} fill={INK} />);
  for (const n of names) {
    const p = L[n];
    els.push(<text key={K()} x={p[0]} y={p[1]} textAnchor="middle" dominantBaseline="central" fontSize={22} fill={INK} className="plabel">{disp(n)}</text>);
  }
  return <>{els}</>;
}

export function FigureView({ spec, tag, big }: { spec: FigSpec; tag?: string; big?: boolean }) {
  const [zoom, setZoom] = useState(false);
  const svg = (
    <svg viewBox={`0 0 ${spec.w} ${spec.h}`} className="figsvg" role="img" aria-label={`شكل هندسي ${tag ?? ''}`} style={{ direction: 'ltr' }}>
      <FigContent spec={spec} />
    </svg>
  );
  return (
    <figure className={`figbox ${big ? 'figbig' : ''}`}>
      {tag && <span className="figtag">{tag}</span>}
      {svg}
      <button type="button" className="zoombtn" onClick={() => setZoom(true)} aria-label="تكبير الرسم">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M20 20l-4.8-4.8M10.5 7.5v6M7.5 10.5h6" /></svg>
        تكبير
      </button>
      <figcaption>{spec.caption}</figcaption>
      {zoom && (
        <div className="overlay" onClick={() => setZoom(false)} role="dialog" aria-modal="true">
          <div className="overlay-in" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="closebtn" onClick={() => setZoom(false)}>إغلاق ✕</button>
            {svg}
          </div>
        </div>
      )}
    </figure>
  );
}

