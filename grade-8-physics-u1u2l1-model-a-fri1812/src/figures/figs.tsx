import type { ReactNode } from 'react';
import { Arrow, COL, Dim, Dot, Line, Pt, Sci, Svg, Txt } from './kit';

export interface Fig {
  node: ReactNode;
  alt: string;
  legend?: { c?: string; n?: string; t: string }[];
  caption?: string;
}

// ---------- 1) كاشف كهربائي وساق مشحونة (Q1 ب) ----------
const Num = ({ x, y, n, tx, ty }: { x: number; y: number; n: string; tx: number; ty: number }) => (
  <g>
    <Line x1={x - 11} y1={y} x2={tx} y2={ty} c="grey" w={1.2} />
    <circle cx={x} cy={y} r={11} fill="#0f2a3a" />
    <text x={x} y={y + 4.5} textAnchor="middle" fontSize={13} fontWeight={700} fill="#fff" style={{ fontFamily: "'Manrope',sans-serif" }}>
      {n}
    </text>
  </g>
);

const q1b: Fig = {
  alt: 'كاشف كهربائي معتدل ورقتاه منطبقتان، وساق مشحونة بشحنة سالبة قريبة من قرصه دون أن تلمسه.',
  node: (
    <Svg vb="0 0 330 280" label="كاشف كهربائي وساق سالبة" maxW={380}>
      {/* الوعاء الزجاجي */}
      <rect x="150" y="118" width="100" height="140" rx="14" fill="#e0f2fe" fillOpacity="0.7" stroke={COL.grey} strokeWidth="3" />
      <rect x="184" y="108" width="32" height="12" rx="2" fill="#94a3b8" />
      {/* الساق الناقلة والقرص */}
      <line x1="200" y1="58" x2="200" y2="204" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="200" cy="52" rx="44" ry="8" fill="#cbd5e1" stroke="#334155" strokeWidth="2.5" />
      {/* الورقتان منطبقتان */}
      <line x1="198" y1="204" x2="198" y2="250" stroke={COL.amber} strokeWidth="3.2" strokeLinecap="round" />
      <line x1="202" y1="204" x2="202" y2="250" stroke={COL.amber} strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="200" cy="204" r="4" fill="#334155" />
      {/* الساق البلاستيكية المشحونة (لا تلامس القرص) */}
      <g transform="rotate(17 75 34)">
        <rect x="20" y="27" width="110" height="14" rx="7" fill="#e2e8f0" stroke={COL.grey} strokeWidth="2" />
        {[84, 98, 112].map((x) => (
          <text key={x} x={x} y={39} textAnchor="middle" fontSize="17" fontWeight="800" fill={COL.red}>
            −
          </text>
        ))}
      </g>
      {/* ترقيم الأجزاء */}
      <Num x={290} y={52} n="1" tx={246} ty={52} />
      <Num x={290} y={150} n="2" tx={203} ty={150} />
      <Num x={290} y={228} n="3" tx={205} ty={228} />
      <Num x={290} y={190} n="4" tx={252} ty={190} />
      <Num x={50} y={100} n="5" tx={58} ty={44} />
    </Svg>
  ),
  legend: [
    { n: '1', t: 'قرص ناقل' },
    { n: '2', t: 'ساق ناقلة' },
    { n: '3', t: 'ورقتان ناقلتان خفيفتان' },
    { n: '4', t: 'وعاء زجاجي عازل' },
    { n: '5', t: 'ساق بلاستيكية مشحونة بشحنة سالبة' },
  ],
};

