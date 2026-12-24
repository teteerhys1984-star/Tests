import type { DrawSpec, FigSpec } from "../exam";

const C = { ink: "#e5edff", brand: "#59d6ff", amber: "#ffbf52", violet: "#b59aff", grid: "#203556", muted: "#95aacb", soft: "#0d1c34", badge: "#142847", onDark: "#061020", panel: "#0b1a30" };

function Arrow({ x1, y1, x2, y2, color = C.brand, w = 3.5, head = 11 }: { x1: number; y1: number; x2: number; y2: number; color?: string; w?: number; head?: number }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const bx = x2 - Math.cos(a) * head;
  const by = y2 - Math.sin(a) * head;
  const px = Math.sin(a) * head * 0.5;
  const py = Math.cos(a) * head * 0.5;
  return (
    <g>
      <line x1={x1} y1={y1} x2={bx + Math.cos(a) * 1} y2={by + Math.sin(a) * 1} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${x2},${y2} ${bx + px},${by - py} ${bx - px},${by + py}`} fill={color} />
    </g>
  );
}
function Tag({ x, y, n }: { x: number; y: number; n: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={11} fill={C.amber} />
      <text x={x} y={y + 4.5} textAnchor="middle" fontSize={13} fontWeight={700} fill={C.onDark}>{n}</text>
    </g>
  );
}
const Svg = ({ vb, label, children, max = 460 }: { vb: string; label: string; children: React.ReactNode; max?: number }) => (
  <svg className="fig7-svg" viewBox={vb} role="img" aria-label={label} style={{ direction: "ltr", width: "100%", maxWidth: max, height: "auto", display: "block", margin: "0 auto" }}>
    {children}
  </svg>
);

/* ───── المسارات ───── */
function Paths() {
  const Num = ({ x, n }: { x: number; n: string }) => (
    <g><circle cx={x} cy={128} r={13} fill={C.badge} /><text x={x} y={133} textAnchor="middle" fontSize={14} fontWeight={700} fill="#ffffff">{n}</text></g>
  );
  return (
    <Svg vb="0 0 360 150" label="ثلاثة مسارات مرقّمة" max={420}>
      <rect x={4} y={4} width={112} height={104} rx={14} fill={C.soft} />
      <rect x={124} y={4} width={112} height={104} rx={14} fill={C.soft} />
      <rect x={244} y={4} width={112} height={104} rx={14} fill={C.soft} />
      {/* 1: curved */}
      <path d="M 18 86 C 40 8, 82 8, 102 70" fill="none" stroke={C.brand} strokeWidth={3} strokeDasharray="6 5" strokeLinecap="round" />
      <circle cx={18} cy={86} r={5} fill={C.ink} /><circle cx={102} cy={70} r={5} fill={C.ink} />
      <Num x={60} n="1" />
      {/* 2: straight */}
      <line x1={140} y1={56} x2={220} y2={56} stroke={C.brand} strokeWidth={3} strokeDasharray="6 5" strokeLinecap="round" />
      <circle cx={140} cy={56} r={5} fill={C.ink} /><circle cx={220} cy={56} r={5} fill={C.ink} />
      <Num x={180} n="2" />
      {/* 3: circle */}
      <circle cx={300} cy={56} r={36} fill="none" stroke={C.brand} strokeWidth={3} strokeDasharray="6 5" />
      <circle cx={300} cy={56} r={4} fill={C.ink} /><circle cx={336} cy={56} r={5} fill={C.ink} />
      <Num x={300} n="3" />
    </Svg>
  );
}

/* ───── مخطط المسافة – الزمن ───── */
function Dt({ f }: { f: Extract<FigSpec, { t: "dt" }> }) {
  const W = 400, H = 290, ml = 58, mb = 50, mt = 28, mr = 22;
  const pw = W - ml - mr, ph = H - mb - mt;
  const X = (t: number) => ml + (t / f.tMax) * pw;
  const Y = (d: number) => H - mb - (d / f.dMax) * ph;
  const ts: number[] = []; for (let t = 0; t <= f.tMax + 1e-9; t += f.tStep) ts.push(t);
  const ds: number[] = []; for (let d = 0; d <= f.dMax + 1e-9; d += f.dStep) ds.push(d);
  const lblT = ts.length > 8 ? (t: number) => t % (f.tStep * 2) === 0 : () => true;
  const lblD = ds.length > 8 ? (d: number) => d % (f.dStep * 2) === 0 : () => true;
  return (
    <Svg vb={`0 0 ${W} ${H}`} label="مخطط بياني: المسافة المقطوعة d بدلالة الزمن t" max={470}>
      <rect x={ml} y={mt} width={pw} height={ph} fill={C.panel} />
      {ts.map((t) => <line key={"gt" + t} x1={X(t)} y1={mt} x2={X(t)} y2={H - mb} stroke={C.grid} strokeWidth={1} />)}
      {ds.map((d) => <line key={"gd" + d} x1={ml} y1={Y(d)} x2={W - mr} y2={Y(d)} stroke={C.grid} strokeWidth={1} />)}
      <line x1={ml} y1={H - mb} x2={W - mr + 10} y2={H - mb} stroke={C.ink} strokeWidth={2} />
      <line x1={ml} y1={H - mb} x2={ml} y2={mt - 12} stroke={C.ink} strokeWidth={2} />
      <polygon points={`${W - mr + 14},${H - mb} ${W - mr + 5},${H - mb - 4} ${W - mr + 5},${H - mb + 4}`} fill={C.ink} />
      <polygon points={`${ml},${mt - 16} ${ml - 4},${mt - 7} ${ml + 4},${mt - 7}`} fill={C.ink} />
      {ts.filter(lblT).map((t) => <text key={"lt" + t} x={X(t)} y={H - mb + 17} textAnchor="middle" fontSize={12} fill={C.muted}>{t}</text>)}
      {ds.filter(lblD).map((d) => <text key={"ld" + d} x={ml - 8} y={Y(d) + 4} textAnchor="end" fontSize={12} fill={C.muted}>{d}</text>)}
      <text x={(ml + W - mr) / 2 + 16} y={H - 8} textAnchor="middle" fontSize={13} fontWeight={700} fill={C.ink}>t (s)</text>
      <text x={(ml + W - mr) / 2 - 22} y={H - 8} textAnchor="middle" fontSize={13} fill={C.muted}>الزمن</text>
      <text x={ml + 8} y={14} fontSize={13} fontWeight={700} fill={C.ink}>d (m)</text>
      <text x={ml + 52} y={14} fontSize={13} fill={C.muted}>المسافة</text>
      <polyline points={f.pts.map(([t, d]) => `${X(t)},${Y(d)}`).join(" ")} fill="none" stroke={C.brand} strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round" />
      {(f.marks ?? []).map((m) => (
        <g key={m.name}>
          <circle cx={X(m.p[0])} cy={Y(m.p[1])} r={5.5} fill={C.amber} stroke={C.ink} strokeWidth={1.5} />
          <text x={X(m.p[0]) + (m.name === "O" ? 10 : -4)} y={Y(m.p[1]) + (m.name === "O" ? -8 : -12)} textAnchor={m.name === "O" ? "start" : "middle"} fontSize={15} fontWeight={700} fill={C.ink}>{m.name}</text>
        </g>
      ))}
    </Svg>
  );
}

/* ───── تسجيل مواضع متتالية ───── */
function Strobe({ f }: { f: Extract<FigSpec, { t: "strobe" }> }) {
  const ml = 56, mr = 24, rowH = 52, top = 14;
  const W = 420, H = top + f.rows.length * rowH + 44;
  const X = (m: number) => ml + (m / f.max) * (W - ml - mr);
  const ms: number[] = []; for (let m = 0; m <= f.max; m++) ms.push(m);
  return (
    <Svg vb={`0 0 ${W} ${H}`} label="مواضع أجسام مسجّلة كل ثانية على مسطرة مدرّجة بالمتر" max={500}>
      {ms.map((m) => <line key={m} x1={X(m)} y1={top - 4} x2={X(m)} y2={top + f.rows.length * rowH} stroke={C.grid} strokeWidth={1} />)}
      {f.rows.map((r, i) => {
        const y = top + i * rowH + rowH / 2 + 4;
        const stationary = r.pos.every((p) => p === r.pos[0]);
        return (
          <g key={r.name}>
            <line x1={ml} y1={top + (i + 1) * rowH} x2={W - mr} y2={top + (i + 1) * rowH} stroke={C.grid} />
            <circle cx={24} cy={y} r={14} fill={C.badge} /><text x={24} y={y + 5} textAnchor="middle" fontSize={15} fontWeight={700} fill="#ffffff">{r.name}</text>
            {stationary ? (
              <g>
                <circle cx={X(r.pos[0])} cy={y} r={7} fill={C.brand} />
                <text x={X(r.pos[0])} y={y - 12} textAnchor="middle" fontSize={11} fill={C.muted}>t = 0, 1, 2, 3, 4</text>
              </g>
            ) : r.pos.map((p, k) => (
              <g key={k}>
                <circle cx={X(p)} cy={y} r={7} fill={C.brand} />
                <text x={X(p)} y={y - 12} textAnchor="middle" fontSize={11} fill={C.muted}>{k}</text>
              </g>
            ))}
          </g>
        );
      })}
      <line x1={ml} y1={top + f.rows.length * rowH} x2={W - mr} y2={top + f.rows.length * rowH} stroke={C.ink} strokeWidth={2} />
      {ms.map((m) => (
        <g key={"t" + m}>
          <line x1={X(m)} y1={top + f.rows.length * rowH} x2={X(m)} y2={top + f.rows.length * rowH + 6} stroke={C.ink} strokeWidth={2} />
          <text x={X(m)} y={top + f.rows.length * rowH + 21} textAnchor="middle" fontSize={12} fill={C.ink}>{m}</text>
        </g>
      ))}
      <text x={W - mr} y={H - 4} textAnchor="end" fontSize={12} fontWeight={700} fill={C.ink}>x (m)</text>
      <text x={ml} y={H - 4} fontSize={11} fill={C.muted}>الأرقام فوق النقاط = اللحظة بوحدة s</text>
    </Svg>
  );
}

/* ───── عدّاد السرعة ───── */
function Speedo({ v }: { v: number }) {
  const cx = 150, cy = 130, r = 100;
  const ang = (x: number) => ((210 - x * 2) * Math.PI) / 180;
  const P = (x: number, rr: number) => [cx + rr * Math.cos(ang(x)), cy - rr * Math.sin(ang(x))];
  const ticks: number[] = []; for (let x = 0; x <= 120; x += 10) ticks.push(x);
  const [ax, ay] = P(0, r), [bx, by] = P(120, r);
  const [nx, ny] = P(v, 78);
  return (
    <Svg vb="0 0 300 205" label="عدّاد سرعة بتدريج km/h" max={340}>
      <path d={`M ${ax} ${ay} A ${r} ${r} 0 1 1 ${bx} ${by}`} fill={C.panel} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
      <path d={`M ${ax} ${ay} A ${r} ${r} 0 1 1 ${bx} ${by} L ${cx} ${cy} Z`} fill={C.soft} opacity={0.7} />
      {ticks.map((x) => {
        const major = x % 20 === 0; const [x1, y1] = P(x, r - 4), [x2, y2] = P(x, r - (major ? 16 : 10)), [tx, ty] = P(x, r - 30);
        return (
          <g key={x}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.ink} strokeWidth={major ? 3 : 1.6} />
            {major && <text x={tx} y={ty + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill={C.ink}>{x}</text>}
          </g>
        );
      })}
      <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={C.amber} strokeWidth={5} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={9} fill={C.ink} />
      <text x={cx} y={cy + 38} textAnchor="middle" fontSize={17} fontWeight={700} fill={C.ink}>km/h</text>
    </Svg>
  );
}

/* ───── شبكة سنتيمترية + شعاع القوة ───── */
const CM = 40;
function Grid({ x0, y0, cols, rows }: { x0: number; y0: number; cols: number; rows: number }) {
  return (
    <g>
      <rect x={x0} y={y0} width={cols * CM} height={rows * CM} fill={C.panel} />
      {Array.from({ length: cols + 1 }, (_, i) => <line key={"v" + i} x1={x0 + i * CM} y1={y0} x2={x0 + i * CM} y2={y0 + rows * CM} stroke={C.grid} />)}
      {Array.from({ length: rows + 1 }, (_, i) => <line key={"h" + i} x1={x0} y1={y0 + i * CM} x2={x0 + cols * CM} y2={y0 + i * CM} stroke={C.grid} />)}
    </g>
  );
}
function Vec({ f }: { f: Extract<FigSpec, { t: "vec" }> }) {
  const ox = 50, oy = 70;
  return (
    <Svg vb="0 0 340 170" label="شعاع قوة مرسوم على شبكة سنتيمترية" max={460}>
      <Grid x0={10} y0={30} cols={8} rows={2} />
      <line x1={10} y1={oy} x2={330} y2={oy} stroke={C.ink} strokeWidth={1.5} strokeDasharray="7 5" />
      <text x={4} y={oy - 6} fontSize={14} fontWeight={700} fill={C.ink}>x</text>
      <text x={322} y={oy - 6} fontSize={14} fontWeight={700} fill={C.ink}>x′</text>
      <Arrow x1={ox} y1={oy} x2={ox + f.cm * CM} y2={oy} color={C.brand} w={4.5} head={13} />
      <circle cx={ox} cy={oy} r={5} fill={C.ink} />
      <text x={ox} y={oy + 24} textAnchor="middle" fontSize={15} fontWeight={700} fill={C.ink}>O</text>
      <text x={ox + f.cm * CM} y={oy - 14} textAnchor="middle" fontSize={15} fontWeight={700} fill={C.ink}>B</text>
      <line x1={10} y1={122} x2={50} y2={122} stroke={C.ink} strokeWidth={3} />
      <line x1={10} y1={116} x2={10} y2={128} stroke={C.ink} strokeWidth={2} /><line x1={50} y1={116} x2={50} y2={128} stroke={C.ink} strokeWidth={2} />
      <text x={62} y={127} fontSize={14} fontWeight={700} fill={C.ink}>{f.scale}</text>
      <text x={10} y={156} fontSize={12} fill={C.muted}>ضلع كل مربع في الشبكة = 1 cm</text>
    </Svg>
  );
}
function Elem() {
  const ox = 90, oy = 78, bx = 270;
  return (
    <Svg vb="0 0 360 170" label="شعاع OB مع أجزاء مرقّمة" max={430}>
      <line x1={14} y1={oy} x2={346} y2={oy} stroke={C.ink} strokeWidth={1.6} strokeDasharray="7 5" />
      <text x={8} y={oy - 8} fontSize={14} fontWeight={700} fill={C.ink}>x</text>
      <text x={336} y={oy - 8} fontSize={14} fontWeight={700} fill={C.ink}>x′</text>
      <Arrow x1={ox} y1={oy} x2={bx} y2={oy} w={4.5} head={14} />
      <circle cx={ox} cy={oy} r={6} fill={C.ink} />
      <text x={ox} y={oy + 28} textAnchor="middle" fontSize={15} fontWeight={700} fill={C.ink}>O</text>
      <text x={bx + 4} y={oy + 28} textAnchor="middle" fontSize={15} fontWeight={700} fill={C.ink}>B</text>
      <Tag x={ox} y={oy - 30} n="①" />
      <Tag x={42} y={oy - 30} n="②" />
      <Tag x={bx + 10} y={oy - 30} n="③" />
      <line x1={ox} y1={124} x2={bx} y2={124} stroke={C.ink} strokeWidth={2} />
      <line x1={ox} y1={118} x2={ox} y2={130} stroke={C.ink} strokeWidth={2} /><line x1={bx} y1={118} x2={bx} y2={130} stroke={C.ink} strokeWidth={2} />
      <Tag x={(ox + bx) / 2} y={148} n="④" />
    </Svg>
  );
}

/* ───── قوتان متعاكستان ───── */
function Opp({ f }: { f: Extract<FigSpec, { t: "opp" }> }) {
  const u = 26, ox = 170, oy = 72;
  const l = (f.left.n / 10) * u, r = (f.right.n / 10) * u;
  return (
    <Svg vb="0 0 420 150" label="قوتان متعاكستان على حامل واحد" max={500}>
      <line x1={8} y1={oy} x2={412} y2={oy} stroke={C.ink} strokeWidth={1.6} strokeDasharray="7 5" />
      <Arrow x1={ox} y1={oy} x2={ox - l} y2={oy} color={C.amber} w={4.5} head={13} />
      <Arrow x1={ox} y1={oy} x2={ox + r} y2={oy} color={C.brand} w={4.5} head={13} />
      <circle cx={ox} cy={oy} r={6} fill={C.ink} />
      <text x={ox} y={oy + 26} textAnchor="middle" fontSize={15} fontWeight={700} fill={C.ink}>O</text>
      <text x={ox - l / 2} y={oy - 14} textAnchor="middle" fontSize={15} fontWeight={700} fill={C.ink}>{f.left.name} = {f.left.n} N</text>
      <text x={ox + r / 2} y={oy - 14} textAnchor="middle" fontSize={15} fontWeight={700} fill={C.ink}>{f.right.name} = {f.right.n} N</text>
      <line x1={8} y1={118} x2={8 + u} y2={118} stroke={C.ink} strokeWidth={3} />
      <text x={8 + u + 10} y={123} fontSize={14} fontWeight={700} fill={C.ink}>{f.scale}</text>
    </Svg>
  );
}

/* ───── الحلقة والربيعتان ───── */
function Spring({ x1, x2, y }: { x1: number; x2: number; y: number }) {
  const n = 9; const pts: string[] = [`${x1},${y}`];
  for (let i = 1; i <= n; i++) pts.push(`${x1 + ((x2 - x1) * (i - 0.5)) / n},${y + (i % 2 ? -9 : 9)}`);
  pts.push(`${x2},${y}`);
  return <polyline points={pts.join(" ")} fill="none" stroke={C.ink} strokeWidth={2.2} strokeLinejoin="round" />;
}
function Ring({ f }: { f: Extract<FigSpec, { t: "ring" }> }) {
  const cx = 180, cy = 56; // arrows: 20 N per 26 px
  return (
    <Svg vb="0 0 360 140" label="حلقة تشدّها ربيعتان في جهتين متعاكستين" max={460}>
      <line x1={6} y1={cy} x2={354} y2={cy} stroke={C.grid} strokeWidth={1.5} strokeDasharray="6 5" />
      <Spring x1={78} x2={164} y={cy} />
      <Spring x1={196} x2={282} y={cy} />
      <circle cx={cx} cy={cy} r={16} fill="none" stroke={C.ink} strokeWidth={5} />
      <rect x={34} y={cy - 17} width={46} height={34} rx={8} fill={C.soft} stroke={C.ink} strokeWidth={2} />
      <rect x={280} y={cy - 17} width={46} height={34} rx={8} fill={C.soft} stroke={C.ink} strokeWidth={2} />
      <text x={57} y={cy + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill={C.ink}>{f.left} N</text>
      <text x={303} y={cy + 5} textAnchor="middle" fontSize={14} fontWeight={700} fill={C.ink}>{f.right} N</text>
      <line x1={34} y1={cy} x2={14} y2={cy} stroke={C.ink} strokeWidth={3} /><line x1={326} y1={cy} x2={346} y2={cy} stroke={C.ink} strokeWidth={3} />
      <Arrow x1={cx} y1={112} x2={cx - f.left * 1.3} y2={112} color={C.amber} />
      <Arrow x1={cx} y1={112} x2={cx + f.right * 1.3} y2={112} color={C.brand} />
      <circle cx={cx} cy={112} r={4} fill={C.ink} />
    </Svg>
  );
}

/* ───── المغناطيسان ───── */
function Magnets() {
  const Mag = ({ x, name }: { x: number; name: string }) => (
    <g>
      <rect x={x} y={64} width={50} height={36} fill="#235af4" /><rect x={x + 50} y={64} width={50} height={36} fill={C.amber} />
      <rect x={x} y={64} width={100} height={36} fill="none" stroke={C.ink} strokeWidth={2} />
      <text x={x + 25} y={88} textAnchor="middle" fontSize={17} fontWeight={700} fill="#ffffff">S</text>
      <text x={x + 75} y={88} textAnchor="middle" fontSize={17} fontWeight={700} fill={C.onDark}>N</text>
      <text x={x + 50} y={124} textAnchor="middle" fontSize={17} fontWeight={700} fill={C.ink}>{name}</text>
    </g>
  );
  return (
    <Svg vb="0 0 360 140" label="مغناطيسان يتجاذبان" max={420}>
      <Mag x={30} name="A" /><Mag x={230} name="B" />
      <Arrow x1={60} y1={40} x2={140} y2={40} color={C.violet} />
      <Arrow x1={300} y1={40} x2={220} y2={40} color={C.violet} />
      <Tag x={100} y={20} n="①" /><Tag x={260} y={20} n="②" />
    </Svg>
  );
}

/* ───── البالون ───── */
function Balloon() {
  return (
    <Svg vb="0 0 360 130" label="بالون منفوخ على سلك أفقي" max={420}>
      <line x1={8} y1={26} x2={352} y2={26} stroke={C.ink} strokeWidth={2.5} />
      <line x1={170} y1={26} x2={170} y2={42} stroke={C.ink} strokeWidth={2} /><line x1={230} y1={26} x2={230} y2={42} stroke={C.ink} strokeWidth={2} />
      <path d="M 120 78 L 150 66 C 160 44, 250 44, 262 78 C 250 112, 160 112, 150 90 Z" fill={C.amber} stroke={C.ink} strokeWidth={2.2} strokeLinejoin="round" />
      <line x1={170} y1={42} x2={230} y2={42} stroke={C.ink} strokeWidth={2} />
      {[62, 78, 94].map((y, i) => <line key={y} x1={112 - i * 2} y1={y} x2={64 - i * 8} y2={y + (i - 1) * 6} stroke={C.brand} strokeWidth={2.5} strokeDasharray="7 5" strokeLinecap="round" />)}
      <Arrow x1={96} y1={116} x2={40} y2={116} color={C.brand} />
      <Arrow x1={270} y1={116} x2={330} y2={116} color={C.violet} />
      <Tag x={68} y={104} n="①" /><Tag x={300} y={104} n="②" />
    </Svg>
  );
}

export function Figure({ spec }: { spec: FigSpec }) {
  switch (spec.t) {
    case "paths": return <Paths />;
    case "dt": return <Dt f={spec} />;
    case "strobe": return <Strobe f={spec} />;
    case "speedo": return <Speedo v={spec.v} />;
    case "vec": return <Vec f={spec} />;
    case "elem": return <Elem />;
    case "opp": return <Opp f={spec} />;
    case "ring": return <Ring f={spec} />;
    case "magnets": return <Magnets />;
    case "balloon": return <Balloon />;
  }
}

/* ───── رسم القوة التفاعلي (يكمل عليه الطالب) ───── */
export function DrawBoard({ d, dir, len }: { d: DrawSpec; dir: "pos" | "neg" | null; len: number }) {
  const u = 24;
  if (d.orient === "h") {
    const ox = 200, W = 460, rowY = [46, 92, 150];
    const H = 206;
    const maxPx = d.maxCm * u;
    const sign = dir === "neg" ? -1 : 1;
    return (
      <Svg vb={`0 0 ${W} ${H}`} label="رسم أساسي لتمثيل محصلة قوتين على حامل أفقي" max={500}>
        {Array.from({ length: Math.floor((W - 8) / u) + 1 }, (_, i) => ox - Math.floor(ox / u) * u + i * u).map((x) => <line key={x} x1={x} y1={20} x2={x} y2={170} stroke={C.grid} />)}
        {rowY.map((y, i) => <line key={i} x1={8} y1={y} x2={W - 8} y2={y} stroke={C.ink} strokeWidth={1.2} strokeDasharray="6 5" opacity={0.7} />)}
        <line x1={ox} y1={14} x2={ox} y2={176} stroke={C.ink} strokeWidth={1.5} />
        {d.given.map((g, i) => (
          <g key={g.name}>
            <Arrow x1={ox} y1={rowY[i]} x2={ox + g.cm * u} y2={rowY[i]} color={i === 0 ? C.amber : C.brand} w={4} head={12} />
            <text x={ox + g.cm * u + 10} y={rowY[i] + 5} fontSize={14} fontWeight={700} fill={C.ink}>{g.name} = {g.cm * d.cmN} N</text>
            <circle cx={ox} cy={rowY[i]} r={4} fill={C.ink} />
          </g>
        ))}
        <circle cx={ox} cy={rowY[2]} r={4.5} fill={C.ink} />
        {dir && len > 0 && <Arrow x1={ox} y1={rowY[2]} x2={ox + sign * Math.min(len * u, maxPx)} y2={rowY[2]} color={C.violet} w={4.5} head={13} />}
        {!dir && <text x={ox + 16} y={rowY[2] + 20} fontSize={13} fill={C.muted}>الصف المخصص لرسم المحصلة F</text>}
        <text x={ox + 8} y={rowY[2] - 10} fontSize={14} fontWeight={700} fill={C.violet}>F</text>
        <text x={ox - 6} y={192} textAnchor="end" fontSize={13} fontWeight={700} fill={C.ink}>O</text>
        <line x1={W - 8 - u * 2} y1={192} x2={W - 8 - u} y2={192} stroke={C.ink} strokeWidth={3} />
        <text x={W - 8 - u * 2 - 8} y={196} textAnchor="end" fontSize={13} fontWeight={700} fill={C.ink}>1 cm ↔ {d.cmN} N</text>
      </Svg>
    );
  }
  const gx = 150, gy = 190, W = 300, H = 380;
  const sign = dir === "neg" ? 1 : -1; // down = +y
  return (
    <Svg vb={`0 0 ${W} ${H}`} label="جسم يرتكز على الأرض ومركز ثقله G" max={320}>
      <rect x={0} y={218} width={W} height={H - 218} fill={C.soft} opacity={0.5} />
      <line x1={0} y1={218} x2={W} y2={218} stroke={C.ink} strokeWidth={2.5} />
      {Array.from({ length: 15 }, (_, i) => <line key={i} x1={i * 22} y1={236} x2={i * 22 + 14} y2={220} stroke={C.muted} strokeWidth={1.4} />)}
      <rect x={gx - 36} y={gy - 30} width={72} height={60 - 2} rx={4} fill={C.panel} stroke={C.ink} strokeWidth={2.5} />
      <line x1={gx} y1={12} x2={gx} y2={H - 8} stroke={C.ink} strokeWidth={1.3} strokeDasharray="6 5" opacity={0.75} />
      {Array.from({ length: 15 }, (_, i) => i - 7).filter((k) => k !== 0).map((k) => (
        <g key={k}><line x1={gx + 14} y1={gy + k * u} x2={gx + 24} y2={gy + k * u} stroke={C.muted} /><text x={gx + 28} y={gy + k * u + 4} fontSize={11} fill={C.muted}>{Math.abs(k)}</text></g>
      ))}
      <text x={gx + 40} y={22} fontSize={11} fill={C.muted}>cm</text>
      {dir && len > 0 && <Arrow x1={gx} y1={gy} x2={gx} y2={gy + sign * Math.min(len, d.maxCm) * u} color={C.violet} w={4.5} head={13} />}
      <circle cx={gx} cy={gy} r={5} fill={C.ink} />
      <text x={gx - 12} y={gy - 8} textAnchor="end" fontSize={16} fontWeight={700} fill={C.ink}>G</text>
      <text x={14} y={H - 14} fontSize={13} fontWeight={700} fill={C.ink}>1 cm ↔ {d.cmN} N</text>
    </Svg>
  );
}
