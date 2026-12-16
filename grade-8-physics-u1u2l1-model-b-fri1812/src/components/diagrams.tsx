import type { ReactNode } from "react";
import { Rich } from "@/lib/rich";

/* رسوم SVG علمية حتمية. الأطوال محسوبة بدقة، والإجابات غير معروضة. */

const COL = {
  force: "#0b7285",
  res: "#e8590c",
  comp: "#2f9e44",
  bad: "#e03131",
  ink: "#1f2a37",
  mute: "#6b7a8c",
  grid: "#d5dde6",
  pos: "#e03131",
  neg: "#1971c2",
};
const MATH_FONT = "'Times New Roman', Georgia, 'Noto Serif', serif";
const UI_FONT = "'IBM Plex Sans Arabic','Tajawal','Segoe UI',Tahoma,sans-serif";

interface ArrowProps { x1: number; y1: number; x2: number; y2: number; color: string; w?: number; dash?: string; head?: number }
function Arrow({ x1, y1, x2, y2, color, w = 3, dash, head = 11 }: ArrowProps) {
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len;
  const bx = x2 - ux * head, by = y2 - uy * head;
  const nx = -uy, ny = ux;
  const hw = head * 0.42;
  return (
    <g>
      <line x1={x1} y1={y1} x2={bx} y2={by} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" />
      <polygon points={`${x2},${y2} ${bx + nx * hw},${by + ny * hw} ${bx - nx * hw},${by - ny * hw}`} fill={color} />
    </g>
  );
}

interface LblProps { x: number; y: number; t: string; size?: number; anchor?: "start" | "middle" | "end"; fill?: string; weight?: number }
/** نص رياضي لاتيني: يدعم F_1 للدليل السفلي */
function Lbl({ x, y, t, size = 16, anchor = "middle", fill = COL.ink, weight = 400 }: LblProps) {
  const parts: ReactNode[] = [];
  const re = /([A-Za-z])_([A-Za-z0-9]+)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(t))) {
    if (m.index > last) parts.push(<tspan key={i++}>{t.slice(last, m.index)}</tspan>);
    parts.push(<tspan key={i++} fontStyle="italic">{m[1]}</tspan>);
    parts.push(<tspan key={i++} fontSize={size * 0.7} dy={size * 0.22}>{m[2]}</tspan>);
    parts.push(<tspan key={i++} dy={-size * 0.22}>{""}</tspan>);
    last = m.index + m[0].length;
  }
  if (last < t.length) parts.push(<tspan key={i++}>{t.slice(last)}</tspan>);
  return (
    <text x={x} y={y} fontSize={size} fill={fill} textAnchor={anchor} fontFamily={MATH_FONT} fontWeight={weight} direction="ltr" style={{ unicodeBidi: "isolate" }}>
      {parts}
    </text>
  );
}
interface ArProps { x: number; y: number; t: string; size?: number; fill?: string; anchor?: "start" | "middle" | "end" }
function Ar({ x, y, t, size = 13, fill = COL.mute, anchor = "middle" }: ArProps) {
  return <text x={x} y={y} fontSize={size} fill={fill} textAnchor={anchor} fontFamily={UI_FONT} direction="rtl">{t}</text>;
}

function Dim({ x1, x2, y, label, size = 14 }: { x1: number; x2: number; y: number; label: string; size?: number }) {
  return (
    <g>
      <Arrow x1={(x1 + x2) / 2 + 1} y1={y} x2={x1} y2={y} color={COL.mute} w={1.5} head={7} />
      <Arrow x1={(x1 + x2) / 2 - 1} y1={y} x2={x2} y2={y} color={COL.mute} w={1.5} head={7} />
      <Lbl x={(x1 + x2) / 2} y={y - 6} t={label} size={size} fill={COL.ink} />
    </g>
  );
}

function Svg({ vb, label, children, max = 460 }: { vb: string; label: string; children: ReactNode; max?: number }) {
  return (
    <svg viewBox={vb} role="img" aria-label={label} className="fig-svg" style={{ maxWidth: max }}>
      {children}
    </svg>
  );
}

