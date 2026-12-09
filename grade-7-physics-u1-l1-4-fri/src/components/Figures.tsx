/**
 * رسوم علمية — SVG مرسومة يدوياً:
 * جميع الأسهم والتسميات والمحاور تمثّل المعطيات الحقيقية للسؤال.
 */
import { Rich } from "./Math";

const INK = "#302D40";
const SOFT = "#777286";
const VIOLET = "#7664A8";
const ROSE = "#E5B4C9";
const LINE = "#E5E0EE";
const MINT = "#8FC8C1";

const svgStyle: React.CSSProperties = {
  direction: "ltr",
  unicodeBidi: "isolate",
  display: "block",
  width: "100%",
  height: "auto",
};

const LATIN = "Readex Pro, sans-serif";
const ARABIC = "IBM Plex Sans Arabic, sans-serif";

function Arrow({ id, color = VIOLET }: { id: string; color?: string }) {
  return (
    <marker id={id} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M0,0 L10,5 L0,10 z" fill={color} />
    </marker>
  );
}

/* ───────── 1) عناصر القوة: الشعاع OB على الحامل xx' ───────── */
export function ForceVectorFigure() {
  return (
    <svg viewBox="0 0 480 250" style={svgStyle} role="img" aria-labelledby="fv-title">
      <title id="fv-title">تمثيل قوة هندسياً: شعاع OB يبدأ من النقطة O على المستقيم الحامل xx'</title>
      <defs>
        <Arrow id="arrow-ob" color={VIOLET} />
      </defs>

      {/* الجسم */}
      <rect x="120" y="120" width="240" height="90" rx="10" fill="#F0ECF8" stroke={LINE} />

      {/* الحامل xx' */}
      <line x1="70" y1="165" x2="430" y2="165" stroke={SOFT} strokeWidth="2" strokeDasharray="7 5" />
      <text x="56" y="172" fontSize="24" fill={SOFT} fontFamily={LATIN} textAnchor="middle">x</text>
      <text x="446" y="172" fontSize="24" fill={SOFT} fontFamily={LATIN} textAnchor="middle">x'</text>

      {/* الشعاع OB */}
      <line x1="200" y1="165" x2="360" y2="70" stroke={VIOLET} strokeWidth="3.5" markerEnd="url(#arrow-ob)" />

      {/* نقطة التأثير O */}
      <circle cx="200" cy="165" r="5.5" fill={VIOLET} />
      <text x="184" y="192" fontSize="24" fill={INK} fontFamily={LATIN} textAnchor="middle">O</text>

      {/* رأس السهم B */}
      <text x="376" y="62" fontSize="24" fill={INK} fontFamily={LATIN} textAnchor="middle">B</text>

      {/* الزاوية بين الحامل والجهة */}
      <path d="M234 165 A34 34 0 0 0 227 145" fill="none" stroke={ROSE} strokeWidth="2.5" />
      <text x="250" y="152" fontSize="20" fill={SOFT} fontFamily={LATIN}>θ</text>

      {/* مفتاح التسميات */}
      <g fontFamily={ARABIC} fontSize="19" fill={SOFT}>
        <circle cx="36" cy="42" r="5" fill={VIOLET} />
        <text x="52" y="48">نقطة التأثير</text>
        <line x1="36" y1="76" x2="58" y2="76" stroke={SOFT} strokeWidth="2" strokeDasharray="6 4" />
        <text x="68" y="82">الحامل</text>
        <line x1="36" y1="110" x2="58" y2="102" stroke={VIOLET} strokeWidth="3" />
        <text x="68" y="112">الشدة = طول الشعاع</text>
      </g>
    </svg>
  );
}

