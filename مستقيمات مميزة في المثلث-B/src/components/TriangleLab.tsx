import { useRef, useState } from "react";
import { type P, type Tri, pt, sub, unit, perp, mid, foot, derive, whereIn, dist, fix, cross } from "../lib/geo";
import { Canvas, Poly, Seg, Ln, Dot, Lab, Ticks, Right, AngMark, Circ, Handle, makeInv, useCv } from "./svg";
import { KIND, KINDS, type Kind, Toggle, Btn, Chip } from "./ui";

/* ------------------------------------------------------------------ shared line drawings */
export const V = (t: Tri) => [t.A, t.B, t.C];

export function TriBase({ t, fill = "#e9eefb", stroke = "#33415c", labels = true, names = ["A", "B", "C"] }: { t: Tri; fill?: string; stroke?: string; labels?: boolean; names?: string[] }) {
  return (
    <>
      <Poly pts={[t.A, t.B, t.C]} fill={fill} fillOp={0.75} stroke={stroke} w={2.4} />
      {labels && V(t).map((p, i) => <Lab key={i} p={p} t={names[i]} off={19} />)}
    </>
  );
}

/** altitude from vertex i */
export function AltLine({ t, i, c = KIND.alt.color, marks = true, ext = true, w = 2.6 }: { t: Tri; i: number; c?: string; marks?: boolean; ext?: boolean; w?: number }) {
  const v = V(t);
  const p = v[i];
  const q = v[(i + 1) % 3];
  const r = v[(i + 2) % 3];
  const f = foot(p, q, r);
  const s = sub(r, q);
  const tt = ((f.x - q.x) * s.x + (f.y - q.y) * s.y) / (s.x * s.x + s.y * s.y);
  const outside = tt < 0 || tt > 1;
  const near = tt < 0 ? q : r;
  const dirAlong = outside ? unit(sub(near, f)) : unit(sub(q, f));
  return (
    <g>
      {outside && ext && <Seg a={near} b={f} c="#64748b" w={1.6} dash="5 5" />}
      <Seg a={p} b={f} c={c} w={w} />
      {marks && <Right at={f} u={unit(sub(p, f))} v={dirAlong} c={c} />}
    </g>
  );
}

export function MedLine({ t, i, c = KIND.med.color, marks = true, w = 2.6 }: { t: Tri; i: number; c?: string; marks?: boolean; w?: number }) {
  const v = V(t);
  const p = v[i];
  const q = v[(i + 1) % 3];
  const r = v[(i + 2) % 3];
  const m = mid(q, r);
  return (
    <g>
      <Seg a={p} b={m} c={c} w={w} />
      {marks && (
        <>
          <Ticks a={q} b={m} n={i + 1} c={c} />
          <Ticks a={m} b={r} n={i + 1} c={c} />
        </>
      )}
    </g>
  );
}

export function BisLine({ t, i, c = KIND.bis.color, marks = true, w = 2.6 }: { t: Tri; i: number; c?: string; marks?: boolean; w?: number }) {
  const v = V(t);
  const p = v[i];
  const q = v[(i + 1) % 3];
  const r = v[(i + 2) % 3];
  const d = derive(t);
  const D = [d.da, d.db, d.dc][i];
  return (
    <g>
      <Seg a={p} b={D} c={c} w={w} />
      {marks && (
        <>
          <AngMark at={p} p1={q} p2={D} n={i + 1} c={c} r={26 + 0} />
          <AngMark at={p} p1={D} p2={r} n={i + 1} c={c} r={26} />
        </>
      )}
    </g>
  );
}

/** perpendicular bisector of the side opposite to vertex i */
export function PerpLine({ t, i, c = KIND.perp.color, marks = true, w = 2.6 }: { t: Tri; i: number; c?: string; marks?: boolean; w?: number }) {
  const v = V(t);
  const q = v[(i + 1) % 3];
  const r = v[(i + 2) % 3];
  const m = mid(q, r);
  const dir = unit(sub(r, q));
  const nrm = perp(dir);
  return (
    <g>
      <Ln a={m} b={pt(m.x + nrm.x, m.y + nrm.y)} c={c} w={w} />
      {marks && (
        <>
          <Right at={m} u={dir} v={nrm} c={c} />
          <Ticks a={q} b={m} n={2} c={c} />
          <Ticks a={m} b={r} n={2} c={c} />
        </>
      )}
    </g>
  );
}

