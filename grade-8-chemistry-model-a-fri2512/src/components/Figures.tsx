import type { ReactNode } from 'react'
import type { FigureId, LewisDots } from '../exam/types'
import { cn } from '../utils/cn'

/* رسوم علمية متجهة. الألوان وظيفية: الأزرق للإلكترونات والبروتونات بلون الصوديوم،
   واللهب والمواد بألوانها الموصوفة في التجربة. لا لون هنا يدلّ على صحة إجابة. */

const INK = 'var(--color-ink)'
const COBALT = 'var(--color-cobalt-600)'
const YELLOW = 'var(--color-sodium-400)'

function Txt({
  x,
  y,
  size = 13,
  weight = 500,
  fill = INK,
  latin = false,
  serif = false,
  children,
}: {
  x: number
  y: number
  size?: number
  weight?: number
  fill?: string
  latin?: boolean
  serif?: boolean
  children: ReactNode
}) {
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      fontWeight={weight}
      fill={fill}
      textAnchor="middle"
      direction={latin || serif ? 'ltr' : 'rtl'}
      style={{ fontFamily: serif ? 'KaTeX_Main, serif' : latin ? 'var(--font-formula)' : 'var(--font-sans)' }}
    >
      {children}
    </text>
  )
}

const Caption = ({ children }: { children: ReactNode }) => (
  <figcaption className="mt-2 text-center text-[0.95rem] leading-snug font-medium text-ink-2">{children}</figcaption>
)

/* ------------------------------------------------------------ موقد بنزن */
function Burner({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 200 268"
      className="mx-auto block w-full max-w-[190px]"
      role="img"
      aria-label={
        open
          ? 'موقد ثقب الهواء فيه مفتوح، لهبه أزرق، وفوقه صحن خزف أبيض نظيف'
          : 'موقد ثقب الهواء فيه مغلق جزئياً، لهبه أصفر، وفوقه صحن خزف أبيض أسفله طبقة سوداء'
      }
    >
      <path d="M34 26H166C160 50 142 58 100 58S40 50 34 26Z" fill="#fff" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      {open ? (
        <>
          <path d="M100 68C119 96 121 122 112 146H88C79 122 81 96 100 68Z" fill="#2f7df6" />
          <path d="M100 104C109 118 110 132 106 146H94C90 132 91 118 100 104Z" fill="#c4e4ff" />
        </>
      ) : (
        <>
          <path d="M62 52Q80 57 100 57T138 52Q130 43 100 43T62 52Z" fill="#17181c" />
          <path d="M97 62C102 82 128 96 121 122C119 132 116 140 112 146H88C80 134 76 120 81 106C85 94 95 84 97 62Z" fill="#ffab1a" />
          <path d="M100 98C104 110 113 118 107 146H93C88 128 96 116 100 98Z" fill="#ffe699" />
        </>
      )}
      <rect x="88" y="146" width="24" height="88" fill="#d3dce8" stroke={INK} strokeWidth="2.5" />
      <rect x="80" y="184" width="40" height="32" rx="4" fill="#9fb0c6" stroke={INK} strokeWidth="2.5" />
      <circle cx="100" cy="200" r="9.500" fill={INK} />
      {!open && <path d="M100 190.500A9.500 9.500 0 0 0 100 209.500H104.500V190.500Z" fill="#9fb0c6" stroke="#9fb0c6" strokeWidth="1.500" />}
      <circle cx="100" cy="200" r="9.500" fill="none" stroke={INK} strokeWidth="1.800" />
      <path d="M112 228H150C164 228 160 246 176 246H198" fill="none" stroke={INK} strokeWidth="7" />
      <path d="M112 228H150C164 228 160 246 176 246H198" fill="none" stroke="#9fb0c6" strokeWidth="3" />
      <path d="M62 236H138L150 256H50Z" fill="#9fb0c6" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  )
}
const BurnerFigure = () => (
  <div className="grid grid-cols-2 gap-4">
    <figure>
      <Burner open />
      <Caption>الحالة (1)</Caption>
    </figure>
    <figure>
      <Burner open={false} />
      <Caption>الحالة (2)</Caption>
    </figure>
  </div>
)

