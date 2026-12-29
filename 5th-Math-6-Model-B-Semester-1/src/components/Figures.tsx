import { Tex, T } from "../lib/tex";
import type { Fig } from "../data/types";

const seq = (n: number) => Array.from({ length: n }, (_, i) => i);

function Lb({ x, y, t, w = 90, size = 15, color }: { x: number; y: number; t: string; w?: number; size?: number; color?: string }) {
  return (
    <foreignObject x={x - w / 2} y={y - 16} width={w} height={32} style={{ pointerEvents: "none", overflow: "visible" }}>
      <div style={{ textAlign: "center", fontSize: size, lineHeight: "32px", color: color || "var(--ink)", direction: "ltr" }}>
        {/[ء-ي]/.test(t) ? <span dir="rtl"><T s={t} /></span> : <Tex s={t} />}
      </div>
    </foreignObject>
  );
}

export type FigProps = { fig: Fig; val?: string; set?: (v: string) => void };

/* ───────── مئوية: شبكة 10×10 ───────── */
function Grid100({ fig, val, set }: FigProps) {
  const cols = fig.cols || 10;
  const rows = fig.rows || 10;
  const sel = new Set((val || "").split(",").filter(Boolean).map(Number));
  const cs = 26;
  const toggle = (i: number) => {
    if (!set) return;
    const n = new Set(sel);
    n.has(i) ? n.delete(i) : n.add(i);
    set([...n].sort((a, b) => a - b).join(","));
  };
  const staticShade = (i: number) => (fig.cells ? fig.cells.includes(i) : i < (fig.n || 0));
  return (
    <div className="figwrap">
      <svg className="fig" viewBox={`0 0 ${cols * cs + 12} ${rows * cs + 12}`} style={{ direction: "ltr", maxWidth: 320 }}>
        {seq(cols * rows).map((i) => {
          const on = set ? sel.has(i) : staticShade(i);
          return (
            <rect
              key={i}
              x={6 + (i % cols) * cs}
              y={6 + Math.floor(i / cols) * cs}
              width={cs}
              height={cs}
              rx={3}
              onClick={() => toggle(i)}
              style={{ fill: on ? "var(--acc)" : "var(--soft)", stroke: "var(--p)", strokeWidth: 1, cursor: set ? "pointer" : "default", opacity: on ? 1 : 0.9 }}
            />
          );
        })}
        <rect x={6} y={6} width={cols * cs} height={rows * cs} fill="none" style={{ stroke: "var(--pd)", strokeWidth: 2.5 }} />
      </svg>
      {set && (
        <div className="row figbar">
          <span>المظلّل الآن: <b><Tex s={String(sel.size)} /></b> من <Tex s={String(cols * rows)} /></span>
          <button type="button" onClick={() => set("")}>مسح التظليل</button>
        </div>
      )}
    </div>
  );
}

/* ───────── مستقيم الأعداد ───────── */
function labelOf(x: number, den?: number) {
  if (!den) return String(Math.round(x * 1000) / 1000);
  const whole = Math.floor(x + 1e-9);
  const rem = Math.round((x - whole) * den);
  if (rem === 0) return String(whole);
  return `${whole ? whole : ""}\\tfrac{${rem}}{${den}}`;
}
function NumLine({ fig, val, set }: FigProps) {
  const { from = 0, to = 1, step = 0.1, den, marks = [], every = 1 } = fig;
  const n = Math.round((to - from) / step);
  const X = (v: number) => 40 + ((v - from) / (to - from)) * 560;
  const pick = val !== undefined && val !== "" ? Number(val) : undefined;
  return (
    <div className="figwrap">
      <svg className="fig" viewBox="0 0 640 130" style={{ direction: "ltr", maxWidth: 560 }}>
        <path d="M20 70H620m-10 -6 10 6 -10 6" style={{ stroke: "var(--ink)", strokeWidth: 2.4, fill: "none" }} />
        {seq(n + 1).map((i) => {
          const v = from + i * step;
          const big = i % every === 0;
          return (
            <g key={i}>
              <path d={`M${X(v)} ${big ? 58 : 62}V82`} style={{ stroke: "var(--ink)", strokeWidth: big ? 2 : 1.2 }} />
              {big && <Lb x={X(v)} y={100} t={labelOf(v, den)} w={70} size={14} />}
              {set && <circle cx={X(v)} cy={70} r={Math.min(18, 280 / n)} className="hit" onClick={() => set(String(Math.round(v * 1000) / 1000))} />}
            </g>
          );
        })}
        {marks.map((m: { at: number; l: string }, i: number) => (
          <g key={i}>
            <path d={`M${X(m.at)} 70V40`} style={{ stroke: "var(--acc)", strokeWidth: 2 }} />
            <circle cx={X(m.at)} cy={70} r={6.5} style={{ fill: "var(--acc)", stroke: "#fff", strokeWidth: 2 }} />
            <Lb x={X(m.at)} y={26} t={m.l} w={40} size={17} color="var(--pd)" />
          </g>
        ))}
        {pick !== undefined && !isNaN(pick) && (
          <g>
            <path d={`M${X(pick)} 70V40`} style={{ stroke: "var(--pd)", strokeWidth: 2 }} />
            <circle cx={X(pick)} cy={70} r={8} style={{ fill: "var(--pd)", stroke: "#fff", strokeWidth: 2 }} />
            <Lb x={X(pick)} y={26} t={fig.pointName || "D"} w={40} size={17} color="var(--pd)" />
          </g>
        )}
      </svg>
      {set && <div className="figbar">اضغط على التدريج المناسب لتحديد النقطة{pick !== undefined && !isNaN(pick) && <> — اخترتَ <b><Tex s={String(pick)} /></b></>}</div>}
    </div>
  );
}