/* ============ الكاشف الكهربائي ============ */
function ElectroscopeFig() {
  return (
    <Svg vb="0 0 430 290" label="كاشف كهربائي معتدل تقترب منه ساق بلاستيكية مدلوكة دون أن تلامس قرصه وقد انفرجت وريقتاه">
      <rect x="150" y="112" width="120" height="150" rx="16" fill="#e7f5ff" fillOpacity=".55" stroke="#74a7c7" strokeWidth="2.5" />
      <rect x="188" y="98" width="44" height="18" rx="3" fill="#b08968" />
      <line x1="210" y1="58" x2="210" y2="190" stroke="#495057" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="210" cy="54" rx="38" ry="7" fill="#adb5bd" stroke="#495057" strokeWidth="2" />
      <line x1="210" y1="190" x2="182" y2="246" stroke="#868e96" strokeWidth="6" strokeLinecap="round" />
      <line x1="210" y1="190" x2="238" y2="246" stroke="#868e96" strokeWidth="6" strokeLinecap="round" />
      <circle cx="210" cy="190" r="4.5" fill="#495057" />
      <rect x="14" y="46" width="130" height="16" rx="8" fill="#e5dbff" stroke="#6741d9" strokeWidth="2.5" />
      <Ar x={80} y={34} t="ساق بلاستيكية مدلوكة" size={14} fill={COL.ink} />
      {[
        { y: 58, t: "قرص ناقل", x2: 250 },
        { y: 136, t: "ساق ناقلة", x2: 214 },
        { y: 206, t: "وعاء زجاجي عازل", x2: 270 },
        { y: 240, t: "وريقتان", x2: 236 },
      ].map((l) => (
        <g key={l.t}>
          <line x1={l.x2} y1={l.y} x2={298} y2={l.y} stroke={COL.mute} strokeWidth="1.2" />
          <circle cx={l.x2} cy={l.y} r="2.5" fill={COL.mute} />
          <Ar x={360} y={l.y + 4} t={l.t} size={14} fill={COL.ink} />
        </g>
      ))}
    </Svg>
  );
}

/* ============ شبكة (سم) ============ */
interface GridProps { cols: number; rows: number; cell: number; ox: number; oy: number }
function GridLines({ cols, rows, cell, ox, oy }: GridProps) {
  const els: ReactNode[] = [];
  for (let i = 0; i <= cols; i++) els.push(<line key={`v${i}`} x1={ox + i * cell} y1={oy} x2={ox + i * cell} y2={oy - rows * cell} stroke={COL.grid} strokeWidth={i === 0 ? 2 : 1} />);
  for (let j = 0; j <= rows; j++) els.push(<line key={`h${j}`} x1={ox} y1={oy - j * cell} x2={ox + cols * cell} y2={oy - j * cell} stroke={COL.grid} strokeWidth={j === 0 ? 2 : 1} />);
  return <g>{els}</g>;
}

function Q2Fig() {
  const cell = 40, ox = 40, oy = 220;
  const X = [ox + 3 * cell, oy], Y = [ox, oy - 4 * cell], M = [ox + 3 * cell, oy - 4 * cell];
  return (
    <Svg vb="-50 0 320 262" label="شبكة مربعات ضلع كل منها 1 سنتيمتر: سهمان متعامدان من النقطة O طولاهما 3 و4 سنتيمتر، مستطيل متقطع، وسهم أحمر بين رأسي السهمين" max={340}>
      <GridLines cols={5} rows={5} cell={cell} ox={ox} oy={oy} />
      <line x1={X[0]} y1={X[1]} x2={M[0]} y2={M[1]} stroke={COL.mute} strokeWidth="1.8" strokeDasharray="6 5" />
      <line x1={Y[0]} y1={Y[1]} x2={M[0]} y2={M[1]} stroke={COL.mute} strokeWidth="1.8" strokeDasharray="6 5" />
      <Arrow x1={ox} y1={oy} x2={X[0]} y2={X[1]} color={COL.force} w={3.5} />
      <Arrow x1={ox} y1={oy} x2={Y[0]} y2={Y[1]} color={COL.force} w={3.5} />
      <Arrow x1={X[0]} y1={X[1]} x2={Y[0]} y2={Y[1]} color={COL.bad} w={3.5} />
      <circle cx={ox} cy={oy} r="4" fill={COL.ink} />
      <Lbl x={ox - 14} y={oy + 20} t="O" size={17} />
      <Lbl x={ox + 60} y={oy + 24} t="F_1 (3 cm)" size={15} fill={COL.force} />
      <Lbl x={ox - 8} y={oy - 70} t="F_2 (4 cm)" size={15} fill={COL.force} anchor="end" />
      <Lbl x={ox + 98} y={oy - 112} t="F" size={18} fill={COL.bad} weight={700} />
    </Svg>
  );
}

