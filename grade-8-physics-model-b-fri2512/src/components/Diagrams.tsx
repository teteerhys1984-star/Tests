import { useId } from "react";
import type { ReactNode } from "react";

const C = {
  f1: "#2F5BFF",
  f2: "#E8710A",
  res: "#C2185B",
  bal: "#7B3FE4",
  ink: "#12214A",
  mute: "#8A94AD",
  grid: "#DCE2F0",
  pos: "#F05A28",
  neg: "#2F5BFF",
};

type ArrowProps = {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  w?: number;
  dash?: string;
};

function Defs({ id }: { id: string }) {
  return (
    <defs>
      {Object.entries({ f1: C.f1, f2: C.f2, res: C.res, bal: C.bal, ink: C.ink, mute: C.mute }).map(([k, col]) => (
        <marker key={k} id={`${id}-${k}`} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L10,5 L0,10 z" fill={col} />
        </marker>
      ))}
    </defs>
  );
}

const colorKey = (col: string) =>
  col === C.f1 ? "f1" : col === C.f2 ? "f2" : col === C.res ? "res" : col === C.bal ? "bal" : col === C.mute ? "mute" : "ink";

function Arrow({ id, x1, y1, x2, y2, color, w = 2.6, dash }: ArrowProps & { id: string }) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke={color}
      strokeWidth={w}
      strokeDasharray={dash}
      strokeLinecap="round"
      markerEnd={`url(#${id}-${colorKey(color)})`}
    />
  );
}

function Dim({ id, x1, x2, y, text, color = C.mute }: { id: string; x1: number; x2: number; y: number; text: string; color?: string }) {
  const k = colorKey(color);
  return (
    <g>
      <line x1={x1} y1={y} x2={x2} y2={y} stroke={color} strokeWidth={1.4} markerStart={`url(#${id}-${k})`} markerEnd={`url(#${id}-${k})`} />
      <line x1={x1} y1={y - 6} x2={x1} y2={y + 6} stroke={color} strokeWidth={1.2} />
      <line x1={x2} y1={y - 6} x2={x2} y2={y + 6} stroke={color} strokeWidth={1.2} />
      <text x={(x1 + x2) / 2} y={y - 7} textAnchor="middle" fontSize={13} fill={C.ink} fontWeight={600}>
        {text}
      </text>
    </g>
  );
}

function T({ x, y, children, color = C.ink, size = 15, anchor = "middle", weight = 600, italic = false }: { x: number; y: number; children: ReactNode; color?: string; size?: number; anchor?: "start" | "middle" | "end"; weight?: number; italic?: boolean }) {
  return (
    <text x={x} y={y} fill={color} fontSize={size} fontWeight={weight} textAnchor={anchor} fontStyle={italic ? "italic" : "normal"}>
      {children}
    </text>
  );
}

function Pt({ x, y, label, dx = 8, dy = -8, color = C.ink }: { x: number; y: number; label?: string; dx?: number; dy?: number; color?: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r={3.6} fill={color} />
      {label && (
        <T x={x + dx} y={y + dy} anchor="middle" italic color={color}>
          {label}
        </T>
      )}
    </g>
  );
}

function RightAngle({ x, y, s = 12, sx = 1, sy = -1 }: { x: number; y: number; s?: number; sx?: number; sy?: number }) {
  return <path d={`M${x + sx * s},${y} L${x + sx * s},${y + sy * s} L${x},${y + sy * s}`} fill="none" stroke={C.ink} strokeWidth={1.4} />;
}

function Charge({ x, y, sign, r = 17 }: { x: number; y: number; sign: "+" | "-"; r?: number }) {
  const col = sign === "+" ? C.pos : C.neg;
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={col} />
      <line x1={x - 7} y1={y} x2={x + 7} y2={y} stroke="#fff" strokeWidth={3} strokeLinecap="round" />
      {sign === "+" && <line x1={x} y1={y - 7} x2={x} y2={y + 7} stroke="#fff" strokeWidth={3} strokeLinecap="round" />}
    </g>
  );
}

