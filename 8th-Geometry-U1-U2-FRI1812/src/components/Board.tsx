import { useRef, useState, type ReactNode } from 'react';
import type { FigSpec } from '../geo/engine';
import { FigContent } from './FigureView';
import { edgesOf, type Shape, type Pt } from '../lib/template';

type Tool = 'seg' | 'tri' | 'sq' | 'par' | 'pt' | 'del';
const NEED: Record<string, number> = { seg: 2, tri: 3, sq: 2, par: 3, pt: 1 };
const GREEN = '#0a8a5f';
const d2 = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

function makeShape(tool: string, p: Pt[], c: Pt, name?: string): Shape {
  if (tool === 'seg') return { t: 'seg', p: [p[0], p[1]] };
  if (tool === 'tri') return { t: 'tri', p: [p[0], p[1], p[2]] };
  if (tool === 'sq') {
    const v = { x: p[1].x - p[0].x, y: p[1].y - p[0].y };
    let n = { x: -v.y, y: v.x };
    const m1 = { x: (p[0].x + p[1].x) / 2 + n.x / 2, y: (p[0].y + p[1].y) / 2 + n.y / 2 };
    const m2 = { x: (p[0].x + p[1].x) / 2 - n.x / 2, y: (p[0].y + p[1].y) / 2 - n.y / 2 };
    if (d2(m2, c) < d2(m1, c)) n = { x: -n.x, y: -n.y };
    return { t: 'sq', p: [{ x: p[0].x, y: p[0].y, n: p[0].n }, { x: p[1].x, y: p[1].y, n: p[1].n }, { x: p[1].x + n.x, y: p[1].y + n.y }, { x: p[0].x + n.x, y: p[0].y + n.y }] };
  }
  if (tool === 'par') return { t: 'par', p: [p[0], p[1], p[2], { x: p[0].x + p[2].x - p[1].x, y: p[0].y + p[2].y - p[1].y }] };
  return { t: 'pt', p: [p[0]], name };
}

const Icon = ({ k }: { k: string }): ReactNode => {
  const c = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  switch (k) {
    case 'seg': return <svg {...c}><path d="M4 19L20 5" /><circle cx="4" cy="19" r="1.6" fill="currentColor" /><circle cx="20" cy="5" r="1.6" fill="currentColor" /></svg>;
    case 'tri': return <svg {...c}><path d="M12 4L21 19H3z" /></svg>;
    case 'sq': return <svg {...c}><rect x="5" y="5" width="14" height="14" /></svg>;
    case 'par': return <svg {...c}><path d="M8 6h12l-4 12H4z" /></svg>;
    case 'pt': return <svg {...c}><circle cx="12" cy="12" r="3" fill="currentColor" /><path d="M12 3v3M12 18v3M3 12h3M18 12h3" /></svg>;
    case 'del': return <svg {...c}><path d="M5 16l8-9 6 6-5 5H8z" /><path d="M8 18h11" /></svg>;
    case 'undo': return <svg {...c}><path d="M9 7L4 12l5 5" /><path d="M4 12h10a6 6 0 010 8h-2" /></svg>;
    default: return <svg {...c}><path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13" /></svg>;
  }
};