// ---------- 2) رسم الطالب لمحصلة متعامدتين (Q2) ----------
const q2: Fig = (() => {
  const O = [75, 215], A = [210, 215], B = [75, 35], M = [210, 35];
  return {
    alt: 'مستطيل أضلاعه OA بطول 3 cm و OB بطول 4 cm على الترتيب لقوتين متعامدتين من النقطة O؛ سهم أحمر مرسوم من A إلى B.',
    node: (
      <Svg vb="0 0 290 262" label="رسم الطالب لمحصلة قوتين متعامدتين" maxW={340}>
        <Line x1={A[0]} y1={A[1]} x2={M[0]} y2={M[1]} dash="6 5" />
        <Line x1={B[0]} y1={B[1]} x2={M[0]} y2={M[1]} dash="6 5" />
        <Arrow x1={O[0]} y1={O[1]} x2={A[0]} y2={A[1]} c="blue" />
        <Arrow x1={O[0]} y1={O[1]} x2={B[0]} y2={B[1]} c="green" />
        <Arrow x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} c="red" w={3.6} />
        <Pt x={O[0]} y={O[1]} name="O" dx={-12} dy={16} />
        <Pt x={A[0]} y={A[1]} name="A" dx={8} dy={20} />
        <Pt x={B[0]} y={B[1]} name="B" dx={-12} dy={4} />
        <Pt x={M[0]} y={M[1]} name="M" dx={13} dy={4} />
        <Txt x={140} y={203} t="F" sub="1" c="blue" />
        <Txt x={89} y={125} t="F" sub="2" c="green" anchor="start" />
        <Txt x={142} y={248} t="OA = 3 cm" size={12} c="grey" italic={false} halo={false} />
        <Txt x={66} y={130} t="OB = 4 cm" size={12} c="grey" anchor="end" italic={false} halo={false} />
      </Svg>
    ),
    legend: [
      { c: COL.blue, t: 'القوة $F_1$' },
      { c: COL.green, t: 'القوة $F_2$' },
      { c: COL.red, t: 'السهم الذي رسمه الطالب على أنه المحصلة' },
    ],
    caption: 'مقياس الرسم: $1\\,\\mathrm{cm}\\leftrightarrow3\\,\\mathrm{N}$. الأطوال $OA$ و$OB$ مرسومة بنسبة $3:4$.',
  };
})();

// ---------- 3) ساق وقوتان متوازيتان بجهة واحدة (Q3) ----------
const q3: Fig = {
  alt: 'ساق أفقية AB طولها 1.2 m تؤثر عند A قوة شاقولية نحو الأسفل 150 N وعند B قوة شاقولية نحو الأسفل 250 N.',
  node: (
    <Svg vb="0 0 400 290" label="قوتان متوازيتان نحو الأسفل على ساق" maxW={440}>
      <rect x="40" y="134" width="320" height="12" rx="3" fill={COL.light} stroke={COL.grey} strokeWidth="1.8" />
      <Line x1={80} y1={100} x2={80} y2={134} dash="3 3" />
      <Line x1={320} y1={100} x2={320} y2={134} dash="3 3" />
      <Dim x1={80} x2={320} y={102} label="AB = 1.2 m" />
      <Arrow x1={80} y1={140} x2={80} y2={215} c="blue" />
      <Arrow x1={320} y1={140} x2={320} y2={265} c="green" />
      <Pt x={80} y={140} name="A" dx={-14} dy={-6} />
      <Pt x={320} y={140} name="B" dx={14} dy={-6} />
      <Txt x={92} y={192} t="F" sub="1" post=" = 150 N" c="blue" anchor="start" />
      <Txt x={308} y={232} t="F" sub="2" post=" = 250 N" c="green" anchor="end" />
    </Svg>
  ),
  legend: [],
  caption: 'الساق مهملة الكتلة؛ الأسهم مرسومة بنسبة الشدتين ($3:5$).',
};

// ---------- 4) شحنتان نقطيتان (Q4 أ) ----------
const Charge = ({ x, y, sign, col }: { x: number; y: number; sign: '+' | '−'; col: string }) => (
  <g>
    <circle cx={x} cy={y} r={24} fill={col} stroke="#0f2a3a" strokeWidth="2" />
    <text x={x} y={y + 9} textAnchor="middle" fontSize="30" fontWeight="800" fill="#fff">
      {sign}
    </text>
  </g>
);
const q4: Fig = {
  alt: 'شحنتان نقطيتان q1 موجبة و q2 سالبة يفصل بينهما البعد d = 0.3 m.',
  node: (
    <Svg vb="0 0 380 150" label="شحنتان نقطيتان والبعد بينهما" maxW={420}>
      <Line x1={70} y1={70} x2={310} y2={70} dash="2 5" />
      <Charge x={70} y={70} sign="+" col="#d1361f" />
      <Charge x={310} y={70} sign="−" col="#1d6fd8" />
      <Txt x={70} y={28} t="q" sub="1" size={18} />
      <Txt x={310} y={28} t="q" sub="2" size={18} />
      <Line x1={70} y1={98} x2={70} y2={118} />
      <Line x1={310} y1={98} x2={310} y2={118} />
      <Dim x1={70} x2={310} y={118} label="d = 0.3 m" />
    </Svg>
  ),
};

