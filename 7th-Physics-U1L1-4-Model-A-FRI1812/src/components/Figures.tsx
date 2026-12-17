import type { ReactNode } from "react";
import type { FigId } from "../lib/types";
import { Rich } from "./Rich";

const FONT = "Tajawal, system-ui, sans-serif";
const INK = "#0f172a";
const BLUE = "#2563eb";
const ORANGE = "#ea580c";
const GREEN = "#15803d";
const RED = "#dc2626";
const GRID = "#cbd5e1";

/** سهم محسوب بدقة: الرأس مثلث والخط ينتهي عند قاعدته */
export function Arrow({
  x1, y1, x2, y2, color = INK, w = 3, dash, head = 12,
}: { x1: number; y1: number; x2: number; y2: number; color?: string; w?: number; dash?: string; head?: number }) {
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len;
  const bx = x2 - ux * head, by = y2 - uy * head;
  const px = -uy * (head * 0.5), py = ux * (head * 0.5);
  return (
    <g>
      <line x1={x1} y1={y1} x2={bx} y2={by} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" />
      <polygon points={`${x2},${y2} ${bx + px},${by + py} ${bx - px},${by - py}`} fill={color} />
    </g>
  );
}

function Txt({ x, y, children, size = 15, color = INK, anchor = "middle", weight = 500, ltr = false }: {
  x: number; y: number; children: ReactNode; size?: number; color?: string; anchor?: "start" | "middle" | "end"; weight?: number; ltr?: boolean;
}) {
  return (
    <text x={x} y={y} fontSize={Math.round(size * 1.55)} fill={color} textAnchor={anchor} fontFamily={FONT} fontWeight={weight} direction={ltr ? "ltr" : "rtl"} style={{ unicodeBidi: "isolate" }}>
      {children}
    </text>
  );
}

function Person({ x, y, color, armsUp = false, lean = 0 }: { x: number; y: number; color: string; armsUp?: boolean; lean?: number }) {
  // x,y: موضع القدمين
  const hx = x + lean * 0.5;
  return (
    <g stroke={color} strokeWidth={4} strokeLinecap="round" fill="none">
      <circle cx={hx + lean * 0.3} cy={y - 62} r={9} fill={color} stroke="none" />
      <line x1={hx + lean * 0.3} y1={y - 52} x2={x} y2={y - 22} />
      <line x1={x} y1={y - 22} x2={x - 10} y2={y} />
      <line x1={x} y1={y - 22} x2={x + 10} y2={y} />
      {armsUp ? (
        <>
          <line x1={hx} y1={y - 44} x2={x - 14} y2={y - 76} />
          <line x1={hx} y1={y - 44} x2={x + 14} y2={y - 76} />
        </>
      ) : (
        <line x1={hx} y1={y - 44} x2={x + lean * 1.4} y2={y - 40} />
      )}
    </g>
  );
}