function Frame({ w, h, children, label }: { w: number; h: number; children: ReactNode; label: string }) {
  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} className="diagram" direction="ltr" style={{ maxWidth: Math.min(w * 1.35, 560) }}>
      {children}
    </svg>
  );
}

// ───────────── P1: شبكة مربعات وقوتان متلاقيتان
function P1({ solution }: { solution?: boolean }) {
  const id = useId();
  const u = 32;
  const ox = 20 + 5 * u;
  const oy = 16 + 7 * u;
  const X = (gx: number) => ox + gx * u;
  const Y = (gy: number) => oy - gy * u;
  const lines = [];
  for (let gx = -5; gx <= 5; gx++) lines.push(<line key={`v${gx}`} x1={X(gx)} y1={Y(0)} x2={X(gx)} y2={Y(7)} stroke={C.grid} strokeWidth={1} />);
  for (let gy = 0; gy <= 7; gy++) lines.push(<line key={`h${gy}`} x1={X(-5)} y1={Y(gy)} x2={X(5)} y2={Y(gy)} stroke={C.grid} strokeWidth={1} />);
  return (
    <Frame w={360} h={270} label="شبكة مربعات تمثل القوتين F1 و F2 المؤثرتين في النقطة O">
      <Defs id={id} />
      <rect x={X(-5)} y={Y(7)} width={10 * u} height={7 * u} fill="#fff" />
      {lines}
      {solution && (
        <g>
          <line x1={X(4)} y1={Y(3)} x2={X(0)} y2={Y(6)} stroke={C.mute} strokeWidth={1.8} strokeDasharray="6 4" />
          <line x1={X(-4)} y1={Y(3)} x2={X(0)} y2={Y(6)} stroke={C.mute} strokeWidth={1.8} strokeDasharray="6 4" />
          <Arrow id={id} x1={X(0)} y1={Y(0)} x2={X(0)} y2={Y(6)} color={C.res} w={3} />
          <Pt x={X(0)} y={Y(6)} label="M" dx={14} dy={4} />
          <T x={X(0) + 8} y={Y(3.4)} anchor="start" color={C.res}>
            F = 60 N
          </T>
        </g>
      )}
      <Arrow id={id} x1={X(0)} y1={Y(0)} x2={X(4)} y2={Y(3)} color={C.f1} />
      <Arrow id={id} x1={X(0)} y1={Y(0)} x2={X(-4)} y2={Y(3)} color={C.f2} />
      <T x={X(2.2)} y={Y(1.2) + 22} color={C.f1} italic>
        F₁
      </T>
      <T x={X(-2.2)} y={Y(1.2) + 22} color={C.f2} italic>
        F₂
      </T>
      <Pt x={X(4)} y={Y(3)} label="A" dx={12} dy={-6} />
      <Pt x={X(-4)} y={Y(3)} label="B" dx={-12} dy={-6} />
      <Pt x={X(0)} y={Y(0)} label="O" dx={-12} dy={16} />
      <T x={X(5)} y={Y(0) + 18} anchor="end" size={14} color={C.mute} weight={500}>
        1 square = 1 cm  |  1 cm ↔ 10 N
      </T>
    </Frame>
  );
}

