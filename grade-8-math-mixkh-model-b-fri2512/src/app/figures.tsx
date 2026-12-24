// رسوم هندسية حتمية: كل شكل يُرسم من إحداثيات دقيقة مطابقة للمعطيات.
type P = [number, number];
type Spec = {
  pts: Record<string, P>;
  segs: [string, string, ("a" | "d")?][];
  dots?: string[];
  ticks?: [string, string, number][];
  arrows?: [string, string, number][];
  circles?: [string, number][];
  right?: [string, string, string][];
  angles?: [string, string, string, string][];
  lens?: [string, string, string, number, number?, number?][];
  push?: Record<string, [number, number]>;
  W?: number;
  H?: number;
};

const S3 = Math.sqrt(3);
const ang = (deg: number): P => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];

const specs: Record<string, Spec> = {
  // مربع وانسحاب وتناظر
  g1: {
    pts: { A: [0, 0], B: [3, 0], C: [3, 3], D: [0, 3], E: [6, 0], F: [6, 6] },
    segs: [["A", "E"], ["E", "F"], ["A", "F"], ["B", "C"], ["C", "D"], ["D", "A"]],
    dots: ["E", "F"],
    lens: [["A", "B", "3 cm", -1]],
    push: { A: [-14, 14], B: [0, 20], D: [-16, -4], C: [-17, -8], E: [14, 14], F: [14, -6] },
    H: 330,
  },
  // مثلث ومنتصفات أضلاعه
  g2: {
    pts: { B: [0, 0], C: [12, 0], A: [4.5, Math.sqrt(64 - 4.5 * 4.5)], I: [2.25, Math.sqrt(64 - 20.25) / 2], K: [8.25, Math.sqrt(64 - 20.25) / 2], J: [6, 0] },
    segs: [["A", "B"], ["B", "C"], ["C", "A"], ["I", "J"], ["J", "K"], ["I", "K"]],
    dots: ["I", "J", "K"],
    ticks: [["A", "I", 1], ["I", "B", 1], ["A", "K", 2], ["K", "C", 2], ["B", "J", 3], ["J", "C", 3]],
    lens: [["B", "C", "12", 1, 0.17], ["A", "B", "8", 1, 0.5, 32], ["A", "C", "10", -1, 0.5, 32]],
    push: { I: [-17, -4], K: [17, -4], J: [0, 36], A: [0, -16], B: [-14, 16], C: [14, 16] },
    H: 320,
  },
  // مثلثان يشتركان في الرأس O فقط (أحدهما مقلوب)
  g3: {
    pts: { O: [0, 0], A: [-4.125, 4.357], B: [7.875, 4.357], C: [2.75, -2.905], D: [-5.25, -2.905] },
    segs: [["O", "A"], ["O", "B"], ["A", "B"], ["O", "C"], ["O", "D"], ["C", "D"]],
    arrows: [["A", "B", 1], ["D", "C", 1]],
    lens: [["O", "A", "6", 1], ["O", "B", "9", -1], ["A", "B", "12", -1], ["O", "C", "4", -1]],
    push: { O: [17, 2], A: [-10, -12], B: [10, -12], C: [12, 14], D: [-12, 14] },
    H: 340,
  },
  // متوازي أضلاع ونظيرة D بالنسبة إلى C
  g4: {
    pts: { O: [0, 0], B: [3, 0], C: [1, S3], A: [-1, -S3], D: [-3, 0], E: [5, 2 * S3] },
    segs: [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["A", "C"], ["B", "D"], ["D", "E"], ["B", "E"]],
    dots: ["O", "E"],
    angles: [["O", "B", "C", "60°"]],
    lens: [["O", "B", "3", 1], ["O", "C", "2", -1]],
    push: { O: [-4, 20], A: [-12, 14], B: [14, 8], C: [-6, -16], D: [-16, -2], E: [14, -10] },
    H: 330,
  },
  // مثلث MNP ونقاط على نصف المستقيم [MN)
  g5: {
    pts: { M: [0, 0], C: [6, 0], N: [8, 0], B: [12, 0], P: [3, Math.sqrt(63)], A: [1.5, Math.sqrt(63) / 2] },
    segs: [["M", "B"], ["M", "P"], ["N", "P"], ["B", "P"], ["A", "C"]],
    dots: ["A", "B", "C"],
    ticks: [["M", "A", 1], ["A", "P", 1]],
    push: { M: [-14, 14], C: [0, 22], N: [2, 22], B: [14, 14], P: [0, -16], A: [-16, 0] },
    H: 330,
  },
  // مستطيل ونقاط على [AB]
  g6: {
    pts: { A: [0, 0], B: [8, 0], C: [8, 4.5], D: [0, 4.5], I: [0, 2.25], K: [2, 0], J: [4, 0] },
    segs: [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["D", "J"], ["I", "K"]],
    dots: ["I", "K", "J"],
    ticks: [["A", "I", 1], ["I", "D", 1]],
    right: [["A", "B", "D"], ["B", "C", "A"], ["C", "D", "B"], ["D", "A", "C"]],
    lens: [["D", "C", "8 cm", 1]],
    push: { A: [-14, 14], B: [14, 14], C: [14, -8], D: [-14, -8], I: [-18, 0], K: [-2, 20], J: [4, 20] },
    H: 330,
  },
  // مثلث ومنتصفان ومستقيمان متوازيان
  g7: {
    pts: { B: [0, 0], C: [9, 0], A: [2, 6], D: [4.5, 0], M: [3.25, 3], F: [4 / 3, 4], E: [2 / 3, 2] },
    segs: [["A", "B"], ["B", "C"], ["C", "A"], ["A", "D"], ["C", "F"], ["D", "E"]],
    dots: ["D", "M", "F", "E"],
    ticks: [["B", "D", 1], ["D", "C", 1], ["A", "M", 2], ["M", "D", 2]],
    push: { A: [0, -16], B: [-14, 14], C: [14, 14], D: [0, 22], M: [14, 8], F: [-17, -4], E: [-17, 2] },
    H: 330,
  },
  // متوازي أضلاع والانسحاب A إلى B
  g8: {
    pts: { A: [0, 0], B: [7, 0], C: [7 + 5 * Math.cos((110 * Math.PI) / 180), 5 * Math.sin((110 * Math.PI) / 180)], D: [-1.710101, 4.698463], E: [12.290101, 4.698463] },
    segs: [["A", "B"], ["B", "C"], ["D", "E"], ["D", "A"], ["A", "C"], ["B", "E"]],
    dots: ["E"],
    angles: [["B", "A", "C", "70°"]],
    lens: [["A", "B", "7 cm", -1], ["B", "C", "5 cm", 1]],
    push: { A: [-12, 14], B: [12, 14], C: [0, -16], D: [-14, -10], E: [14, -10] },
    H: 250,
  },
  // دائرتان متمركزتان
  g9: {
    pts: { O: [0, 0], I: [-2.5, 3.122], J: [2.5, 3.122], S: [-1.25, 1.561], T: [1.25, 1.561] },
    segs: [["O", "I"], ["O", "J"], ["I", "J"], ["S", "T"]],
    dots: ["S", "T"],
    circles: [["O", 2], ["O", 4]],
    lens: [["I", "J", "5 cm", -1]],
    push: { O: [0, 20], I: [-14, -10], J: [14, -10], S: [-16, 2], T: [16, 2] },
    H: 330,
  },
  // نقاط على استقامة واحدة ومنتصفات
  g10: {
    pts: { B: [0, 0], C: [3, 0], D: [7.5, 0], A: [2.2, 4.4], E: [1.1, 2.2], F: [2.6, 2.2], J: [4.85, 2.2] },
    segs: [["A", "B"], ["A", "C"], ["A", "D"], ["B", "D"]],
    dots: ["E", "F", "J"],
    push: { A: [0, -16], B: [-14, 14], C: [0, 22], D: [14, 14], E: [-17, -4], F: [-15, -8], J: [17, -4] },
    H: 300,
  },
};