/* ───── مقياس قوة على الأرض والقمر ───── */
function SpringFig() {
  const gauge = (cx: number, reading: number | null) => {
    const top = 58, bottom = 178; // 0..100 N
    const yOf = (v: number) => top + ((bottom - top) * v) / 100;
    return (
      <g>
        <line x1={cx - 50} y1={20} x2={cx + 50} y2={20} stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <polyline fill="none" stroke="#64748b" strokeWidth={3} points={`${cx},20 ${cx - 9},26 ${cx + 9},32 ${cx - 9},38 ${cx + 9},44 ${cx},50`} />
        <rect x={cx - 24} y={50} width={48} height={140} rx={8} fill="#f1f5f9" stroke={INK} strokeWidth={2.5} />
        {[0, 20, 40, 60, 80, 100].map((v) => (
          <g key={v}>
            <line x1={cx - 24} y1={yOf(v)} x2={cx - 10} y2={yOf(v)} stroke={INK} strokeWidth={2} />
            <Txt x={cx + 6} y={yOf(v) + 5} size={13} anchor="start" ltr>{v}</Txt>
          </g>
        ))}
        {[10, 30, 50, 70, 90].map((v) => (
          <line key={v} x1={cx - 24} y1={yOf(v)} x2={cx - 16} y2={yOf(v)} stroke={INK} strokeWidth={1.2} />
        ))}
        <Txt x={cx + 34} y={184} size={13} anchor="start" ltr>N</Txt>
        {reading !== null && (
          <g>
            <line x1={cx - 30} y1={yOf(reading)} x2={cx - 6} y2={yOf(reading)} stroke={RED} strokeWidth={3} />
            <polygon points={`${cx - 28},${yOf(reading)} ${cx - 38},${yOf(reading) - 6} ${cx - 38},${yOf(reading) + 6}`} fill={RED} />
          </g>
        )}
        <line x1={cx} y1={190} x2={cx} y2={214} stroke="#64748b" strokeWidth={3} />
      </g>
    );
  };
  const box = (cx: number) => (
    <g>
      <rect x={cx - 38} y={214} width={76} height={50} rx={5} fill="#fde68a" stroke="#92400e" strokeWidth={2.5} />
      <line x1={cx - 38} y1={228} x2={cx + 38} y2={228} stroke="#92400e" strokeWidth={1.5} />
      <Txt x={cx} y={250} size={13}>الصندوق</Txt>
    </g>
  );
  return (
    <svg viewBox="0 0 640 320" className="fig-svg" role="img" aria-label="مقياس قوة يحمل صندوقاً على الأرض ثم على القمر">
      <rect x={10} y={8} width={300} height={304} rx={14} fill="#eff6ff" />
      <rect x={330} y={8} width={300} height={304} rx={14} fill="#f1f5f9" />
      {gauge(160, 60)}{box(160)}
      <line x1={40} y1={284} x2={280} y2={284} stroke={GREEN} strokeWidth={5} strokeLinecap="round" />
      <Txt x={90} y={304} size={15} weight={700}>الأرض</Txt>
      <Txt x={296} y={304} size={13} anchor="end" ltr color="#334155">g = 10 N/kg</Txt>

      {gauge(480, null)}{box(480)}
      <path d="M350 284 h240" stroke="#64748b" strokeWidth={5} strokeLinecap="round" />
      <ellipse cx={400} cy={290} rx={14} ry={4} fill="#94a3b8" />
      <ellipse cx={560} cy={290} rx={10} ry={3} fill="#94a3b8" />
      <Txt x={410} y={304} size={15} weight={700}>القمر</Txt>
      <Txt x={618} y={304} size={13} anchor="end" ltr color="#334155">g = 1.6 N/kg</Txt>
    </svg>
  );
}

/* ───── رفع الحقيبتين ───── */
function LiftFig() {
  const scene = (ox: number, name: string, time: string, color: string) => {
    const ground = 235;
    const shelfY = ground - 120; // 1.5 m = 120 px (80 px لكل متر)
    return (
      <g>
        <line x1={ox - 130} y1={ground} x2={ox + 130} y2={ground} stroke={INK} strokeWidth={3} />
        <rect x={ox + 20} y={shelfY} width={70} height={8} fill="#92400e" />
        <rect x={ox + 76} y={shelfY + 8} width={8} height={ground - shelfY - 8} fill="#d6d3d1" />
        <Person x={ox - 60} y={ground} color={color} armsUp lean={14} />
        <rect x={ox - 12} y={shelfY - 34} width={34} height={34} rx={3} fill="#fde68a" stroke="#92400e" strokeWidth={2.5} />
        <Txt x={ox + 5} y={shelfY - 42} size={13} ltr>80 N</Txt>
        {/* خط قياس الارتفاع */}
        <line x1={ox + 104} y1={ground} x2={ox + 104} y2={shelfY + 8} stroke="#475569" strokeWidth={1.5} strokeDasharray="4 3" />
        <Arrow x1={ox + 104} y1={ground - 40} x2={ox + 104} y2={shelfY + 8} color="#475569" w={2} head={9} />
        <Arrow x1={ox + 104} y1={ground - 80} x2={ox + 104} y2={ground} color="#475569" w={2} head={9} />
        <Txt x={ox + 114} y={ground - 54} size={13} anchor="start" ltr color="#334155">h = 1.5 m</Txt>
        <Txt x={ox - 60} y={ground + 24} size={16} weight={700} color={color}>{name}</Txt>
        <Txt x={ox + 20} y={ground + 24} size={14} ltr>{time}</Txt>
      </g>
    );
  };
  return (
    <svg viewBox="0 0 700 275" className="fig-svg" role="img" aria-label="سامر ورنا يرفعان حقيبتين متماثلتين إلى رف ارتفاعه 1.5 متر">
      <rect x={4} y={4} width={692} height={267} rx={14} fill="#f8fafc" />
      {scene(170, "سامر", "t = 3 s", BLUE)}
      {scene(470, "رنا", "t = 6 s", ORANGE)}
    </svg>
  );
}