// ───────────── P2: تحليل قوة إلى مركبتين متعامدتين
function P2({ solution }: { solution?: boolean }) {
  const id = useId();
  const k = 3;
  const ox = 96;
  const oy = 250;
  const ax = ox + 25 * k; // 131
  const by = oy - 60 * k; // 70
  return (
    <Frame w={340} h={300} label="القوة F محللة إلى مركبتين متعامدتين F1 على Ox و F2 على Oy">
      <Defs id={id} />
      <Arrow id={id} x1={ox} y1={oy} x2={ox + 190} y2={oy} color={C.mute} w={1.4} />
      <Arrow id={id} x1={ox} y1={oy} x2={ox} y2={oy - 225} color={C.mute} w={1.4} />
      <T x={ox + 192} y={oy + 18} italic color={C.mute}>
        x
      </T>
      <T x={ox - 14} y={oy - 222} italic color={C.mute}>
        y
      </T>
      <line x1={ax} y1={oy} x2={ax} y2={by} stroke={C.mute} strokeWidth={1.6} strokeDasharray="6 4" />
      <line x1={ox} y1={by} x2={ax} y2={by} stroke={C.mute} strokeWidth={1.6} strokeDasharray="6 4" />
      <RightAngle x={ox} y={oy} s={12} sx={1} sy={-1} />
      <Arrow id={id} x1={ox} y1={oy} x2={ax} y2={by} color={C.res} w={3} />
      <Arrow id={id} x1={ox} y1={oy} x2={ax} y2={oy} color={C.f1} />
      <Arrow id={id} x1={ox} y1={oy} x2={ox} y2={by} color={C.f2} />
      <Pt x={ox} y={oy} label="O" dx={-12} dy={16} />
      <Pt x={ax} y={oy} label="A" dx={4} dy={20} />
      <Pt x={ox} y={by} label="B" dx={-12} dy={4} />
      <Pt x={ax} y={by} label="M" dx={14} dy={-2} />
      <T x={(ox + ax) / 2 + 20} y={oy + 40} color={C.f1}>
        F₁ = 25 N
      </T>
      <T x={ox - 12} y={(oy + by) / 2} anchor="end" color={C.f2}>
        {solution ? "F₂ = 60 N" : "F₂ = ?"}
      </T>
      <T x={ax + 12} y={(oy + by) / 2 + 6} anchor="start" color={C.res}>
        F = 65 N
      </T>
    </Frame>
  );
}

// ───────────── P3: توازن حلقة بثلاث قوى
function P3({ solution }: { solution?: boolean }) {
  const id = useId();
  const k = 4;
  const ox = 170;
  const oy = 150;
  const f1x = ox + 30 * k;
  const f2y = oy - 16 * k;
  return (
    <Frame w={340} h={250} label="حلقة عند O متوازنة بتأثير F1 الأفقية و F2 الشاقولية و F′ القوة الموازنة">
      <Defs id={id} />
      {solution && (
        <g>
          <line x1={f1x} y1={oy} x2={f1x} y2={f2y} stroke={C.mute} strokeWidth={1.6} strokeDasharray="6 4" />
          <line x1={ox} y1={f2y} x2={f1x} y2={f2y} stroke={C.mute} strokeWidth={1.6} strokeDasharray="6 4" />
          <Arrow id={id} x1={ox} y1={oy} x2={f1x} y2={f2y} color={C.res} w={2.4} dash="7 4" />
          <T x={f1x - 40} y={f2y + 40} anchor="end" color={C.res} size={15}>
            F = 34 N
          </T>
        </g>
      )}
      <Arrow id={id} x1={ox} y1={oy} x2={f1x} y2={oy} color={C.f1} />
      <Arrow id={id} x1={ox} y1={oy} x2={ox} y2={f2y} color={C.f2} />
      <Arrow id={id} x1={ox} y1={oy} x2={ox - 30 * k} y2={oy + 16 * k} color={C.bal} />
      <RightAngle x={ox} y={oy} s={13} sx={1} sy={-1} />
      <circle cx={ox} cy={oy} r={7} fill="#fff" stroke={C.ink} strokeWidth={2.2} />
      <T x={ox + 18} y={oy + 20} anchor="start" italic>
        O
      </T>
      <T x={(ox + f1x) / 2} y={oy + 22} color={C.f1}>
        F₁ = ?
      </T>
      <T x={ox + 10} y={(oy + f2y) / 2 - 10} anchor="start" color={C.f2}>
        F₂ = 16 N
      </T>
      <T x={ox - 62} y={oy + 28} anchor="end" color={C.bal}>
        F′ = 34 N
      </T>
    </Frame>
  );
}