/* ───────── 2) مخطط المسافة–الزمن بثلاثة قطاعات ───────── */
export function StGraphFigure() {
  const X = (t: number) => 70 + t * 7; // 0..60 s
  const Y = (d: number) => 270 - d * 2.2; // 0..100 m

  const xTicks = [0, 10, 20, 30, 40, 50, 60];
  const yTicks = [0, 20, 40, 60, 80, 100];

  return (
    <svg viewBox="0 0 540 320" style={svgStyle} role="img" aria-labelledby="st-title">
      <title id="st-title">مخطط المسافة بدلالة الزمن بثلاثة قطاعات: صعود مستقيم، ثم استقامة أفقية، ثم صعود أشدّ ميلاً</title>
      <defs>
        <Arrow id="axis-x" color={INK} />
        <Arrow id="axis-y" color={INK} />
      </defs>

      {/* شبكة خفيفة */}
      <g stroke={LINE} strokeWidth="1">
        {yTicks.map((d) => (
          <line key={`h${d}`} x1="70" y1={Y(d)} x2="500" y2={Y(d)} />
        ))}
        {xTicks.map((t) => (
          <line key={`v${t}`} x1={X(t)} y1="40" x2={X(t)} y2="270" />
        ))}
      </g>

      {/* المحاور */}
      <line x1="70" y1="270" x2="512" y2="270" stroke={INK} strokeWidth="2" markerEnd="url(#axis-x)" />
      <line x1="70" y1="270" x2="70" y2="30" stroke={INK} strokeWidth="2" markerEnd="url(#axis-y)" />

      {/* تدريجات المحور الأفقي */}
      {xTicks.map((t) => (
        <g key={`tx${t}`}>
          <line x1={X(t)} y1="270" x2={X(t)} y2="277" stroke={INK} strokeWidth="1.5" />
          <text x={X(t)} y="298" fontSize="19" fill={SOFT} fontFamily={LATIN} textAnchor="middle">
            {t}
          </text>
        </g>
      ))}
      {/* تدريجات المحور الرأسي */}
      {yTicks.map((d) => (
        <g key={`ty${d}`}>
          <line x1="63" y1={Y(d)} x2="70" y2={Y(d)} stroke={INK} strokeWidth="1.5" />
          <text x="52" y={Y(d) + 7} fontSize="19" fill={SOFT} fontFamily={LATIN} textAnchor="end">
            {d}
          </text>
        </g>
      ))}

      {/* عناوين المحاور */}
      <text x="518" y="298" fontSize="21" fill={INK} fontFamily={LATIN}>t (s)</text>
      <text x="52" y="34" fontSize="21" fill={INK} fontFamily={LATIN} textAnchor="end">d (m)</text>

      {/* القطاعات */}
      <path
        d={`M${X(0)} ${Y(0)} L${X(20)} ${Y(40)} L${X(40)} ${Y(40)} L${X(60)} ${Y(100)}`}
        fill="none"
        stroke={VIOLET}
        strokeWidth="4"
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* علامات أطراف القطاعات */}
      <g fill={VIOLET}>
        <circle cx={X(20)} cy={Y(40)} r="5" />
        <circle cx={X(40)} cy={Y(40)} r="5" />
      </g>

      {/* تسميات القطاعات */}
      <g fontFamily={ARABIC} fontSize="21" fill={SOFT}>
        <text x={X(10) - 6} y={Y(20) - 16}>1</text>
        <text x={X(30)} y={Y(40) - 16}>2</text>
        <text x={X(50) - 8} y={Y(72) - 16}>3</text>
      </g>
    </svg>
  );
}

/* ───────── 3) قوتان على حامل واحد بجهتين متعاكستين ───────── */
export function ResultantFigure() {
  const cy = 120;
  const unit = 4.5; // px لكل نيوتن
  const f1 = 30 * unit; // 135 px إلى اليمين
  const f2 = 12 * unit; // 54 px إلى اليسار
  const boxX = 240;

  return (
    <svg viewBox="0 0 540 250" style={svgStyle} role="img" aria-labelledby="res-title">
      <title id="res-title">عربة على سكة تؤثر فيها قوة 30 نيوتن إلى اليمين وقوة 12 نيوتن إلى اليسار</title>
      <defs>
        <Arrow id="arrow-f1" color={VIOLET} />
        <Arrow id="arrow-f2" color={ROSE} />
      </defs>

      {/* السكة */}
      <line x1="40" y1="176" x2="500" y2="176" stroke={SOFT} strokeWidth="3" />
      <g stroke={LINE} strokeWidth="2">
        {Array.from({ length: 16 }).map((_, i) => (
          <line key={i} x1={48 + i * 30} y1="176" x2={38 + i * 30} y2="196" />
        ))}
      </g>

      {/* العربة */}
      <rect x={boxX} y={cy - 34} width="120" height="68" rx="9" fill="#F0ECF8" stroke={VIOLET} strokeWidth="2" />
      <circle cx={boxX + 30} cy={cy + 40} r="11" fill="#fff" stroke={SOFT} strokeWidth="2.5" />
      <circle cx={boxX + 90} cy={cy + 40} r="11" fill="#fff" stroke={SOFT} strokeWidth="2.5" />

      {/* F1 = 30 N إلى اليمين */}
      <line x1={boxX + 60} y1={cy - 60} x2={boxX + 60 + f1} y2={cy - 60} stroke={VIOLET} strokeWidth="5" markerEnd="url(#arrow-f1)" />
      <text x={boxX + 60 + f1 / 2} y={cy - 76} fontSize="21" fill={VIOLET} fontFamily={LATIN} textAnchor="middle">
        F1 = 30 N
      </text>

      {/* F2 = 12 N إلى اليسار */}
      <line x1={boxX + 60} y1={cy + 76} x2={boxX + 60 - f2} y2={cy + 76} stroke={ROSE} strokeWidth="5" markerEnd="url(#arrow-f2)" />
      <text x={boxX + 60 - f2 / 2} y={cy + 104} fontSize="21" fill="#A9677F" fontFamily={LATIN} textAnchor="middle">
        F2 = 12 N
      </text>

      {/* مقياس الرسم */}
      <g>
        <line x1="40" y1="228" x2={40 + 10 * unit} y2="228" stroke={SOFT} strokeWidth="4" />
        <line x1="40" y1="221" x2="40" y2="235" stroke={SOFT} strokeWidth="2" />
        <line x1={40 + 10 * unit} y1="221" x2={40 + 10 * unit} y2="235" stroke={SOFT} strokeWidth="2" />
        <text x={40 + 10 * unit + 12} y="235" fontSize="19" fill={SOFT} fontFamily={LATIN}>10 N</text>
      </g>
    </svg>
  );
}