// ---------- 5) شبكة مربعات (Q5) ----------
const q5: Fig = (() => {
  const cell = 26, ox = 30, oy = 190, cols = 13, rows = 6;
  const P = (x: number, y: number) => [ox + x * cell, oy - y * cell];
  const O = P(0, 0), A = P(9, 0), B = P(3, 5);
  const gl = [];
  for (let i = 0; i <= cols; i++) gl.push(<line key={'v' + i} x1={ox + i * cell} y1={oy} x2={ox + i * cell} y2={oy - rows * cell} stroke="#dbe4ec" strokeWidth="1" />);
  for (let j = 0; j <= rows; j++) gl.push(<line key={'h' + j} x1={ox} y1={oy - j * cell} x2={ox + cols * cell} y2={oy - j * cell} stroke="#dbe4ec" strokeWidth="1" />);
  return {
    alt: 'شبكة مربعات؛ القوة F1 أفقية من O إلى A بطول 9 مربعات، والقوة F2 مائلة من O إلى B تنتقل 3 مربعات أفقياً و5 مربعات شاقولياً.',
    node: (
      <Svg vb="0 0 400 226" label="قوتان على شبكة مربعات" maxW={520}>
        <rect x={ox} y={oy - rows * cell} width={cols * cell} height={rows * cell} fill="#fff" />
        {gl}
        <Arrow x1={O[0]} y1={O[1]} x2={A[0]} y2={A[1]} c="blue" w={3.4} />
        <Arrow x1={O[0]} y1={O[1]} x2={B[0]} y2={B[1]} c="green" w={3.4} />
        <Pt x={O[0]} y={O[1]} name="O" dx={-11} dy={16} />
        <Pt x={A[0]} y={A[1]} name="A" dx={0} dy={20} />
        <Pt x={B[0]} y={B[1]} name="B" dx={-12} dy={-3} />
        <Txt x={148} y={178} t="F" sub="1" c="blue" />
        <Txt x={78} y={118} t="F" sub="2" c="green" />
      </Svg>
    ),
    legend: [
      { c: COL.blue, t: 'القوة $F_1$' },
      { c: COL.green, t: 'القوة $F_2$' },
    ],
    caption: 'مقياس الرسم: كل مربع يمثّل $2\\,\\mathrm{N}$.',
  };
})();

// ---------- 6) قوتان متوازيتان متعاكستان (Q6) ----------
const q6: Fig = {
  alt: 'ساق أفقية AB طولها 0.4 m، عند A قوة نحو الأعلى 60 N وعند B قوة نحو الأسفل 100 N.',
  node: (
    <Svg vb="0 0 420 332" label="قوتان متوازيتان متعاكستان على ساق" maxW={440}>
      <rect x="50" y="164" width="320" height="12" rx="3" fill={COL.light} stroke={COL.grey} strokeWidth="1.8" />
      <Line x1={100} y1={40} x2={100} y2={72} dash="3 3" />
      <Line x1={320} y1={40} x2={320} y2={160} dash="3 3" />
      <Dim x1={100} x2={320} y={42} label="AB = 0.4 m" />
      <Arrow x1={100} y1={170} x2={100} y2={80} c="blue" />
      <Arrow x1={320} y1={170} x2={320} y2={320} c="green" />
      <Pt x={100} y={170} name="A" dx={-14} dy={22} />
      <Pt x={320} y={170} name="B" dx={-14} dy={-2} />
      <Txt x={112} y={118} t="F" sub="1" post=" = 60 N" c="blue" anchor="start" />
      <Txt x={308} y={262} t="F" sub="2" post=" = 100 N" c="green" anchor="end" />
    </Svg>
  ),
  caption: 'الساق مهملة الكتلة؛ الأسهم مرسومة بنسبة الشدتين ($3:5$).',
};

