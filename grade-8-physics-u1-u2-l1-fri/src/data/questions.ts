/* =====================================================================
 * بيانات الاختبار — اختبار الفيزياء التفاعلي (الصف الثامن)
 * الوحدة الأولى (الدرس الأول: القوى المتلاقية، الدرس الثاني: القوى المتوازية)
 * والوحدة الثانية (الدرس الأول: الكهرباء الساكنة).
 *
 * عشرة أسئلة اختيار من متعدد (4 نظرية + 6 مسائل)، لكل سؤال أربعة خيارات
 * وإجابة صحيحة واحدة، و10 علامات لكل سؤال (المجموع 100 علامة).
 * الرياضيات تُكتب بين حاجزَي ⟦ ⟧ وتُرسم محلياً عبر KaTeX باتجاه LTR معزول.
 * لا تلميحات في البيانات؛ الحلول والتفسيرات تظهر بعد التسليم فقط.
 * ===================================================================== */

export type LessonId = 'u1l1' | 'u1l2' | 'u2l1'

export interface Lesson {
  id: LessonId
  unit: string
  title: string
  pages: string
}

export const LESSONS: Record<LessonId, Lesson> = {
  u1l1: {
    id: 'u1l1',
    unit: 'الوحدة الأولى — الحركة والقوى',
    title: 'الدرس الأول: القوى المتلاقية',
    pages: 'ص 55–62',
  },
  u1l2: {
    id: 'u1l2',
    unit: 'الوحدة الأولى — الحركة والقوى',
    title: 'الدرس الثاني: القوى المتوازية',
    pages: 'ص 63–70',
  },
  u2l1: {
    id: 'u2l1',
    unit: 'الوحدة الثانية — الكهرباء',
    title: 'الدرس الأول: الكهرباء الساكنة',
    pages: 'ص 73–86',
  },
}

export interface SolutionLine {
  /** وسم صغير بجانب سطر الحل (مثل: الشدة، الجداءان) */
  label?: string
  text: string
}

export interface QuestionFigure {
  svg: string
  caption: string
  aria: string
}

export interface Question {
  id: string
  lesson: LessonId
  kind: 'theory' | 'problem'
  prompt: string
  figure?: QuestionFigure
  options: [string, string, string, string]
  /** دليل الإجابة الصحيحة (0 = A … 3 = D) */
  key: 0 | 1 | 2 | 3
  marks: number
  solution: SolutionLine[]
}

export const LETTERS = ['A', 'B', 'C', 'D'] as const

/* رسم العارضة (السؤال 1): قوتان متوازيتان بجهة واحدة عند طرفي عارضة مهملة الكتلة */
const ROD_FIGURE: QuestionFigure = {
  aria: 'عارضة أفقية عند طرفيها A وB قوتان شاقوليتان نحو الأعلى F1 = 120 N وF2 = 80 N، وفي منتصفها وزن شاقولي نحو الأسفل w = 200 N',
  caption: 'قوتان متوازيتان بجهة واحدة عند طرفي العارضة.',
  svg: `<svg viewBox="0 0 640 300" role="img" aria-label="قوتان متوازيتان نحو الأعلى عند طرفي عارضة أفقية، ومحصلة وزن نحو الأسفل عند منتصفها">
  <defs>
    <marker id="fri-ah-b" markerWidth="10" markerHeight="10" refX="5" refY="4" orient="auto" markerUnits="userSpaceOnUse">
      <path d="M0,0 L10,4 L0,8 Z" fill="#2e5f8f"/>
    </marker>
    <marker id="fri-ah-g" markerWidth="12" markerHeight="12" refX="6" refY="5" orient="auto" markerUnits="userSpaceOnUse">
      <path d="M0,0 L12,5 L0,10 Z" fill="#8b939c"/>
    </marker>
  </defs>
  <rect x="120" y="142" width="400" height="14" rx="7" fill="#dfe7f2" stroke="#9fb4cf" stroke-width="1.4"/>
  <line x1="150" y1="140" x2="150" y2="72" stroke="#2e5f8f" stroke-width="5" marker-end="url(#fri-ah-b)"/>
  <line x1="490" y1="140" x2="490" y2="72" stroke="#2e5f8f" stroke-width="5" marker-end="url(#fri-ah-b)"/>
  <line x1="320" y1="158" x2="320" y2="216" stroke="#8b939c" stroke-width="5" marker-end="url(#fri-ah-g)"/>
  <circle cx="150" cy="149" r="6" fill="#20344c"/>
  <circle cx="320" cy="149" r="6" fill="#20344c"/>
  <circle cx="490" cy="149" r="6" fill="#20344c"/>
  <text x="150" y="52" text-anchor="middle" font-size="19" font-style="italic" fill="#2e5f8f">F<tspan baseline-shift="sub" font-size="13">1</tspan></text>
  <text x="490" y="52" text-anchor="middle" font-size="19" font-style="italic" fill="#2e5f8f">F<tspan baseline-shift="sub" font-size="13">2</tspan></text>
  <text x="338" y="205" text-anchor="start" font-size="17" font-style="italic" fill="#8b939c">w</text>
  <text x="118" y="185" text-anchor="middle" font-size="17" font-style="italic" fill="#20344c">F<tspan baseline-shift="sub" font-size="12">1</tspan><tspan font-style="normal"> = 120 N</tspan></text>
  <text x="522" y="185" text-anchor="middle" font-size="17" font-style="italic" fill="#20344c">F<tspan baseline-shift="sub" font-size="12">2</tspan><tspan font-style="normal"> = 80 N</tspan></text>
  <text x="392" y="212" text-anchor="start" font-size="17" font-style="italic" fill="#20344c">w<tspan font-style="normal"> = 200 N</tspan></text>
  <text x="150" y="252" text-anchor="middle" font-size="18" fill="#20344c">A</text>
  <text x="320" y="252" text-anchor="middle" font-size="18" fill="#20344c">G</text>
  <text x="490" y="252" text-anchor="middle" font-size="18" fill="#20344c">B</text>
  <text x="320" y="282" text-anchor="middle" font-size="17" font-style="italic" fill="#20344c">AB<tspan font-style="normal"> = 2 m</tspan></text>
</svg>`,
}

