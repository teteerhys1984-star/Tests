import { useRef, useState } from "react";
import {
  type P,
  mid,
  foot,
  dist,
  centroid,
  circumcenter,
  incenter,
  inradius,
  orthocenter,
  bisectorFoot,
  angleAt,
  perp,
  unit,
  sub,
  add,
  mul,
  cross,
} from "../lib/geo";
import { COL, Dot, Lbl, Poly, Seg, Tick } from "./svgkit";
import { Chip } from "./ui";

const W = 520;
const H = 360;

const PRESETS: { name: string; pts: [P, P, P] }[] = [
  { name: "حاد الزوايا", pts: [[250, 50], [110, 290], [410, 270]] },
  { name: "قائم الزاوية", pts: [[120, 60], [120, 290], [400, 290]] },
  { name: "منفرج الزاوية", pts: [[200, 170], [90, 290], [430, 290]] },
  { name: "متساوي الساقين", pts: [[260, 45], [130, 295], [390, 295]] },
  { name: "متساوي الأضلاع", pts: [[260, 40], [125, 274], [395, 274]] },
];

const TOGGLES = [
  { k: "med", label: "المتوسطات", color: COL.clay },
  { k: "alt", label: "الارتفاعات", color: COL.sky },
  { k: "bis", label: "المنصفات", color: COL.teal },
  { k: "perp", label: "محاور الأضلاع", color: COL.plum },
] as const;

function inside(p: P, a: P, b: P, c: P) {
  const d1 = cross(sub(b, a), sub(p, a));
  const d2 = cross(sub(c, b), sub(p, b));
  const d3 = cross(sub(a, c), sub(p, c));
  const neg = d1 < -0.5 || d2 < -0.5 || d3 < -0.5;
  const pos = d1 > 0.5 || d2 > 0.5 || d3 > 0.5;
  return !(neg && pos);
}