/* ───── شد الحبل ───── */
function TugFig() {
  const ground = 215;
  const ropeY = 128;
  const A = [{ x: 70, f: 260 }, { x: 150, f: 240 }, { x: 230, f: 300 }];
  const B = [{ x: 400, f: 210 }, { x: 478, f: 220 }, { x: 556, f: 230 }, { x: 634, f: 250 }];
  return (
    <svg viewBox="0 0 700 270" className="fig-svg" role="img" aria-label="فريقان A وB يشدان حبلاً في جهتين متعاكستين">
      <rect x={4} y={4} width={692} height={262} rx={14} fill="#f8fafc" />
      <line x1={30} y1={ground} x2={670} y2={ground} stroke={INK} strokeWidth={3} />
      <line x1={40} y1={ropeY} x2={660} y2={ropeY} stroke="#a16207" strokeWidth={5} strokeLinecap="round" />
      <polygon points={`340,${ropeY + 2} 360,${ropeY + 2} 350,${ropeY + 28}`} fill={RED} />
      {A.map((s) => (
        <g key={s.x}>
          <Person x={s.x} y={ground} color={BLUE} lean={-16} />
          <Arrow x1={s.x + 6} y1={80} x2={s.x + 6 - s.f * 0.2} y2={80} color={BLUE} w={3.5} head={11} />
          <Txt x={s.x + 6 - s.f * 0.1} y={66} size={13} ltr>{s.f} N</Txt>
        </g>
      ))}
      {B.map((s) => (
        <g key={s.x}>
          <Person x={s.x} y={ground} color={ORANGE} lean={16} />
          <Arrow x1={s.x - 6} y1={80} x2={s.x - 6 + s.f * 0.2} y2={80} color={ORANGE} w={3.5} head={11} />
          <Txt x={s.x - 6 + s.f * 0.1} y={66} size={13} ltr>{s.f} N</Txt>
        </g>
      ))}
      <circle cx={150} cy={245} r={14} fill={BLUE} />
      <Txt x={150} y={251} size={16} color="#fff" weight={700} ltr>A</Txt>
      <circle cx={517} cy={245} r={14} fill={ORANGE} />
      <Txt x={517} y={251} size={16} color="#fff" weight={700} ltr>B</Txt>
    </svg>
  );
}