// ---------- 7 أ) تحليل قوة شد الحقيبة (Q7 أ) ----------
const q7a: Fig = {
  alt: 'قوة مائلة F شدتها 50 N من O، مركبتها الأفقية Fx بشدة 30 N على المحور Ox ومركبتها الشاقولية Fy على المحور Oy، ومستطيل متقطع.',
  node: (
    <Svg vb="0 0 330 250" label="تحليل قوة إلى مركبتين متعامدتين" maxW={380}>
      <Arrow x1={50} y1={210} x2={310} y2={210} c="grey" w={1.8} />
      <Arrow x1={50} y1={210} x2={50} y2={18} c="grey" w={1.8} />
      <Txt x={312} y={229} t="x" size={14} c="grey" />
      <Txt x={36} y={26} t="y" size={14} c="grey" />
      <Line x1={170} y1={210} x2={170} y2={90} dash="6 5" />
      <Line x1={50} y1={90} x2={170} y2={90} dash="6 5" />
      <Arrow x1={50} y1={210} x2={170} y2={210} c="blue" w={3.4} />
      <Arrow x1={50} y1={210} x2={50} y2={90} c="green" w={3.4} />
      <Arrow x1={50} y1={210} x2={170} y2={90} c="red" w={3.8} />
      <Pt x={50} y={210} name="O" dx={-12} dy={18} />
      <Txt x={110} y={232} t="F" sub="x" post=" = 30 N" c="blue" />
      <Txt x={40} y={158} t="F" sub="y" c="green" anchor="end" />
      <Txt x={176} y={86} t="F" post=" = 50 N" c="red" anchor="start" />
    </Svg>
  ),
  legend: [],
  caption: 'الرسم تخطيطي غير مرسوم بمقياس؛ المعتمد هو القيم المكتوبة.',
};

// ---------- 7 ب) المستوي المائل الأملس (Q7 ب) ----------
const q7b: Fig = (() => {
  const G = [193, 120.4];
  return {
    alt: 'جسم على مستوٍ مائل أملس بزاوية α: الثقل w شاقولي نحو الأسفل، ردّ الفعل R عمودي على المستوي، والمركبتان F1 موازية للمستوي نحو الأسفل وF2 عمودية على المستوي نحو الداخل، يشكلان مستطيلاً قطره w.',
    node: (
      <Svg vb="0 0 400 256" label="تحليل الثقل على مستوٍ مائل أملس" maxW={460}>
        <polygon points="40,225 360,40 360,246 40,246" fill="#e2e8f0" />
        <line x1="40" y1="225" x2="360" y2="40" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
        <path d="M 82 225 A 42 42 0 0 0 76.4 204" fill="none" stroke={COL.grey} strokeWidth="2" />
        <Txt x={99} y={217} t="α" size={16} c="grey" />
        <g transform="translate(200 132.5) rotate(-30)">
          <rect x="-22" y="-28" width="44" height="28" rx="2" fill="#fde68a" stroke="#92400e" strokeWidth="2" />
        </g>
        <Line x1={149.7} y1={145.4} x2={193} y2={220.4} dash="5 4" />
        <Line x1={236.3} y1={195.4} x2={193} y2={220.4} dash="5 4" />
        <Arrow x1={G[0]} y1={G[1]} x2={193} y2={220.4} c="red" w={3.4} />
        <Arrow x1={G[0]} y1={G[1]} x2={149.7} y2={45.4} c="purple" w={3.2} />
        <Arrow x1={G[0]} y1={G[1]} x2={149.7} y2={145.4} c="blue" w={3.2} />
        <Arrow x1={G[0]} y1={G[1]} x2={236.3} y2={195.4} c="green" w={3.2} />
        <Dot x={G[0]} y={G[1]} r={3.5} />
        <Txt x={206} y={236} t="w" c="red" anchor="start" />
        <Txt x={140} y={52} t="R" c="purple" anchor="end" />
        <Txt x={138} y={153} t="F" sub="1" c="blue" anchor="end" />
        <Txt x={246} y={208} t="F" sub="2" c="green" anchor="start" />
      </Svg>
    ),
    legend: [
      { c: COL.red, t: 'قوة الثقل $\\vec{w}$' },
      { c: COL.purple, t: 'ردّ فعل المستوي $\\vec{R}$' },
      { c: COL.blue, t: 'المركبة $\\vec{F}_1$' },
      { c: COL.green, t: 'المركبة $\\vec{F}_2$' },
    ],
    caption: 'رسم توضيحي غير مرسوم بمقياس.',
  };
})();