/* ============ ساق مع قوى متوازية ============ */
function RodSame() {
  // 90 cm = 300 px ، الأسهم 2 px لكل نيوتن
  return (
    <Svg vb="0 0 400 220" label="ساق أفقية AB طولها 90 سنتيمتراً تؤثر في طرفيها قوتان شاقوليتان إلى الأسفل: 30 نيوتن عند A و60 نيوتن عند B" max={460}>
      <rect x="50" y="46" width="300" height="8" rx="3" fill="#868e96" />
      <circle cx="50" cy="50" r="5" fill={COL.ink} />
      <circle cx="350" cy="50" r="5" fill={COL.ink} />
      <Lbl x={50} y={32} t="A" size={18} />
      <Lbl x={350} y={32} t="B" size={18} />
      <Arrow x1={50} y1={56} x2={50} y2={116} color={COL.force} w={3.5} />
      <Arrow x1={350} y1={56} x2={350} y2={176} color={COL.force} w={3.5} />
      <Lbl x={60} y={102} t="F_1 = 30 N" size={16} fill={COL.force} anchor="start" />
      <Lbl x={338} y={128} t="F_2 = 60 N" size={16} fill={COL.force} anchor="end" />
      <Dim x1={62} x2={338} y={204} label="AB = 90 cm" />
    </Svg>
  );
}
function RodOpp() {
  // 30 cm = 180 px ، الأسهم 2 px لكل نيوتن
  return (
    <Svg vb="0 0 400 270" label="ساق أفقية AB طولها 30 سنتيمتراً تؤثر في A قوة 20 نيوتن إلى الأعلى وفي B قوة 50 نيوتن إلى الأسفل" max={460}>
      <rect x="110" y="106" width="180" height="8" rx="3" fill="#868e96" />
      <circle cx="110" cy="110" r="5" fill={COL.ink} />
      <circle cx="290" cy="110" r="5" fill={COL.ink} />
      <Lbl x={92} y={128} t="A" size={18} anchor="end" />
      <Lbl x={308} y={128} t="B" size={18} anchor="start" />
      <Arrow x1={110} y1={104} x2={110} y2={64} color={COL.force} w={3.5} />
      <Arrow x1={290} y1={116} x2={290} y2={216} color={COL.force} w={3.5} />
      <Lbl x={110} y={50} t="F_1 = 20 N" size={16} fill={COL.force} />
      <Lbl x={278} y={176} t="F_2 = 50 N" size={16} fill={COL.force} anchor="end" />
      <Dim x1={122} x2={278} y={150} label="AB = 30 cm" />
    </Svg>
  );
}
function PoleFig() {
  // 2 m = 320 px ، C تبعد 0.5 m عن A = 80 px
  return (
    <Svg vb="0 0 420 292" label="ساق أفقية AB طولها 2 متر يمسكها ولدان عند طرفيها بقوتين شاقوليتين إلى الأعلى، ويتدلى من النقطة C التي تبعد 0.5 متر عن A حمل ثقله 120 نيوتن" max={480}>
      <rect x="50" y="96" width="320" height="8" rx="3" fill="#868e96" />
      <circle cx="50" cy="100" r="5" fill={COL.ink} />
      <circle cx="370" cy="100" r="5" fill={COL.ink} />
      <circle cx="130" cy="100" r="5" fill={COL.ink} />
      <Arrow x1={50} y1={92} x2={50} y2={40} color={COL.force} w={3.2} dash="7 5" />
      <Arrow x1={370} y1={92} x2={370} y2={40} color={COL.force} w={3.2} dash="7 5" />
      <Lbl x={50} y={26} t="F_1" size={18} fill={COL.force} />
      <Lbl x={370} y={26} t="F_2" size={18} fill={COL.force} />
      <Lbl x={36} y={124} t="A" size={18} anchor="end" />
      <Lbl x={384} y={124} t="B" size={18} anchor="start" />
      <Lbl x={146} y={124} t="C" size={18} anchor="start" />
      <Arrow x1={130} y1={106} x2={130} y2={188} color={COL.ink} w={3.5} />
      <Lbl x={142} y={170} t="120 N" size={16} anchor="start" />
      <Dim x1={58} x2={122} y={232} label="0.5 m" />
      <Dim x1={58} x2={362} y={272} label="AB = 2 m" />
    </Svg>
  );
}