/* --------------------------------------------------------------- الجسيم X */
function ParticleFigure() {
  const ring = (r: number, count: number, offset: number) =>
    Array.from({ length: count }, (_, i) => {
      const a = ((offset + (360 / count) * i) * Math.PI) / 180
      return <circle key={i} cx={150 + r * Math.cos(a)} cy={146 + r * Math.sin(a)} r="8" fill={COBALT} stroke="#fff" strokeWidth="2" />
    })
  return (
    <figure>
      <svg
        viewBox="0 0 300 292"
        className="mx-auto block w-full max-w-[300px]"
        role="img"
        aria-label="نواة مكتوب فيها 11 بروتوناً و12 نيوتروناً، حولها دائرة أولى عليها إلكترونان ودائرة ثانية عليها ثمانية إلكترونات"
      >
        <circle cx="150" cy="146" r="130" fill="none" stroke="var(--color-cobalt-300)" strokeWidth="1.800" />
        <circle cx="150" cy="146" r="84" fill="none" stroke="var(--color-cobalt-300)" strokeWidth="1.800" />
        <circle cx="150" cy="146" r="46" fill={YELLOW} />
        <Txt x={150} y={141} size={21} weight={600} latin>
          11 p
        </Txt>
        <Txt x={150} y={166} size={21} weight={600} latin>
          12 n
        </Txt>
        {ring(84, 2, 0)}
        {ring(130, 8, 22.5)}
      </svg>
      <figcaption className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-1 text-[0.95rem] text-ink-2">
        <span>
          <bdi dir="ltr" className="font-formula font-semibold text-ink">p</bdi> بروتون
        </span>
        <span>
          <bdi dir="ltr" className="font-formula font-semibold text-ink">n</bdi> نيوترون
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block size-3 rounded-full bg-cobalt-600" /> إلكترون
        </span>
      </figcaption>
    </figure>
  )
}

/* ------------------------------------------------------ تجربة صفيحة الذهب */
function AlphaFigure() {
  const straight = [105, 115, 125, 135, 145]
  return (
    <svg
      viewBox="0 0 372 246"
      className="mx-auto block w-full max-w-[480px]"
      role="img"
      aria-label="مصدر يطلق جسيمات ألفا نحو صفيحة ذهب رقيقة حولها شاشة: خمسة مسارات تنفذ مستقيمة، ومساران ينحرفان، ومسار واحد يرتدّ"
    >
      <defs>
        <marker id="ray" viewBox="0 0 8 8" refX="6.500" refY="4" markerWidth="6.500" markerHeight="6.500" orient="auto-start-reverse">
          <path d="M0 0L8 4L0 8Z" fill={COBALT} />
        </marker>
      </defs>
      <path d="M288 34A130 130 0 0 1 288 216" fill="none" stroke="var(--color-cobalt-300)" strokeWidth="7" strokeLinecap="round" />
      <g stroke={COBALT} strokeWidth="1.800" fill="none">
        {straight.map((y) => (
          <line key={y} x1="66" x2="316" y1={y} y2={y} markerEnd="url(#ray)" />
        ))}
        <path d="M66 95H192L288 48" markerEnd="url(#ray)" />
        <path d="M66 155H192L288 202" markerEnd="url(#ray)" />
        <path d="M66 85H188L104 42" markerEnd="url(#ray)" />
      </g>
      <rect x="189" y="56" width="6" height="138" rx="2" fill={YELLOW} stroke={INK} strokeWidth="1.500" />
      <rect x="8" y="76" width="54" height="88" rx="8" fill={INK} />
      <rect x="54" y="82" width="12" height="76" rx="2" fill="#fff" stroke={INK} strokeWidth="2" />
      <Txt x={68} y={190} size={15.5}>
        مصدر جسيمات ألفا
      </Txt>
      <Txt x={192} y={222} size={15.5}>
        صفيحة ذهب رقيقة
      </Txt>
      <Txt x={349} y={131} size={15.5}>
        شاشة
      </Txt>
    </svg>
  )
}