export function Board({ spec, shapes, onChange }: { spec: FigSpec | null; shapes: Shape[]; onChange: (s: Shape[]) => void }) {
  const W = spec?.w ?? 460, H = spec?.h ?? 340;
  const ref = useRef<SVGSVGElement>(null);
  const [tool, setTool] = useState<Tool>('seg');
  const [cur, setCur] = useState<Pt[]>([]);
  const [hov, setHov] = useState<Pt | null>(null);
  const [name, setName] = useState('');
  const center: Pt = { x: W / 2, y: H / 2 };

  const named = (): Pt[] => {
    const out: Pt[] = [];
    if (spec) for (const k of Object.keys(spec.pts)) if (!spec.hid?.includes(k)) out.push({ x: spec.pts[k][0], y: spec.pts[k][1], n: k });
    for (const s of shapes) if (s.t === 'pt' && s.name) out.push({ ...s.p[0], n: s.name });
    return out;
  };
  const snap = (p: Pt): Pt => {
    let best: Pt | null = null, bd = 15;
    for (const q of named()) { const d = d2(p, q); if (d < bd) { bd = d; best = q; } }
    if (best) return { x: best.x, y: best.y, n: best.n };
    if (spec?.grid) { const g = spec.grid; return { x: g.ox + Math.round((p.x - g.ox) / g.s) * g.s, y: g.oy + Math.round((p.y - g.oy) / g.s) * g.s }; }
    if (!spec) return { x: Math.round(p.x / 10) * 10, y: Math.round(p.y / 10) * 10 };
    return { x: Math.round(p.x), y: Math.round(p.y) };
  };
  const toSvg = (e: React.MouseEvent | React.PointerEvent): Pt => {
    const svg = ref.current!;
    const q = svg.createSVGPoint();
    q.x = e.clientX; q.y = e.clientY;
    const r = q.matrixTransform(svg.getScreenCTM()!.inverse());
    return { x: r.x, y: r.y };
  };
  const hit = (p: Pt) => {
    let bi = -1, bd = 14;
    shapes.forEach((s, i) => {
      let d = 1e9;
      if (s.t === 'pt') d = d2(p, s.p[0]);
      else for (const [a, b] of edgesOf(s)) {
        const l2 = d2(a, b) ** 2 || 1;
        const t = Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / l2));
        d = Math.min(d, d2(p, { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) }));
      }
      if (d < bd) { bd = d; bi = i; }
    });
    return bi;
  };
  const onClick = (e: React.MouseEvent) => {
    const raw = toSvg(e);
    if (tool === 'del') { const i = hit(raw); if (i >= 0) onChange(shapes.filter((_, j) => j !== i)); return; }
    const p = snap(raw);
    const next = [...cur, p];
    if (next.length >= NEED[tool]) {
      onChange([...shapes, makeShape(tool, next, center, name.trim() || undefined)]);
      setCur([]);
    } else setCur(next);
  };
  const undo = () => { if (cur.length) setCur(cur.slice(0, -1)); else onChange(shapes.slice(0, -1)); };

  const prev = (): Shape | null => {
    if (!hov || !cur.length || tool === 'del') return null;
    const pts = [...cur, hov];
    return pts.length >= NEED[tool] ? makeShape(tool, pts, center) : { t: 'seg', p: [cur[cur.length - 1], hov] };
  };
  const pv = prev();
  const tools: [Tool, string][] = [['seg', 'قطعة'], ['tri', 'مثلث'], ['sq', 'مربع'], ['par', 'متوازي أضلاع'], ['pt', 'نقطة'], ['del', 'ممحاة']];
  const hint: Record<Tool, string> = {
    seg: 'انقر على نقطتين لرسم قطعة مستقيمة', tri: 'انقر على ثلاث نقاط لرسم مثلث', sq: 'انقر على نقطتين تمثلان ضلعاً، فيكتمل المربع',
    par: 'انقر على ثلاث رؤوس متتالية، فيكتمل متوازي الأضلاع', pt: 'انقر لوضع نقطة (اكتب اسمها أولاً إن أردت)', del: 'انقر على شكل أضفتَه لحذفه',
  };
  const shapeEl = (s: Shape, i: number, dashed = false): ReactNode => {
    if (s.t === 'pt') return (
      <g key={i}>
        <path d={`M${s.p[0].x},${s.p[0].y - 6}l6,6l-6,6l-6,-6z`} fill={GREEN} />
        {s.name && <text x={s.p[0].x + 12} y={s.p[0].y - 10} fontSize={20} className="plabel" fill={GREEN} stroke="#fff" strokeWidth={3} paintOrder="stroke">{s.name.replace(/'/g, '′')}</text>}
      </g>
    );
    if (s.t === 'seg') return <line key={i} x1={s.p[0].x} y1={s.p[0].y} x2={s.p[1].x} y2={s.p[1].y} stroke={GREEN} strokeWidth={2.6} strokeLinecap="round" strokeDasharray={dashed ? '6 5' : undefined} opacity={dashed ? 0.7 : 1} />;
    return <polygon key={i} points={s.p.map((q) => `${q.x},${q.y}`).join(' ')} fill="rgba(10,138,95,.08)" stroke={GREEN} strokeWidth={2.6} strokeLinejoin="round" strokeDasharray={dashed ? '6 5' : undefined} opacity={dashed ? 0.7 : 1} />;
  };

  return (
    <div className="board">
      <div className="toolbar" role="toolbar" aria-label="أدوات الرسم">
        {tools.map(([k, label]) => (
          <button key={k} type="button" className={`tool ${tool === k ? 'on' : ''}`} onClick={() => { setTool(k); setCur([]); }} aria-pressed={tool === k}>
            <Icon k={k} /><span>{label}</span>
          </button>
        ))}
        <span className="tsep" />
        <button type="button" className="tool" onClick={undo} disabled={!shapes.length && !cur.length}><Icon k="undo" /><span>تراجع</span></button>
        <button type="button" className="tool" onClick={() => { setCur([]); onChange([]); }} disabled={!shapes.length}><Icon k="clear" /><span>مسح إضافاتي</span></button>
      </div>
      <div className="boardhint">
        {tool === 'pt' && <label className="ptname">اسم النقطة <input dir="ltr" value={name} onChange={(e) => setName(e.target.value.slice(0, 3))} placeholder="K" aria-label="اسم النقطة" /></label>}
        <span>{hint[tool]}{cur.length > 0 && tool !== 'del' ? ` — تم تعيين ${cur.length} من ${NEED[tool]}` : ''}</span>
      </div>
      <svg ref={ref} viewBox={`0 0 ${W} ${H}`} className="boardsvg" style={{ direction: 'ltr', touchAction: 'manipulation' }} onClick={onClick}
        onPointerMove={(e) => setHov(snap(toSvg(e)))} onPointerLeave={() => setHov(null)} aria-label="ورقة الرسم">
        {!spec && (
          <g>
            <rect width={W} height={H} fill="#fff" />
            {Array.from({ length: Math.floor(W / 20) + 1 }, (_, i) => Array.from({ length: Math.floor(H / 20) + 1 }, (_, j) => <circle key={`${i}-${j}`} cx={i * 20} cy={j * 20} r={1.3} fill="#b6c3d4" />))}
          </g>
        )}
        {spec && <FigContent spec={spec} />}
        {shapes.map((s, i) => shapeEl(s, i))}
        {pv && shapeEl(pv, 999, true)}
        {cur.map((q, i) => <circle key={`c${i}`} cx={q.x} cy={q.y} r={5} fill="none" stroke={GREEN} strokeWidth={2} />)}
        {hov && tool !== 'del' && <circle cx={hov.x} cy={hov.y} r={hov.n ? 9 : 4} fill="none" stroke={GREEN} strokeWidth={1.5} opacity={0.8} />}
      </svg>
      <p className="boardnote">{spec ? 'الرسم الأصلي للسؤال ثابت، وما تضيفه يظهر باللون الأخضر.' : 'ورقة منقطة: استعمل الأدوات لرسم شكلك الخاص.'} الرسم اختياري ولا يمنعك من إكمال الحل.</p>
    </div>
  );
}