/* ───── الخط البياني ───── */
function GraphFig() {
  const x0 = 78, x1 = 530, yb = 322, yt = 50; // t:0..20, d:0..100
  const X = (t: number) => x0 + ((x1 - x0) * t) / 20;
  const Y = (d: number) => yb - ((yb - yt) * d) / 100;
  return (
    <svg viewBox="0 0 600 385" className="fig-svg" role="img" aria-label="خطان بيانيان للمسافة بدلالة الزمن للدراجتين A وB">
      <rect x={4} y={4} width={592} height={377} rx={14} fill="#ffffff" stroke="#e2e8f0" />
      {[0, 5, 10, 15, 20].map((t) => (
        <g key={t}>
          <line x1={X(t)} y1={yt} x2={X(t)} y2={yb} stroke={GRID} strokeWidth={t === 0 ? 0 : 1} />
          <line x1={X(t)} y1={yb} x2={X(t)} y2={yb + 6} stroke={INK} strokeWidth={2} />
          <Txt x={X(t)} y={yb + 24} size={14} ltr>{t}</Txt>
        </g>
      ))}
      {[0, 20, 40, 60, 80, 100].map((d) => (
        <g key={d}>
          <line x1={x0} y1={Y(d)} x2={x1} y2={Y(d)} stroke={GRID} strokeWidth={d === 0 ? 0 : 1} />
          <line x1={x0 - 6} y1={Y(d)} x2={x0} y2={Y(d)} stroke={INK} strokeWidth={2} />
          <Txt x={x0 - 12} y={Y(d) + 5} size={14} anchor="end" ltr>{d}</Txt>
        </g>
      ))}
      <Arrow x1={x0} y1={yb} x2={x1 + 24} y2={yb} color={INK} w={2.5} head={10} />
      <Arrow x1={x0} y1={yb} x2={x0} y2={yt - 18} color={INK} w={2.5} head={10} />
      <Txt x={x1 + 34} y={yb - 12} size={15} anchor="end" ltr weight={700}>t (s)</Txt>
      <Txt x={x0 + 14} y={yt - 22} size={15} anchor="start" ltr weight={700}>d (m)</Txt>
      <polyline fill="none" stroke={BLUE} strokeWidth={4} strokeLinejoin="round" points={`${X(0)},${Y(0)} ${X(20)},${Y(100)}`} />
      <polyline fill="none" stroke={ORANGE} strokeWidth={4} strokeLinejoin="round" strokeDasharray="10 5" points={`${X(0)},${Y(0)} ${X(10)},${Y(80)} ${X(20)},${Y(80)}`} />
      <circle cx={X(20) + 22} cy={Y(100)} r={14} fill={BLUE} />
      <Txt x={X(20) + 22} y={Y(100) + 6} size={16} color="#fff" weight={700} ltr>A</Txt>
      <circle cx={X(20) + 22} cy={Y(80)} r={14} fill={ORANGE} />
      <Txt x={X(20) + 22} y={Y(80) + 6} size={16} color="#fff" weight={700} ltr>B</Txt>
    </svg>
  );
}

/* ───── شبكة سنتيمترية + سهم (للرسم والتمثيل) ───── */
export const CM = 46;
export function ArrowCanvas({
  grid, origin, arrow, bodyAnchor = "center", bodyLabel, scaleText, label,
}: {
  grid: { w: number; h: number }; origin: { x: number; y: number };
  arrow: { dir: "L" | "R" | "U" | "D" | null; len: number } | null;
  bodyAnchor?: "center" | "left"; bodyLabel?: string; scaleText: string; label?: string;
}) {
  const W = grid.w * CM, H = grid.h * CM;
  const ox = origin.x * CM, oy = origin.y * CM;
  const pad = 26;
  let tip: { x: number; y: number } | null = null;
  if (arrow && arrow.dir && arrow.len > 0) {
    const L = arrow.len * CM;
    tip = {
      x: ox + (arrow.dir === "R" ? L : arrow.dir === "L" ? -L : 0),
      y: oy + (arrow.dir === "D" ? L : arrow.dir === "U" ? -L : 0),
    };
  }
  const bw = 1.7 * CM, bh = 0.8 * CM;
  const bx = bodyAnchor === "center" ? ox - bw / 2 : ox - bw;
  const by = bodyAnchor === "center" ? oy - bh / 2 : oy - bh / 2;
  return (
    <svg viewBox={`${-pad} ${-pad} ${W + pad * 2} ${H + pad + 40}`} className="fig-svg" role="img" aria-label={`شبكة سنتيمترية، مقياس الرسم ${scaleText}`}>
      <rect x={0} y={0} width={W} height={H} fill="#ffffff" stroke="#94a3b8" />
      {Array.from({ length: grid.w + 1 }, (_, i) => (
        <line key={"v" + i} x1={i * CM} y1={0} x2={i * CM} y2={H} stroke={GRID} strokeWidth={1} />
      ))}
      {Array.from({ length: grid.h + 1 }, (_, i) => (
        <line key={"h" + i} x1={0} y1={i * CM} x2={W} y2={i * CM} stroke={GRID} strokeWidth={1} />
      ))}
      {/* جسم (عربة) */}
      <rect x={bx} y={by} width={bw} height={bh} rx={6} fill="#e0f2fe" stroke={INK} strokeWidth={2.5} />
      <circle cx={bx + 0.35 * CM} cy={by + bh + 5} r={7} fill={INK} />
      <circle cx={bx + bw - 0.35 * CM} cy={by + bh + 5} r={7} fill={INK} />
      {bodyLabel && bodyAnchor === "center" && <Txt x={bx + bw / 2} y={by - 8} size={13}>{bodyLabel}</Txt>}
      {tip && <Arrow x1={ox} y1={oy} x2={tip.x} y2={tip.y} color={RED} w={4.5} head={15} />}
      <circle cx={ox} cy={oy} r={5.5} fill={INK} />
      <Txt x={ox + 10} y={oy - 10} size={15} anchor="start" ltr weight={700}>O</Txt>
      {label && tip && (
        <Txt x={(ox + tip.x) / 2 + (arrow?.dir === "D" || arrow?.dir === "U" ? 14 : 0)} y={(oy + tip.y) / 2 + (arrow?.dir === "D" || arrow?.dir === "U" ? 0 : -12)} size={16} ltr color={RED} weight={700}>{label}</Txt>
      )}
      {/* مسطرة من O */}
      <g>
        <line x1={ox} y1={H + 14} x2={W} y2={H + 14} stroke="#64748b" strokeWidth={0} />
        {Array.from({ length: Math.floor(grid.w - origin.x) + 1 }, (_, k) => k).map((k) => (
          <g key={k}>
            <line x1={ox + k * CM} y1={H + 4} x2={ox + k * CM} y2={H + 12} stroke={INK} strokeWidth={2} />
            <Txt x={ox + k * CM} y={H + 28} size={12} ltr>{k}</Txt>
          </g>
        ))}
        <Txt x={W + 6} y={H + 28} size={12} anchor="start" ltr>cm</Txt>
      </g>
    </svg>
  );
}

