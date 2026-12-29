import { useState } from "react";
import type { Act, Fig } from "../data/types";
import { M } from "./Math";

/** نص رياضي داخل SVG */
function L({ x, y, t, size = 14, color }: { x: number; y: number; t: string; size?: number; color?: string }) {
  return (
    <foreignObject x={x - 40} y={y - 15} width="80" height="30" pointerEvents="none" style={{ overflow: "visible" }}>
      <div style={{ textAlign: "center", fontSize: size, lineHeight: "30px", color, direction: "ltr", whiteSpace: "nowrap" }}>
        <M s={t} />
      </div>
    </foreignObject>
  );
}

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const PALETTE = ["var(--accent)", "var(--pop)", "#f2b544", "#7aa7e0"];

/* ───── الأشكال الهندسية ───── */
function Geo({ g }: { g: Extract<Fig, { t: "geo" }> }) {
  const P = (n: string) => g.pts[n];
  const poly = (s: string) => s.split("").map((c) => P(c).join(",")).join(" ");
  const main = g.polys[0].split("").map(P);
  const cx = main.reduce((a, p) => a + p[0], 0) / main.length;
  const cy = main.reduce((a, p) => a + p[1], 0) / main.length;
  const out = (x: number, y: number, d: number): [number, number] => {
    const len = Math.hypot(x - cx, y - cy) || 1;
    return [x + ((x - cx) / len) * d, y + ((y - cy) / len) * d];
  };
  return (
    <svg className="fig" viewBox={`0 0 ${g.w} ${g.h}`} direction="ltr" role="img" aria-label="شكل هندسي">
      {g.polys.slice(0, 1).map((s) => (
        <polygon key={s} points={poly(s)} fill="#fff" />
      ))}
      {g.fills?.map((s) => <polygon key={s} points={poly(s)} fill="var(--soft)" />)}
      {g.polys.map((s, i) => (
        <polygon key={s} points={poly(s)} fill="none" stroke={i ? "var(--pop)" : "var(--dark)"} strokeWidth="2.6" strokeLinejoin="round" />
      ))}
      {g.lines?.map((s) => (
        <line key={s} x1={P(s[0])[0]} y1={P(s[0])[1]} x2={P(s[1])[0]} y2={P(s[1])[1]} stroke="var(--pop)" strokeWidth="2.2" />
      ))}
      {g.dashed?.map((s) => (
        <line key={s} x1={P(s[0])[0]} y1={P(s[0])[1]} x2={P(s[1])[0]} y2={P(s[1])[1]} stroke="var(--accent)" strokeWidth="2" strokeDasharray="7 6" />
      ))}
      {g.right?.map((s) => {
        const [v, a, b] = [P(s[0]), P(s[2]), P(s[3])];
        const u = (p: [number, number]) => {
          const l = Math.hypot(p[0] - v[0], p[1] - v[1]);
          return [((p[0] - v[0]) / l) * 13, ((p[1] - v[1]) / l) * 13];
        };
        const [p, q] = [u(a), u(b)];
        return <path key={s} d={`M${v[0] + p[0]} ${v[1] + p[1]} l${q[0]} ${q[1]} l${-p[0]} ${-p[1]}`} fill="none" stroke="var(--accent)" strokeWidth="1.8" />;
      })}
      {Object.entries(g.pts)
        .filter(([n]) => !g.hide?.includes(n))
        .map(([n, [x, y]]) => {
          const onBorder = main.some((p) => p[0] === x && p[1] === y);
          const [lx, ly] = out(x, y, onBorder ? 19 : 0);
          return (
            <g key={n}>
              <circle cx={x} cy={y} r="4" fill="var(--accent)" />
              <L x={onBorder ? lx : x + 12} y={onBorder ? ly : y - 13} t={`\\mathbf{${n}}`} color="var(--dark)" size={15} />
            </g>
          );
        })}
      {g.dims
        ?.filter(([, t]) => t)
        .map(([s, t]) => {
          const [a, b] = [P(s[0]), P(s[1])];
          const mx = (a[0] + b[0]) / 2;
          const my = (a[1] + b[1]) / 2;
          const vertical = a[0] === b[0];
          // إن وُجدت نقطة في منتصف الضلع نُبعد التسمية كي لا تتداخل مع اسمها
          const clash = Object.values(g.pts).some((p) => p[0] === mx && p[1] === my);
          const dy = clash ? 37 : my < cy ? 15 : 17;
          return <L key={s} x={vertical ? mx + (mx < cx ? -26 : 28) : mx} y={vertical ? my : my + (my < cy ? -dy : dy)} t={t} size={13} />;
        })}
    </svg>
  );
}