/* ------------------------------------------------------------- السويات */
function LevelsFigure() {
  const levels = [
    { name: 'K', n: 1, y: 158 },
    { name: 'L', n: 2, y: 92 },
    { name: 'M', n: 3, y: 48 },
  ]
  return (
    <svg
      viewBox="0 0 320 186"
      className="block w-full max-w-[340px]"
      role="img"
      aria-label="ثلاث سويات طاقة K وL وM من الأسفل إلى الأعلى، وسهم من إلكترون في السوية M إلى السوية L"
    >
      <defs>
        <marker id="jump" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0 0L8 4L0 8Z" fill={INK} />
        </marker>
      </defs>
      {levels.map((level) => (
        <g key={level.name}>
          <line x1="70" x2="238" y1={level.y} y2={level.y} stroke="var(--color-cobalt-700)" strokeWidth="2.5" />
          <Txt x={36} y={level.y + 6} size={16} weight={600} latin>
            {level.name}
          </Txt>
        </g>
      ))}
      <line x1="150" x2="150" y1="58" y2="80" stroke={INK} strokeWidth="2.2" markerEnd="url(#jump)" />
      <circle cx="150" cy="48" r="8" fill={COBALT} stroke="#fff" strokeWidth="2" />
      <circle cx="150" cy="92" r="7" fill="#fff" stroke={COBALT} strokeWidth="1.800" strokeDasharray="3 2.500" />
      <line x1="272" x2="272" y1="164" y2="36" stroke="var(--color-ink-3)" strokeWidth="1.800" markerEnd="url(#jump)" />
      <Txt x={276} y={22} size={14} fill="var(--color-ink-2)">
        الطاقة
      </Txt>
    </svg>
  )
}

