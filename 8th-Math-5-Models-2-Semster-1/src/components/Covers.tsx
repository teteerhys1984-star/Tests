import type { ReactNode } from "react";

/* ───────────────────────── رسوم أغلفة النماذج الستة ───────────────────────── */

const serif = "KaTeX_Main, 'Times New Roman', serif";

function Svg({ children, id }: { children: ReactNode; id: string }) {
  return (
    <svg viewBox="0 0 400 520" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`رسم غلاف النموذج ${id}`}>
      {children}
    </svg>
  );
}

const Palm = ({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path d="M0 0 C 6 -40, -8 -85, 3 -125" stroke="#6b4a2f" strokeWidth="8" fill="none" strokeLinecap="round" />
    {[-160, -120, -80, -40, 0, 25].map((a, i) => (
      <path key={i} d="M3 -125 q 32 -46 78 -22 q -42 -4 -78 22z" transform={`rotate(${a} 3 -125)`} fill={i % 2 ? "#2f7d6b" : "#8a9a5b"} />
    ))}
    <circle cx="0" cy="-118" r="5" fill="#a0522d" />
    <circle cx="9" cy="-114" r="5" fill="#b5694a" />
  </g>
);

/* A — Calm Earth & Teal : واحة */
function CoverA() {
  return (
    <Svg id="A">
      <defs>
        <linearGradient id="a-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9ede9" />
          <stop offset="0.6" stopColor="#f6ecd6" />
        </linearGradient>
      </defs>
      <rect width="400" height="520" fill="url(#a-sky)" />
      {/* شمس-منقلة */}
      <g transform="translate(262 168)">
        {[130, 108, 86].map((r, i) => (
          <circle key={r} r={r} fill="none" stroke="#1f8a8a" strokeOpacity={0.18 + i * 0.12} strokeWidth="2" strokeDasharray={i === 1 ? "3 6" : undefined} />
        ))}
        <circle r="64" fill="#1f8a8a" />
        <circle r="64" fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="2" strokeDasharray="2 7" transform="scale(0.8)" />
        {Array.from({ length: 19 }).map((_, i) => {
          const a = (Math.PI * i) / 18 + Math.PI;
          return <line key={i} x1={Math.cos(a) * 118} y1={Math.sin(a) * 118} x2={Math.cos(a) * (i % 3 === 0 ? 100 : 108)} y2={Math.sin(a) * (i % 3 === 0 ? 100 : 108)} stroke="#c0704a" strokeWidth="2" />;
        })}
        <text y="10" textAnchor="middle" fontSize="34" fill="#fff" fontFamily={serif} fontStyle="italic">π</text>
      </g>
      {/* مثلث المنتصفات في السماء */}
      <g stroke="#243f3f" strokeWidth="1.6" fill="none" opacity="0.7">
        <polygon points="40,150 150,60 128,176" />
        <line x1="95" y1="105" x2="139" y2="118" stroke="#c0704a" strokeWidth="2.6" />
      </g>
      <g fill="#243f3f">
        <circle cx="95" cy="105" r="3" /><circle cx="139" cy="118" r="3" />
        <text x="26" y="160" fontSize="15" fontFamily={serif} fontStyle="italic">B</text>
        <text x="150" y="56" fontSize="15" fontFamily={serif} fontStyle="italic">A</text>
        <text x="132" y="194" fontSize="15" fontFamily={serif} fontStyle="italic">C</text>
      </g>
      {/* كثبان */}
      <path d="M0 330 C 70 270, 140 270, 210 320 S 340 360, 400 300 V520 H0z" fill="#e6d5ae" />
      <path d="M0 380 C 90 330, 180 340, 250 385 S 360 410, 400 372 V520 H0z" fill="#d3b27e" />
      {/* نهر */}
      <path d="M-10 470 C 70 420, 120 470, 200 440 S 330 400, 420 430 V520 H-10z" fill="#1f8a8a" opacity="0.92" />
      <path d="M20 478 C 90 446, 130 484, 200 458 S 320 424, 390 446" stroke="#fff" strokeOpacity="0.5" strokeWidth="2" fill="none" strokeDasharray="10 8" />
      <path d="M0 450 C 100 410, 200 420, 400 395 V520 H0z" fill="#c0704a" opacity="0.0" />
      <Palm x={78} y={402} s={0.9} />
      <Palm x={330} y={392} s={0.7} flip />
      <Palm x={42} y={420} s={0.5} flip />
      {/* بركار */}
      <g transform="translate(335 214) rotate(-18) scale(0.78)" stroke="#243f3f" strokeWidth="3" strokeLinecap="round" fill="none">
        <circle r="5" fill="#c0704a" stroke="none" />
        <line x1="0" y1="0" x2="-20" y2="62" />
        <line x1="0" y1="0" x2="20" y2="62" />
        <path d="M-34 52 A 40 40 0 0 0 34 52" stroke="#1f8a8a" strokeDasharray="4 5" />
      </g>
      <text x="300" y="300" fontSize="40" fill="#243f3f" opacity="0.28" fontFamily={serif}>½</text>
      <text x="30" y="300" fontSize="34" fill="#243f3f" opacity="0.28" fontFamily={serif}>√</text>
      <text x="196" y="320" fontSize="28" fill="#243f3f" opacity="0.28" fontFamily={serif}>10⁻²</text>
    </Svg>
  );
}

/* B — Luxury Triad : حلزون ذهبي حقيقي */
function spiral() {
  const fib = [1, 1, 2, 3, 5, 8, 13];
  type R = { x0: number; y0: number; x1: number; y1: number };
  const sq: R[] = [{ x0: 0, y0: 0, x1: 1, y1: 1 }, { x0: 1, y0: 0, x1: 2, y1: 1 }];
  let b = { x0: 0, y0: 0, x1: 2, y1: 1 };
  const sides = ["top", "left", "bottom", "right"];
  for (let i = 2; i < fib.length; i++) {
    const s = fib[i];
    const side = sides[(i - 2) % 4];
    let q: R;
    if (side === "top") q = { x0: b.x0, y0: b.y0 - s, x1: b.x0 + s, y1: b.y0 };
    else if (side === "left") q = { x0: b.x0 - s, y0: b.y0, x1: b.x0, y1: b.y0 + s };
    else if (side === "bottom") q = { x0: b.x1 - s, y0: b.y1, x1: b.x1, y1: b.y1 + s };
    else q = { x0: b.x1, y0: b.y1 - s, x1: b.x1 + s, y1: b.y1 };
    sq.push(q);
    b = { x0: Math.min(b.x0, q.x0), y0: Math.min(b.y0, q.y0), x1: Math.max(b.x1, q.x1), y1: Math.max(b.y1, q.y1) };
  }
  const corners = (q: R): [number, number][] => [[q.x0, q.y0], [q.x1, q.y0], [q.x1, q.y1], [q.x0, q.y1]];
  const on = (p: [number, number], q: R) =>
    p[0] >= q.x0 && p[0] <= q.x1 && p[1] >= q.y0 && p[1] <= q.y1 && (p[0] === q.x0 || p[0] === q.x1 || p[1] === q.y0 || p[1] === q.y1);
  const arcs: { a: [number, number]; b: [number, number]; c: [number, number]; s: number }[] = [];
  sq.forEach((q, i) => {
    const cs = corners(q);
    const prev = sq[i - 1], next = sq[i + 1];
    for (let k = 0; k < 4; k++) {
      const a = cs[k], bb = cs[(k + 2) % 4];
      if ((prev ? on(a, prev) : true) && (next ? on(bb, next) : true)) {
        const others = [cs[(k + 1) % 4], cs[(k + 3) % 4]];
        const c = (prev ? others.find((o) => on(o, prev)) : others[0]) ?? others[0];
        arcs.push({ a, b: bb, c, s: q.x1 - q.x0 });
        return;
      }
    }
  });
  return { sq, arcs, b };
}

function CoverB() {
  const { sq, arcs, b } = spiral();
  const u = 17;
  const w = (b.x1 - b.x0) * u, h = (b.y1 - b.y0) * u;
  const ox = 200 - w / 2 - b.x0 * u, oy = 262 - h / 2 - b.y0 * u;
  const P = (p: [number, number]) => `${ox + p[0] * u} ${oy + p[1] * u}`;
  return (
    <Svg id="B">
      <defs>
        <linearGradient id="b-bg" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#3b2461" />
          <stop offset="1" stopColor="#1f1235" />
        </linearGradient>
        <radialGradient id="b-gem" cx="0.4" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#5fe0c0" />
          <stop offset="1" stopColor="#0e6b5c" />
        </radialGradient>
      </defs>
      <rect width="400" height="520" fill="url(#b-bg)" />
      {/* مروحة آرت ديكو */}
      <g transform="translate(200 540)" stroke="#c9a24b" strokeWidth="1.3" opacity="0.55">
        {Array.from({ length: 25 }).map((_, i) => {
          const a = Math.PI + (Math.PI * i) / 24;
          return <line key={i} x1={Math.cos(a) * 90} y1={Math.sin(a) * 90} x2={Math.cos(a) * 520} y2={Math.sin(a) * 520} />;
        })}
        {[130, 190, 250, 320, 400].map((r) => (
          <path key={r} d={`M${-r} 0 A ${r} ${r} 0 0 1 ${r} 0`} fill="none" />
        ))}
      </g>
      {/* مستطيلات فيبوناتشي */}
      <g>
        {sq.map((q, i) => (
          <rect key={i} x={ox + q.x0 * u} y={oy + q.y0 * u} width={(q.x1 - q.x0) * u} height={(q.y1 - q.y0) * u} fill={i % 3 === 0 ? "#c9a24b" : i % 3 === 1 ? "#6b3fa0" : "#0e6b5c"} fillOpacity={0.22} stroke="#c9a24b" strokeWidth="1.4" />
        ))}
        {arcs.map((a, i) => {
          const r = a.s * u;
          const cross = (a.a[0] - a.c[0]) * (a.b[1] - a.c[1]) - (a.a[1] - a.c[1]) * (a.b[0] - a.c[0]);
          return <path key={i} d={`M${P(a.a)} A ${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${P(a.b)}`} fill="none" stroke="#f5dc8d" strokeWidth="3.4" strokeLinecap="round" />;
        })}
        {sq.slice(2).map((q, i) => (
          <text key={i} x={ox + ((q.x0 + q.x1) / 2) * u} y={oy + ((q.y0 + q.y1) / 2) * u + 7} textAnchor="middle" fontSize={Math.min(30, (q.x1 - q.x0) * 6)} fill="#f5dc8d" opacity="0.55" fontFamily={serif}>
            {q.x1 - q.x0}
          </text>
        ))}
      </g>
      {/* جوهرة زمردية */}
      <g transform="translate(200 78)">
        <polygon points="-44,-4 -22,-34 22,-34 44,-4 0,58" fill="url(#b-gem)" stroke="#f5dc8d" strokeWidth="2.4" />
        <polyline points="-44,-4 44,-4" stroke="#f5dc8d" strokeWidth="1.6" fill="none" />
        <polyline points="-22,-34 -12,-4 0,58 12,-4 22,-34" stroke="#f5dc8d" strokeWidth="1.4" fill="none" opacity="0.85" />
        <path d="M-30 -22 l8 -6" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
      </g>
      {[[70, 70], [335, 110], [352, 330], [48, 420]].map(([x, y], i) => (
        <path key={i} transform={`translate(${x} ${y})`} d="M0 -12 L3 -3 L12 0 L3 3 L0 12 L-3 3 L-12 0 L-3 -3z" fill="#f5dc8d" opacity={0.85} />
      ))}
      <text x="200" y="470" textAnchor="middle" fontSize="24" fill="#f5dc8d" opacity="0.8" fontFamily={serif} fontStyle="italic">φ ≈ 1.618</text>
    </Svg>
  );
}

/* C — Retro Sports : ملعب وسبعينات */
function CoverC() {
  const rays = Array.from({ length: 28 }).map((_, i) => {
    const a1 = (Math.PI * 2 * i) / 28, a2 = (Math.PI * 2 * (i + 0.5)) / 28;
    return <polygon key={i} points={`200,250 ${200 + Math.cos(a1) * 520},${250 + Math.sin(a1) * 520} ${200 + Math.cos(a2) * 520},${250 + Math.sin(a2) * 520}`} fill={i % 2 ? "#f2b233" : "#fbe3b6"} />;
  });
  return (
    <Svg id="C">
      <rect width="400" height="520" fill="#fbf1dc" />
      {rays}
      <circle cx="200" cy="250" r="138" fill="#1d2f4b" />
      <circle cx="200" cy="250" r="122" fill="#fbf1dc" />
      <circle cx="200" cy="250" r="104" fill="#d6402f" />
      <circle cx="200" cy="250" r="82" fill="#f2b233" />
      <circle cx="200" cy="250" r="60" fill="#2e8b6e" />
      <circle cx="200" cy="250" r="36" fill="#fbf1dc" />
      {/* كرة */}
      <g transform="translate(200 250)">
        <polygon points="0,-17 16,-5 10,14 -10,14 -16,-5" fill="#1d2f4b" />
        {[0, 72, 144, 216, 288].map((a) => (
          <line key={a} x1="0" y1="-17" x2="0" y2="-34" stroke="#1d2f4b" strokeWidth="3" transform={`rotate(${a})`} />
        ))}
      </g>
      {/* شرائط السبعينات */}
      <g>
        <polygon points="0,372 400,300 400,326 0,398" fill="#d6402f" />
        <polygon points="0,398 400,326 400,352 0,424" fill="#f2b233" />
        <polygon points="0,424 400,352 400,378 0,450" fill="#2e8b6e" />
        <polygon points="0,450 400,378 400,404 0,476" fill="#1d2f4b" />
      </g>
      {/* لوحة النتيجة */}
      <g transform="translate(86 28)">
        <rect width="228" height="54" rx="10" fill="#1d2f4b" />
        <rect x="6" y="6" width="216" height="42" rx="7" fill="none" stroke="#f2b233" strokeWidth="2" />
        <text x="114" y="38" textAnchor="middle" fontSize="30" fill="#f2b233" fontFamily="monospace" fontWeight="700" letterSpacing="4">600 : ★</text>
      </g>
      {/* منصة */}
      <g transform="translate(112 410)">
        <rect x="0" y="40" width="58" height="70" fill="#f2b233" stroke="#1d2f4b" strokeWidth="3" />
        <rect x="58" y="14" width="64" height="96" fill="#d6402f" stroke="#1d2f4b" strokeWidth="3" />
        <rect x="122" y="56" width="58" height="54" fill="#2e8b6e" stroke="#1d2f4b" strokeWidth="3" />
        {[["2", 29, 86], ["1", 90, 76], ["3", 151, 96]].map(([t, x, y]) => (
          <text key={t as string} x={x as number} y={y as number} textAnchor="middle" fontSize="30" fill="#fbf1dc" fontWeight="700">{t}</text>
        ))}
        <polygon points="90,-14 96,2 113,2 99,12 104,28 90,18 76,28 81,12 67,2 84,2" fill="#f2b233" stroke="#1d2f4b" strokeWidth="2.5" />
      </g>
    </Svg>
  );
}

/* D — Warm Trust : جسر عند الشروق */
function CoverD() {
  const xs = [56, 104, 152, 200, 248, 296, 344];
  return (
    <Svg id="D">
      <defs>
        <linearGradient id="d-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fce6d0" />
          <stop offset="0.55" stopColor="#fdbf86" />
          <stop offset="1" stopColor="#f29a4b" />
        </linearGradient>
        <linearGradient id="d-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4a86bb" />
          <stop offset="1" stopColor="#1e4f7a" />
        </linearGradient>
      </defs>
      <rect width="400" height="520" fill="url(#d-sky)" />
      <g transform="translate(200 270)">
        {Array.from({ length: 24 }).map((_, i) => {
          const a = (Math.PI * 2 * i) / 24;
          return <line key={i} x1={Math.cos(a) * 82} y1={Math.sin(a) * 82} x2={Math.cos(a) * (i % 2 ? 120 : 146)} y2={Math.sin(a) * (i % 2 ? 120 : 146)} stroke="#fff3d6" strokeWidth="3" strokeLinecap="round" opacity="0.7" />;
        })}
        <circle r="72" fill="#fff3d6" />
        <circle r="56" fill="#ffd8a0" />
      </g>
      <rect y="300" width="400" height="220" fill="url(#d-sea)" />
      {Array.from({ length: 9 }).map((_, i) => (
        <path key={i} d={`M${20 + (i % 3) * 120} ${330 + i * 20} q 20 -8 40 0 t 40 0 t 40 0`} stroke="#fff" strokeOpacity="0.22" strokeWidth="2" fill="none" />
      ))}
      {/* جسر شبكي من مثلثات متطابقة */}
      <g stroke="#223347" strokeWidth="4" fill="none" strokeLinejoin="round" strokeLinecap="round">
        <line x1="0" y1="300" x2="400" y2="300" strokeWidth="9" />
        <polyline points={`32,300 ${xs.map((x, i) => `${x},${i % 2 ? 300 : 236}`).join(" ")} 368,300`.replace("32,300 56,236", "32,300 56,236")} />
        <line x1="32" y1="236" x2="368" y2="236" strokeWidth="3" />
        {xs.map((x, i) => (
          <g key={x}>
            <line x1={x} y1="300" x2={x + 24} y2="236" />
            {i % 2 === 0 && <line x1={x} y1="236" x2={x} y2="300" strokeWidth="2.5" opacity="0.7" />}
          </g>
        ))}
        <path d="M32 236 Q 200 90 368 236" stroke="#e8873a" strokeWidth="4" />
        {[90, 140, 200, 260, 310].map((x) => (
          <line key={x} x1={x} y1={236 - (1 - ((x - 200) / 168) ** 2) * 94 + 0} x2={x} y2="236" strokeWidth="2" stroke="#e8873a" opacity="0.8" />
        ))}
      </g>
      <g stroke="#223347" strokeWidth="9" strokeLinecap="round">
        <line x1="36" y1="300" x2="36" y2="340" /><line x1="364" y1="300" x2="364" y2="340" />
      </g>
      {/* انعكاس */}
      <g opacity="0.22" transform="translate(0 600) scale(1 -1)" stroke="#fff" strokeWidth="3" fill="none">
        <path d="M32 236 Q 200 90 368 236" />
      </g>
      {[[90, 120], [130, 98], [310, 140]].map(([x, y], i) => (
        <path key={i} transform={`translate(${x} ${y}) scale(${1 - i * 0.15})`} d="M0 0 q6 -8 12 0 q6 -8 12 0" stroke="#223347" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      ))}
      <g fill="#fff" opacity="0.9">
        <ellipse cx="320" cy="70" rx="46" ry="12" /><ellipse cx="350" cy="58" rx="28" ry="10" />
        <ellipse cx="62" cy="52" rx="40" ry="10" /><ellipse cx="86" cy="42" rx="24" ry="9" />
      </g>
    </Svg>
  );
}

/* E — Quiet Outfits : أتيليه */
function CoverE() {
  return (
    <Svg id="E">
      <rect width="400" height="520" fill="#efe9e1" />
      <g stroke="#ddd5c8" strokeWidth="1">
        {Array.from({ length: 26 }).map((_, i) => <line key={i} x1="0" y1={i * 20} x2="400" y2={i * 20} />)}
        {Array.from({ length: 21 }).map((_, i) => <line key={i} x1={i * 20} y1="0" x2={i * 20} y2="520" />)}
      </g>
      {/* شريط قياس */}
      <g>
        <path d="M-10 70 C 100 20, 200 120, 300 60 S 400 30, 420 50" stroke="#e8c9a8" strokeWidth="30" fill="none" />
        <path d="M-10 70 C 100 20, 200 120, 300 60 S 400 30, 420 50" stroke="#a89886" strokeWidth="1.6" fill="none" strokeDasharray="1 9" strokeLinecap="round" transform="translate(0 -9)" />
        <path d="M-10 70 C 100 20, 200 120, 300 60 S 400 30, 420 50" stroke="#3a4046" strokeWidth="1.8" fill="none" strokeDasharray="1.5 9.5" transform="translate(0 10)" />
        {[40, 120, 200, 280, 360].map((x, i) => <text key={x} x={x} y={[62, 48, 92, 80, 48][i]} fontSize="11" fill="#3a4046" fontFamily="monospace">{(i + 1) * 10}</text>)}
      </g>
      {/* قطع الباترون */}
      <g strokeLinejoin="round">
        <path d="M70 190 L150 170 Q 200 180 250 170 L330 190 L316 250 L270 240 L270 400 L130 400 L130 240 L84 250 Z" fill="#a7b8a0" fillOpacity="0.55" stroke="#587263" strokeWidth="2.6" strokeDasharray="9 6" />
        <path d="M150 170 Q 200 214 250 170" fill="none" stroke="#587263" strokeWidth="2.6" />
        <path d="M200 214 L200 400" stroke="#587263" strokeWidth="1.5" strokeDasharray="3 6" />
        <path d="M168 300 L186 300 M214 300 L232 300" stroke="#3a4046" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M180 270 l-8 14 h16 z M220 270 l-8 14 h16z" fill="#d9a99a" />
        <g fill="#3a4046">
          <line x1="200" y1="334" x2="200" y2="384" stroke="#3a4046" strokeWidth="2" />
          <polygon points="200,330 194,342 206,342" />
          <polygon points="200,388 194,376 206,376" />
        </g>
        <path d="M30 330 L90 316 L100 400 L50 420 Z" fill="#d9a99a" fillOpacity="0.7" stroke="#a37f72" strokeWidth="2.4" strokeDasharray="7 5" />
        <path d="M310 316 L370 330 L350 420 L300 400 Z" fill="#6b7f94" fillOpacity="0.55" stroke="#455669" strokeWidth="2.4" strokeDasharray="7 5" />
      </g>
      {/* علّاقة */}
      <g transform="translate(200 128)" stroke="#3a4046" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M0 24 V10 q0 -12 10 -12 q12 0 12 -12 q0 -12 -12 -12" />
        <path d="M0 24 L-110 46 Q -132 54 -112 56 H 112 Q 132 54 110 46 Z" fill="#efe9e1" />
      </g>
      {/* أزرار */}
      {[[84, 460], [128, 474], [172, 460]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <circle r="17" fill={["#587263", "#d9a99a", "#6b7f94"][i]} />
          <circle r="12" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="2" />
          {[[-4, -4], [4, -4], [-4, 4], [4, 4]].map(([a, b], k) => <circle key={k} cx={a} cy={b} r="2.1" fill="#fff" fillOpacity="0.85" />)}
        </g>
      ))}
      {/* مقص */}
      <g transform="translate(285 452) rotate(-24)" stroke="#3a4046" strokeWidth="3.4" fill="none" strokeLinecap="round">
        <ellipse cx="-14" cy="26" rx="12" ry="17" fill="#d9a99a" /><ellipse cx="14" cy="26" rx="12" ry="17" fill="#d9a99a" />
        <path d="M-9 10 L14 -40 M9 10 L-14 -40" />
      </g>
      <path d="M232 470 q 20 -34 42 -6 t 40 -10" stroke="#6b7f94" strokeWidth="2.4" fill="none" strokeDasharray="1 5" strokeLinecap="round" />
    </Svg>
  );
}

