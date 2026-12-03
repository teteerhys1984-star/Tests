/**
 * رسوم علمية دقيقة (SVG) للاختبار:
 *  - كل المحاور مُسمّاة بوحداتها.
 *  - كل الأسهم ومحصّلاتها مرسومة بمقياس رسم ثابت (1 cm = 10 N ↔ 30 px/cm).
 *  - لا يحتوي أي رسم على إجابة صريحة؛ علامة «؟» مكان المجهول.
 */

import type { CSSProperties, ReactNode } from "react";
import type { DiagramId } from "../lib/types";

const VIOLET = "#C9A7EA";
const ACCENT = "#A879D8";
const GRID = "#4a3566";
const INK = "#F5EFFA";
const MUTED = "#C3B5D0";
const BODY_FILL = "#3a2650";

interface Props {
  id: DiagramId;
  caption?: string;
}

const svgStyle: CSSProperties = { fontFamily: "inherit", direction: "ltr" };

function Marker({ id, color = VIOLET }: { id: string; color?: string }) {
  return (
    <marker
      id={id}
      markerWidth="9"
      markerHeight="7"
      refX="8"
      refY="3.5"
      orient="auto"
      markerUnits="strokeWidth"
    >
      <path d="M0,0 L9,3.5 L0,7 z" fill={color} />
    </marker>
  );
}

function Frame({
  children,
  caption,
  title,
  ratio,
}: {
  children: ReactNode;
  caption: string;
  title: string;
  ratio: string;
}) {
  return (
    <figure className="my-5">
      <div className="rounded-xl border border-[rgba(168,121,216,0.22)] bg-[#241735] p-2 sm:p-4">
        <svg
          viewBox={`0 0 ${ratio}`}
          className="block h-auto w-full"
          role="img"
          aria-label={caption}
          style={svgStyle}
        >
          <title>{title}</title>
          {children}
        </svg>
      </div>
      <figcaption className="mt-2 text-[0.78rem] leading-relaxed text-[#C3B5D0]">{caption}</figcaption>
    </figure>
  );
}

/* ───────────────── المسارات الثلاثة ───────────────── */
function Paths() {
  return (
    <Frame
      title="أنواع المسارات"
      ratio="680 220"
      caption="أنواع المسارات كما في الكتاب ص 6: مسار مستقيم (أوتوستراد) — مسار منحنٍ (منعطف) — مسار دائري (عقارب الساعة)."
    >
      <defs>
        <Marker id="ar-paths" />
      </defs>
      {/* مستقيم */}
      <text x="115" y="40" textAnchor="middle" fontSize="16" fill={INK}>
        مسار مستقيم
      </text>
      <line x1="45" y1="140" x2="195" y2="140" stroke={VIOLET} strokeWidth="3" markerEnd="url(#ar-paths)" />
      <circle cx="45" cy="140" r="5" fill={ACCENT} />
      {/* منحنٍ */}
      <text x="345" y="40" textAnchor="middle" fontSize="16" fill={INK}>
        مسار منحنٍ
      </text>
      <path
        d="M265,175 C300,80 390,80 425,165"
        fill="none"
        stroke={VIOLET}
        strokeWidth="3"
        markerEnd="url(#ar-paths)"
      />
      <circle cx="265" cy="175" r="5" fill={ACCENT} />
      {/* دائري */}
      <text x="575" y="40" textAnchor="middle" fontSize="16" fill={INK}>
        مسار دائري
      </text>
      <circle cx="575" cy="145" r="62" fill="none" stroke={VIOLET} strokeWidth="3" />
      <circle cx="575" cy="145" r="4" fill={ACCENT} />
      <line x1="575" y1="145" x2="575" y2="83" stroke={GRID} strokeWidth="2" strokeDasharray="4 4" />
      <text x="585" y="118" fontSize="13" fill={MUTED}>
        المركز
      </text>
      <path
        d="M575,83 A62,62 0 0,1 629,124"
        fill="none"
        stroke={ACCENT}
        strokeWidth="3"
        markerEnd="url(#ar-paths)"
      />
    </Frame>
  );
}