export default function Lab() {
  const [pts, setPts] = useState<[P, P, P]>(PRESETS[0].pts);
  const [on, setOn] = useState<Record<string, boolean>>({ med: true, alt: false, bis: false, perp: false, circ: false, incirc: false, euler: false });
  const [drag, setDrag] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const [A, B, C] = pts;
  const G = centroid(A, B, C);
  const O = circumcenter(A, B, C);
  const Hh = orthocenter(A, B, C);
  const I = incenter(A, B, C);
  const angs = [angleAt(A, B, C), angleAt(B, A, C), angleAt(C, A, B)];
  const maxAng = Math.max(...angs);
  const type = Math.abs(maxAng - 90) < 1.2 ? "قائم الزاوية" : maxAng > 90 ? "منفرج الزاوية" : "حاد الزوايا";
  const sides = [dist(B, C), dist(A, C), dist(A, B)];
  const eq = (x: number, y: number) => Math.abs(x - y) < 4;
  const sideType =
    eq(sides[0], sides[1]) && eq(sides[1], sides[2])
      ? "متساوي الأضلاع"
      : eq(sides[0], sides[1]) || eq(sides[1], sides[2]) || eq(sides[0], sides[2])
        ? "متساوي الساقين"
        : "مختلف الأضلاع";

  const toSvg = (e: React.PointerEvent) => {
    const r = svgRef.current!.getBoundingClientRect();
    return [
      Math.max(18, Math.min(W - 18, ((e.clientX - r.left) * W) / r.width)),
      Math.max(18, Math.min(H - 18, ((e.clientY - r.top) * H) / r.height)),
    ] as P;
  };

  const onMove = (e: React.PointerEvent) => {
    if (drag === null) return;
    const p = toSvg(e);
    setPts((old) => old.map((q, i) => (i === drag ? p : q)) as [P, P, P]);
  };

  const verts = [A, B, C];
  const names = ["A", "B", "C"];
  const opp = (i: number): [P, P] => (i === 0 ? [B, C] : i === 1 ? [A, C] : [A, B]);

  const LONG = 700;

  return (
    <div className="grid lg:grid-cols-[1fr_300px] gap-5 items-start">
      <div>
        <div
          className="rounded-3xl overflow-hidden border border-[#dfe6df] grid-paper shadow-[0_6px_24px_-14px_rgba(43,58,66,0.35)] "
        >
          <svg
            ref={svgRef}
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto block select-none"
            style={{ direction: "ltr" }}
            onPointerMove={onMove}
            onPointerUp={() => setDrag(null)}
            onPointerLeave={() => setDrag(null)}
          >
            {on.circ && <circle cx={O[0]} cy={O[1]} r={dist(O, A)} fill="rgba(138,123,168,0.06)" stroke={COL.plum} strokeWidth={2} strokeDasharray="6 6" />}
            {on.incirc && <circle cx={I[0]} cy={I[1]} r={inradius(A, B, C)} fill="rgba(91,134,163,0.14)" stroke={COL.sky} strokeWidth={2} />}
            <Poly points={[A, B, C]} />

            {on.perp &&
              [0, 1, 2].map((i) => {
                const [p, q] = opp(i);
                const m = mid(p, q);
                const d = unit(perp(sub(q, p)));
                return (
                  <g key={"pp" + i}>
                    <Seg a={sub(m, mul(d, LONG))} b={add(m, mul(d, LONG))} color={COL.plum} w={2} dash="8 5" />
                    <Tick a={p} b={m} color={COL.plum} />
                    <Tick a={m} b={q} color={COL.plum} />
                  </g>
                );
              })}
            {on.med &&
              [0, 1, 2].map((i) => {
                const [p, q] = opp(i);
                return <Seg key={"m" + i} a={verts[i]} b={mid(p, q)} color={COL.clay} w={2.6} />;
              })}
            {on.alt &&
              [0, 1, 2].map((i) => {
                const [p, q] = opp(i);
                const f = foot(verts[i], p, q);
                const t = (f[0] - p[0]) * (q[0] - p[0]) + (f[1] - p[1]) * (q[1] - p[1]);
                const l2 = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2;
                const out = t < 0 || t > l2;
                return (
                  <g key={"a" + i}>
                    {out && <Seg a={t < 0 ? p : q} b={f} color={COL.sky} w={1.8} dash="3 5" />}
                    <Seg a={verts[i]} b={f} color={COL.sky} w={2.6} />
                    <Dot p={f} r={3} color={COL.sky} />
                  </g>
                );
              })}
            {on.bis &&
              [0, 1, 2].map((i) => {
                const [p, q] = opp(i);
                return <Seg key={"b" + i} a={verts[i]} b={bisectorFoot(verts[i], p, q)} color={COL.teal} w={2.6} />;
              })}
            {on.euler && <Seg a={O} b={Hh} color={COL.gold} w={3} dash="2 6" />}

            {on.perp && <Dot p={O} r={6} color={COL.plum} />}
            {on.perp && <Lbl p={O} t="O" dx={-12} dy={-12} color={COL.plum} size={19} />}
            {on.alt && <Dot p={Hh} r={6} color={COL.sky} />}
            {on.alt && <Lbl p={Hh} t="H" dx={13} dy={-12} color={COL.sky} size={19} />}
            {on.med && <Dot p={G} r={6} color={COL.clay} />}
            {on.med && <Lbl p={G} t="G" dx={13} dy={13} color={COL.clay} size={19} />}
            {on.bis && <Dot p={I} r={6} color={COL.teal} />}
            {on.bis && <Lbl p={I} t="I" dx={-12} dy={14} color={COL.teal} size={19} />}

            {verts.map((p, i) => (
              <g
                key={i}
                style={{ cursor: drag === i ? "grabbing" : "grab", touchAction: "none" }}
                onPointerDown={(e) => {
                  (e.currentTarget as SVGGElement).setPointerCapture?.(e.pointerId);
                  setDrag(i);
                }}
              >
                <circle cx={p[0]} cy={p[1]} r={22} fill="transparent" />
                <circle cx={p[0]} cy={p[1]} r={drag === i ? 12 : 9} fill={COL.ink} stroke="#fff" strokeWidth={3} />
                <Lbl p={p} t={names[i]} dx={i === 0 ? 0 : i === 1 ? -22 : 22} dy={i === 0 ? -24 : 6} size={22} weight={600} />
              </g>
            ))}
          </svg>
        </div>
        <p className="text-xs text-ink/55 mt-2 text-center">اسحب الرؤوس A و B و C بإصبعك أو بالفأرة وراقب ما يحدث للنقاط المميزة ✨</p>
      </div>

      <div className="space-y-4">
        <div>
          <div className="text-sm font-semibold mb-2 text-ink/70">أظهِر المستقيمات المميزة</div>
          <div className="flex flex-wrap gap-2">
            {TOGGLES.map((t) => (
              <button
                key={t.k}
                onClick={() => setOn((o) => ({ ...o, [t.k]: !o[t.k] }))}
                className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all cursor-pointer ${
                  on[t.k] ? "text-white shadow-md" : "bg-white text-ink/70 border-[#d9e3dc] hover:bg-mist"
                }`}
                style={on[t.k] ? { background: t.color, borderColor: t.color } : undefined}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {[
              { k: "circ", label: "الدائرة المحيطة" },
              { k: "incirc", label: "الدائرة الداخلية" },
              { k: "euler", label: "خط أويلر" },
            ].map((t) => (
              <button
                key={t.k}
                onClick={() => {
                  setOn((o) => {
                    const n = { ...o, [t.k]: !o[t.k] };
                    if (t.k === "circ" && n.circ) n.perp = true;
                    if (t.k === "incirc" && n.incirc) n.bis = true;
                    if (t.k === "euler" && n.euler) {
                      n.perp = true;
                      n.alt = true;
                      n.med = true;
                    }
                    return n;
                  });
                }}
                className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all cursor-pointer ${
                  on[t.k] ? "bg-ink text-white border-ink shadow-md" : "bg-white text-ink/70 border-[#d9e3dc] hover:bg-mist"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="text-sm font-semibold mb-2 text-ink/70">أشكال جاهزة</div>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((p) => (
              <button
                key={p.name}
                onClick={() => setPts(p.pts)}
                className="px-3 py-1 rounded-xl text-xs font-medium bg-[#f8f1e4] border border-[#eadfc9] text-ink/80 hover:bg-[#f2e6cf] cursor-pointer"
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white/80 border border-[#e3e8e2] p-3.5 text-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-ink/60">نوع المثلث</span>
            <b>
              {type} • {sideType}
            </b>
          </div>
          <div className="flex items-center justify-between" dir="ltr">
            <span className="font-semibold tabular-nums">∠A = {angs[0].toFixed(0)}°</span>
            <span className="font-semibold tabular-nums">∠B = {angs[1].toFixed(0)}°</span>
            <span className="font-semibold tabular-nums">∠C = {angs[2].toFixed(0)}°</span>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            <Chip ok={inside(G, A, B, C)}>G {inside(G, A, B, C) ? "داخل" : "خارج"}</Chip>
            <Chip ok={inside(I, A, B, C)}>I {inside(I, A, B, C) ? "داخل" : "خارج"}</Chip>
            <Chip ok={inside(O, A, B, C) && type !== "قائم الزاوية"} className={type === "قائم الزاوية" ? "!bg-[#fbf0d3] !text-[#8a6a14] !border-[#ecd9a0]" : ""}>
              O {type === "قائم الزاوية" ? "على الوتر" : inside(O, A, B, C) ? "داخل" : "خارج"}
            </Chip>
            <Chip ok={inside(Hh, A, B, C) && type !== "قائم الزاوية"} className={type === "قائم الزاوية" ? "!bg-[#fbf0d3] !text-[#8a6a14] !border-[#ecd9a0]" : ""}>
              H {type === "قائم الزاوية" ? "عند الرأس القائم" : inside(Hh, A, B, C) ? "داخل" : "خارج"}
            </Chip>
          </div>
          {on.euler && (
            <div className="text-xs text-ink/70 pt-1 leading-relaxed">
              ✨ النقاط <span className="ltr">O , G , H</span> على استقامة واحدة، و{" "}
              <span className="ltr">HG = 2·GO</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