// ───────────── P4: قوتان متوازيتان بجهة واحدة
function P4({ solution }: { solution?: boolean }) {
  const id = useId();
  const ppm = 300;
  const ax = 60;
  const bx = ax + 1.2 * ppm; // 420
  const cx = ax + 0.8 * ppm; // 300
  const ry = 130;
  const k = 0.8;
  return (
    <Frame w={480} h={290} label="مسطرة AB تؤثر في طرفيها قوتان شاقوليتان نحو الأسفل 40 N و 80 N">
      <Defs id={id} />
      <line x1={ax} y1={ry} x2={bx} y2={ry} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
      <Arrow id={id} x1={ax} y1={ry} x2={ax} y2={ry + 40 * k} color={C.f1} />
      <Arrow id={id} x1={bx} y1={ry} x2={bx} y2={ry + 80 * k} color={C.f2} />
      <T x={ax} y={ry - 14} italic>
        A
      </T>
      <T x={bx} y={ry - 14} italic>
        B
      </T>
      <T x={ax + 8} y={ry + 40 * k + 20} anchor="start" color={C.f1}>
        F₁ = 40 N
      </T>
      <T x={bx - 8} y={ry + 80 * k + 20} anchor="end" color={C.f2}>
        F₂ = 80 N
      </T>
      <Dim id={id} x1={ax} x2={bx} y={ry - 44} text="AB = 1.2 m" />
      {solution && (
        <g>
          <Arrow id={id} x1={cx} y1={ry} x2={cx} y2={ry + 120 * k} color={C.res} w={3} />
          <Arrow id={id} x1={cx} y1={ry} x2={cx} y2={ry - 120 * k} color={C.bal} w={2.4} dash="7 4" />
          <Pt x={cx} y={ry} label="C" dx={-12} dy={-12} />
          <T x={cx + 8} y={ry + 120 * k + 20} anchor="start" color={C.res}>
            F = 120 N
          </T>
          <T x={cx + 8} y={ry - 120 * k + 14} anchor="start" color={C.bal} size={15}>
            F₃ = 120 N
          </T>
          <Dim id={id} x1={ax} x2={cx} y={ry + 120 * k + 52} text="d₁ = 0.8 m" color={C.f1} />
          <Dim id={id} x1={cx} x2={bx} y={ry + 120 * k + 52} text="d₂ = 0.4 m" color={C.f2} />
        </g>
      )}
    </Frame>
  );
}

// ───────────── P5: قوتان متوازيتان متعاكستان
function P5({ solution }: { solution?: boolean }) {
  const id = useId();
  const ppc = 5;
  const ax = 90;
  const bx = ax + 50 * ppc; // 340
  const cx = bx + 30 * ppc; // 490
  const ry = 140;
  const w = solution ? 560 : 440;
  return (
    <Frame w={w} h={270} label="مسطرة AB: القوة F1 نحو الأعلى عند A والقوة F2 نحو الأسفل عند B">
      <Defs id={id} />
      <line x1={ax} y1={ry} x2={bx} y2={ry} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
      <Arrow id={id} x1={ax} y1={ry} x2={ax} y2={ry - 40} color={C.f1} />
      <Arrow id={id} x1={bx} y1={ry} x2={bx} y2={ry + 80} color={C.f2} />
      <T x={ax} y={ry + 22} italic>
        A
      </T>
      <T x={bx} y={ry - 14} italic>
        B
      </T>
      <T x={ax + 8} y={ry - 44} anchor="start" color={C.f1}>
        F₁ = 30 N
      </T>
      <T x={bx + 8} y={ry + 96} anchor="start" color={C.f2}>
        F₂
      </T>
      <Dim id={id} x1={ax} x2={bx} y={ry - 84} text="AB = 50 cm" />
      {solution && (
        <g>
          <line x1={bx} y1={ry} x2={cx} y2={ry} stroke={C.ink} strokeWidth={2} strokeDasharray="7 5" />
          <Arrow id={id} x1={cx} y1={ry} x2={cx} y2={ry + 60} color={C.res} w={3} />
          <Pt x={cx} y={ry} label="C" dx={0} dy={-14} />
          <T x={cx + 8} y={ry + 78} anchor="start" color={C.res}>
            F = 50 N
          </T>
          <Dim id={id} x1={bx} x2={cx} y={ry + 124} text="d₂ = 30 cm" color={C.f2} />
          <Dim id={id} x1={ax} x2={cx} y={ry + 160} text="d₁ = 80 cm" color={C.f1} />
        </g>
      )}
    </Frame>
  );
}