/* ------------------------------------------------------------- المشاهد */
const SceneFrame = ({ label, children }: { label: string; children: ReactNode }) => (
  <svg viewBox="0 0 200 172" className="block w-full rounded-xl bg-cobalt-100" role="img" aria-label={label}>
    {children}
  </svg>
)
const Drop = ({ x, y, fill, s = 1 }: { x: number; y: number; fill: string; s?: number }) => (
  <path d={`M${x} ${y}c${4 * s} ${6 * s} ${5 * s} ${8 * s} ${5 * s} ${11 * s}a${5 * s} ${5 * s} 0 0 1 ${-10 * s} 0c0 ${-3 * s} ${s} ${-5 * s} ${5 * s} ${-11 * s}Z`} fill={fill} stroke={INK} strokeWidth="1.600" />
)
function ScenesFigure() {
  const foam = [
    [66, 72, 13], [84, 64, 15], [104, 62, 16], [124, 66, 14], [138, 74, 11], [58, 88, 9], [146, 92, 8], [56, 104, 6.5], [94, 76, 12], [114, 78, 12],
  ]
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <figure className="grid grid-cols-[42%_1fr] items-center gap-4 sm:block">
        <SceneFrame label="كأس تفيض منها رغوة بيضاء بعد سقوط قطرات من الليمون">
          <path d="M64 70L72 152H128L136 70Z" fill="#fff" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M67 104L71.500 150H128.500L133 104Z" fill="#dce8f6" />
          {[[82, 134], [96, 122], [110, 138], [118, 118], [90, 110]].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="4" fill="#fff" stroke={INK} strokeWidth="1.200" />
          ))}
          <g fill="#fff" stroke={INK} strokeWidth="1.800">
            {foam.map(([x, y, r]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
            ))}
          </g>
          <circle cx="100" cy="74" r="24" fill="#fff" />
          <path d="M64 70L72 152H128L136 70" fill="none" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <g transform="translate(136 6) rotate(24)">
            <path d="M0 18A24 18 0 0 0 48 18Z" fill="#ffd83d" stroke={INK} strokeWidth="2.200" strokeLinejoin="round" />
            <path d="M6 18H42" stroke="#fff6c9" strokeWidth="4" />
          </g>
          <Drop x={132} y={36} fill="#ffe57a" s={0.9} />
        </SceneFrame>
        <Caption>(1) قطرات ليمون على بيكربونات الصوديوم</Caption>
      </figure>
      <figure className="grid grid-cols-[42%_1fr] items-center gap-4 sm:block">
        <SceneFrame label="أنبوب يمرّر غازاً في وعاء سائله أبيض عكر">
          <path d="M84 34V74L54 142Q50 154 62 154H138Q150 154 146 142L116 74V34" fill="#fff" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M73 100L55.500 142Q52 152 62 152H138Q148 152 144.500 142L127 100Q114 105 100 100T73 100Z" fill="#c9d4e2" />
          {[[74, 128], [88, 142], [104, 134], [120, 144], [131, 130], [82, 114], [116, 118], [68, 144], [100, 148], [122, 108]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="3.200" fill="#fff" />
          ))}
          <path d="M6 24H96Q102 24 102 30V126" fill="none" stroke={INK} strokeWidth="8" />
          <path d="M6 24H96Q102 24 102 30V127" fill="none" stroke="#eaf1fa" strokeWidth="4" />
          {[[92, 122], [112, 124], [96, 110], [110, 108]].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill="none" stroke={INK} strokeWidth="1.500" />
          ))}
          <path d="M80 34H120" stroke={INK} strokeWidth="2.500" strokeLinecap="round" />
        </SceneFrame>
        <Caption>(2) غاز ثنائي أكسيد الكربون يمرّ في رائق الكلس</Caption>
      </figure>
      <figure className="grid grid-cols-[42%_1fr] items-center gap-4 sm:block">
        <SceneFrame label="ثوب أزرق داكن عليه بقع فاتحة تحت قطّارة">
          <path
            d="M72 48L38 66L48 94L62 88V156H138V88L152 94L162 66L128 48Q116 62 100 62T72 48Z"
            fill="var(--color-cobalt-700)"
            stroke={INK}
            strokeWidth="2.500"
            strokeLinejoin="round"
          />
          <g fill="#e3ecfb">
            <path d="M88 92C98 86 112 92 110 102S96 114 88 108S80 96 88 92Z" />
            <path d="M112 122C120 118 128 124 126 132S114 138 110 132S106 126 112 122Z" />
            <path d="M76 126C82 122 90 126 88 132S78 138 74 134S72 128 76 126Z" />
          </g>
          <path d="M94 4H106V18L102 30H98L94 18Z" fill="#fff" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <Drop x={100} y={36} fill="#f3f8ff" s={0.9} />
        </SceneFrame>
        <Caption>(3) قطرات ماء جافيل على ثوب ملوّن</Caption>
      </figure>
    </div>
  )
}

/* ------------------------------------------------------ تمثيل لويس للجزيئات
   كل صف أفقي من نقطتين بين الرمزين زوج مشترك واحد، كما في شكل الكتاب. */