/* F — Clean Classics : إقليدس */
function CoverF() {
  const A: [number, number] = [140, 272], B: [number, number] = [260, 272];
  const R = 120, h = Math.sqrt(R * R - 60 * 60);
  const C: [number, number] = [200, 272 - h];
  const Col = ({ x }: { x: number }) => (
    <g transform={`translate(${x} 0)`}>
      <rect x="-24" y="52" width="48" height="12" rx="2" fill="#f1f4f9" />
      <rect x="-18" y="64" width="36" height="372" fill="#f1f4f9" />
      {[-10, -3, 4, 11].map((d) => <line key={d} x1={d} y1="68" x2={d} y2="432" stroke="#1f3a6b" strokeOpacity="0.35" strokeWidth="1.6" />)}
      <rect x="-24" y="436" width="48" height="12" rx="2" fill="#f1f4f9" />
      <rect x="-30" y="448" width="60" height="14" rx="2" fill="#dde2ea" />
      <rect x="-30" y="38" width="60" height="14" rx="2" fill="#dde2ea" />
    </g>
  );
  return (
    <Svg id="F">
      <defs>
        <linearGradient id="f-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1f3a6b" />
          <stop offset="1" stopColor="#14233b" />
        </linearGradient>
      </defs>
      <rect width="400" height="520" fill="url(#f-bg)" />
      <g stroke="#fff" strokeOpacity="0.06">
        {Array.from({ length: 27 }).map((_, i) => <line key={i} x1="0" y1={i * 20} x2="400" y2={i * 20} />)}
        {Array.from({ length: 21 }).map((_, i) => <line key={i} x1={i * 20} y1="0" x2={i * 20} y2="520" />)}
      </g>
      <Col x={34} />
      <Col x={366} />
      {/* القضية الأولى لإقليدس */}
      <g fill="none" strokeLinecap="round">
        <circle cx={A[0]} cy={A[1]} r={R} stroke="#c2a26b" strokeWidth="2.4" />
        <circle cx={B[0]} cy={B[1]} r={R} stroke="#fff" strokeOpacity="0.85" strokeWidth="2.4" />
        <polygon points={`${A} ${B} ${C}`} fill="#b8323a" fillOpacity="0.55" stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
        <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1] + 0} stroke="#fff" strokeWidth="3" />
      </g>
      {[[A, "A", -16, 22], [B, "B", 16, 22], [C, "C", 0, -14]].map(([p, t, dx, dy]) => (
        <g key={t as string}>
          <circle cx={(p as number[])[0]} cy={(p as number[])[1]} r="5" fill="#fff" />
          <text x={(p as number[])[0] + (dx as number)} y={(p as number[])[1] + (dy as number)} textAnchor="middle" fontSize="26" fill="#fff" fontFamily={serif} fontStyle="italic">{t as string}</text>
        </g>
      ))}
      <text x="200" y="432" textAnchor="middle" fontSize="20" fill="#c2a26b" fontFamily={serif} fontStyle="italic">AB = BC = CA</text>
      <g transform="translate(200 56)" fill="none" stroke="#c2a26b" strokeWidth="2">
        <path d="M-60 0 q30 -26 60 0 q30 -26 60 0" />
        <path d="M-40 12 h80" strokeDasharray="2 5" />
      </g>
      <text x="200" y="478" textAnchor="middle" fontSize="16" fill="#fff" fillOpacity="0.7" fontFamily={serif}>ΣΤΟΙΧΕΙΑ · I.1</text>
    </Svg>
  );
}

export const COVERS: Record<string, () => ReactNode> = {
  A: () => <CoverA />,
  B: () => <CoverB />,
  C: () => <CoverC />,
  D: () => <CoverD />,
  E: () => <CoverE />,
  F: () => <CoverF />,
};