// ───────────── P7: شحنتان (كولوم)
function P7({ solution }: { solution?: boolean }) {
  const id = useId();
  const x1 = 70;
  const x2 = 350;
  const y = 100;
  return (
    <Frame w={420} h={190} label="شحنتان نقطيتان q1 موجبة و q2 سالبة تبعدان 30 سنتيمتراً">
      <Defs id={id} />
      <line x1={x1} y1={y} x2={x2} y2={y} stroke={C.mute} strokeWidth={1.6} strokeDasharray="5 5" />
      <Dim id={id} x1={x1} x2={x2} y={y - 44} text="d = 30 cm" />
      {solution && (
        <g>
          <Arrow id={id} x1={x1 + 18} y1={y} x2={x1 + 98} y2={y} color={C.res} w={3} />
          <Arrow id={id} x1={x2 - 18} y1={y} x2={x2 - 98} y2={y} color={C.res} w={3} />
          <T x={x1 + 58} y={y - 10} color={C.res} size={15}>
            F = 2 N
          </T>
          <T x={x2 - 58} y={y - 10} color={C.res} size={15}>
            F = 2 N
          </T>
        </g>
      )}
      <Charge x={x1} y={y} sign="+" />
      <Charge x={x2} y={y} sign="-" />
      <T x={x1} y={y + 46}>
        q₁ = +4 µC
      </T>
      <T x={x2} y={y + 46}>
        q₂ = −5 µC
      </T>
    </Frame>
  );
}

// ───────────── P8: ثلاث شحنات على استقامة واحدة
function P8({ solution }: { solution?: boolean }) {
  const id = useId();
  const ax = 50;
  const bx = ax + 200;
  const cx = bx + 100;
  const y = 90;
  const k = 50;
  return (
    <Frame w={420} h={solution ? 230 : 190} label="ثلاث شحنات موجبة A و B و C على استقامة واحدة والمسافتان 20 و 10 سنتيمتر">
      <Defs id={id} />
      <line x1={ax} y1={y} x2={cx} y2={y} stroke={C.mute} strokeWidth={1.6} strokeDasharray="5 5" />
      <Dim id={id} x1={ax} x2={bx} y={y - 42} text="20 cm" />
      <Dim id={id} x1={bx} x2={cx} y={y - 42} text="10 cm" />
      {solution && (
        <g>
          <Arrow id={id} x1={bx} y1={y - 26} x2={bx + 0.9 * k} y2={y - 26} color={C.f1} w={3} />
          <T x={bx + 0.9 * k + 4} y={y - 30} anchor="start" size={14} color={C.f1}>
            0.9 N (from A)
          </T>
          <Arrow id={id} x1={bx} y1={y + 62} x2={bx - 1.8 * k} y2={y + 62} color={C.f2} w={3} />
          <T x={bx - 1.8 * k - 4} y={y + 58} anchor="end" size={14} color={C.f2}>
            1.8 N (from C)
          </T>
          <Arrow id={id} x1={bx} y1={y + 98} x2={bx - 0.9 * k} y2={y + 98} color={C.res} w={3} />
          <T x={bx - 0.9 * k - 4} y={y + 94} anchor="end" size={14} color={C.res}>
            F = 0.9 N
          </T>
        </g>
      )}
      <Charge x={ax} y={y} sign="+" />
      <Charge x={bx} y={y} sign="+" />
      <Charge x={cx} y={y} sign="+" />
      <T x={ax} y={y + 38} italic>
        A
      </T>
      <T x={bx} y={y + 38} italic>
        B
      </T>
      <T x={cx} y={y + 38} italic>
        C
      </T>
      <T x={ax} y={y + 58} size={15}>
        +4 µC
      </T>
      <T x={cx} y={y + 58} size={15}>
        +2 µC
      </T>
      {!solution && (
        <T x={bx} y={y + 58} size={15}>
          +1 µC
        </T>
      )}
    </Frame>
  );
}