/* ───────── أشرطة الكسور ───────── */
function Bars({ fig }: FigProps) {
  const rows: { den: number; num: number; l?: string }[] = fig.rows;
  const W = 480;
  return (
    <svg className="fig" viewBox={`0 0 ${W + 90} ${rows.length * 52 + 14}`} style={{ direction: "ltr", maxWidth: 520 }}>
      {rows.map((r, ri) => (
        <g key={ri} transform={`translate(70 ${10 + ri * 52})`}>
          {r.l && <Lb x={-30} y={20} t={r.l} w={60} size={17} color="var(--pd)" />}
          {seq(r.den).map((i) => (
            <rect key={i} x={(i * W) / r.den} y={0} width={W / r.den} height={40} rx={4}
              style={{ fill: i < r.num ? "var(--acc)" : "var(--soft)", stroke: "var(--p)", strokeWidth: 1.6 }} />
          ))}
        </g>
      ))}
    </svg>
  );
}

/* ───────── دوائر مقسّمة ───────── */
function Pies({ fig }: FigProps) {
  const items: { den: number; num: number; l?: string }[] = fig.items;
  const R = 52;
  return (
    <svg className="fig" viewBox={`0 0 ${items.length * 150} 180`} style={{ direction: "ltr", maxWidth: 150 * items.length }}>
      {items.map((it, k) => {
        const cx = 75 + k * 150, cy = 70;
        return (
          <g key={k}>
            {seq(it.den).map((i) => {
              const a0 = (i / it.den) * 2 * Math.PI - Math.PI / 2;
              const a1 = ((i + 1) / it.den) * 2 * Math.PI - Math.PI / 2;
              const large = a1 - a0 > Math.PI ? 1 : 0;
              const d = it.den === 1 ? `M${cx} ${cy - R}A${R} ${R} 0 1 1 ${cx - 0.01} ${cy - R}Z` :
                `M${cx} ${cy}L${cx + R * Math.cos(a0)} ${cy + R * Math.sin(a0)}A${R} ${R} 0 ${large} 1 ${cx + R * Math.cos(a1)} ${cy + R * Math.sin(a1)}Z`;
              return <path key={i} d={d} style={{ fill: i < it.num ? "var(--acc)" : "var(--soft)", stroke: "var(--p)", strokeWidth: 1.8 }} />;
            })}
            {it.l && <Lb x={cx} y={154} t={it.l} w={140} size={16} color="var(--pd)" />}
          </g>
        );
      })}
    </svg>
  );
}