// ---------- 8) ثلاث شحنات (Q8) ----------
const q8: Fig = {
  alt: 'ثلاث شحنات على مستقيم أفقي: A موجبة 3×10^-6 C، B سالبة 2×10^-6 C بعد A بمسافة 0.3 m، C موجبة 4×10^-6 C بعد B بمسافة 0.2 m.',
  node: (
    <Svg vb="0 0 390 196" label="ثلاث شحنات على مستقيم" maxW={450}>
      <Line x1={30} y1={78} x2={360} y2={78} dash="2 5" />
      <Charge x={60} y={78} sign="+" col="#d1361f" />
      <Charge x={210} y={78} sign="−" col="#1d6fd8" />
      <Charge x={310} y={78} sign="+" col="#d1361f" />
      <Txt x={60} y={32} t="A" size={18} />
      <Txt x={210} y={32} t="B" size={18} />
      <Txt x={310} y={32} t="C" size={18} />
      <Sci x={60} y={124} mant="3" exp="−6" unit="C" c="red" />
      <Sci x={210} y={124} mant="2" exp="−6" unit="C" c="blue" />
      <Sci x={310} y={124} mant="4" exp="−6" unit="C" c="red" />
      {[60, 210, 310].map((x) => (
        <Line key={x} x1={x} y1={136} x2={x} y2={158} />
      ))}
      <Dim x1={60} x2={210} y={160} label="0.3 m" />
      <Dim x1={210} x2={310} y={160} label="0.2 m" />
    </Svg>
  ),
  caption: 'المسافتان مرسومتان بنسبة $3:2$.',
};

// ---------- 9 أ) قوتان متعامدتان ومحاولة موازنة (Q9 أ) ----------
function ForceMini({ fp }: { fp?: number }) {
  const O = [110, 124];
  const tip = fp === undefined ? null : [O[0] + 85 * Math.cos((fp * Math.PI) / 180), O[1] - 85 * Math.sin((fp * Math.PI) / 180)];
  return (
    <Svg vb="0 0 230 232" label={fp === undefined ? 'قوتان متعامدتان' : 'خيار رسم للقوة الموازنة'} maxW={fp === undefined ? 300 : 210}>
      <Arrow x1={O[0]} y1={O[1]} x2={O[0] + 60} y2={O[1]} c="blue" w={3.2} />
      <Arrow x1={O[0]} y1={O[1]} x2={O[0]} y2={O[1] - 80} c="green" w={3.2} />
      {tip && <Arrow x1={O[0]} y1={O[1]} x2={tip[0]} y2={tip[1]} c="purple" w={3.2} dash="7 5" />}
      <Dot x={O[0]} y={O[1]} r={4} />
      <Txt x={O[0] - 10} y={O[1] + 17} t="O" size={14} />
      <Txt x={O[0] + 34} y={O[1] + 18} t="F" sub="1" c="blue" size={14} />
      <Txt x={O[0] + 8} y={O[1] - 84} t="F" sub="2" c="green" size={14} anchor="start" />
      {tip && <Txt x={tip[0] + (tip[0] > O[0] ? 8 : -8)} y={tip[1] + (tip[1] > O[1] ? 14 : -4)} t="F′" c="purple" size={15} anchor={tip[0] > O[0] ? 'start' : 'end'} />}
    </Svg>
  );
}
const q9a: Fig = {
  alt: 'قوتان متعامدتان من النقطة O: F1 أفقية نحو اليمين بشدة 6 N وF2 شاقولية نحو الأعلى بشدة 8 N، مرسومتان بمقياس واحد.',
  node: (
    <Svg vb="0 0 260 200" label="قوتان متعامدتان في النقطة O" maxW={300}>
      <Arrow x1={70} y1={150} x2={130} y2={150} c="blue" w={3.4} />
      <Arrow x1={70} y1={150} x2={70} y2={70} c="green" w={3.4} />
      <Dot x={70} y={150} r={4} />
      <Txt x={56} y={168} t="O" />
      <Txt x={102} y={170} t="F" sub="1" post=" = 6 N" c="blue" />
      <Txt x={80} y={112} t="F" sub="2" post=" = 8 N" c="green" anchor="start" />
    </Svg>
  ),
  caption: '$\\vec{F}_1$ و$\\vec{F}_2$ مرسومتان بمقياس رسم واحد.',
};
const optAngles: Record<string, number> = { A: 53.13, B: -53.13, C: 233.13, D: 126.87 };
const q9aOpts: Record<string, Fig> = Object.fromEntries(
  Object.entries(optAngles).map(([k, a]) => [`q9a-${k}`, { alt: `خيار ${k}: سهم متقطع أرجواني للقوة F′ مع القوتين F1 وF2`, node: <ForceMini fp={a} /> } as Fig]),
);