export const QUESTIONS: Question[] = [
  {
    id: 'q1',
    lesson: 'u1l2',
    kind: 'problem',
    prompt:
      'عارضة أفقية مهملة الكتلة طولها ⟦2\\ \\text{m}⟧ معلّقة من طرفيها ⟦A⟧ و⟦B⟧. تؤثر في ⟦A⟧ قوة شاقولية نحو الأعلى شدتها ⟦120\\ \\text{N}⟧، وفي ⟦B⟧ قوة شاقولية نحو الأعلى شدتها ⟦80\\ \\text{N}⟧. أين تقع نقطة تأثير محصلة هاتين القوتين، وعلى أي بُعد من نقطة التأثير عند ⟦A⟧؟',
    figure: ROD_FIGURE,
    options: [
      '⟦d_{1}=1\\ \\text{m}⟧',
      '⟦d_{1}=0.8\\ \\text{m}⟧',
      '⟦d_{1}=1.2\\ \\text{m}⟧',
      '⟦d_{1}=0.67\\ \\text{m}⟧',
    ],
    key: 1,
    marks: 10,
    solution: [
      { text: '⟦F_{1}\\,d_{1}=F_{2}\\,d_{2}\\ ,\\ \\ d_{1}+d_{2}=d⟧' },
      {
        text: 'الجهتان واحدة، فالمحصلة بجهتهما وبشدتها مجموعهما، ونقطة تأثيرها على القطعة ⟦AB⟧ وأقرب إلى القوة الأكبر، وتحقق تساوي الجداءين.',
      },
      { label: 'الشدة', text: '⟦F=F_{1}+F_{2}=120+80=200\\ \\text{N}⟧' },
      {
        label: 'الجداءان',
        text: '⟦120\\,d_{1}=80\\,d_{2}⟧ مع ⟦d_{1}+d_{2}=2\\ \\text{m}⟧ ومنها ⟦2.5\\,d_{1}=2\\ \\text{m}⟧ أي ⟦d_{1}=0.8\\ \\text{m}⟧',
      },
    ],
  },
  {
    id: 'q2',
    lesson: 'u1l1',
    kind: 'theory',
    prompt: 'أي وصف يعرّف القوى المتلاقية بدقة؟',
    options: [
      'قوى يكون مجموعها دائماً صفراً.',
      'قوى تؤثر كلها على حامل واحد فقط.',
      'قوى تلتقي حواملها عند نقطة مشتركة.',
      'قوى متساوية الشدة وفي الاتجاه نفسه.',
    ],
    key: 2,
    marks: 10,
    solution: [
      {
        text: 'القوى المتلاقية: قوى تلتقي حواملها (أو امتدادات حواملها) عند نقطة مشتركة، وقد تختلف شدّها وجهاتها ومواضع تأثيرها.',
      },
    ],
  },
  {
    id: 'q3',
    lesson: 'u2l1',
    kind: 'problem',
    prompt:
      'شحنتان نقطيتان ⟦q_{1}=10\\ \\mu\\text{C}⟧ و⟦q_{2}=20\\ \\mu\\text{C}⟧ تفصل بينهما مسافة ⟦d=1\\ \\text{m}⟧ في الخلاء. احسب شدة قوة كولوم المتبادلة، علماً أن ⟦K=9\\times10^{9}\\ \\text{N·m²/C²}⟧.',
    options: [
      '⟦0.18\\ \\text{N}⟧',
      '⟦18\\ \\text{N}⟧',
      '⟦1.08\\ \\text{N}⟧',
      '⟦1.8\\ \\text{N}⟧',
    ],
    key: 3,
    marks: 10,
    solution: [
      { text: '⟦F=K\\dfrac{q_{1}q_{2}}{d^{2}}⟧' },
      {
        label: 'التحويل',
        text: '⟦q_{1}=10\\ \\mu\\text{C}=10\\times10^{-6}\\ \\text{C}⟧ و⟦q_{2}=20\\times10^{-6}\\ \\text{C}⟧',
      },
      {
        label: 'الحساب',
        text: '⟦F=9\\times10^{9}\\times\\dfrac{10\\times10^{-6}\\times20\\times10^{-6}}{1^{2}}=1.8\\ \\text{N}⟧',
      },
    ],
  },
  {
    id: 'q4',
    lesson: 'u1l2',
    kind: 'theory',
    prompt: 'أي وصف يعرّف القوى المتوازية بدقة؟',
    options: [
      'قوى تكون حواملها مستقيمات متوازية.',
      'قوى متساوية الشدة دائماً.',
      'قوى محصلتها صفر دائماً.',
      'قوى تلتقي حواملها في نقطة واحدة.',
    ],
    key: 0,
    marks: 10,
    solution: [
      {
        text: 'القوى المتوازية: قوى تكون حواملها مستقيمات متوازية، وقد تكون بجهة واحدة أو بجهتين متعاكستين، وقد تختلف شدّها.',
      },
    ],
  },
  {
    id: 'q5',
    lesson: 'u1l1',
    kind: 'problem',
    prompt: 'قوتان متعامدتان تؤثران في نقطة واحدة، شدتاهما ⟦5\\ \\text{N}⟧ و⟦12\\ \\text{N}⟧. ما مقدار محصلتهما؟',
    options: ['⟦17\\ \\text{N}⟧', '⟦7\\ \\text{N}⟧', '⟦13\\ \\text{N}⟧', '⟦60\\ \\text{N}⟧'],
    key: 2,
    marks: 10,
    solution: [
      { text: '⟦F=\\sqrt{F_{1}^{2}+F_{2}^{2}}⟧ (علاقة فيثاغورث للقوتين المتعامدتين)' },
      { label: 'الحساب', text: '⟦F=\\sqrt{5^{2}+12^{2}}=\\sqrt{25+144}=\\sqrt{169}=13\\ \\text{N}⟧' },
    ],
  },
  {
    id: 'q6',
    lesson: 'u2l1',
    kind: 'theory',
    prompt: 'ما وظيفة الكاشف الكهربائي الأساسية؟',
    options: [
      'قياس قيمة الشحنة بالكولوم بدقة.',
      'معرفة ما إذا كان الجسم مشحوناً أم لا.',
      'توليد الشحنات الكهربائية من العدم.',
      'تخزين التيار الكهربائي.',
    ],
    key: 1,
    marks: 10,
    solution: [
      {
        text: 'الكاشف الكهربائي يكشف عن وجود الشحنة على الجسم (مشحون أم معتدل) بانفراج ورقتيه، ولا يقيس قيمة الشحنة بالكولوم.',
      },
    ],
  },
  {
    id: 'q7',
    lesson: 'u1l2',
    kind: 'problem',
    prompt:
      'قوة شاقولية شدتها ⟦90\\ \\text{N}⟧ تؤثر عند النقطة ⟦A⟧ وتعاكسها قوة شدتها ⟦30\\ \\text{N}⟧ عند النقطة ⟦B⟧، والمسافة ⟦AB=60\\ \\text{cm}⟧. على أي بُعد من نقطة تأثير القوة ⟦30\\ \\text{N}⟧ يقع حامل المحصلة؟',
    options: [
      '⟦30\\ \\text{cm}⟧',
      '⟦45\\ \\text{cm}⟧',
      '⟦20\\ \\text{cm}⟧',
      '⟦90\\ \\text{cm}⟧',
    ],
    key: 3,
    marks: 10,
    solution: [
      {
        text: 'لقوتين متوازيتين متعاكستين: المحصلة خارج القطعة من جهة القوة الأكبر، وشدتها الفرق، ويحقق موضعها تساوي الجداءين ⟦F_{1}\\,d_{1}=F_{2}\\,d_{2}⟧',
      },
      { label: 'الشدة', text: '⟦F=90-30=60\\ \\text{N}⟧ بجهة القوة الأكبر.' },
      {
        label: 'الموضع',
        text: '⟦90\\,d_{A}=30\\,d_{B}⟧ مع ⟦d_{B}=d_{A}+60\\ \\text{cm}⟧ ومنها ⟦d_{A}=30\\ \\text{cm}⟧ إذن ⟦d_{B}=90\\ \\text{cm}⟧',
      },
    ],
  },
  {
    id: 'q8',
    lesson: 'u1l1',
    kind: 'theory',
    prompt:
      'جمع طالب شدتي قوتين بينهما زاوية غير صفرية جمعاً مباشراً فكتب ⟦6+8=14\\ \\text{N}⟧. أين الخطأ في عمله؟',
    options: [
      'لا يجوز استعمال وحدة النيوتن.',
      'الجمع المباشر صحيح لأي زاوية.',
      'أهمل الزاوية؛ القوة متجهة ولا تُجمع المقادير خطياً إلا عند اتفاق الجهة.',
      'يجب دائماً طرح الشدتين.',
    ],
    key: 2,
    marks: 10,
    solution: [
      {
        text: 'القوة كمية متجهة؛ تجمع القوتين جمعاً مباشراً (خطياً) لا يصح إلا إذا كانتا بجهة واحدة على حامل واحد، وإلا حُسبت المحصلة بقاعدة متوازي الأضلاع (وبالزاوية بين الحاملين).',
      },
    ],
  },
  {
    id: 'q9',
    lesson: 'u2l1',
    kind: 'problem',
    prompt:
      'شحنتان متساويتان ⟦5\\ \\mu\\text{C}⟧ لكل منهما تفصل بينهما مسافة ⟦0.5\\ \\text{m}⟧ في الخلاء. احسب شدة القوة المتبادلة، علماً أن ⟦K=9\\times10^{9}\\ \\text{N·m²/C²}⟧.',
    options: ['⟦0.9\\ \\text{N}⟧', '⟦9\\ \\text{N}⟧', '⟦0.09\\ \\text{N}⟧', '⟦1.8\\ \\text{N}⟧'],
    key: 0,
    marks: 10,
    solution: [
      { label: 'التحويل', text: '⟦q=5\\ \\mu\\text{C}=5\\times10^{-6}\\ \\text{C}⟧' },
      {
        label: 'الحساب',
        text: '⟦F=9\\times10^{9}\\times\\dfrac{(5\\times10^{-6})^{2}}{(0.5)^{2}}=9\\times10^{9}\\times\\dfrac{25\\times10^{-12}}{0.25}=0.9\\ \\text{N}⟧',
      },
    ],
  },
  {
    id: 'q10',
    lesson: 'u1l1',
    kind: 'problem',
    prompt:
      'في حل بياني لمحصلة قوتين متلاقيتين، كان طول قطر متوازي الأضلاع ⟦8\\ \\text{cm}⟧ ومقياس الرسم ⟦1\\ \\text{cm}=5\\ \\text{N}⟧. ما مقدار المحصلة؟',
    options: ['⟦13\\ \\text{N}⟧', '⟦40\\ \\text{N}⟧', '⟦80\\ \\text{N}⟧', '⟦3\\ \\text{N}⟧'],
    key: 1,
    marks: 10,
    solution: [
      { text: 'مقدار المحصلة = طول القطر على الورقة مضروباً في قيمة مقياس الرسم.' },
      { label: 'الحساب', text: '⟦F=8\\ \\text{cm}\\times5\\ \\text{N/cm}=40\\ \\text{N}⟧' },
    ],
  },
]

export const QUESTION_COUNT = QUESTIONS.length
export const MARK_PER_QUESTION = 10
export const TOTAL_MARKS = QUESTIONS.reduce((sum, q) => sum + q.marks, 0)
export const THEORY_COUNT = QUESTIONS.filter((q) => q.kind === 'theory').length
export const PROBLEM_COUNT = QUESTIONS.filter((q) => q.kind === 'problem').length

/**
 * مجموع علامات كل درس. لا توجد أسئلة مشتركة بين الدروس في هذا الاختبار،
 * لذا مجموع علامات الدروس يساوي المجموع الكلي دون أي ازدواجية.
 */
export function lessonTotals(): { lesson: Lesson; awardedMax: number; questions: string[] }[] {
  return (Object.keys(LESSONS) as LessonId[]).map((id) => {
    const qs = QUESTIONS.filter((q) => q.lesson === id)
    return {
      lesson: LESSONS[id],
      awardedMax: qs.reduce((sum, q) => sum + q.marks, 0),
      questions: qs.map((q) => q.id),
    }
  })
}