/* ============ الزلاجة ============ */
function SledFig() {
  // 3 px لكل نيوتن: F1 = 90 ، F2 = 120 ، F = 150
  const O = [110, 176], X = [200, 176], Y = [110, 56], M = [200, 56];
  return (
    <Svg vb="0 0 330 230" label="زلاجة تُسحب بحبل: القوة 50 نيوتن محللة إلى مركبة أفقية 30 نيوتن ومركبة شاقولية مجهولة" max={400}>
      <line x1="10" y1="196" x2="320" y2="196" stroke={COL.mute} strokeWidth="2" />
      <rect x="26" y="158" width="84" height="38" rx="6" fill="#dee2e6" stroke="#495057" strokeWidth="2" />
      <line x1={X[0]} y1={X[1]} x2={M[0]} y2={M[1]} stroke={COL.mute} strokeWidth="1.8" strokeDasharray="6 5" />
      <line x1={Y[0]} y1={Y[1]} x2={M[0]} y2={M[1]} stroke={COL.mute} strokeWidth="1.8" strokeDasharray="6 5" />
      <Arrow x1={O[0]} y1={O[1]} x2={M[0]} y2={M[1]} color={COL.res} w={3.5} />
      <Arrow x1={O[0]} y1={O[1]} x2={X[0]} y2={X[1]} color={COL.comp} w={3.5} />
      <Arrow x1={O[0]} y1={O[1]} x2={Y[0]} y2={Y[1]} color={COL.comp} w={3.5} />
      <rect x={X[0] - 12} y={X[1] - 12} width="12" height="12" fill="none" stroke={COL.mute} strokeWidth="1.5" />
      <Lbl x={155} y={218} t="F_1 = 30 N" size={15} fill={COL.comp} />
      <Lbl x={98} y={112} t="F_2 = ?" size={15} fill={COL.comp} anchor="end" />
      <Lbl x={212} y={112} t="F = 50 N" size={16} fill={COL.res} anchor="start" />
      <Lbl x={100} y={218} t="O" size={16} anchor="end" />
    </Svg>
  );
}