/* ───────────────── خطوط البيان المسافة–الزمن ───────────────── */
function DistanceTime() {
  const panels = [
    { x: 45, letter: "أ" },
    { x: 270, letter: "ب" },
    { x: 495, letter: "ج" },
  ];
  const baseY = 200;
  const topY = 45;
  const axisRight = 180; // عرض المحور بالبكسل
  return (
    <Frame
      title="ثلاثة خطوط بيانية للمسافة بدلالة الزمن"
      ratio="680 250"
      caption="الشكل: خطوط بيانية للمسافة بدلالة الزمن — أ، ب، ج. المحور الأفقي الزمن (s) والمحور الرأسي المسافة (m)."
    >
      <defs>
        <Marker id="ar-dt" color={ACCENT} />
      </defs>
      {panels.map((p) => (
        <g key={p.letter}>
          {/* الإطار البياني */}
          <line x1={p.x + 35} y1={baseY} x2={p.x + 35 + axisRight} y2={baseY} stroke={VIOLET} strokeWidth="2" markerEnd="url(#ar-dt)" />
          <line x1={p.x + 35} y1={baseY} x2={p.x + 35} y2={topY - 8} stroke={VIOLET} strokeWidth="2" markerEnd="url(#ar-dt)" />
          {/* شبكة داخلية */}
          <line x1={p.x + 35} y1={122.5} x2={p.x + 35 + axisRight} y2={122.5} stroke={GRID} strokeWidth="1" strokeDasharray="3 5" />
          <line x1={p.x + 35 + axisRight / 2} y1={baseY} x2={p.x + 35 + axisRight / 2} y2={topY - 8} stroke={GRID} strokeWidth="1" strokeDasharray="3 5" />
          {/* تدريجات المحور الأفقي */}
          <text x={p.x + 35} y={baseY + 18} textAnchor="middle" fontSize="12" fill={MUTED}>0</text>
          <text x={p.x + 35 + axisRight / 2} y={baseY + 18} textAnchor="middle" fontSize="12" fill={MUTED}>5</text>
          <text x={p.x + 35 + axisRight} y={baseY + 18} textAnchor="middle" fontSize="12" fill={MUTED}>10</text>
          <text x={p.x + 35 + axisRight / 2} y={baseY + 38} textAnchor="middle" fontSize="12" fill={MUTED}>الزمن t (s)</text>
          {/* تدريجات المحور الرأسي */}
          <text x={p.x + 28} y={baseY + 4} textAnchor="end" fontSize="12" fill={MUTED}>0</text>
          <text x={p.x + 28} y={126} textAnchor="end" fontSize="12" fill={MUTED}>25</text>
          <text x={p.x + 28} y={topY - 4} textAnchor="end" fontSize="12" fill={MUTED}>50</text>
          <text
            x={p.x + 8}
            y={(baseY + topY) / 2}
            textAnchor="middle"
            fontSize="12"
            fill={MUTED}
            transform={`rotate(-90 ${p.x + 8} ${(baseY + topY) / 2})`}
          >
            المسافة d (m)
          </text>
          {/* حرف اللوحة */}
          <text x={p.x + 125} y="26" textAnchor="middle" fontSize="17" fontWeight="600" fill={INK}>
            {p.letter}
          </text>
        </g>
      ))}

      {/* أ: جسم ساكن — خط أفقي عند 20 m */}
      <line x1={45 + 35} y1={138} x2={45 + 35 + axisRight} y2={138} stroke={ACCENT} strokeWidth="3.5" />
      <text x={45 + 130} y="128" textAnchor="middle" fontSize="13" fill={VIOLET}>d = 20 m</text>

      {/* ب: حركة منتظمة — مستقيم من الأصل إلى (10 s, 50 m) */}
      <line
        x1={270 + 35}
        y1={baseY}
        x2={270 + 35 + axisRight}
        y2={topY}
        stroke={ACCENT}
        strokeWidth="3.5"
      />

      {/* ج: حركة غير منتظمة — منحنٍ صاعد الميل */}
      <path
        d={`M${495 + 35},${baseY} Q${495 + 110},${baseY - 6} ${495 + 35 + axisRight},${topY}`}
        fill="none"
        stroke={ACCENT}
        strokeWidth="3.5"
      />
    </Frame>
  );
}