// ---------- 9 ب) حوامل ثلاث قوى (Q9 ب) ----------
const Panel = ({ ox, title, children }: { ox: number; title: string; children: ReactNode }) => (
  <g transform={`translate(${ox} 0)`}>
    <rect x="4" y="4" width="192" height="186" rx="10" fill="#fff" stroke={COL.light} strokeWidth="2" />
    {children}
    <Txt x={100} y={212} t={title} size={17} italic={false} halo={false} />
  </g>
);
const q9b: Fig = {
  alt: 'ثلاثة أشكال لحوامل ثلاث قوى: (I) تمر الحوامل بنقطة واحدة؛ (II) تتقاطع الحوامل مثنى مثنى في ثلاث نقاط مختلفة؛ (III) حاملان متوازيان وحامل ثالث يقطعهما.',
  node: (
    <Svg vb="0 0 600 224" label="حوامل ثلاث قوى في ثلاثة أشكال" maxW={640}>
      <Panel ox={0} title="I">
        <Line x1={60} y1={86} x2={100} y2={26} dash="6 4" c="grey" />
        <Line x1={140} y1={86} x2={100} y2={26} dash="6 4" c="grey" />
        <Line x1={100} y1={150} x2={100} y2={26} dash="6 4" c="grey" />
        <Dot x={100} y={26} r={3.6} c="grey" />
        <Arrow x1={60} y1={86} x2={80} y2={56} c="blue" />
        <Arrow x1={140} y1={86} x2={120} y2={56} c="green" />
        <Arrow x1={100} y1={150} x2={100} y2={184} c="red" />
        <Dot x={60} y={86} r={3.2} />
        <Dot x={140} y={86} r={3.2} />
        <Dot x={100} y={150} r={3.2} />
      </Panel>
      <Panel ox={200} title="II">
        <Line x1={14} y1={60} x2={188} y2={60} dash="6 4" c="grey" />
        <Line x1={26} y1={176} x2={140} y2={28} dash="6 4" c="grey" />
        <Line x1={24} y1={29} x2={170} y2={175} dash="6 4" c="grey" />
        <Arrow x1={176} y1={60} x2={142} y2={60} c="blue" />
        <Arrow x1={44} y1={152} x2={66} y2={124} c="green" />
        <Arrow x1={152} y1={157} x2={128} y2={133} c="red" />
      </Panel>
      <Panel ox={400} title="III">
        <Line x1={60} y1={16} x2={60} y2={170} dash="6 4" c="grey" />
        <Line x1={120} y1={16} x2={120} y2={170} dash="6 4" c="grey" />
        <Line x1={14} y1={88} x2={188} y2={88} dash="6 4" c="grey" />
        <Arrow x1={60} y1={158} x2={60} y2={118} c="blue" />
        <Arrow x1={120} y1={158} x2={120} y2={118} c="green" />
        <Arrow x1={176} y1={88} x2={146} y2={88} c="red" />
      </Panel>
    </Svg>
  ),
  caption: 'القوى الثلاث في كل شكل ملوّنة بالأزرق والأخضر والأحمر، والخطوط المتقطعة هي الحوامل الممتدة.',
};

// ---------- 10) ساق يحملها عاملان (Q10) ----------
const q10: Fig = {
  alt: 'ساق أفقية AB طولها 1.5 m يرفعها عاملان بقوتين شاقوليتين نحو الأعلى: 300 N عند A و200 N عند B.',
  node: (
    <Svg vb="0 0 420 250" label="ساق يرفعها عاملان" maxW={460}>
      <rect x="40" y="154" width="330" height="12" rx="3" fill={COL.light} stroke={COL.grey} strokeWidth="1.8" />
      <Arrow x1={70} y1={160} x2={70} y2={70} c="blue" />
      <Arrow x1={350} y1={160} x2={350} y2={100} c="green" />
      <Pt x={70} y={160} name="A" dx={-14} dy={26} />
      <Pt x={350} y={160} name="B" dx={14} dy={26} />
      <Txt x={82} y={112} t="F" sub="1" post=" = 300 N" c="blue" anchor="start" />
      <Txt x={338} y={132} t="F" sub="2" post=" = 200 N" c="green" anchor="end" />
      <Line x1={70} y1={186} x2={70} y2={214} dash="3 3" />
      <Line x1={350} y1={186} x2={350} y2={214} dash="3 3" />
      <Dim x1={70} x2={350} y={216} label="AB = 1.5 m" />
    </Svg>
  ),
  caption: 'الساق مهملة الكتلة، والحمل المعلّق في النقطة $C$ غير مرسوم.',
};

export const FIGS: Record<string, Fig> = { q1b, q2, q3, q4, q5, q6, q7a, q7b, q8, q9a, q9b, q10, ...q9aOpts };
