import { useMemo, type ReactNode } from "react";
import katex from "katex";
import type { ChoiceOption, FigureKind, Rich } from "../exam/types";

export function Tex({ tex, block = false, className = "" }: { tex: string; block?: boolean; className?: string }) {
  const html = useMemo(
    () =>
      katex.renderToString(tex, {
        displayMode: block,
        throwOnError: false,
        strict: "ignore",
        output: "html",
      }),
    [tex, block],
  );
  const Tag = block ? "div" : "span";
  return (
    <Tag
      dir="ltr"
      className={`math-render ${block ? "math-block" : "math-inline"} ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
      aria-label={tex}
    />
  );
}

export function RichText({
  parts,
  blankRenderer,
}: {
  parts: Rich;
  blankRenderer?: (id: string) => ReactNode;
}) {
  return (
    <>
      {parts.map((part, index) => {
        if (typeof part === "string") return <span key={index}>{part}</span>;
        if ("tex" in part) return <Tex key={index} tex={part.tex} block={part.block} />;
        return <span key={index}>{blankRenderer?.(part.blank) ?? "…………"}</span>;
      })}
    </>
  );
}

export function OptionContent({ option }: { option: ChoiceOption }) {
  return option.tex ? <Tex tex={option.tex} /> : <>{option.text}</>;
}

export function inputToTex(input: string): string {
  if (!input.trim()) return "\\text{—}";
  return input
    .replace(/\\times|×/g, "\\times ")
    .replace(/÷/g, "\\div ")
    .replace(/[−–—]/g, "-")
    .replace(/(?<![\\])\*/g, "\\times ")
    .replace(/([A-Za-z0-9_.]+)\s*\/\s*([A-Za-z0-9_.]+)/g, "\\frac{$1}{$2}")
    .replace(/\\div/g, "/");
}

function SvgTex({
  x,
  y,
  tex,
  width = 84,
  height = 30,
  align = "center",
  className = "",
}: {
  x: number;
  y: number;
  tex: string;
  width?: number;
  height?: number;
  align?: "center" | "start";
  className?: string;
}) {
  const left = align === "center" ? x - width / 2 : x;
  return (
    <foreignObject x={left} y={y - height / 2} width={width} height={height} className={className}>
      <div dir="ltr" style={{ display: "flex", justifyContent: "center", alignItems: "center", width: "100%", height: "100%", overflow: "visible" }}>
        <Tex tex={tex} />
      </div>
    </foreignObject>
  );
}

function ArabicLabel({ x, y, children, anchor = "middle", className = "" }: { x: number; y: number; children: ReactNode; anchor?: "middle" | "start" | "end"; className?: string }) {
  return (
    <text x={x} y={y} textAnchor={anchor} direction="rtl" className={`svg-arabic ${className}`}>
      {children}
    </text>
  );
}

function Defs() {
  return (
    <defs>
      <marker id="arrow-cyan" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" fill="#0891b2" />
      </marker>
      <marker id="arrow-coral" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" fill="#e85d4a" />
      </marker>
      <marker id="arrow-ink" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" fill="#19354a" />
      </marker>
      <marker id="arrow-gold" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
        <path d="M 0 0 L 10 5 L 0 10 z" fill="#c47b12" />
      </marker>
    </defs>
  );
}

function FigureFrame({ children, label }: { children: ReactNode; label: string }) {
  return (
    <figure className="physics-figure" aria-label={label}>
      <svg viewBox="0 0 720 300" role="img" aria-label={label} preserveAspectRatio="xMidYMid meet">
        <Defs />
        {children}
      </svg>
    </figure>
  );
}

function DistanceGraph() {
  const points: [number, number][] = [
    [80, 250],
    [220, 190],
    [360, 130],
    [500, 130],
    [640, 50],
  ];
  return (
    <FigureFrame label="خط بياني للمسافة المتراكمة بدلالة الزمن">
      <rect x="28" y="15" width="662" height="255" rx="16" fill="#f8fcfd" />
      {[0, 40, 80, 120, 160, 200].map((d) => {
        const y = 250 - d;
        return (
          <g key={d}>
            <line x1="80" y1={y} x2="650" y2={y} stroke="#dce9ed" strokeWidth="1" />
            <line x1="74" y1={y} x2="80" y2={y} stroke="#19354a" strokeWidth="2" />
            <SvgTex x={53} y={y} tex={String(d)} width={42} height={24} />
          </g>
        );
      })}
      {[0, 10, 20, 30, 40].map((t) => {
        const x = 80 + t * 14;
        return (
          <g key={t}>
            <line x1={x} y1="45" x2={x} y2="250" stroke="#edf3f5" strokeWidth="1" />
            <line x1={x} y1="250" x2={x} y2="256" stroke="#19354a" strokeWidth="2" />
            <SvgTex x={x} y={274} tex={String(t)} width={40} height={24} />
          </g>
        );
      })}
      <line x1="80" y1="250" x2="672" y2="250" stroke="#19354a" strokeWidth="2.5" markerEnd="url(#arrow-ink)" />
      <line x1="80" y1="250" x2="80" y2="26" stroke="#19354a" strokeWidth="2.5" markerEnd="url(#arrow-ink)" />
      <SvgTex x={665} y={275} tex="t\\,(\\mathrm{s})" width={72} />
      <SvgTex x={42} y={28} tex="d\\,(\\mathrm{m})" width={74} />
      <polyline points={points.map((point) => point.join(",")).join(" ")} fill="none" stroke="#0891b2" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" />
      {points.map(([x, y], index) => (
        <g key={index}>
          <circle cx={x} cy={y} r="7" fill="#ffffff" stroke="#e85d4a" strokeWidth="4" />
        </g>
      ))}
    </FigureFrame>
  );
}

function LiftingComparison() {
  return (
    <FigureFrame label="مقارنة رفع صندوقين متماثلين بالقوة والمسافة نفسيهما">
      <line x1="55" y1="245" x2="665" y2="245" stroke="#b9cbd2" strokeWidth="2" />
      {[180, 510].map((cx, index) => (
        <g key={cx}>
          <rect x={cx - 60} y="150" width="120" height="82" rx="9" fill={index === 0 ? "#dff5f7" : "#fff0e8"} stroke={index === 0 ? "#0891b2" : "#e85d4a"} strokeWidth="3" />
          <path d={`M${cx - 24} 150 v-18 h48 v18`} fill="none" stroke="#19354a" strokeWidth="3" />
          <line x1={cx} y1="126" x2={cx} y2="42" stroke="#0891b2" strokeWidth="4" markerEnd="url(#arrow-cyan)" />
          <line x1={cx + 88} y1="232" x2={cx + 88} y2="150" stroke="#c47b12" strokeWidth="3" strokeDasharray="6 5" markerEnd="url(#arrow-gold)" />
          <SvgTex x={cx - 28} y={80} tex="F=40\\,\\mathrm{N}" width={120} />
          <SvgTex x={cx + 110} y={190} tex="d=1.5\\,\\mathrm{m}" width={120} />
          <ArabicLabel x={cx} y={202} className="svg-strong">{index === 0 ? "صندوق لينا" : "صندوق عمر"}</ArabicLabel>
          <SvgTex x={cx} y={275} tex={index === 0 ? "t_1=5\\,\\mathrm{s}" : "t_2=10\\,\\mathrm{s}"} width={120} />
        </g>
      ))}
    </FigureFrame>
  );
}

function TugOfWar() {
  return (
    <FigureFrame label="قوتان متعاكستان على حبل واحد في لعبة شد الحبل">
      <line x1="90" y1="160" x2="630" y2="160" stroke="#9a6b3f" strokeWidth="9" strokeLinecap="round" />
      <line x1="360" y1="128" x2="360" y2="202" stroke="#e85d4a" strokeWidth="5" />
      <path d="M346 130 h28 l-14 -25 z" fill="#e85d4a" />
      <line x1="360" y1="160" x2="598" y2="160" stroke="#0891b2" strokeWidth="5" markerEnd="url(#arrow-cyan)" />
      <line x1="360" y1="160" x2="150" y2="160" stroke="#e85d4a" strokeWidth="5" markerEnd="url(#arrow-coral)" />
      <circle cx="360" cy="160" r="8" fill="#ffffff" stroke="#19354a" strokeWidth="3" />
      <SvgTex x={500} y={105} tex="F_A=340\\,\\mathrm{N}" width={150} />
      <SvgTex x={215} y={105} tex="F_B=300\\,\\mathrm{N}" width={150} />
      <SvgTex x={510} y={213} tex="A" width={40} />
      <SvgTex x={205} y={213} tex="B" width={40} />
      <ArabicLabel x={360} y={260}>علامة وسط الحبل — نقطة التأثير المشتركة</ArabicLabel>
    </FigureFrame>
  );
}

function GravityStations() {
  return (
    <FigureFrame label="الحقيبة نفسها في محطتين مختلفتي شدة الجاذبية">
      {[185, 535].map((cx, index) => (
        <g key={cx}>
          <rect x={cx - 142} y="24" width="284" height="242" rx="18" fill={index === 0 ? "#f2fafb" : "#fff8f0"} stroke={index === 0 ? "#b9dfe4" : "#efd7bc"} />
          <SvgTex x={cx} y={52} tex={index === 0 ? "A" : "B"} width={44} />
          <path d={`M${cx - 36} 128 v-24 h72 v24`} fill="none" stroke="#19354a" strokeWidth="4" />
          <rect x={cx - 62} y="126" width="124" height="72" rx="9" fill="#ffffff" stroke="#19354a" strokeWidth="3" />
          <ArabicLabel x={cx} y={229}>حقيبة الأدوات نفسها</ArabicLabel>
          <SvgTex x={cx} y={89} tex="m=6\\,\\mathrm{kg}" width={130} />
          <SvgTex x={cx} y={277} tex={index === 0 ? "g_A=10\\,\\mathrm{N/kg}" : "g_B=1.6\\,\\mathrm{N/kg}"} width={190} />
        </g>
      ))}
    </FigureFrame>
  );
}

function TwoPaths() {
  return (
    <FigureFrame label="مسار مستقيم ومسار منحنٍ لدراجتين">
      <rect x="30" y="22" width="660" height="248" rx="18" fill="#f8fcfd" />
      <ArabicLabel x={360} y={39}>مخطط لنوعي المسار — الأطوال ليست بمقياس رسم</ArabicLabel>
      <line x1="105" y1="90" x2="615" y2="90" stroke="#0891b2" strokeWidth="6" strokeLinecap="round" />
      <path d="M105 205 C220 92 330 278 440 186 S560 148 615 205" fill="none" stroke="#e85d4a" strokeWidth="6" strokeLinecap="round" />
      {[90, 205].map((y) => (
        <g key={y}>
          <circle cx="105" cy={y} r="10" fill="#ffffff" stroke="#19354a" strokeWidth="3" />
          <circle cx="615" cy={y} r="10" fill="#19354a" />
        </g>
      ))}
      <SvgTex x={355} y={58} tex="A" width={40} />
      <SvgTex x={360} y={245} tex="B" width={40} />
      <ArabicLabel x={105} y={125}>البداية</ArabicLabel>
      <ArabicLabel x={615} y={125}>النهاية</ArabicLabel>
      <ArabicLabel x={105} y={265}>البداية</ArabicLabel>
      <ArabicLabel x={615} y={265}>النهاية</ArabicLabel>
    </FigureFrame>
  );
}

function WorkDirections() {
  return (
    <FigureFrame label="ثلاث قوى على عربة تنتقل أفقياً نحو اليمين">
      <rect x="265" y="135" width="150" height="82" rx="12" fill="#eaf6f8" stroke="#19354a" strokeWidth="3" />
      <circle cx="295" cy="225" r="16" fill="#ffffff" stroke="#19354a" strokeWidth="3" />
      <circle cx="385" cy="225" r="16" fill="#ffffff" stroke="#19354a" strokeWidth="3" />
      <circle cx="340" cy="170" r="7" fill="#19354a" />
      <line x1="340" y1="170" x2="540" y2="170" stroke="#0891b2" strokeWidth="5" markerEnd="url(#arrow-cyan)" />
      <line x1="340" y1="170" x2="260" y2="170" stroke="#e85d4a" strokeWidth="5" markerEnd="url(#arrow-coral)" />
      <line x1="340" y1="135" x2="340" y2="15" stroke="#c47b12" strokeWidth="5" markerEnd="url(#arrow-gold)" />
      <SvgTex x={493} y={125} tex="F_1=25\\,\\mathrm{N}" width={135} />
      <SvgTex x={218} y={125} tex="F_2=10\\,\\mathrm{N}" width={135} />
      <SvgTex x={405} y={49} tex="F_3=15\\,\\mathrm{N}" width={135} />
      <line x1="265" y1="268" x2="565" y2="268" stroke="#19354a" strokeWidth="3" strokeDasharray="8 6" markerEnd="url(#arrow-ink)" />
      <SvgTex x={415} y={287} tex="d=4\\,\\mathrm{m}" width={110} />
    </FigureFrame>
  );
}

function ForceScale() {
  const start = 190;
  const unit = 45;
  return (
    <FigureFrame label="شعاع قوة أفقي طوله ستة سنتيمترات وفق مقياس رسم">
      <line x1="55" y1="120" x2="665" y2="120" stroke="#9fb4bc" strokeWidth="2" strokeDasharray="8 6" />
      <line x1={start} y1="120" x2={start + unit * 6} y2="120" stroke="#0891b2" strokeWidth="6" markerEnd="url(#arrow-cyan)" />
      <circle cx={start} cy="120" r="8" fill="#e85d4a" />
      <SvgTex x={start} y={83} tex="O" width={42} />
      <SvgTex x={start + unit * 6 + 18} y={83} tex="B" width={42} />
      <line x1={start} y1="180" x2={start + unit * 6} y2="180" stroke="#19354a" strokeWidth="2" />
      {Array.from({ length: 7 }, (_, index) => (
        <g key={index}>
          <line x1={start + unit * index} y1="172" x2={start + unit * index} y2="190" stroke="#19354a" strokeWidth="2" />
          <SvgTex x={start + unit * index} y={210} tex={String(index)} width={30} height={24} />
        </g>
      ))}
      <SvgTex x={start + unit * 6 + 46} y={210} tex="\\mathrm{cm}" width={58} height={24} />
      <SvgTex x={360} y={265} tex="1\\,\\mathrm{cm}\\longrightarrow5\\,\\mathrm{N}" width={200} />
    </FigureFrame>
  );
}

function CartResultant() {
  return (
    <FigureFrame label="عربة تؤثر فيها قوة معلومة ومحصلة معطاة على حامل أفقي">
      <rect x="245" y="95" width="160" height="85" rx="12" fill="#eef7f8" stroke="#19354a" strokeWidth="3" />
      <circle cx="280" cy="190" r="16" fill="#ffffff" stroke="#19354a" strokeWidth="3" />
      <circle cx="370" cy="190" r="16" fill="#ffffff" stroke="#19354a" strokeWidth="3" />
      <circle cx="325" cy="135" r="7" fill="#19354a" />
      <line x1="325" y1="135" x2="505" y2="135" stroke="#0891b2" strokeWidth="5" markerEnd="url(#arrow-cyan)" />
      <SvgTex x={475} y={91} tex="F_1=45\\,\\mathrm{N}" width={145} />
      <SvgTex x={325} y={245} tex="F_2=?" width={100} />
      <ArabicLabel x={515} y={250}>القوتان على الحامل نفسه وبالجهة نفسها</ArabicLabel>
    </FigureFrame>
  );
}

function SpringCart() {
  return (
    <FigureFrame label="مقياس قوة معلقة به حقيبة وعربتان فارغة ومحملة">
      <line x1="85" y1="35" x2="250" y2="35" stroke="#19354a" strokeWidth="5" />
      <line x1="168" y1="35" x2="168" y2="64" stroke="#19354a" strokeWidth="3" />
      <rect x="115" y="62" width="106" height="98" rx="12" fill="#f5fbfc" stroke="#0891b2" strokeWidth="3" />
      <path d="M168 160 c-28 12 28 24 0 36 c-28 12 28 24 0 36" fill="none" stroke="#19354a" strokeWidth="3" />
      <rect x="125" y="224" width="86" height="44" rx="7" fill="#fff0e8" stroke="#e85d4a" strokeWidth="3" />
      <SvgTex x={168} y={112} tex="49\\,\\mathrm{N}" width={96} />
      <SvgTex x={168} y={287} tex="w=49\\,\\mathrm{N}" width={130} />
      <line x1="310" y1="240" x2="665" y2="240" stroke="#b9cbd2" strokeWidth="2" />
      {[390, 570].map((cx, index) => (
        <g key={cx}>
          <rect x={cx - 55} y="174" width="110" height="52" rx="8" fill="#ffffff" stroke="#19354a" strokeWidth="3" />
          <circle cx={cx - 30} cy="235" r="12" fill="#ffffff" stroke="#19354a" strokeWidth="3" />
          <circle cx={cx + 30} cy="235" r="12" fill="#ffffff" stroke="#19354a" strokeWidth="3" />
          {index === 1 && (
            <>
              <rect x={cx - 39} y="142" width="34" height="31" fill="#dff5f7" stroke="#0891b2" strokeWidth="2" />
              <rect x={cx + 5} y="130" width="34" height="43" fill="#fff0e8" stroke="#e85d4a" strokeWidth="2" />
            </>
          )}
          <ArabicLabel x={cx} y={282}>{index === 0 ? "عربة فارغة" : "عربة محمّلة"}</ArabicLabel>
        </g>
      ))}
    </FigureFrame>
  );
}

function BusJourney() {
  return (
    <FigureFrame label="طالبان داخل حافلة مدرسية وشاخصة مرجعية على الطريق">
      <path d="M85 195 h405 v-98 q0-28-28-28 H145 q-60 0-60 60 z" fill="#eaf6f8" stroke="#19354a" strokeWidth="4" />
      <rect x="125" y="94" width="92" height="58" rx="5" fill="#ffffff" stroke="#0891b2" strokeWidth="3" />
      <rect x="234" y="94" width="92" height="58" rx="5" fill="#ffffff" stroke="#0891b2" strokeWidth="3" />
      <rect x="343" y="94" width="92" height="58" rx="5" fill="#ffffff" stroke="#0891b2" strokeWidth="3" />
      <circle cx="165" cy="207" r="28" fill="#ffffff" stroke="#19354a" strokeWidth="4" />
      <circle cx="410" cy="207" r="28" fill="#ffffff" stroke="#19354a" strokeWidth="4" />
      <circle cx="180" cy="123" r="10" fill="#e85d4a" />
      <line x1="180" y1="135" x2="180" y2="150" stroke="#e85d4a" strokeWidth="5" />
      <circle cx="280" cy="118" r="10" fill="#0891b2" />
      <line x1="280" y1="130" x2="294" y2="150" stroke="#0891b2" strokeWidth="5" />
      <line x1="580" y1="118" x2="580" y2="230" stroke="#19354a" strokeWidth="6" />
      <rect x="542" y="58" width="76" height="65" rx="7" fill="#fff0e8" stroke="#e85d4a" strokeWidth="3" />
      <line x1="50" y1="244" x2="670" y2="244" stroke="#9fb4bc" strokeWidth="3" />
      <line x1="480" y1="271" x2="650" y2="271" stroke="#0891b2" strokeWidth="3" strokeDasharray="8 6" markerEnd="url(#arrow-cyan)" />
      <ArabicLabel x={180} y={183}>جالس</ArabicLabel>
      <ArabicLabel x={300} y={183}>يمشي</ArabicLabel>
      <ArabicLabel x={580} y={36}>شاخصة الطريق</ArabicLabel>
    </FigureFrame>
  );
}

export function PhysicsFigure({ kind }: { kind: FigureKind }) {
  switch (kind) {
    case "distance-graph":
      return <DistanceGraph />;
    case "lifting-comparison":
      return <LiftingComparison />;
    case "tug-of-war":
      return <TugOfWar />;
    case "gravity-stations":
      return <GravityStations />;
    case "two-paths":
      return <TwoPaths />;
    case "work-directions":
      return <WorkDirections />;
    case "force-scale":
      return <ForceScale />;
    case "cart-resultant":
      return <CartResultant />;
    case "spring-cart":
      return <SpringCart />;
    case "bus-journey":
      return <BusJourney />;
  }
}