function ScaleArrowFig() {
  return (
    <div>
      <ArrowCanvas grid={{ w: 8, h: 4 }} origin={{ x: 2, y: 2 }} arrow={{ dir: "R", len: 3.5 }} bodyAnchor="left" scaleText="1 cm ↔ 20 N" label="F" />
      <ScaleBadge text="1 cm ↔ 20 N" />
    </div>
  );
}

export function ScaleBadge({ text }: { text: string }) {
  return (
    <div className="scale-badge" dir="ltr">
      <span className="scale-bar" style={{ width: CM * 0.6 }} />
      <span>مقياس الرسم:</span>
      <b>{text}</b>
    </div>
  );
}

/* ───── عربة وقواها الأربع ───── */
function CartWorkFig() {
  const ground = 200, cx = 320, cy = 142;
  return (
    <svg viewBox="0 0 640 275" className="fig-svg" role="img" aria-label="عربة تنتقل نحو اليمين وتؤثر فيها أربع قوى">
      <rect x={4} y={4} width={632} height={267} rx={14} fill="#f8fafc" />
      <line x1={20} y1={ground} x2={620} y2={ground} stroke={INK} strokeWidth={3} />
      <rect x={cx - 80} y={cy - 24} width={160} height={50} rx={8} fill="#e0f2fe" stroke={INK} strokeWidth={2.5} />
      <circle cx={cx - 50} cy={ground - 10} r={10} fill={INK} />
      <circle cx={cx + 50} cy={ground - 10} r={10} fill={INK} />
      {/* القوى — F1 وF2 متناسبتان مع شدتيهما (5 px لكل N) */}
      <Arrow x1={cx} y1={cy} x2={cx + 150} y2={cy} color={GREEN} w={4.5} head={14} />
      <Txt x={cx + 150} y={cy - 34} size={15} anchor="end" ltr color={GREEN} weight={700}>F₁ = 30 N</Txt>
      <Arrow x1={cx} y1={cy} x2={cx - 60} y2={cy} color={RED} w={4.5} head={14} />
      <Txt x={cx - 70} y={cy - 34} size={15} anchor="end" ltr color={RED} weight={700}>F₂ = 12 N</Txt>
      <Arrow x1={cx} y1={cy} x2={cx} y2={cy - 100} color={BLUE} w={4.5} head={14} />
      <Txt x={cx + 12} y={cy - 80} size={16} anchor="start" ltr color={BLUE} weight={700}>R</Txt>
      <Arrow x1={cx} y1={cy} x2={cx} y2={cy + 70} color="#7c3aed" w={4.5} head={14} />
      <Txt x={cx + 14} y={cy + 62} size={16} anchor="start" ltr color="#7c3aed" weight={700}>w</Txt>
      <circle cx={cx} cy={cy} r={5} fill={INK} />
      {/* الانتقال */}
      <Arrow x1={cx - 80} y1={235} x2={cx + 120} y2={235} color={INK} w={2.5} head={11} />
      <line x1={cx - 80} y1={226} x2={cx - 80} y2={244} stroke={INK} strokeWidth={2} />
      <Txt x={cx - 20} y={262} size={14} ltr>d = 8 m</Txt>
      <Txt x={cx + 100} y={262} size={14}>الانتقال</Txt>
    </svg>
  );
}