const INK = "#152e46";
const ACC = "#a21d26";
const FONT = "KaTeX_Math, 'Times New Roman', serif";

export function Figure({ id }: { id: string }) {
  const sp = specs[id];
  if (!sp) return null;
  const W = sp.W ?? 460;
  const H = sp.H ?? 320;
  const pad = 46;
  const xs: number[] = [];
  const ys: number[] = [];
  Object.values(sp.pts).forEach(([x, y]) => {
    xs.push(x);
    ys.push(y);
  });
  (sp.circles ?? []).forEach(([c, r]) => {
    const [cx, cy] = sp.pts[c];
    xs.push(cx - r, cx + r);
    ys.push(cy - r, cy + r);
  });
  const minx = Math.min(...xs);
  const maxx = Math.max(...xs);
  const miny = Math.min(...ys);
  const maxy = Math.max(...ys);
  const s = Math.min((W - 2 * pad) / (maxx - minx || 1), (H - 2 * pad) / (maxy - miny || 1));
  const ox = (W - (maxx - minx) * s) / 2;
  const oy = (H - (maxy - miny) * s) / 2;
  const T = (p: P): P => [ox + (p[0] - minx) * s, oy + (maxy - p[1]) * s];
  const pt = (n: string) => T(sp.pts[n]);
  const dir = (a: string, b: string): P => {
    const [x1, y1] = pt(a);
    const [x2, y2] = pt(b);
    const d = Math.hypot(x2 - x1, y2 - y1) || 1;
    return [(x2 - x1) / d, (y2 - y1) / d];
  };
  const dots = new Set(sp.dots ?? []);

  return (
    <svg className="figure" direction="ltr" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="الشكل المرافق">
      <g stroke={INK} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {(sp.circles ?? []).map(([c, r], i) => {
          const [cx, cy] = pt(c);
          return <circle key={i} cx={cx} cy={cy} r={r * s} stroke={i === 0 ? "#bf7421" : INK} />;
        })}
        {sp.segs.map(([a, b, st], i) => {
          const [x1, y1] = pt(a);
          const [x2, y2] = pt(b);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={st === "a" ? "#bf7421" : INK} strokeDasharray={st === "d" ? "9 6" : undefined} />;
        })}
        {(sp.ticks ?? []).map(([a, b, n], i) => {
          const [x1, y1] = pt(a);
          const [x2, y2] = pt(b);
          const [dx, dy] = dir(a, b);
          const mx = (x1 + x2) / 2;
          const my = (y1 + y2) / 2;
          return (
            <g key={i} strokeWidth="2">
              {Array.from({ length: n }, (_, j) => {
                const off = (j - (n - 1) / 2) * 6;
                const cx = mx + dx * off;
                const cy = my + dy * off;
                return <line key={j} x1={cx - dy * 7} y1={cy + dx * 7} x2={cx + dy * 7} y2={cy - dx * 7} />;
              })}
            </g>
          );
        })}
        {(sp.arrows ?? []).map(([a, b, n], i) => {
          const [x1, y1] = pt(a);
          const [x2, y2] = pt(b);
          const [dx, dy] = dir(a, b);
          const mx = (x1 + x2) / 2;
          const my = (y1 + y2) / 2;
          return (
            <g key={i} strokeWidth="2">
              {Array.from({ length: n }, (_, j) => {
                const off = (j - (n - 1) / 2) * 8;
                const cx = mx + dx * off;
                const cy = my + dy * off;
                return <path key={j} d={`M${cx - dx * 6 - dy * 6} ${cy - dy * 6 + dx * 6}L${cx + dx * 4} ${cy + dy * 4}L${cx - dx * 6 + dy * 6} ${cy - dy * 6 - dx * 6}`} />;
              })}
            </g>
          );
        })}
        {(sp.right ?? []).map(([v, a, b], i) => {
          const [vx, vy] = pt(v);
          const [ax, ay] = dir(v, a);
          const [bx, by] = dir(v, b);
          const k = 11;
          return <path key={i} strokeWidth="1.6" d={`M${vx + ax * k} ${vy + ay * k}L${vx + (ax + bx) * k} ${vy + (ay + by) * k}L${vx + bx * k} ${vy + by * k}`} />;
        })}
        {(sp.angles ?? []).map(([v, a, b], i) => {
          const [vx, vy] = pt(v);
          const [ax, ay] = dir(v, a);
          const [bx, by] = dir(v, b);
          const r = 24;
          const cross = ax * by - ay * bx;
          return <path key={i} strokeWidth="1.8" stroke="#bf7421" d={`M${vx + ax * r} ${vy + ay * r}A${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${vx + bx * r} ${vy + by * r}`} />;
        })}
      </g>
      {(sp.angles ?? []).map(([v, a, b, label], i) => {
        const [vx, vy] = pt(v);
        const [ax, ay] = dir(v, a);
        const [bx, by] = dir(v, b);
        const mx = ax + bx;
        const my = ay + by;
        const d = Math.hypot(mx, my) || 1;
        return (
          <text key={i} x={vx + (mx / d) * 44} y={vy + (my / d) * 44 + 5} textAnchor="middle" fontSize="15" fill="#8a4f10" fontFamily="KaTeX_Main, serif">
            {label}
          </text>
        );
      })}
      {(sp.lens ?? []).map(([a, b, label, side, tt, off], i) => {
        const t0 = tt ?? 0.5;
        const [ax0, ay0] = pt(a);
        const [bx0, by0] = pt(b);
        const x1 = ax0 + (bx0 - ax0) * (t0 - 0.5);
        const y1 = ay0 + (by0 - ay0) * (t0 - 0.5);
        const x2 = bx0 + (bx0 - ax0) * (t0 - 0.5);
        const y2 = by0 + (by0 - ay0) * (t0 - 0.5);
        const [dx, dy] = dir(a, b);
        const nx = -dy * side;
        const ny = dx * side;
        return (
          <text key={i} x={(x1 + x2) / 2 + nx * (off ?? 17)} y={(y1 + y2) / 2 + ny * (off ?? 17) + 5} textAnchor="middle" fontSize="15" fill="#325c52" fontFamily="KaTeX_Main, serif">
            {label}
          </text>
        );
      })}
      {Object.keys(sp.pts).map((n) => {
        const [x, y] = pt(n);
        const [px, py] = sp.push?.[n] ?? [0, -16];
        const dot = dots.has(n);
        return (
          <g key={n}>
            {dot && <circle cx={x} cy={y} r="3.6" fill={ACC} />}
            <text x={x + px} y={y + py + 6} textAnchor="middle" fontSize="21" fontStyle="italic" fontFamily={FONT} fill={dot ? ACC : "#10233b"}>
              {n}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
