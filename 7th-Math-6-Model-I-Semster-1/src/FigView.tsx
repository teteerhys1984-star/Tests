import type { Fig, XY } from "./core";

const ang = (v: XY, p: XY) => Math.atan2(p[1] - v[1], p[0] - v[0]);

export default function FigView({ f }: { f: Fig }) {
  const W = f.w ?? 420,
    H = f.h ?? 280,
    P = f.pts,
    all = Object.values(P),
    cx = all.reduce((s, p) => s + p[0], 0) / all.length,
    cy = all.reduce((s, p) => s + p[1], 0) / all.length,
    id = "g" + Math.abs(JSON.stringify(f.pts).length * 31 + (f.cap?.length ?? 0));
  return (
    <figure className="fig">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={f.cap || "شكل هندسي"} direction="ltr">
        <defs>
          <pattern id={id} width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="1.5" cy="1.5" r="1.1" fill="var(--line)" />
          </pattern>
          <filter id={id + "s"} x="-10%" y="-10%" width="120%" height="130%">
            <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="var(--blue)" floodOpacity=".18" />
          </filter>
        </defs>
        <rect width={W} height={H} rx="18" fill="var(--bg)" />
        <rect width={W} height={H} rx="18" fill={`url(#${id})`} />
        {f.circle && (
          <circle
            cx={P[f.circle.c][0]}
            cy={P[f.circle.c][1]}
            r={f.circle.r}
            fill="var(--tint)"
            stroke="var(--blue)"
            strokeWidth="2.4"
            filter={`url(#${id}s)`}
          />
        )}
        {(f.fill || []).map((poly, i) => (
          <polygon
            key={i}
            points={poly.map((n) => P[n].join(",")).join(" ")}
            fill="var(--tint2)"
            fillOpacity=".75"
            stroke="none"
            filter={i === 0 && !f.circle ? `url(#${id}s)` : undefined}
          />
        ))}
        {(f.segs || []).map(([a, b, st = ""], i) => (
          <line
            key={i}
            x1={P[a][0]}
            y1={P[a][1]}
            x2={P[b][0]}
            y2={P[b][1]}
            stroke={st.includes("c") ? "var(--accent)" : st.includes("d") ? "var(--soft)" : "var(--ink)"}
            strokeWidth={st.includes("b") ? 3.2 : 2.2}
            strokeDasharray={st.includes("d") || st.includes("c") ? "6 5" : undefined}
            strokeLinecap="round"
          />
        ))}
        {(f.right || []).map(([v, a, b], i) => {
          const V = P[v],
            ua = [Math.cos(ang(V, P[a])), Math.sin(ang(V, P[a]))],
            ub = [Math.cos(ang(V, P[b])), Math.sin(ang(V, P[b]))],
            s = 13;
          const d = `M${V[0] + ua[0] * s},${V[1] + ua[1] * s} L${V[0] + (ua[0] + ub[0]) * s},${V[1] + (ua[1] + ub[1]) * s} L${V[0] + ub[0] * s},${V[1] + ub[1] * s}`;
          return <path key={i} d={d} fill="none" stroke="var(--blue)" strokeWidth="1.8" />;
        })}
        {(f.ticks || []).map(([a, b, n], i) => {
          const A = P[a],
            B = P[b],
            mx = (A[0] + B[0]) / 2,
            my = (A[1] + B[1]) / 2,
            th = ang(A, B),
            ux = Math.cos(th),
            uy = Math.sin(th);
          return (
            <g key={i} stroke="var(--blue)" strokeWidth="2.2" strokeLinecap="round">
              {Array.from({ length: n }, (_, k) => {
                const o = (k - (n - 1) / 2) * 5;
                return (
                  <line
                    key={k}
                    x1={mx + ux * o - uy * 6}
                    y1={my + uy * o + ux * 6}
                    x2={mx + ux * o + uy * 6}
                    y2={my + uy * o - ux * 6}
                  />
                );
              })}
            </g>
          );
        })}
        {(f.arcs || []).map(([v, a, b, label], i) => {
          const V = P[v],
            a1 = ang(V, P[a]),
            a2 = ang(V, P[b]);
          let d = a2 - a1;
          while (d > Math.PI) d -= 2 * Math.PI;
          while (d < -Math.PI) d += 2 * Math.PI;
          const r = 26,
            sweep = d > 0 ? 1 : 0,
            m = a1 + d / 2;
          return (
            <g key={i}>
              <path
                d={`M${V[0] + r * Math.cos(a1)},${V[1] + r * Math.sin(a1)} A${r},${r} 0 0 ${sweep} ${V[0] + r * Math.cos(a2)},${V[1] + r * Math.sin(a2)}`}
                fill="var(--tint2)"
                fillOpacity=".6"
                stroke="var(--blue)"
                strokeWidth="2"
              />
              <text
                x={V[0] + (r + 17) * Math.cos(m)}
                y={V[1] + (r + 17) * Math.sin(m)}
                textAnchor="middle"
                dominantBaseline="middle"
                className="figtxt"
                fill="var(--blue-d)"
              >
                {label}
              </text>
            </g>
          );
        })}
        {(f.txt || []).map(([x, y, t], i) => (
          <text key={i} x={x} y={y} textAnchor="middle" dominantBaseline="middle" className="figtxt" fill="var(--soft)">
            {t}
          </text>
        ))}
        {Object.entries(P)
          .filter(([n]) => !(f.hide || []).includes(n))
          .map(([n, p]) => {
            let dx = p[0] - cx,
              dy = p[1] - cy;
            const L = Math.hypot(dx, dy) || 1;
            dx = (dx / L) * 18;
            dy = (dy / L) * 18;
            if (f.lab?.[n]) [dx, dy] = f.lab[n];
            return (
              <g key={n}>
                <circle cx={p[0]} cy={p[1]} r="4.2" fill="#fff" stroke="var(--blue)" strokeWidth="2.4" />
                <text x={p[0] + dx} y={p[1] + dy} textAnchor="middle" dominantBaseline="middle" className="figlab">
                  {n}
                </text>
              </g>
            );
          })}
      </svg>
      {f.cap && <figcaption>{f.cap}</figcaption>}
    </figure>
  );
}