type Side = 'top' | 'right' | 'bottom' | 'left'
function LewisPair({ symbol, shared, lone, label }: { symbol: string; shared: number; lone: Side[]; label: string }) {
  const half = symbol.length > 1 ? 23 : 15
  const cx = 110
  const cy = 60
  const offset = half + 17
  const dots: [number, number][] = []
  for (let r = 0; r < shared; r += 1) {
    const y = cy + (r - (shared - 1) / 2) * 13
    dots.push([cx - 5.5, y], [cx + 5.5, y])
  }
  const around = (x: number, side: Side) => {
    if (side === 'top') dots.push([x - 6, cy - 29], [x + 6, cy - 29])
    if (side === 'bottom') dots.push([x - 6, cy + 29], [x + 6, cy + 29])
    if (side === 'left') dots.push([x - half - 10, cy - 6], [x - half - 10, cy + 6])
    if (side === 'right') dots.push([x + half + 10, cy - 6], [x + half + 10, cy + 6])
  }
  const mirror: Record<Side, Side> = { left: 'right', right: 'left', top: 'top', bottom: 'bottom' }
  lone.forEach((side) => {
    around(cx - offset, side)
    around(cx + offset, mirror[side])
  })
  return (
    <svg viewBox="24 16 172 88" className="mx-auto block w-full max-w-[210px]" role="img" aria-label={label}>
      <Txt x={cx - offset} y={cy + 14} size={41} weight={400} serif>
        {symbol}
      </Txt>
      <Txt x={cx + offset} y={cy + 14} size={41} weight={400} serif>
        {symbol}
      </Txt>
      {dots.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="3.500" fill={INK} />
      ))}
    </svg>
  )
}
const MoleculesFigure = () => (
  <div className="grid grid-cols-2 gap-4">
    <figure>
      <LewisPair symbol="O" shared={2} lone={['left', 'bottom']} label="رمزا أكسجين بينهما أربع نقاط، وحول كل رمز أربع نقاط أخرى" />
      <Caption>الجزيء (1)</Caption>
    </figure>
    <figure>
      <LewisPair symbol="H" shared={1} lone={[]} label="رمزا هيدروجين بينهما نقطتان" />
      <Caption>الجزيء (2)</Caption>
    </figure>
  </div>
)

/** ذرّة وفق لويس بنقاط على الجهات الأربع */
export function LewisAtom({ symbol, dots, className }: { symbol: string; dots: LewisDots; className?: string }) {
  const spots: [number, number][] = []
  const put = (n: number, one: [number, number], two: [[number, number], [number, number]]) => {
    if (n === 1) spots.push(one)
    if (n === 2) spots.push(...two)
  }
  put(dots.top, [50, 16], [[43, 16], [57, 16]])
  put(dots.bottom, [50, 84], [[43, 84], [57, 84]])
  put(dots.left, [18, 50], [[18, 43], [18, 57]])
  put(dots.right, [82, 50], [[82, 43], [82, 57]])
  return (
    <svg viewBox="0 0 100 100" className={cn('block w-24', className)} role="img" aria-label={`رمز ${symbol} حوله ${spots.length} نقاط`}>
      <Txt x={50} y={65} size={43} weight={400} serif>
        {symbol}
      </Txt>
      {spots.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="4" fill={INK} />
      ))}
    </svg>
  )
}

/* ------------------------------------------------------- النماذج الجزيئية */
function Model({ center, fill, ink, angles, cy, label }: { center: string; fill: string; ink: string; angles: number[]; cy: number; label: string }) {
  const at = (deg: number) => [75 + 52 * Math.cos((deg * Math.PI) / 180), cy + 52 * Math.sin((deg * Math.PI) / 180)] as const
  return (
    <svg viewBox="0 0 150 142" className="mx-auto block w-full max-w-[160px]" role="img" aria-label={label}>
      {angles.map((a) => (
        <line key={a} x1="75" y1={cy} x2={at(a)[0]} y2={at(a)[1]} stroke="var(--color-ink-3)" strokeWidth="6" strokeLinecap="round" />
      ))}
      {angles.map((a) => (
        <g key={a}>
          <circle cx={at(a)[0]} cy={at(a)[1]} r="15" fill="#fff" stroke={INK} strokeWidth="2" />
          <Txt x={at(a)[0]} y={at(a)[1] + 6} size={17} serif weight={400}>
            H
          </Txt>
        </g>
      ))}
      <circle cx="75" cy={cy} r="23" fill={fill} stroke={INK} strokeWidth="2" />
      <Txt x={75} y={cy + 8} size={23} serif weight={400} fill={ink}>
        {center}
      </Txt>
    </svg>
  )
}
const ModelsFigure = () => (
  <div className="grid grid-cols-3 gap-2">
    <figure>
      <Model center="C" fill="#34435c" ink="#fff" angles={[45, 135, 225, 315]} cy={71} label="ذرّة C مرتبطة بأربع ذرّات H بأربعة خطوط" />
      <Caption>النموذج (1)</Caption>
    </figure>
    <figure>
      <Model center="N" fill={COBALT} ink="#fff" angles={[90, 210, 330]} cy={64} label="ذرّة N مرتبطة بثلاث ذرّات H بثلاثة خطوط" />
      <Caption>النموذج (2)</Caption>
    </figure>
    <figure>
      <Model center="O" fill={YELLOW} ink={INK} angles={[38, 142]} cy={52} label="ذرّة O مرتبطة بذرّتي H بخطّين" />
      <Caption>النموذج (3)</Caption>
    </figure>
  </div>
)