// ───────────── MCQ: ساق XY بقوتين متعاكستين ونقاط مرقمة
function T2D() {
  const id = useId();
  const y = 100;
  const xx = 130;
  const yy = 330;
  const pts = [
    { n: "1", x: 50 },
    { n: "2", x: 180 },
    { n: "3", x: 280 },
    { n: "4", x: 410 },
  ];
  return (
    <Frame w={460} h={200} label="ساق XY تؤثر عند X قوة 20 N نحو الأعلى وعند Y قوة 50 N نحو الأسفل، والنقاط 1 و 2 و 3 و 4 على المستقيم XY وامتداده">
      <Defs id={id} />
      <line x1={30} y1={y} x2={440} y2={y} stroke={C.mute} strokeWidth={1.4} strokeDasharray="5 5" />
      <line x1={xx} y1={y} x2={yy} y2={y} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
      <Arrow id={id} x1={xx} y1={y} x2={xx} y2={y - 40} color={C.f1} />
      <Arrow id={id} x1={yy} y1={y} x2={yy} y2={y + 100} color={C.f2} />
      <T x={xx} y={y + 22} italic>
        X
      </T>
      <T x={yy} y={y - 14} italic>
        Y
      </T>
      <T x={xx + 8} y={y - 44} anchor="start" color={C.f1}>
        20 N
      </T>
      <T x={yy + 8} y={y + 118} anchor="start" color={C.f2}>
        50 N
      </T>
      {pts.map((p) => (
        <g key={p.n}>
          <circle cx={p.x} cy={y} r={11} fill="#fff" stroke={C.ink} strokeWidth={1.8} />
          <T x={p.x} y={y + 5} size={14}>
            {p.n}
          </T>
        </g>
      ))}
    </Frame>
  );
}

export function Diagram({ id, solution }: { id: string; solution?: boolean }) {
  switch (id) {
    case "p1":
      return <P1 solution={solution} />;
    case "p2":
      return <P2 solution={solution} />;
    case "p3":
      return <P3 solution={solution} />;
    case "p4":
      return <P4 solution={solution} />;
    case "p5":
      return <P5 solution={solution} />;
    case "p7":
      return <P7 solution={solution} />;
    case "p8":
      return <P8 solution={solution} />;
    case "t2d":
      return <T2D />;
    default:
      return null;
  }
}

export const DIAGRAM_NOTES: Record<string, string> = {
  p1: "الشكل مرسوم على شبكة مربعات بمقياس رسم معطى.",
  p2: "الأطوال في الشكل متناسبة مع الشدّات المعطاة (25 : 60 : 65).",
  p3: "الأطوال متناسبة مع الشدّات (30 : 16 : 34)، والزاوية بين F₁ و F₂ قائمة.",
  p4: "الأطوال متناسبة مع الشدّات المعطاة.",
  p5: "الشكل تخطيطي: أطوال الأسهم غير مرسومة بمقياس.",
  p7: "الشكل تخطيطي لا يُقاس عليه.",
  p8: "المسافتان في الشكل متناسبتان مع القيمتين المعطاتين.",
  t2d: "الشكل تخطيطي: النقاط 1 و 2 و 3 و 4 تقع على المستقيم XY وامتداده.",
};