/* ───────────────── تمثيل القوة بالشعاع OB ───────────────── */
function ForceVector() {
  return (
    <Frame
      title="تمثيل القوة هندسيًا بالشعاع OB"
      ratio="680 310"
      caption="تمثيل القوة هندسيًا (ص 21): المبدأ O = نقطة التأثير، الخط xx′ = الحامل، الجهة من O إلى B = جهة القوة، والطول |OB| = الشدة."
    >
      <defs>
        <Marker id="ar-fv" color={ACCENT} />
      </defs>
      {/* الحامل */}
      <line x1="70" y1="262" x2="610" y2="262" stroke={VIOLET} strokeWidth="2" />
      <text x="60" y="267" fontSize="15" fill={VIOLET}>x</text>
      <text x="620" y="267" fontSize="15" fill={VIOLET}>x′</text>
      <text x="545" y="288" fontSize="13" fill={MUTED}>الحامل (المستقيم xx′)</text>

      {/* الشعاع */}
      <line x1="200" y1="262" x2="470" y2="120" stroke={ACCENT} strokeWidth="3.5" markerEnd="url(#ar-fv)" />
      <circle cx="200" cy="262" r="5.5" fill={INK} />
      <circle cx="470" cy="120" r="4.5" fill={INK} />
      <text x="185" y="285" fontSize="16" fontWeight="600" fill={INK}>O</text>
      <text x="482" y="115" fontSize="16" fontWeight="600" fill={INK}>B</text>

      {/* تسميات العناصر */}
      <text x="150" y="305" textAnchor="middle" fontSize="13" fill={VIOLET}>نقطة التأثير</text>
      <line x1="178" y1="296" x2="196" y2="272" stroke={GRID} strokeWidth="1.5" />

      <text x="420" y="112" textAnchor="middle" fontSize="13" fill={VIOLET}>الجهة من O إلى B</text>
      <line x1="420" y1="120" x2="446" y2="118" stroke={GRID} strokeWidth="1.5" />

      <text x="300" y="196" textAnchor="middle" fontSize="13" fill={VIOLET}>الطول |OB| يتناسب مع الشدة</text>
      <line x1="300" y1="204" x2="316" y2="216" stroke={GRID} strokeWidth="1.5" />
    </Frame>
  );
}

/* ───────────────── سهما قوة بمقياس رسم ───────────────── */
function ScaleArrows() {
  return (
    <Frame
      title="سهمان لقوتين بمقياس رسم 1 cm = 10 N"
      ratio="680 250"
      caption="سهما قوة بمقياس رسم 1 cm = 10 N: القوة الأولى 40 N والقوة الثانية 50 N بزاوية 45° عن الأفق — الأطوال متناسبة مع الشدّة."
    >
      <defs>
        <Marker id="ar-sa" color={ACCENT} />
      </defs>
      {/* شريط المقياس */}
      <line x1="60" y1="46" x2="90" y2="46" stroke={VIOLET} strokeWidth="3" />
      <line x1="60" y1="38" x2="60" y2="54" stroke={VIOLET} strokeWidth="2" />
      <line x1="90" y1="38" x2="90" y2="54" stroke={VIOLET} strokeWidth="2" />
      <text x="100" y="51" fontSize="14" fill={INK}>المقياس: 1 cm = 10 N</text>

      {/* الجسم */}
      <rect x="90" y="110" width="60" height="64" fill={BODY_FILL} stroke={VIOLET} strokeWidth="2" rx="6" />
      <text x="120" y="147" textAnchor="middle" fontSize="14" fill={INK}>جسم</text>

      {/* القوة 40 N أفقيًا = 4 cm = 120 px */}
      <line x1="150" y1="142" x2="270" y2="142" stroke={ACCENT} strokeWidth="3.5" markerEnd="url(#ar-sa)" />
      <text x="210" y="132" textAnchor="middle" fontSize="14" fill={INK}>40 N</text>
      <text x="210" y="163" textAnchor="middle" fontSize="12" fill={MUTED}>4 cm</text>

      {/* القوة 50 N بزاوية 45° = 5 cm = 150 px */}
      <line x1="150" y1="142" x2="256" y2="36" stroke={ACCENT} strokeWidth="3.5" markerEnd="url(#ar-sa)" />
      <text x="268" y="36" fontSize="14" fill={INK}>50 N</text>
      <text x="200" y="86" textAnchor="middle" fontSize="12" fill={MUTED}>5 cm</text>

      {/* زاوية 45° */}
      <path d="M190,142 A40,40 0 0,0 178,114" fill="none" stroke={GRID} strokeWidth="1.5" />
      <text x="196" y="122" fontSize="12" fill={MUTED}>45°</text>

      <text x="420" y="215" textAnchor="middle" fontSize="13" fill={VIOLET}>
        الطول يتناسب طردًا مع الشدة بمقياس الرسم
      </text>
    </Frame>
  );
}