/* ------------------------------------------------------- شريط المغنزيوم */
function RibbonFigure() {
  return (
    <svg
      viewBox="0 0 420 250"
      className="block w-full rounded-2xl"
      role="img"
      aria-label="ملقط يمسك شريطاً معدنياً يشتعل طرفه بضوء أبيض ساطع فوق جفنة فيها رمل، مع دخان أبيض"
    >
      <defs>
        <radialGradient id="glare">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.300" stopColor="#fff" stopOpacity="0.850" />
          <stop offset="1" stopColor="#bcd4ff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="420" height="250" fill="var(--color-cobalt-950)" />
      <g fill="none" stroke="#fff" strokeLinecap="round" opacity="0.350" strokeWidth="6">
        <path d="M222 74C238 60 214 46 232 28S226 6 236 -6" />
        <path d="M196 70C182 54 204 40 190 22S196 4 188 -8" />
      </g>
      <circle cx="210" cy="128" r="104" fill="url(#glare)" />
      <path d="M207 74C214 86 204 96 210 112" fill="none" stroke="#aebdd2" strokeWidth="9" strokeLinecap="round" />
      <path d="M210 112C216 124 204 134 211 148" fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round" />
      <g stroke="#fff" strokeWidth="2.500" strokeLinecap="round">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
          const r = (a * Math.PI) / 180
          return <line key={a} x1={210 + 26 * Math.cos(r)} y1={128 + 26 * Math.sin(r)} x2={210 + 42 * Math.cos(r)} y2={128 + 42 * Math.sin(r)} />
        })}
      </g>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M0 34L120 52L203 76" stroke="#8da0bb" strokeWidth="8" />
        <path d="M0 72L126 78L212 70" stroke="#c3cfdf" strokeWidth="8" />
        <circle cx="122" cy="65" r="6" fill="var(--color-cobalt-950)" stroke="#fff" strokeWidth="2.500" />
      </g>
      <path d="M138 196H282C278 226 258 240 210 240S142 226 138 196Z" fill="#fff" />
      <path d="M150 196C170 186 190 190 210 187S252 190 270 196Z" fill="#e7cf98" />
    </svg>
  )
}

/* ---------------------------------------------------------------- الفهرس */
const ALL_LONE: Side[] = ['left', 'top', 'bottom']
const FIGURES: Record<FigureId, () => ReactNode> = {
  burner: BurnerFigure,
  particle: ParticleFigure,
  alpha: AlphaFigure,
  levels: LevelsFigure,
  scenes: ScenesFigure,
  molecules: MoleculesFigure,
  models: ModelsFigure,
  ribbon: RibbonFigure,
  'cl2-a': () => <LewisPair symbol="Cl" shared={2} lone={['left', 'bottom']} label="زوجان بين الرمزين، وزوجان آخران حول كل رمز" />,
  'cl2-b': () => <LewisPair symbol="Cl" shared={1} lone={[]} label="زوج واحد بين الرمزين، ولا نقاط أخرى" />,
  'cl2-c': () => <LewisPair symbol="Cl" shared={1} lone={ALL_LONE} label="زوج واحد بين الرمزين، وثلاثة أزواج أخرى حول كل رمز" />,
  'cl2-d': () => <LewisPair symbol="Cl" shared={3} lone={['left']} label="ثلاثة أزواج بين الرمزين، وزوج واحد آخر حول كل رمز" />,
}

export function Figure({ id }: { id: FigureId }) {
  const Drawing = FIGURES[id]
  return <Drawing />
}