/* ============ خيارات تحليل القوة ============ */
function CmpFig({ kind }: { kind: "A" | "B" | "C" | "D" }) {
  const O = [34, 132], M = [124, 62];
  const label = {
    A: "تحليل بإسقاطين عموديين على محورين متعامدين",
    B: "تحليل على محورين غير متعامدين",
    C: "سهما المركبتين يتجهان من M نحو المحورين",
    D: "إسقاطان مائلان على المحورين",
  }[kind];
  const axes = (ex: number[], ey: number[]) => (
    <g>
      <Arrow x1={O[0]} y1={O[1]} x2={ex[0]} y2={ex[1]} color={COL.ink} w={1.8} head={8} />
      <Arrow x1={O[0]} y1={O[1]} x2={ey[0]} y2={ey[1]} color={COL.ink} w={1.8} head={8} />
      <Lbl x={ex[0] + 2} y={ex[1] + 16} t="Ox" size={14} anchor="end" />
      <Lbl x={ey[0] + 8} y={ey[1] + 6} t="Oy" size={14} anchor="start" />
    </g>
  );
  const dash = { stroke: COL.mute, strokeWidth: 1.6, strokeDasharray: "5 4" };
  const pts = (
    <g>
      <circle cx={O[0]} cy={O[1]} r="3" fill={COL.ink} />
      <Lbl x={O[0] - 6} y={O[1] + 16} t="O" size={14} anchor="end" />
      <Lbl x={M[0] + 6} y={M[1] - 4} t="M" size={14} anchor="start" />
    </g>
  );
  let body: ReactNode;
  if (kind === "A") {
    const X = [M[0], O[1]], Y = [O[0], M[1]];
    body = (
      <>
        {axes([190, O[1]], [O[0], 12])}
        <line x1={M[0]} y1={M[1]} x2={X[0]} y2={X[1]} {...dash} />
        <line x1={M[0]} y1={M[1]} x2={Y[0]} y2={Y[1]} {...dash} />
        <Arrow x1={O[0]} y1={O[1]} x2={M[0]} y2={M[1]} color={COL.res} w={3} />
        <Arrow x1={O[0]} y1={O[1] - 3} x2={X[0]} y2={X[1] - 3} color={COL.comp} w={3} head={9} />
        <Arrow x1={O[0] + 3} y1={O[1]} x2={Y[0] + 3} y2={Y[1]} color={COL.comp} w={3} head={9} />
        <Lbl x={X[0] + 3} y={X[1] + 16} t="X" size={13} />
        <Lbl x={Y[0] - 6} y={Y[1] + 4} t="Y" size={13} anchor="end" />
      </>
    );
  } else if (kind === "B") {
    const u = [-0.5, -0.866];
    const b = (O[1] - M[1]) / 0.866;
    const a = M[0] - O[0] + b * 0.5;
    const X = [O[0] + a, O[1]], Y = [O[0] + b * u[0], O[1] + b * u[1]];
    const ey = [O[0] + 72 * u[0], O[1] + 72 * u[1] * 1.25];
    body = (
      <>
        {axes([200, O[1]], [ey[0], ey[1]])}
        <line x1={M[0]} y1={M[1]} x2={X[0]} y2={X[1]} {...dash} />
        <line x1={M[0]} y1={M[1]} x2={Y[0]} y2={Y[1]} {...dash} />
        <Arrow x1={O[0]} y1={O[1]} x2={M[0]} y2={M[1]} color={COL.res} w={3} />
        <Arrow x1={O[0]} y1={O[1] - 3} x2={X[0]} y2={X[1] - 3} color={COL.comp} w={3} head={9} />
        <Arrow x1={O[0] + 3} y1={O[1] - 2} x2={Y[0] + 3} y2={Y[1]} color={COL.comp} w={3} head={9} />
        <Lbl x={X[0] + 3} y={X[1] + 16} t="X" size={13} />
        <Lbl x={Y[0] - 6} y={Y[1] + 4} t="Y" size={13} anchor="end" />
      </>
    );
  } else if (kind === "C") {
    const X = [M[0], O[1]], Y = [O[0], M[1]];
    body = (
      <>
        {axes([190, O[1]], [O[0], 12])}
        <Arrow x1={O[0]} y1={O[1]} x2={M[0]} y2={M[1]} color={COL.res} w={3} />
        <Arrow x1={M[0]} y1={M[1] + 2} x2={X[0]} y2={X[1] - 2} color={COL.comp} w={3} head={9} />
        <Arrow x1={M[0] - 2} y1={M[1]} x2={Y[0] + 2} y2={Y[1]} color={COL.comp} w={3} head={9} />
        <line x1={O[0]} y1={O[1]} x2={X[0]} y2={X[1]} {...dash} />
        <line x1={O[0]} y1={O[1]} x2={Y[0]} y2={Y[1]} {...dash} />
        <Lbl x={X[0] + 3} y={X[1] + 16} t="X" size={13} />
        <Lbl x={Y[0] - 6} y={Y[1] + 4} t="Y" size={13} anchor="end" />
      </>
    );
  } else {
    const X = [66, O[1]], Y = [O[0], 44];
    body = (
      <>
        {axes([190, O[1]], [O[0], 12])}
        <line x1={M[0]} y1={M[1]} x2={X[0]} y2={X[1]} {...dash} />
        <line x1={M[0]} y1={M[1]} x2={Y[0]} y2={Y[1]} {...dash} />
        <Arrow x1={O[0]} y1={O[1]} x2={M[0]} y2={M[1]} color={COL.res} w={3} />
        <Arrow x1={O[0]} y1={O[1] - 3} x2={X[0]} y2={X[1] - 3} color={COL.comp} w={3} head={9} />
        <Arrow x1={O[0] + 3} y1={O[1]} x2={Y[0] + 3} y2={Y[1] + 2} color={COL.comp} w={3} head={9} />
        <Lbl x={X[0] + 3} y={X[1] + 16} t="X" size={13} />
        <Lbl x={Y[0] + 10} y={Y[1] + 6} t="Y" size={13} anchor="start" />
      </>
    );
  }
  return (
    <Svg vb="0 0 210 156" label={label} max={240}>
      {body}
      {pts}
    </Svg>
  );
}