/* ───── الحافلة والمرجع ───── */
function BusRefFig() {
  const road = 205;
  return (
    <svg viewBox="0 0 700 270" className="fig-svg" role="img" aria-label="حافلة تتحرك نحو اليمين، سلمى جالسة وكريم يمشي والسائق، وشاخصة على الرصيف">
      <rect x={4} y={4} width={692} height={262} rx={14} fill="#f8fafc" />
      <line x1={20} y1={road} x2={680} y2={road} stroke={INK} strokeWidth={3} />
      <Arrow x1={190} y1={34} x2={420} y2={34} color={INK} w={3} head={12} />
      <Txt x={305} y={26} size={14}>اتجاه حركة الحافلة</Txt>
      {/* الحافلة */}
      <rect x={110} y={52} width={430} height={130} rx={18} fill="#fde68a" stroke={INK} strokeWidth={3} />
      <rect x={126} y={66} width={398} height={94} rx={10} fill="#e0f2fe" stroke={INK} strokeWidth={2} />
      {[200, 280, 360, 440].map((x) => (
        <line key={x} x1={x} y1={66} x2={x} y2={80} stroke={INK} strokeWidth={2} />
      ))}
      <circle cx={190} cy={188} r={17} fill={INK} /><circle cx={190} cy={188} r={7} fill="#94a3b8" />
      <circle cx={460} cy={188} r={17} fill={INK} /><circle cx={460} cy={188} r={7} fill="#94a3b8" />
      {/* سلمى جالسة */}
      <rect x={198} y={122} width={42} height={8} fill="#92400e" /><rect x={198} y={104} width={8} height={26} fill="#92400e" />
      <circle cx={226} cy={96} r={9} fill={ORANGE} />
      <line x1={226} y1={105} x2={226} y2={126} stroke={ORANGE} strokeWidth={5} strokeLinecap="round" />
      <line x1={226} y1={126} x2={246} y2={126} stroke={ORANGE} strokeWidth={5} strokeLinecap="round" />
      <line x1={246} y1={126} x2={246} y2={148} stroke={ORANGE} strokeWidth={5} strokeLinecap="round" />
      <Txt x={226} y={236} size={14} weight={700} color="#9a3412">سلمى</Txt>
      {/* كريم يمشي */}
      <g stroke={BLUE} strokeWidth={5} strokeLinecap="round" fill="none">
        <circle cx={350} cy={92} r={9} fill={BLUE} stroke="none" />
        <line x1={350} y1={101} x2={350} y2={128} />
        <line x1={350} y1={128} x2={338} y2={148} /><line x1={350} y1={128} x2={364} y2={146} />
        <line x1={350} y1={110} x2={338} y2={122} /><line x1={350} y1={110} x2={362} y2={120} />
      </g>
      <Arrow x1={374} y1={118} x2={410} y2={118} color={BLUE} w={3} head={9} />
      <Txt x={350} y={236} size={14} weight={700} color="#1d4ed8">كريم</Txt>
      {/* السائق */}
      <rect x={480} y={118} width={34} height={8} fill="#92400e" />
      <circle cx={498} cy={96} r={9} fill={GREEN} />
      <line x1={498} y1={105} x2={498} y2={124} stroke={GREEN} strokeWidth={5} strokeLinecap="round" />
      <line x1={498} y1={112} x2={516} y2={104} stroke={GREEN} strokeWidth={4} strokeLinecap="round" />
      <circle cx={518} cy={104} r={8} fill="none" stroke={INK} strokeWidth={3} />
      <Txt x={494} y={236} size={14} weight={700} color="#166534">السائق</Txt>
      {/* الشاخصة */}
      <rect x={608} y={96} width={6} height={109} fill="#64748b" />
      <circle cx={611} cy={82} r={26} fill="#fff" stroke={RED} strokeWidth={7} />
      <line x1={598} y1={82} x2={624} y2={82} stroke={INK} strokeWidth={5} />
      <Txt x={692} y={262} size={14} weight={700} anchor="start">الشاخصة المرورية</Txt>
    </svg>
  );
}