/* ───── التمثيلات البيانية ───── */
function Chart({ c }: { c: Exclude<Fig, { t: "geo" }> }) {
  const names = c.data.map((d) => d[0]);
  if (c.t === "picto")
    return (
      <div className="chart picto">
        {names.map((n, i) => (
          <div key={n} className="picto-row">
            <b>{n}</b>
            <span dir="ltr">
              {range(Math.ceil(c.full[i] / 1000)).map((k) => (
                <i key={k} className={(k + 1) * 1000 > c.full[i] ? "half" : ""}>
                  🍯
                </i>
              ))}
            </span>
          </div>
        ))}
        <small>
          <M s={"1\\ \\text{jar}=1000\\,\\mathrm{kg}"} /> · نصف المرطبان <M s={"=500\\,\\mathrm{kg}"} />
        </small>
      </div>
    );
  if (c.t === "bars")
    return (
      <svg className="fig chart-svg" viewBox="0 0 400 260" direction="ltr">
        {range(8).map((i) => (
          <g key={i}>
            <line x1="45" x2="385" y1={215 - i * 27} y2={215 - i * 27} stroke="var(--line)" />
            <L x={22} y={215 - i * 27} t={(i * 0.5).toFixed(1)} size={12} />
          </g>
        ))}
        {c.full.map((v, i) => (
          <g key={i}>
            <rect x={68 + i * 80} y={215 - v * 54} width="42" height={v * 54} rx="10" fill={PALETTE[i]} opacity=".9" />
            {/* خط دقيق يبيّن القيمة */}
            <line x1="45" x2={68 + i * 80} y1={215 - v * 54} y2={215 - v * 54} stroke={PALETTE[i]} strokeDasharray="3 4" />
            <L x={89 + i * 80} y={203 - v * 54} t={v.toFixed(1)} size={13} />
            <text x={89 + i * 80} y="240" textAnchor="middle" fontSize="13" fill="var(--ink)">
              {names[i]}
            </text>
          </g>
        ))}
        <L x={28} y={12} t={"\\mathrm{cm}"} size={12} />
      </svg>
    );
  if (c.t === "donut") {
    const total = c.full.reduce((a, b) => a + b, 0);
    const slice = (i: number) => {
      const a = (i / total) * Math.PI * 2 - Math.PI / 2;
      const b = ((i + 1) / total) * Math.PI * 2 - Math.PI / 2;
      const p = (r: number, t: number) => `${120 + r * Math.cos(t)} ${120 + r * Math.sin(t)}`;
      return `M${p(105, a)} A105 105 0 0 1 ${p(105, b)} L${p(52, b)} A52 52 0 0 0 ${p(52, a)}Z`;
    };
    let k = 0;
    return (
      <div className="chart">
        <svg className="fig" viewBox="0 0 240 240" direction="ltr" style={{ maxWidth: 260 }}>
          {c.full.map((v, g) =>
            range(v).map(() => {
              const i = k++;
              return <path key={i} d={slice(i)} fill={PALETTE[g]} stroke="#fff" strokeWidth="2.5" />;
            }),
          )}
          <L x={120} y={120} t={"24"} size={24} />
        </svg>
        <div className="legend">
          {names.map((n, i) => (
            <span key={n}>
              <i style={{ background: PALETTE[i] }} />
              {n}
            </span>
          ))}
        </div>
      </div>
    );
  }
  if (c.t === "race")
    return (
      <div className="chart race">
        {names.map((n, i) => (
          <div key={n} className="lane">
            <b>{n}</b>
            <div>
              <span style={{ insetInlineStart: `${6 + i * 9}%` }}>
                🏃‍♀️ <M s={`${c.full[i]}\\,\\mathrm{s}`} />
              </span>
            </div>
            <em>🏁</em>
          </div>
        ))}
      </div>
    );
  if (c.t === "bubbles")
    return (
      <div className="chart bubbles">
        {names.map((n, i) => (
          <div key={n} style={{ width: 92 + (c.full[i] - 1200) / 22, height: 92 + (c.full[i] - 1200) / 22, borderColor: PALETTE[i] }}>
            <small>{n}</small>
            <M s={c.full[i].toLocaleString("en-US").replace(/,/g, "\\,")} />
            <span>علبة</span>
          </div>
        ))}
      </div>
    );
  // waffle
  const owner: number[] = [];
  c.full.forEach((v, g) => range(v).forEach(() => owner.push(g)));
  return (
    <div className="chart">
      <div className="waffle" dir="ltr">
        {owner.map((g, i) => (
          <i key={i} style={{ background: PALETTE[g] }} />
        ))}
      </div>
      <div className="legend">
        {names.map((n, i) => (
          <span key={n}>
            <i style={{ background: PALETTE[i] }} />
            {n}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Figure({ fig }: { fig: Fig }) {
  return fig.t === "geo" ? <Geo g={fig} /> : <Chart c={fig} />;
}

/** جدول البيانات المطلوب إكماله في المسألة الأولى */
export function DataTable({ fig, values }: { fig: Fig; values: (string | undefined)[] }) {
  if (fig.t === "geo") return null;
  let k = 0;
  return (
    <table className="data">
      <tbody>
        <tr>
          <th>البيان</th>
          {fig.data.map(([n]) => (
            <td key={n}>{n}</td>
          ))}
        </tr>
        <tr>
          <th>
            القيمة <small>({fig.unit.includes("=") ? "kg" : fig.unit})</small>
          </th>
          {fig.data.map(([n, v]) => {
            const x = v === null ? values[k++] : String(v);
            return (
              <td key={n} className={v === null ? "blank" : ""}>
                <bdi dir="ltr">{x || "……"}</bdi>
              </td>
            );
          })}
        </tr>
      </tbody>
    </table>
  );
}

/* ───── الأنشطة التفاعلية (إجابة على الرسم) ───── */
export function Interactive({ act, value, onChange }: { act: Act; value: string; onChange?: (v: string) => void }) {
  const [pin, setPin] = useState(0);
  const ro = !onChange;
  const set = (v: string) => onChange?.(v);
  const reset = !ro && (
    <button type="button" className="mini" onClick={() => set("")}>
      مسح الرسم
    </button>
  );
  const pins = (names: string[]) =>
    !ro && (
      <div className="row wrap pins">
        اختر:
        {names.map((n, i) => (
          <button type="button" key={n} className={pin === i ? "active" : ""} onClick={() => setPin(i)}>
            <M s={n} />
          </button>
        ))}
        {reset}
      </div>
    );

  if (act.t === "line") {
    const pos = value ? value.split(",") : act.points.map(() => "");
    const x = (i: number) => 30 + (i * 540) / act.count;
    const digits = act.step < 0.01 ? 3 : 1;
    return (
      <>
        {pins(act.points)}
        <div className="scroll" dir="ltr">
          <svg className="fig line-fig" viewBox="0 0 600 130" direction="ltr">
            <rect x="12" y="62" width="576" height="16" rx="8" fill="var(--soft)" />
            <line x1="15" x2="585" y1="70" y2="70" stroke="var(--dark)" strokeWidth="2.5" />
            {range(act.count + 1).map((i) => {
              const big = i % act.major === 0;
              return (
                <g key={i}>
                  <line x1={x(i)} x2={x(i)} y1={big ? 55 : 62} y2={big ? 85 : 78} stroke="var(--dark)" strokeWidth={big ? 2.5 : 1.3} />
                  {big && <L x={x(i)} y={102} t={(act.from + i * act.step).toFixed(act.step < 0.01 ? 2 : 0)} />}
                  {!ro && (
                    <circle
                      className="hit"
                      cx={x(i)}
                      cy="70"
                      r={Math.min(22, 270 / act.count)}
                      role="button"
                      aria-label={(act.from + i * act.step).toFixed(digits)}
                      onClick={() => {
                        const n = [...pos];
                        n[pin] = String(i);
                        set(n.join(","));
                        if (pin < act.points.length - 1) setPin(pin + 1);
                      }}
                    />
                  )}
                </g>
              );
            })}
            {pos.map((p, i) =>
              p === "" ? null : (
                <g key={i} pointerEvents="none">
                  <path d={`M${x(+p)} 62 l-9 -16 a11 11 0 1 1 18 0z`} fill={PALETTE[i]} />
                  <L x={x(+p)} y={18} t={`\\mathbf{${act.points[i]}}`} size={16} />
                </g>
              ),
            )}
          </svg>
        </div>
      </>
    );
  }
  if (act.t === "grid") {
    const n = Number(value || 0);
    return (
      <>
        <div className="hundred" dir="ltr">
          {range(100).map((i) => {
            // الترقيم عموداً عموداً
            const k = (i % 10) * 10 + Math.floor(i / 10) + 1;
            return <button type="button" key={i} disabled={ro} className={k <= n ? "on" : ""} aria-label={String(k)} onClick={() => set(String(k))} />;
          })}
        </div>
        <div className="row center">
          المربعات الملوّنة: <M s={`${n}`} /> {reset}
        </div>
      </>
    );
  }
  if (act.t === "strips") {
    const v = value ? value.split(",").map(Number) : act.parts.map(() => 0);
    return (
      <div className="strips">
        {act.parts.map((p, s) => (
          <div key={s} className="strip" dir="ltr">
            {range(p).map((i) => (
              <button
                type="button"
                key={i}
                disabled={ro}
                className={i < v[s] ? "on" : ""}
                aria-label={`${i + 1}/${p}`}
                onClick={() => {
                  const n = [...v];
                  n[s] = i + 1;
                  set(n.join(","));
                }}
              />
            ))}
          </div>
        ))}
        {reset}
      </div>
    );
  }
  if (act.t === "pies") {
    const n = Number(value || 0);
    const path = (i: number) => {
      const p = (t: number) => `${100 + 90 * Math.cos(t)} ${100 + 90 * Math.sin(t)}`;
      const a = (i / act.parts) * Math.PI * 2 - Math.PI / 2;
      return `M100 100L${p(a)}A90 90 0 0 1 ${p(a + (Math.PI * 2) / act.parts)}Z`;
    };
    return (
      <>
        <div className="row center pies" dir="ltr">
          {range(act.n).map((c) => (
            <svg key={c} viewBox="0 0 200 200" className="pie">
              {range(act.parts).map((i) => {
                const k = c * act.parts + i + 1;
                return <path key={i} d={path(i)} fill={k <= n ? "var(--accent)" : "var(--soft)"} stroke="var(--dark)" strokeWidth="2" className={ro ? "" : "tap"} role="button" aria-label={String(k)} onClick={() => set(String(k))} />;
              })}
            </svg>
          ))}
        </div>
        <div className="row center">{reset}</div>
      </>
    );
  }
  // dots
  const pos = value ? value.split(";") : act.names.map(() => "");
  const X = (x: number) => 30 + x * 50;
  const Y = (y: number) => 280 - y * 50;
  const placed = pos.map((p) => (p ? (p.split(":").map(Number) as [number, number]) : null));
  const [g0, g1] = act.given;
  return (
    <>
      {pins(act.names)}
      <svg className="fig" viewBox="0 0 360 310" direction="ltr">
        <rect x="6" y="6" width="348" height="298" rx="18" fill="var(--bg)" />
        {placed[0] && placed[1] && (
          <polygon points={[g0.slice(1) as number[], g1.slice(1) as number[], placed[0], placed[1]].map(([a, b]) => `${X(a)},${Y(b)}`).join(" ")} fill="var(--soft)" stroke="var(--accent)" strokeWidth="2.5" />
        )}
        <line x1={X(g0[1])} y1={Y(g0[2])} x2={X(g1[1])} y2={Y(g1[2])} stroke="var(--dark)" strokeWidth="3.5" />
        {range(act.cols).map((x) =>
          range(act.rows).map((y) => (
            <g key={`${x}-${y}`}>
              <circle cx={X(x)} cy={Y(y)} r="3.5" fill="var(--muted)" />
              {!ro && (
                <circle
                  className="hit"
                  cx={X(x)}
                  cy={Y(y)}
                  r="22"
                  role="button"
                  aria-label={`${x},${y}`}
                  onClick={() => {
                    const n = [...pos];
                    n[pin] = `${x}:${y}`;
                    set(n.join(";"));
                    if (pin < act.names.length - 1) setPin(pin + 1);
                  }}
                />
              )}
            </g>
          )),
        )}
        {[...act.given, ...placed.flatMap((p, i) => (p ? [[act.names[i], p[0], p[1]] as [string, number, number]] : []))].map(([n, x, y]) => (
          <g key={n} pointerEvents="none">
            <circle cx={X(x)} cy={Y(y)} r="7" fill="var(--accent)" />
            <L x={X(x) + 15} y={Y(y) - 14} t={`\\mathbf{${n}}`} />
          </g>
        ))}
      </svg>
    </>
  );
}