/* ============ كولوم ============ */
function Charge({ cx, cy, sign }: { cx: number; cy: number; sign: "+" | "-" }) {
  const c = sign === "+" ? COL.pos : COL.neg;
  return (
    <g>
      <circle cx={cx} cy={cy} r="19" fill={c} fillOpacity=".14" stroke={c} strokeWidth="2.5" />
      <line x1={cx - 8} y1={cy} x2={cx + 8} y2={cy} stroke={c} strokeWidth="3" strokeLinecap="round" />
      {sign === "+" && <line x1={cx} y1={cy - 8} x2={cx} y2={cy + 8} stroke={c} strokeWidth="3" strokeLinecap="round" />}
    </g>
  );
}
function Q5Fig() {
  return (
    <Svg vb="0 0 400 140" label="شحنتان نقطيتان موجبتان q1 وq2 تفصل بينهما مسافة 0.3 متر (الرسم تخطيطي)" max={460}>
      <Charge cx={70} cy={56} sign="+" />
      <Charge cx={330} cy={56} sign="+" />
      <Lbl x={70} y={104} t="q_1" size={18} />
      <Lbl x={330} y={104} t="q_2" size={18} />
      <Dim x1={96} x2={304} y={54} label="d = 0.3 m" />
    </Svg>
  );
}
function Q8Fig() {
  return (
    <Svg vb="0 0 440 180" label="ثلاث شحنات على مستقيم: A موجبة 5 ميكروكولوم ثم B موجبة 2 ميكروكولوم بعد 10 سنتيمتر ثم C سالبة 3 ميكروكولوم بعد 20 سنتيمتراً أخرى" max={500}>
      <line x1="20" y1="70" x2="420" y2="70" stroke={COL.grid} strokeWidth="3" />
      <Charge cx={60} cy={70} sign="+" />
      <Charge cx={160} cy={70} sign="+" />
      <Charge cx={360} cy={70} sign="-" />
      <Lbl x={60} y={34} t="A" size={18} />
      <Lbl x={160} y={34} t="B" size={18} />
      <Lbl x={360} y={34} t="C" size={18} />
      <Lbl x={60} y={118} t="q_A = +5 μC" size={15} />
      <Lbl x={160} y={118} t="q_B = +2 μC" size={15} />
      <Lbl x={360} y={118} t="q_C = −3 μC" size={15} />
      <Dim x1={72} x2={148} y={158} label="10 cm" size={14} />
      <Dim x1={172} x2={348} y={158} label="20 cm" size={14} />
    </Svg>
  );
}

/* ============ قوتان متعامدتان (السؤال 7) ============ */
function Q7Fig() {
  // 8 px لكل نيوتن
  return (
    <Svg vb="0 0 300 200" label="جسم عند النقطة O تؤثر فيه قوتان متعامدتان: F1 = 15 نيوتن أفقية وF2 = 8 نيوتن شاقولية" max={360}>
      <Arrow x1={70} y1={150} x2={190} y2={150} color={COL.force} w={3.6} />
      <Arrow x1={70} y1={150} x2={70} y2={86} color={COL.force} w={3.6} />
      <rect x="70" y="138" width="12" height="12" fill="none" stroke={COL.mute} strokeWidth="1.5" />
      <circle cx="70" cy="150" r="5" fill={COL.ink} />
      <Lbl x={56} y={170} t="O" size={18} anchor="end" />
      <Lbl x={130} y={176} t="F_1 = 15 N" size={16} fill={COL.force} />
      <Lbl x={58} y={120} t="F_2 = 8 N" size={16} fill={COL.force} anchor="end" />
    </Svg>
  );
}