/* ───────── نموذج المساحة للضرب ───────── */
function Area({ fig }: FigProps) {
  const a: number[] = fig.a; // أجزاء العدد الأول (أفقي)
  const b: number[] = fig.b; // أجزاء العدد الثاني (عمودي)
  const hide: string[] = fig.hide || [];
  const W = 400, H = 190;
  const share = (arr: number[], T: number) => {
    const t = arr.reduce((p, q) => p + q, 0);
    const raw = arr.map((x) => Math.max(x / t, 0.24));
    const rt = raw.reduce((p, q) => p + q, 0);
    return raw.map((x) => (x / rt) * T);
  };
  const wa = share(a, W);
  const hb = share(b, H);
  let y0 = 0;
  return (
    <svg className="fig" viewBox="0 0 480 250" style={{ direction: "ltr", maxWidth: 470 }}>
      <g transform="translate(60 40)">
        {b.map((bv, r) => {
          let x0 = 0;
          const row = a.map((av, c) => {
            const el = (
              <g key={c}>
                <rect x={x0} y={y0} width={wa[c]} height={hb[r]} style={{ fill: (r + c) % 2 ? "var(--soft2)" : "var(--soft)", stroke: "var(--p)", strokeWidth: 1.8 }} />
                <Lb x={x0 + wa[c] / 2} y={y0 + hb[r] / 2} t={hide.includes(`${r},${c}`) ? "?" : String(av * bv)} w={110} size={17} />
              </g>
            );
            x0 += wa[c];
            return el;
          });
          const lab = <Lb key={"l" + r} x={-28} y={y0 + hb[r] / 2} t={String(bv)} w={50} size={16} color="var(--pd)" />;
          y0 += hb[r];
          return <g key={r}>{row}{lab}</g>;
        })}
        {(() => {
          let x = 0;
          return a.map((av, c) => {
            const e = <Lb key={c} x={x + wa[c] / 2} y={-18} t={String(av)} w={80} size={16} color="var(--pd)" />;
            x += wa[c];
            return e;
          });
        })()}
      </g>
    </svg>
  );
}

/* ───────── خطّان زمنيان للمضاعفات ───────── */
function Timeline({ fig }: FigProps) {
  const { a, b, max, la = "أ", lb = "ب" } = fig;
  const X = (v: number) => 40 + (v / max) * 540;
  const gcd = (x: number, y: number): number => (y ? gcd(y, x % y) : x);
  const lcm = (a * b) / gcd(a, b);
  const rows = [{ v: a, y: 36, l: la }, { v: b, y: 96, l: lb }];
  return (
    <svg className="fig" viewBox="0 0 640 150" style={{ direction: "ltr", maxWidth: 600 }}>
      {rows.map((r) => (
        <g key={r.l}>
          <path d={`M40 ${r.y}H590`} style={{ stroke: "var(--ink)", strokeWidth: 2 }} />
          {seq(Math.floor(max / r.v) + 1).map((i) => {
            const v = i * r.v;
            const common = v % lcm === 0 && v > 0;
            return (
              <g key={i}>
                <circle cx={X(v)} cy={r.y} r={common ? 9 : 6} style={{ fill: common ? "var(--acc)" : "var(--p)", stroke: "#fff", strokeWidth: 2 }} />
                {i > 0 && <Lb x={X(v)} y={r.y + 24} t={String(v)} w={46} size={12} />}
              </g>
            );
          })}
          <Lb x={14} y={r.y} t={r.l} w={40} size={14} color="var(--pd)" />
        </g>
      ))}
      <Lb x={X(0)} y={138} t="0" w={30} size={12} />
    </svg>
  );
}

/* ───────── أعمدة بيانية بأعداد عشرية ───────── */
function BarChart({ fig }: FigProps) {
  const items: { l: string; v: number; hide?: boolean }[] = fig.items;
  const { max, step, unit = "" } = fig;
  const H = 190, W = 520, bw = Math.min(54, (W - 60) / items.length - 16);
  const Y = (v: number) => 220 - (v / max) * H;
  const ticks = seq(Math.round(max / step) + 1).map((i) => i * step);
  return (
    <svg className="fig" viewBox="0 0 580 270" style={{ direction: "ltr", maxWidth: 540 }}>
      {ticks.map((t) => (
        <g key={t}>
          <path d={`M60 ${Y(t)}H570`} style={{ stroke: "var(--line)", strokeWidth: 1 }} />
          <Lb x={30} y={Y(t)} t={String(Math.round(t * 100) / 100)} w={56} size={12} />
        </g>
      ))}
      <path d="M60 20V220H572" style={{ stroke: "var(--ink)", fill: "none", strokeWidth: 2 }} />
      {items.map((it, i) => {
        const x = 70 + i * ((W - 30) / items.length) + 8;
        return (
          <g key={i}>
            <rect x={x} y={Y(it.v)} width={bw} height={220 - Y(it.v)} rx={5} style={{ fill: i % 2 ? "var(--acc)" : "var(--p)", opacity: 0.92 }} />
            <Lb x={x + bw / 2} y={Y(it.v) - 12} t={it.hide ? "?" : String(it.v)} w={70} size={12} color="var(--pd)" />
            <Lb x={x + bw / 2} y={244} t={it.l} w={74} size={13} />
          </g>
        );
      })}
      {unit && <Lb x={62} y={8} t={unit} w={90} size={12} color="var(--pd)" />}
    </svg>
  );
}