export function Drawing({ t, kind, i, color, marks = true, labels = true, names }: { t: Tri; kind: Kind; i: number; color?: string; marks?: boolean; labels?: boolean; names?: string[] }) {
  const c = color ?? KIND[kind].color;
  return (
    <>
      <TriBase t={t} labels={labels} names={names} />
      {kind === "perp" && <PerpLine t={t} i={i} c={c} marks={marks} />}
      {kind === "alt" && <AltLine t={t} i={i} c={c} marks={marks} />}
      {kind === "med" && <MedLine t={t} i={i} c={c} marks={marks} />}
      {kind === "bis" && <BisLine t={t} i={i} c={c} marks={marks} />}
    </>
  );
}

export function KindFigure({ t, kind, i, color, w = 300, h = 220, marks = true, names }: { t: Tri; kind: Kind; i: number; color?: string; w?: number; h?: number; marks?: boolean; names?: string[] }) {
  const g = derive(t);
  return (
    <Canvas w={w} h={h} box={[0, -0.2, 12, 7.6 + (w / h < 1.4 ? 0 : 0)]} center={g.G} label={`رسم: ${KIND[kind].name}`}>
      <Drawing t={t} kind={kind} i={i} color={color} marks={marks} names={names} />
    </Canvas>
  );
}

/* ------------------------------------------------------------------ presets */
export const PRESETS: Record<string, { label: string; t: Tri }> = {
  acute: { label: "حاد الزوايا", t: { A: pt(5.2, 6.2), B: pt(1.6, 0.9), C: pt(9.8, 1.4) } },
  obtuse: { label: "منفرج في A", t: { A: pt(5.5, 4.4), B: pt(2, 1.5), C: pt(10, 1.5) } },
  right: { label: "قائم في A", t: { A: pt(3, 5.5), B: pt(1, 1.5), C: pt(9, 2.5) } },
  isosceles: { label: "متساوي الساقين", t: { A: pt(6, 6.4), B: pt(2.4, 0.8), C: pt(9.6, 0.8) } },
  equilateral: { label: "متساوي الأضلاع", t: { A: pt(6, 6.62), B: pt(2.7, 0.9), C: pt(9.3, 0.9) } },
  flat: { label: "شبه مستقيم", t: { A: pt(1, 1.2), B: pt(6, 1.9), C: pt(11, 1.3) } },
};
const BOX: [number, number, number, number] = [0, -1.5, 12, 7.5];
const CW = 640;
const CH = 480;
const inv = makeInv(CW, CH, BOX);

const WTXT = { inside: "داخل المثلث", outside: "خارج المثلث", on: "على أحد الأضلاع" } as const;