/* ============ شبكة السؤال 10 (تفاعلية) ============ */
export interface GridPickProps { picked?: [number, number] | null; onPick?: (p: [number, number]) => void }
export function Grid10({ picked, onPick }: GridPickProps) {
  const cell = 40, ox = 40, oy = 220, cols = 6, rows = 5;
  const X = [ox + 3 * cell, oy], Y = [ox, oy - 4 * cell];
  const dots: ReactNode[] = [];
  for (let i = 0; i <= cols; i++) {
    for (let j = 0; j <= rows; j++) {
      dots.push(
        <g key={`${i}-${j}`} onClick={() => onPick?.([i, j])} style={{ cursor: onPick ? "pointer" : "default" }} role={onPick ? "button" : undefined} aria-label={`النقطة (${i}, ${j})`}>
          <circle cx={ox + i * cell} cy={oy - j * cell} r="17" fill="transparent" />
          <circle cx={ox + i * cell} cy={oy - j * cell} r="2.6" fill="#9aa8b8" />
        </g>,
      );
    }
  }
  const p = picked ? [ox + picked[0] * cell, oy - picked[1] * cell] : null;
  return (
    <Svg vb="0 0 300 262" label="شبكة مربعات ضلع كل منها 1 سنتيمتر: السهم F1 أفقي من O بطول 3 سنتيمتر والسهم F2 شاقولي من O بطول 4 سنتيمتر. المس نقطة على الشبكة لتحديد الرأس M" max={360}>
      <GridLines cols={cols} rows={rows} cell={cell} ox={ox} oy={oy} />
      <Arrow x1={ox} y1={oy} x2={X[0]} y2={X[1]} color={COL.force} w={3.6} />
      <Arrow x1={ox} y1={oy} x2={Y[0]} y2={Y[1]} color={COL.force} w={3.6} />
      <circle cx={ox} cy={oy} r="4.5" fill={COL.ink} />
      <Lbl x={ox - 14} y={oy + 20} t="O" size={17} />
      <Lbl x={ox + 60} y={oy - 10} t="F_1" size={16} fill={COL.force} />
      <Lbl x={ox + 10} y={oy - 100} t="F_2" size={16} fill={COL.force} anchor="start" />
      {[1, 2, 3, 4, 5, 6].map((i) => <Lbl key={`x${i}`} x={ox + i * cell} y={oy + 16} t={String(i)} size={11} fill={COL.mute} />)}
      {[1, 2, 3, 4, 5].map((j) => <Lbl key={`y${j}`} x={ox - 10} y={oy - j * cell + 4} t={String(j)} size={11} fill={COL.mute} anchor="end" />)}
      {dots}
      {p && (
        <g>
          <polygon points={`${p[0]},${p[1] - 11} ${p[0] + 11},${p[1]} ${p[0]},${p[1] + 11} ${p[0] - 11},${p[1]}`} fill={COL.res} fillOpacity=".9" stroke="#fff" strokeWidth="2" />
          <Lbl x={p[0] + 14} y={p[1] - 12} t="M" size={17} fill={COL.res} anchor="start" weight={700} />
        </g>
      )}
    </Svg>
  );
}

const REGISTRY: Record<string, { node: ReactNode; caption?: string }> = {
  q1: { node: <ElectroscopeFig />, caption: "رسم تخطيطي للكاشف والساق" },
  q2: { node: <Q2Fig />, caption: "ضلع المربع $1\\,\\mathrm{cm}$ ، مقياس الرسم: كل $1\\,\\mathrm{cm}$ تمثل $2\\,\\mathrm{N}$. السهم الأحمر من رسم رنا." },
  q3: { node: <RodSame />, caption: "أطوال الأسهم متناسبة مع الشدتين." },
  q4: { node: <SledFig />, caption: "الأسهم مرسومة بنسبة الشدات المعطاة." },
  q5: { node: <Q5Fig />, caption: "رسم تخطيطي (المسافة معلومة بالقيمة)." },
  q6: { node: <RodOpp />, caption: "أطوال الأسهم متناسبة مع الشدتين. نقطة التأثير C غير مرسومة." },
  q7: { node: <Q7Fig />, caption: "الأسهم متناسبة مع الشدتين ($15:8$)." },
  q8: { node: <Q8Fig />, caption: "المسافات متناسبة ($10\\,\\mathrm{cm}:20\\,\\mathrm{cm}$). القوى غير مرسومة." },
  q9: { node: <PoleFig />, caption: "السهمان المتقطعان لبيان الاتجاه فقط (شدتاهما مجهولتان)." },
  cmpA: { node: <CmpFig kind="A" /> },
  cmpB: { node: <CmpFig kind="B" /> },
  cmpC: { node: <CmpFig kind="C" /> },
  cmpD: { node: <CmpFig kind="D" /> },
};

export function Figure({ id, caption = true }: { id: string; caption?: boolean }) {
  const f = REGISTRY[id];
  if (!f) return null;
  return (
    <figure className="fig">
      <div className="fig-box">{f.node}</div>
      {caption && f.caption && <figcaption><Rich text={f.caption} /></figcaption>}
    </figure>
  );
}