/* ───────────────── الثقل على الأرض والقمر ───────────────── */
function MassWeight() {
  return (
    <Frame
      title="ثقل جسم كتلته 5 kg على الأرض وعلى القمر"
      ratio="680 340"
      caption="الجسم نفسه كتلته 5 kg على الأرض (g = 10 N·kg⁻¹) وعلى القمر (g = 1.62 N·kg⁻¹)؛ طول سهم الثقل متناسب مع شدّته."
    >
      <defs>
        <Marker id="ar-mw" color={ACCENT} />
      </defs>

      {/* الأرض */}
      <text x="180" y="38" textAnchor="middle" fontSize="16" fill={INK}>سطح الأرض — g = 10 N·kg⁻¹</text>
      <rect x="140" y="90" width="80" height="70" fill={BODY_FILL} stroke={VIOLET} strokeWidth="2" rx="6" />
      <text x="180" y="131" textAnchor="middle" fontSize="15" fill={INK}>m = 5 kg</text>
      <line x1="180" y1="160" x2="180" y2="290" stroke={ACCENT} strokeWidth="3.5" markerEnd="url(#ar-mw)" />
      <text x="196" y="235" fontSize="14" fill={VIOLET}>w = ؟</text>
      <line x1="60" y1="300" x2="300" y2="300" stroke={VIOLET} strokeWidth="2.5" />
      <text x="60" y="318" fontSize="12" fill={MUTED}>سطح الأرض</text>

      {/* القمر */}
      <text x="500" y="38" textAnchor="middle" fontSize="16" fill={INK}>سطح القمر — g = 1.62 N·kg⁻¹</text>
      <rect x="460" y="90" width="80" height="70" fill={BODY_FILL} stroke={VIOLET} strokeWidth="2" rx="6" />
      <text x="500" y="131" textAnchor="middle" fontSize="15" fill={INK}>نفس الجسم</text>
      <line x1="500" y1="160" x2="500" y2="181" stroke={ACCENT} strokeWidth="3.5" markerEnd="url(#ar-mw)" />
      <text x="516" y="176" fontSize="14" fill={VIOLET}>w = ؟</text>
      <line x1="380" y1="300" x2="620" y2="300" stroke={VIOLET} strokeWidth="2.5" />
      <text x="380" y="318" fontSize="12" fill={MUTED}>سطح القمر</text>

      <text x="340" y="336" textAnchor="middle" fontSize="13" fill={MUTED}>
        الكتلة ثابتة في المكانين، وطول سهم الثقل يقلّ على القمر
      </text>
    </Frame>
  );
}