/* ───────── 4) رفع صندوق: قوة وإزاحة بالاتجاه نفسه ───────── */
export function LiftFigure() {
  const bx = 200;
  const by = 120;

  return (
    <svg viewBox="0 0 540 260" style={svgStyle} role="img" aria-labelledby="lift-title">
      <title id="lift-title">صندوق يُرفع إلى الأعلى: قوة الرفع 60 نيوتن والإزاحة 2 متر في الاتجاه نفسه</title>
      <defs>
        <Arrow id="arrow-f" color={VIOLET} />
        <Arrow id="arrow-d" color={MINT} />
        <Arrow id="arrow-w" color={ROSE} />
      </defs>

      {/* الأرض */}
      <line x1="40" y1="228" x2="500" y2="228" stroke={SOFT} strokeWidth="3" />
      <g stroke={LINE} strokeWidth="2">
        {Array.from({ length: 16 }).map((_, i) => (
          <line key={i} x1={48 + i * 30} y1="228" x2={36 + i * 30} y2="248" />
        ))}
      </g>

      {/* الصندوق */}
      <rect x={bx} y={by} width="140" height="86" rx="8" fill="#F0ECF8" stroke={VIOLET} strokeWidth="2" />
      <line x1={bx} y1={by + 30} x2={bx + 140} y2={by + 30} stroke={LINE} strokeWidth="2" />

      {/* قوة الرفع F */}
      <line x1={bx + 70} y1={by - 8} x2={bx + 70} y2={by - 96} stroke={VIOLET} strokeWidth="5" markerEnd="url(#arrow-f)" />
      <text x={bx + 86} y={by - 54} fontSize="21" fill={VIOLET} fontFamily={LATIN}>F = 60 N</text>

      {/* ثقل الصندوق */}
      <line x1={bx + 70} y1={by + 86} x2={bx + 70} y2={by + 150} stroke={ROSE} strokeWidth="4" markerEnd="url(#arrow-w)" />
      <text x={bx + 86} y={by + 134} fontSize="19" fill="#A9677F" fontFamily={LATIN}>W = m g</text>

      {/* مسافة الانتقال d */}
      <line x1="130" y1={by + 86} x2="130" y2={by - 8} stroke={MINT} strokeWidth="5" markerEnd="url(#arrow-d)" />
      <text x="46" y={by + 46} fontSize="21" fill="#3F7C76" fontFamily={LATIN}>d = 2 m</text>
      <line x1="130" y1={by + 86} x2={bx} y2={by + 86} stroke={MINT} strokeWidth="1.5" strokeDasharray="6 5" />
      <line x1="130" y1={by - 8} x2={bx} y2={by - 8} stroke={MINT} strokeWidth="1.5" strokeDasharray="6 5" />
    </svg>
  );
}

/**
 * إطار الرسم: بعرض محدود على الشاشات الكبيرة،
 * وبحدّ أدنى للعرض على الجوال مع تمرير أفقي حتى تبقى التسميات واضحة.
 */
export function FigureFrame({ children, note }: { children: React.ReactNode; note?: string }) {
  return (
    <figure className="mt-4 rounded-2xl border border-line bg-paper-2/70 p-3 sm:p-4">
      <div className="mx-auto w-full max-w-[560px] overflow-x-auto rounded-xl bg-white p-2 sm:p-3">
        <div className="min-w-[420px]">{children}</div>
      </div>
      {note && (
        <figcaption className="mx-auto mt-3 max-w-[560px] text-[12.5px] leading-relaxed text-ink-soft">
          <span className="ms-1.5 inline-block h-1.5 w-1.5 rounded-full bg-rose align-middle" />
          <Rich text={note} />
        </figcaption>
      )}
    </figure>
  );
}