/* ------------------------------------------------------------------ the lab */
export function TriangleLab({
  kinds = ["perp", "alt", "med", "bis"],
  initial,
  circles = true,
  euler = false,
  presets = ["acute", "obtuse", "right", "isosceles", "equilateral"],
  init = "acute",
  readouts = ["type", "O", "H", "G", "I"],
  names = ["A", "B", "C"],
  accent = "#243049",
}: {
  kinds?: Kind[];
  initial?: Kind[];
  circles?: boolean;
  euler?: boolean;
  presets?: string[];
  init?: string;
  readouts?: ("type" | "O" | "H" | "G" | "I")[];
  names?: string[];
  accent?: string;
}) {
  const [tri, setTri] = useState<Tri>(PRESETS[init].t);
  const [cur, setCur] = useState(init);
  const [active, setActive] = useState<Kind[]>(initial ?? kinds);
  const [showCirc, setShowCirc] = useState(false);
  const [showEuler, setShowEuler] = useState(false);
  const [marks, setMarks] = useState(true);
  const [drag, setDrag] = useState<number | null>(null);
  const ref = useRef<SVGSVGElement>(null);
  const g = derive(tri);

  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    if (drag === null || !ref.current) return;
    const rc = ref.current.getBoundingClientRect();
    const p = inv(((e.clientX - rc.left) * CW) / rc.width, ((e.clientY - rc.top) * CH) / rc.height);
    const q = pt(Math.max(0.4, Math.min(11.6, p.x)), Math.max(-1.1, Math.min(7.1, p.y)));
    setTri((t) => ({ ...t, [["A", "B", "C"][drag]]: q }));
    setCur("");
  };
  const has = (k: Kind) => active.includes(k);
  const toggle = (k: Kind) => setActive((a) => (a.includes(k) ? a.filter((x) => x !== k) : [...a, k]));
  const centers: { k: Kind; p: P; n: string; dir: "nw" | "ne" | "se" | "sw" }[] = [
    { k: "perp", p: g.O, n: "O", dir: "nw" },
    { k: "alt", p: g.H, n: "H", dir: "ne" },
    { k: "med", p: g.G, n: "G", dir: "se" },
    { k: "bis", p: g.I, n: "I", dir: "sw" },
  ];
  const eulerOK = euler && kinds.length === 4;

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white/80 p-3 shadow-sm md:p-5">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {kinds.length > 1 &&
          kinds.map((k) => (
            <Toggle key={k} on={has(k)} onClick={() => toggle(k)} color={KIND[k].color}>
              {KIND[k].short}
            </Toggle>
          ))}
        {circles && (
          <Toggle on={showCirc} onClick={() => setShowCirc(!showCirc)} color="#2f6fcb">
            الدوائر
          </Toggle>
        )}
        {eulerOK && (
          <Toggle on={showEuler} onClick={() => setShowEuler(!showEuler)} color="#0f172a">
            مستقيم أويلر
          </Toggle>
        )}
        <Toggle on={marks} onClick={() => setMarks(!marks)} color="#64748b">
          العلامات
        </Toggle>
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-[#fcfbf8]" dir="ltr">
        <Canvas w={CW} h={CH} box={BOX} center={g.G} svgRef={ref} onPointerMove={move} onPointerUp={() => setDrag(null)} label="مختبر المثلث التفاعلي">
          {/* faint grid */}
          {Array.from({ length: 13 }).map((_, i) => (
            <Seg key={"gx" + i} a={pt(i, BOX[1])} b={pt(i, BOX[3])} c="#e8e4da" w={1} />
          ))}
          {Array.from({ length: 10 }).map((_, i) => (
            <Seg key={"gy" + i} a={pt(0, BOX[1] + i)} b={pt(12, BOX[1] + i)} c="#e8e4da" w={1} />
          ))}
          <Poly pts={[tri.A, tri.B, tri.C]} fill="#e5ecfa" fillOp={0.8} stroke="#33415c" w={2.6} />
          {!g.degenerate && (
            <>
              {showCirc && has("perp") && <Circ c={g.O} r={g.R} stroke={KIND.perp.color} w={2} dash="7 6" />}
              {showCirc && has("bis") && <Circ c={g.I} r={g.r} stroke={KIND.bis.color} w={2} fill={KIND.bis.color} fillOp={0.07} />}
              {has("perp") && [0, 1, 2].map((i) => <PerpLine key={"p" + i} t={tri} i={i} marks={marks} w={2.2} />)}
              {has("alt") && [0, 1, 2].map((i) => <AltLine key={"a" + i} t={tri} i={i} marks={marks} w={2.4} />)}
              {has("alt") && [0, 1, 2].map((i) => {
                const v = V(tri);
                return <Ln key={"al" + i} a={v[i]} b={[g.fa, g.fb, g.fc][i]} c={KIND.alt.color} w={1.2} dash="3 6" op={0.55} />;
              })}
              {has("med") && [0, 1, 2].map((i) => <MedLine key={"m" + i} t={tri} i={i} marks={marks} w={2.4} />)}
              {has("bis") && [0, 1, 2].map((i) => <BisLine key={"b" + i} t={tri} i={i} marks={marks} w={2.4} />)}
              {showEuler && eulerOK && dist(g.O, g.H) > 0.02 && <Ln a={g.O} b={g.H} c="#0f172a" w={2} dash="2 5" />}
              {centers.map(
                (c) =>
                  (has(c.k) || (showEuler && eulerOK && c.k !== "bis")) && (
                    <g key={c.n}>
                      <Dot p={c.p} c={KIND[c.k].color} r={6} />
                      <Lab p={c.p} t={c.n} dir={c.dir} c={KIND[c.k].dark} off={16} />
                    </g>
                  )
              )}
            </>
          )}
          {[tri.A, tri.B, tri.C].map((p, i) => (
            <Lab key={"l" + i} p={p} t={names[i]} off={30} c="#1a2440" />
          ))}
          {[tri.A, tri.B, tri.C].map((p, i) => (
            <Handle key={"h" + i} p={p} c="#243049" onDown={(e) => { (e.target as Element).releasePointerCapture?.(e.pointerId); setDrag(i); }} />
          ))}
        </Canvas>
        {g.degenerate && <div className="absolute inset-x-0 top-3 mx-auto w-fit rounded-full bg-rose-100 px-4 py-1 text-sm font-bold text-rose-700">الرؤوس شبه متراصفة — ابتعد قليلًا</div>}
        <div className="pointer-events-none absolute bottom-2 left-3 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-slate-500">☝ اسحب الرؤوس</div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-slate-500">أشكال جاهزة:</span>
        {presets.map((p) => (
          <button
            key={p}
            onClick={() => {
              setTri(PRESETS[p].t);
              setCur(p);
            }}
            className="rounded-full border px-3 py-1 text-sm font-semibold transition-all hover:-translate-y-0.5"
            style={cur === p ? { background: accent, color: "#fff", borderColor: accent } : { background: "#fff", color: "#475569", borderColor: "#d5dbe7" }}
          >
            {PRESETS[p].label}
          </button>
        ))}
        <Btn ghost color="#64748b" onClick={() => { setTri(PRESETS[init].t); setCur(init); }}>
          ↺ إعادة
        </Btn>
      </div>

      {!g.degenerate && (
        <div className="mt-4 grid gap-2.5 text-sm sm:grid-cols-2">
          {readouts.includes("type") && (
            <div className="rounded-2xl bg-slate-50 p-3 sm:col-span-2">
              <b>نوع المثلث:</b> <Chip color="#2f6fcb">{g.kind === "acute" ? "حاد الزوايا" : g.kind === "right" ? "قائم الزاوية" : "منفرج الزاوية"}</Chip>
              <span className="mr-2 text-slate-500">
                الزوايا: <span className="num-ltr">{fix(g.angA, 1)}° , {fix(g.angB, 1)}° , {fix(g.angC, 1)}°</span> (المجموع <span className="num-ltr">180°</span>)
              </span>
            </div>
          )}
          {readouts.includes("O") && has("perp") && (
            <div className="rounded-2xl p-3" style={{ background: KIND.perp.soft }}>
              <b style={{ color: KIND.perp.dark }}>O — تلاقي المحاور:</b> {WTXT[whereIn(g.O, tri)]}
              <div className="text-slate-600">
                <span className="num-ltr">OA = OB = OC = {fix(g.R)}</span> ← نصف قطر الدائرة المحيطة
              </div>
            </div>
          )}
          {readouts.includes("H") && has("alt") && (
            <div className="rounded-2xl p-3" style={{ background: KIND.alt.soft }}>
              <b style={{ color: KIND.alt.dark }}>H — تلاقي الارتفاعات:</b> {g.kind === "right" ? "تنطبق على رأس الزاوية القائمة" : WTXT[whereIn(g.H, tri)]}
              <div className="text-slate-600">{g.kind === "obtuse" ? "المثلث منفرج ← الارتفاعات (امتداداتها) تتلاقى خارجه" : g.kind === "right" ? "H = A (رأس الزاوية القائمة)" : "المثلث حاد ← الارتفاعات تتلاقى داخله"}</div>
            </div>
          )}
          {readouts.includes("G") && has("med") && (
            <div className="rounded-2xl p-3" style={{ background: KIND.med.soft }}>
              <b style={{ color: KIND.med.dark }}>G — تلاقي المتوسطات:</b> دائمًا داخل المثلث
              <div className="text-slate-600">
                <span className="num-ltr">AG = {fix(dist(tri.A, g.G))}</span> ، <span className="num-ltr">GA′ = {fix(dist(g.G, g.ma))}</span> ← النسبة <span className="num-ltr">{fix(dist(tri.A, g.G) / dist(g.G, g.ma))} : 1</span>
              </div>
            </div>
          )}
          {readouts.includes("I") && has("bis") && (
            <div className="rounded-2xl p-3" style={{ background: KIND.bis.soft }}>
              <b style={{ color: KIND.bis.dark }}>I — تلاقي المنصّفات:</b> دائمًا داخل المثلث
              <div className="text-slate-600">
                نصف قطر الدائرة الداخلة <span className="num-ltr">r = {fix(g.r)}</span>
              </div>
            </div>
          )}
          {showEuler && eulerOK && (
            <div className="rounded-2xl bg-slate-100 p-3 sm:col-span-2">
              <b>مستقيم أويلر:</b> <span className="num-ltr">O , G , H</span> على استقامة واحدة، و{" "}
              <span className="num-ltr">OG : GH = {dist(g.O, g.H) < 0.02 ? "—" : `1 : ${fix(dist(g.G, g.H) / Math.max(1e-9, dist(g.O, g.G)), 2)}`}</span>
              {dist(g.O, g.H) < 0.02 && " (المثلث متساوي الأضلاع: النقاط الثلاث تنطبق)"}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** quick helper to tell which sign convention is used – exported for tests of orientation */
export const orient = (t: Tri) => cross(sub(t.B, t.A), sub(t.C, t.A));
export { useCv, KINDS };