/* ───── عربة عليها قوتان على حامل واحد ───── */
function CartForcesFig() {
  const ground = 150, cx = 320, cy = 100;
  return (
    <svg viewBox="0 0 640 215" className="fig-svg" role="img" aria-label="عربة تؤثر فيها قوتان على حامل واحد: F1 نحو اليمين وF2 مجهولة نحو اليسار">
      <rect x={4} y={4} width={632} height={207} rx={14} fill="#f8fafc" />
      <line x1={20} y1={ground} x2={620} y2={ground} stroke={INK} strokeWidth={3} />
      <rect x={cx - 70} y={cy - 22} width={140} height={46} rx={8} fill="#e0f2fe" stroke={INK} strokeWidth={2.5} />
      <circle cx={cx - 42} cy={ground - 10} r={10} fill={INK} />
      <circle cx={cx + 42} cy={ground - 10} r={10} fill={INK} />
      <Arrow x1={cx} y1={cy} x2={cx + 150} y2={cy} color={GREEN} w={4.5} head={14} />
      <Txt x={cx + 150} y={cy - 32} size={15} anchor="end" ltr color={GREEN} weight={700}>F₁ = 35 N</Txt>
      <Arrow x1={cx} y1={cy} x2={cx - 120} y2={cy} color={RED} w={4.5} head={14} dash="9 6" />
      <Txt x={cx - 120} y={cy - 32} size={15} anchor="start" ltr color={RED} weight={700}>F₂ = ?</Txt>
      <circle cx={cx} cy={cy} r={5} fill={INK} />
      <Txt x={cx} y={190} size={13} color="#475569">رسم تخطيطي: طولا السهمين غير مرسومين بمقياس</Txt>
    </svg>
  );
}

/* ───── جدول الحافلتين ───── */
function BusTable() {
  const t = [0, 10, 20, 30, 40];
  const A = [0, 100, 200, 300, 400];
  const B = [0, 60, 140, 240, 360];
  return (
    <div className="table-wrap" dir="ltr">
      <table className="data-table">
        <thead>
          <tr>
            <th><Rich text={String.raw`$t\,(\text{s})$`} /></th>
            {t.map((x) => <td key={x}><Rich text={`$${x}$`} /></td>)}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th><Rich text={String.raw`$d_A\,(\text{m})$`} /></th>
            {A.map((x, i) => <td key={i}><Rich text={`$${x}$`} /></td>)}
          </tr>
          <tr>
            <th><Rich text={String.raw`$d_B\,(\text{m})$`} /></th>
            {B.map((x, i) => <td key={i}><Rich text={`$${x}$`} /></td>)}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export function Figure({ id }: { id: FigId }) {
  switch (id) {
    case "spring": return <SpringFig />;
    case "bus-table": return <BusTable />;
    case "lift": return <LiftFig />;
    case "tug": return <TugFig />;
    case "graph": return <GraphFig />;
    case "scale-arrow": return <ScaleArrowFig />;
    case "cart-work": return <CartWorkFig />;
    case "bus-ref": return <BusRefFig />;
    case "cart-forces": return <CartForcesFig />;
  }
}