/* ───────────────── محصلة قوتين في الجهة نفسها ───────────────── */
function SameDirection() {
  return (
    <Frame
      title="محصلتا قوتين على حامل واحد وبجهة واحدة"
      ratio="680 300"
      caption="قوتان على حامل واحد وبجهة واحدة: F1 = 20 N وF2 = 30 N، ومقياس الرسم 1 cm = 10 N. طول سهم المحصلة غير مكتوب."
    >
      <defs>
        <Marker id="ar-sd" color={ACCENT} />
      </defs>

      {/* شريط المقياس */}
      <line x1="60" y1="42" x2="90" y2="42" stroke={VIOLET} strokeWidth="3" />
      <line x1="60" y1="34" x2="60" y2="50" stroke={VIOLET} strokeWidth="2" />
      <line x1="90" y1="34" x2="90" y2="50" stroke={VIOLET} strokeWidth="2" />
      <text x="100" y="47" fontSize="14" fill={INK}>المقياس: 1 cm = 10 N</text>

      {/* الجسم */}
      <rect x="60" y="95" width="70" height="70" fill={BODY_FILL} stroke={VIOLET} strokeWidth="2" rx="6" />
      <text x="95" y="136" textAnchor="middle" fontSize="15" fill={INK}>جسم</text>

      {/* F1 = 20 N → 60 px */}
      <line x1="130" y1="115" x2="190" y2="115" stroke={ACCENT} strokeWidth="3.5" markerEnd="url(#ar-sd)" />
      <text x="160" y="106" textAnchor="middle" fontSize="14" fill={INK}>F1 = 20 N</text>

      {/* F2 = 30 N → 90 px */}
      <line x1="130" y1="160" x2="220" y2="160" stroke={ACCENT} strokeWidth="3.5" markerEnd="url(#ar-sd)" />
      <text x="175" y="181" textAnchor="middle" fontSize="14" fill={INK}>F2 = 30 N</text>

      {/* المحصلة F = ؟ → 150 px */}
      <line x1="130" y1="235" x2="280" y2="235" stroke={VIOLET} strokeWidth="3.5" markerEnd="url(#ar-sd)" />
      <text x="296" y="241" fontSize="15" fill={VIOLET}>F = ؟</text>
      <text x="130" y="262" fontSize="12" fill={MUTED}>المحصلة</text>

      <text x="470" y="285" textAnchor="middle" fontSize="13" fill={MUTED}>
        القوتان على الحامل نفسه وفي الجهة نفسها
      </text>
    </Frame>
  );
}

/* ───────────────── محصلة قوتين في جهتين متعاكستين ───────────────── */
function OppositeDirection() {
  return (
    <Frame
      title="قوتان متعاكستان على حامل واحد"
      ratio="680 300"
      caption="قوتان متعاكستان على حامل واحد: F1 = 50 N إلى اليسار وF2 = 80 N إلى اليمين، ومقياس الرسم 1 cm = 10 N."
    >
      <defs>
        <Marker id="ar-od" color={ACCENT} />
        <Marker id="ar-od2" color={VIOLET} />
      </defs>

      {/* شريط المقياس */}
      <line x1="60" y1="42" x2="90" y2="42" stroke={VIOLET} strokeWidth="3" />
      <line x1="60" y1="34" x2="60" y2="50" stroke={VIOLET} strokeWidth="2" />
      <line x1="90" y1="34" x2="90" y2="50" stroke={VIOLET} strokeWidth="2" />
      <text x="100" y="47" fontSize="14" fill={INK}>المقياس: 1 cm = 10 N</text>

      {/* الجسم */}
      <rect x="250" y="115" width="80" height="75" fill={BODY_FILL} stroke={VIOLET} strokeWidth="2" rx="6" />
      <text x="290" y="158" textAnchor="middle" fontSize="15" fill={INK}>جسم</text>

      {/* F1 = 50 N إلى اليسار → 150 px */}
      <line x1="250" y1="135" x2="100" y2="135" stroke={ACCENT} strokeWidth="3.5" markerEnd="url(#ar-od)" />
      <text x="175" y="124" textAnchor="middle" fontSize="14" fill={INK}>F1 = 50 N ←</text>

      {/* F2 = 80 N إلى اليمين → 240 px */}
      <line x1="330" y1="175" x2="570" y2="175" stroke={ACCENT} strokeWidth="3.5" markerEnd="url(#ar-od)" />
      <text x="450" y="164" textAnchor="middle" fontSize="14" fill={INK}>→ F2 = 80 N</text>

      {/* المحصلة */}
      <line x1="290" y1="240" x2="380" y2="240" stroke={VIOLET} strokeWidth="3.5" markerEnd="url(#ar-od2)" />
      <text x="396" y="246" fontSize="15" fill={VIOLET}>F = ؟</text>
      <text x="290" y="266" textAnchor="middle" fontSize="12" fill={MUTED}>المحصلة</text>

      <text x="470" y="285" textAnchor="middle" fontSize="13" fill={MUTED}>
        القوتان على حامل واحد وبجهتين متعاكستين
      </text>
    </Frame>
  );
}