/* ───────── جدول معطيات ───────── */
function DataTable({ fig }: FigProps) {
  const head: string[] = fig.head; const rows: string[][] = fig.rows;
  return (
    <div className="figwrap">
      <table className="dtable" dir="rtl">
        <thead>
          <tr>{head.map((h, i) => <th key={i}>{/[ء-ي]/.test(h) ? h : <Tex s={h} />}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j}>{/[ء-ي]/.test(c) ? c : <Tex s={c} />}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ───────── أشكال هندسية: مستطيل ومربع ───────── */
const RA = (x: number, y: number, dx: number, dy: number, s = 12) => `M${x + dx * s} ${y}L${x + dx * s} ${y + dy * s}L${x} ${y + dy * s}`;
function Geo({ fig }: FigProps) {
  const L = fig.labels || {};
  const st = { fill: "var(--soft)", stroke: "var(--pd)", strokeWidth: 2.6, strokeLinejoin: "round" } as const;
  const dash = { stroke: "var(--acc)", strokeWidth: 2.2, strokeDasharray: "6 5", fill: "none" } as const;
  const sh = fig.shape;
  if (sh === "rect") {
    const w = fig.w || 280, h = fig.h || 150, x = 70, y = 40;
    return (
      <svg className="fig" viewBox="0 0 460 250" style={{ direction: "ltr", maxWidth: 440 }}>
        <rect x={x} y={y} width={w} height={h} style={st} />
        {fig.diag && (<><path d={`M${x} ${y}L${x + w} ${y + h}M${x + w} ${y}L${x} ${y + h}`} style={dash} />
          <circle cx={x + w / 2} cy={y + h / 2} r={4.5} style={{ fill: "var(--pd)" }} />
          <Lb x={x + w / 2 + 14} y={y + h / 2 - 14} t="O" w={30} size={16} color="var(--pd)" /></>)}
        {fig.mid && (<><path d={`M${x + w / 2} ${y}V${y + h}`} style={{ ...dash, strokeDasharray: "none", stroke: "var(--pd)", strokeWidth: 2 }} />
          <Lb x={x + w / 2} y={y - 16} t="E" w={30} size={17} color="var(--pd)" /><Lb x={x + w / 2} y={y + h + 18} t="F" w={30} size={17} color="var(--pd)" /></>)}
        {fig.rightMarks !== false && <path d={`${RA(x, y + h, 1, -1)} ${RA(x + w, y + h, -1, -1)} ${RA(x + w, y, -1, 1)} ${RA(x, y, 1, 1)}`.replace(/M/g, "M")} style={{ fill: "none", stroke: "var(--pd)", strokeWidth: 1.4 }} />}
        <Lb x={x - 16} y={y - 14} t="A" w={30} size={17} color="var(--pd)" />
        <Lb x={x + w + 16} y={y - 14} t="B" w={30} size={17} color="var(--pd)" />
        <Lb x={x + w + 16} y={y + h + 16} t="C" w={30} size={17} color="var(--pd)" />
        <Lb x={x - 16} y={y + h + 16} t="D" w={30} size={17} color="var(--pd)" />
        {L.top && <Lb x={x + w / 2} y={y - 18} t={L.top} w={110} />}
        {L.bottom && <Lb x={x + w / 2} y={y + h + 22} t={L.bottom} w={110} />}
        {L.left && <Lb x={x - 40} y={y + h / 2} t={L.left} w={80} />}
        {L.right && <Lb x={x + w + 40} y={y + h / 2} t={L.right} w={80} />}
        {L.diag && <Lb x={x + w * 0.3} y={y + h * 0.13} t={L.diag} w={90} />}
      </svg>
    );
  }
  if (sh === "split") {
    // مستطيل ABCD مقسوم بقطعة EF إلى مربع ومستطيل
    const s = fig.s || 140, w2 = fig.w2 || 130, x = 60, y = 50;
    return (
      <svg className="fig" viewBox="0 0 460 250" style={{ direction: "ltr", maxWidth: 440 }}>
        <rect x={x} y={y} width={s} height={s} style={{ ...st, fill: "var(--soft2)" }} />
        <rect x={x + s} y={y} width={w2} height={s} style={st} />
        <path d={`${RA(x, y + s, 1, -1)} ${RA(x + s, y + s, -1, -1)} ${RA(x + s + w2, y + s, -1, -1)}`} style={{ fill: "none", stroke: "var(--pd)", strokeWidth: 1.4 }} />
        {["A", "E", "B"].map((c, i) => <Lb key={c} x={x + [0, s, s + w2][i] + (i ? 0 : -14)} y={y - 16} t={c} w={30} size={17} color="var(--pd)" />)}
        {["D", "F", "C"].map((c, i) => <Lb key={c} x={x + [0, s, s + w2][i] + (i ? 0 : -14)} y={y + s + 18} t={c} w={30} size={17} color="var(--pd)" />)}
        {L.sq && <Lb x={x + s / 2} y={y + s / 2} t={L.sq} w={100} />}
        {L.rc && <Lb x={x + s + w2 / 2} y={y + s / 2} t={L.rc} w={100} />}
        {L.rcSide && <Lb x={x + s + w2 / 2} y={y + s + 40} t={L.rcSide} w={120} />}
      </svg>
    );
  }
  if (sh === "lshape") {
    const p = "M60 40H240V110H380V210H60Z";
    return (
      <svg className="fig" viewBox="0 0 460 260" style={{ direction: "ltr", maxWidth: 440 }}>
        <path d={p} style={st} />
        <path d="M240 110H60" style={dash} />
        {L.t && <Lb x={150} y={22} t={L.t} w={90} />}
        {L.r1 && <Lb x={262} y={75} t={L.r1} w={80} />}
        {L.m && <Lb x={310} y={96} t={L.m} w={80} />}
        {L.r2 && <Lb x={400} y={160} t={L.r2} w={80} />}
        {L.b && <Lb x={220} y={234} t={L.b} w={110} />}
        {L.l && <Lb x={30} y={125} t={L.l} w={60} />}
        {L.c && <Lb x={150} y={75} t={L.c} w={110} color="var(--pd)" />}
        {L.d && <Lb x={220} y={160} t={L.d} w={110} color="var(--pd)" />}
      </svg>
    );
  }
  if (sh === "frame") {
    // ممرّ حول حديقة مستطيلة
    return (
      <svg className="fig" viewBox="0 0 460 270" style={{ direction: "ltr", maxWidth: 440 }}>
        <rect x={50} y={30} width={340} height={190} style={{ ...st, fill: "var(--soft2)" }} />
        <rect x={90} y={65} width={260} height={120} style={{ ...st, fill: "#ffffffcc", strokeWidth: 2 }} />
        {L.in && <Lb x={220} y={125} t={L.in} w={160} color="var(--pd)" />}
        {L.out && <Lb x={220} y={244} t={L.out} w={190} />}
        {L.path && <Lb x={70} y={45} t={L.path} w={44} size={13} />}
        {L.w && <Lb x={420} y={125} t={L.w} w={70} />}
      </svg>
    );
  }
  if (sh === "tiles") {
    const cols = fig.cols || 6, rows = fig.rows || 4, c = Math.min(44, 380 / cols);
    return (
      <svg className="fig" viewBox="0 0 460 260" style={{ direction: "ltr", maxWidth: 440 }}>
        <g transform={`translate(${(460 - cols * c) / 2} 30)`}>
          {seq(cols * rows).map((i) => <rect key={i} x={(i % cols) * c} y={Math.floor(i / cols) * c} width={c} height={c} rx={3} style={{ fill: (i % cols + Math.floor(i / cols)) % 2 ? "var(--soft2)" : "var(--soft)", stroke: "var(--p)", strokeWidth: 1.4 }} />)}
          <rect width={cols * c} height={rows * c} fill="none" style={{ stroke: "var(--pd)", strokeWidth: 3 }} />
          {L.top && <Lb x={(cols * c) / 2} y={-14} t={L.top} w={140} color="var(--pd)" />}
          {L.left && <Lb x={-30} y={(rows * c) / 2} t={L.left} w={60} color="var(--pd)" />}
        </g>
      </svg>
    );
  }
  return null;
}

export function Figure({ fig, val, set }: FigProps) {
  switch (fig.k) {
    case "grid": return <Grid100 fig={fig} val={val} set={set} />;
    case "numline": return <NumLine fig={fig} val={val} set={set} />;
    case "bars": return <Bars fig={fig} />;
    case "pies": return <Pies fig={fig} />;
    case "area": return <Area fig={fig} />;
    case "timeline": return <Timeline fig={fig} />;
    case "chart": return <BarChart fig={fig} />;
    case "table": return <DataTable fig={fig} />;
    case "geo": return <Geo fig={fig} />;
    default: return null;
  }
}