/* ───────────────── الفعل ورد الفعل ───────────────── */
function ActionReaction() {
  return (
    <Frame
      title="مبدأ الفعل ورد الفعل على جسمين مختلفين"
      ratio="680 285"
      caption="العربة (أ) تدفع العربة (ب): الفعل قوة تؤثر في (ب)، ورد الفعل قوة مساوٍها ومعاكسها تؤثر في (أ) — جسمان مختلفان."
    >
      <defs>
        <Marker id="ar-ar" color={ACCENT} />
        <Marker id="ar-ar2" color={VIOLET} />
      </defs>

      <rect x="60" y="140" width="110" height="80" fill={BODY_FILL} stroke={VIOLET} strokeWidth="2" rx="8" />
      <text x="115" y="186" textAnchor="middle" fontSize="15" fill={INK}>العربة (أ)</text>

      <rect x="360" y="140" width="110" height="80" fill={BODY_FILL} stroke={VIOLET} strokeWidth="2" rx="8" />
      <text x="415" y="186" textAnchor="middle" fontSize="15" fill={INK}>العربة (ب)</text>

      {/* الفعل: (أ) تدفع (ب) إلى اليمين — تأثيرها في (ب) */}
      <line x1="250" y1="165" x2="356" y2="165" stroke={ACCENT} strokeWidth="3.5" markerEnd="url(#ar-ar)" />
      <text x="303" y="150" textAnchor="middle" fontSize="13" fill={ACCENT}>
        الفعل: قوة تؤثر في (ب)
      </text>

      {/* رد الفعل: (ب) تدفع (أ) إلى اليسار — تأثيرها في (أ) */}
      <line x1="240" y1="212" x2="174" y2="212" stroke={VIOLET} strokeWidth="3.5" markerEnd="url(#ar-ar2)" />
      <text x="207" y="238" textAnchor="middle" fontSize="13" fill={VIOLET}>
        رد الفعل: قوة تؤثر في (أ)
      </text>

      <text x="530" y="205" textAnchor="middle" fontSize="13" fill={MUTED}>متساويتان شدة</text>
      <text x="530" y="228" textAnchor="middle" fontSize="13" fill={MUTED}>ومتعاكسان جهة</text>

      <text x="340" y="272" textAnchor="middle" fontSize="13" fill={MUTED}>
        كل قوة تؤثر في جسم مختلف عن جسم الأخرى
      </text>
    </Frame>
  );
}

export function Diagram({ id, caption }: Props) {
  switch (id) {
    case "paths":
      return <Paths />;
    case "distanceTime":
      return <DistanceTime />;
    case "forceVector":
      return <ForceVector />;
    case "scaleArrows":
      return <ScaleArrows />;
    case "massWeight":
      return <MassWeight />;
    case "sameDirection":
      return <SameDirection />;
    case "oppositeDirection":
      return <OppositeDirection />;
    case "actionReaction":
      return <ActionReaction />;
    default:
      return caption ? null : null;
  }
}
