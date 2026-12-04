/* =========================================================================
 * بيانات اختبار الفيزياء التفاعلي — الصف الثامن — الوحدة الأولى: الحركة والقوى
 * الدرس الأول: القوى المتلاقية وتحليل القوة (ص 55–62)
 * الدرس الثاني: القوى المتوازية (ص 63–70)
 * منقولة بدقة من 8th-Phy-U1/index.html مع توثيق التصحيحات اللغوية وإزالة
 * تلميحات الصواب/الخطأ المسرَّبة في فروع السؤال 3.
 * ========================================================================= */

export type DiagramId = 'q1' | 'q2' | 'q4' | 'q5' | 'q8'
export type LessonCode = 0 | 1 | 2 // 0 = الدرسان معاً (مشترك)
export type McqCode = 'A' | 'B' | 'C' | 'D'
export type TfCode = 'T' | 'F'

export interface LessonMeta {
  n: 1 | 2
  ordinal: string
  title: string
  pages: string
  summary: string
}

export interface McqOption {
  c: McqCode
  t: string
}

export interface BasePart {
  id: string
  marks: number
  text: string
  solution: string[]
  manual?: boolean
  child?: string
  childOf?: string
}

export interface McqPart extends BasePart {
  type: 'mcq'
  options: McqOption[]
  answer: McqCode
}

export interface TfPart extends BasePart {
  type: 'tf'
  answer: TfCode
}

export interface NumPart extends BasePart {
  type: 'num'
  answer: number
  unit: string
  tol: number
}

export interface SelectPart extends BasePart {
  type: 'select'
  options: readonly string[]
  answer: number
}

export interface TextPart extends BasePart {
  type: 'text'
  manual: true
  rubric: string[]
  model: string
}

export type ExamPart = McqPart | TfPart | NumPart | SelectPart | TextPart

export interface ExamQuestion {
  id: string
  n: number
  lesson: LessonCode
  lessons: (1 | 2)[]
  skill: string
  topic: string
  pages: string
  refs: string[]
  diagram: DiagramId | null
  intro: string
  parts: ExamPart[]
}

export const LETTERS = ['أ', 'ب', 'ج', 'د', 'هـ', 'و', 'ز', 'ح', 'ط', 'ي', 'ك', 'ل'] as const

export const EXAM_META = {
  ministry: 'الجمهورية العربية السورية — منهاج الصف الثامن الأساسي',
  heading: 'الفيزياء — الوحدة الأولى: الحركة والقوى',
  badge: 'اختبار الدرس الأول والثاني',
  titleMain: 'القوى المتلاقية وتحليل القوة',
  titleSecond: 'القوى المتوازية',
  subtitle:
    'اختبار محوسب يقيس فهمك لمفاهيم المحصلة والتحليل والقوى المتوازية، بأسئلة متفرعة متعددة الأنماط: اختيار من متعدد، وصواب وخطأ مع التصحيح، ومطابقة، وقراءة رسوم، ومسائل حسابية متعددة الخطوات، وتعليل علمي.',
  durationMin: 45,
  author: 'المهندس سومر شاهين',
  phone: '0930215022',
  whatsapp: 'https://wa.me/963930215022',
  lessons: [
    {
      n: 1,
      ordinal: 'الدرس الأول',
      title: 'القوى المتلاقية وتحليل القوة',
      pages: '55–62',
      summary:
        'القوة كمية متجهة، محصلة قوتين متلاقيتين، قاعدة متوازي الأضلاع، علاقة فيثاغورس، تحليل القوة إلى مركبتين متعامدتين.',
    },
    {
      n: 2,
      ordinal: 'الدرس الثاني',
      title: 'القوى المتوازية',
      pages: '63–70',
      summary:
        'محصلة قوتين متوازيتين بجهة واحدة وبجهتين متعاكستين، شدة المحصلة وجهتها وحاملها ونقطة تأثيرها، العلاقة ⟦F_{1}\\times d_{1}=F_{2}\\times d_{2}⟧.',
    },
  ] as readonly LessonMeta[],
} as const

export const MATCH_DEFS = [
  'قوة وحيدة يُحدث تأثيرها الأثر نفسه الذي تحدثه القوى مجتمعة',
  'قوى تتقاطع حواملها في نقطة واحدة',
  'المستقيم غير المحدود الذي يعمل سهم القوة على استقامته',
  'قوى حواملها مستقيمات متوازية لا تتقاطع',
] as const

/**
 * تصحيح لغوي موثّق (السؤال 9): كانت الكلمتان «متعامدتين» و«متوازيتين» مؤنثتين رغم أن
 * المنعوت في (9د) هو «محورين» (مذكر مثنى). صُحّحتا إلى «متعامدين» و«متوازيين»
 * لتطابق التذكير مع الإبقاء على عدم كشف الإجابة من الجنس النحوي.
 */
export const FILL_BANK = ['متلاقية', 'فرق', 'الأكبر', 'متعامدين', 'متوازيين'] as const

export const QUESTIONS: readonly ExamQuestion[] = [
  /* ---------- Q1 — Lesson 2 : same-sense parallel forces (multi-step) ---------- */
  {
    id: 'q1',
    n: 1,
    lesson: 2,
    lessons: [2],
    skill: 'مسألة حسابية متعددة الخطوات + قراءة رسم',
    topic: 'القوى المتوازية — جهة واحدة',
    pages: '64–67',
    refs: [
      'lesson-2.html — الدرس الثاني، ص 64–67',
      'src/lesson-2-content.js — علاقتا الجمع والجداء',
      'src/lesson-2-physics.js — sameSenseParallelResultant / BOOK_EXAMPLE_SAME (مثال الكتاب ص 66–67)',
    ],
    diagram: 'q1',
    intro:
      'يؤثر في قضيب خشبي أفقي قوتان متوازيتان بجهة واحدة (شاقوليتان نحو الأعلى كما في الرسم): ⟦F_{1}=20\\,\\mathrm{N}⟧ في النقطة ⟦\\mathrm{A}⟧، و⟦F_{2}=30\\,\\mathrm{N}⟧ في النقطة ⟦\\mathrm{B}⟧، والمسافة ⟦\\mathrm{AB}=50\\,\\mathrm{cm}⟧. أريد استبدالهما بمحصلة واحدة ⟦F⟧ تؤثر في النقطة ⟦\\mathrm{C}⟧.',
    parts: [
      {
        id: 'q1a',
        type: 'mcq',
        marks: 1,
        text: 'شدة المحصلة ⟦F⟧ تساوي:',
        options: [
          { c: 'A', t: '⟦10\\,\\mathrm{N}⟧' },
          { c: 'B', t: '⟦50\\,\\mathrm{N}⟧' },
          { c: 'C', t: '⟦25\\,\\mathrm{N}⟧' },
          { c: 'D', t: '⟦600\\,\\mathrm{N}⟧' },
        ],
        answer: 'B',
        solution: [
          'القوتان متوازيتان بجهة واحدة، فتُجمع شدتاهما: ⟦F=F_{1}+F_{2}⟧.',
          '⟦F=20+30=50\\,\\mathrm{N}⟧ — الوحدة نيوتن لأن الشدتين بالنيوتن.',
        ],
      },
      {
        id: 'q1b',
        type: 'mcq',
        marks: 1,
        text: 'جهة المحصلة ⟦F⟧ تكون:',
        options: [
          { c: 'A', t: 'بجهة ⟦F_{1}⟧ فقط' },
          { c: 'B', t: 'بجهة ⟦F_{2}⟧ فقط' },
          { c: 'C', t: 'بجهة القوتين معاً (نحو الأعلى)' },
          { c: 'D', t: 'عمودية على حامل القوتين' },
        ],
        answer: 'C',
        /* تصحيح إملائي: «ل حامليهما» → «لحامليهما» */
        solution: [
          'في القوى المتوازية ذات الجهة الواحدة تكون جهة المحصلة هي جهة القوتين، وحاملها موازٍ لحامليهما.',
        ],
      },
      {
        id: 'q1c',
        type: 'mcq',
        marks: 1,
        /* تصحيح لغوي: «عنه» → «عنها» (تعود على نقطة التأثير C المؤنثة) */
        text: 'لتحديد موضع نقطة التأثير ⟦\\mathrm{C}⟧ نستخدم العلاقة (حيث ⟦d_{1}⟧ بُعد ⟦F_{1}⟧ عن ⟦\\mathrm{C}⟧ و⟦d_{2}⟧ بُعد ⟦F_{2}⟧ عنها):',
        options: [
          { c: 'A', t: '⟦F_{1}\\times d_{2}=F_{2}\\times d_{1}⟧' },
          { c: 'B', t: '⟦F_{1}\\times d_{1}=F_{2}\\times d_{2}⟧' },
          { c: 'C', t: '⟦F_{1}+d_{1}=F_{2}+d_{2}⟧' },
          { c: 'D', t: '⟦d_{1}\\times d_{2}=F_{1}\\times F_{2}⟧' },
        ],
        answer: 'B',
        solution: [
          'العلاقة المقررة في الدرس: جداء شدة كل قوة في بُعدها عن نقطة تأثير المحصلة متساوٍ: ⟦F_{1}\\times d_{1}=F_{2}\\times d_{2}⟧.',
          'وهي علاقة عكسية بين الشدة والبُعد: القوة الأكبر يكون بُعدها أصغر.',
        ],
      },
      {
        id: 'q1d',
        type: 'mcq',
        marks: 1,
        text: 'بما أن ⟦\\mathrm{C}⟧ تقع بين ⟦\\mathrm{A}⟧ و⟦\\mathrm{B}⟧ فإن ⟦d_{2}=50-d_{1}⟧ (بالسنتيمتر). التعويض الصحيح في العلاقة هو:',
        options: [
          { c: 'A', t: '⟦20\\times d_{1}=30\\times(50-d_{1})⟧' },
          { c: 'B', t: '⟦30\\times d_{1}=20\\times(50-d_{1})⟧' },
          { c: 'C', t: '⟦20\\times d_{1}=30\\times d_{1}⟧' },
          { c: 'D', t: '⟦(20+30)\\times d_{1}=50⟧' },
        ],
        answer: 'A',
        /* تصحيح لغوي: «بُعده» → «بُعدها» (تعود على القوة المؤنثة) */
        solution: [
          'نعوض ⟦F_{1}=20⟧ مع بُعدها ⟦d_{1}⟧، و⟦F_{2}=30⟧ مع بُعدها ⟦d_{2}=50-d_{1}⟧:',
          '⟦20\\times d_{1}=30\\times(50-d_{1})⟧ — كل قوة تُضرب في بُعدها هي، لا في بُعد القوة الأخرى.',
        ],
      },
      {
        id: 'q1e',
        type: 'num',
        marks: 1,
        answer: 30,
        unit: '\\mathrm{cm}',
        tol: 0.01,
        text: 'احسب المسافة ⟦d_{1}⟧ بين ⟦\\mathrm{A}⟧ ونقطة تأثير المحصلة ⟦\\mathrm{C}⟧:',
        solution: [
          '⟦20\\,d_{1}=1500-30\\,d_{1}⟧ ⟸ نقل الحدود.',
          '⟦50\\,d_{1}=1500⟧ ⟸ ⟦d_{1}=\\dfrac{1500}{50}=30\\,\\mathrm{cm}⟧.',
          'ومنه ⟦d_{2}=50-30=20\\,\\mathrm{cm}⟧.',
          'التحقق: ⟦20\\times30=600⟧ و⟦30\\times20=600⟧ — الجداءان متساويان ✓، والوحدة cm للمسافة.',
        ],
      },
      {
        id: 'q1f',
        type: 'tf',
        marks: 1,
        answer: 'T',
        text: '«تقع نقطة تأثير المحصلة ⟦\\mathrm{C}⟧ بين ⟦\\mathrm{A}⟧ و⟦\\mathrm{B}⟧، وتكون أقرب إلى القوة الأكبر ⟦F_{2}⟧.»',
        solution: [
          'صحيح: في الجهة الواحدة تقع ⟦\\mathrm{C}⟧ على القطعة ⟦\\mathrm{AB}⟧، وبما أن ⟦d_{2}=20\\,\\mathrm{cm}<d_{1}=30\\,\\mathrm{cm}⟧ فهي أقرب إلى ⟦F_{2}=30\\,\\mathrm{N}⟧ (الأكبر).',
        ],
      },
    ],
  },
  /* ---------- Q2 — Lesson 1 : perpendicular concurrent forces (diagram) ---------- */
  {
    id: 'q2',
    n: 2,
    lesson: 1,
    lessons: [1],
    skill: 'قراءة رسم + تطبيق علاقة فيثاغورس',
    topic: 'القوى المتلاقية — حالة التعامد',
    pages: '57–59',
    refs: [
      'lesson-1.html — الدرس الأول، ص 57–59',
      'src/lesson-content.js — pythagoreanFormula ومثال ص 59 (60 N و 80 N ⟶ 100 N)',
      'src/simulation-logic.js — محاكاة ص 59 (المحصلة المتعامدة)',
    ],
    diagram: 'q2',
    intro:
      'تؤثر في حلقة عند النقطة ⟦\\mathrm{O}⟧ قوتان متلاقيتان: ⟦F_{1}=6\\,\\mathrm{N}⟧ أفقياً نحو اليمين، و⟦F_{2}=8\\,\\mathrm{N}⟧ شاقولياً نحو الأعلى، والزاوية بينهما قائمة كما يبيّن الرسم.',
    parts: [
      {
        id: 'q2a',
        type: 'mcq',
        marks: 1,
        text: 'ما الذي يجعل استخدام علاقة فيثاغورس صحيحاً في هذه المسألة؟',
        options: [
          { c: 'A', t: 'أن القوتين متعامدتان (الزاوية بينهما ⟦90^{\\circ}⟧)' },
          { c: 'B', t: 'أن القوتين متساويتان في الشدة' },
          { c: 'C', t: 'أن القوتين بجهة واحدة' },
          { c: 'D', t: 'أن القوتين على حامل واحد' },
        ],
        answer: 'A',
        solution: [
          'شرط تطبيق فيثاغورس هو تعامد القوتين؛ عندها يكون متوازي الأضلاع مستطيلاً وقُطره وتر مثلث قائم.',
          'هنا الشرط متحقق: الزاوية ⟦90^{\\circ}⟧ معلَّمة في الرسم ومذكورة في النص.',
        ],
      },
      {
        id: 'q2b',
        type: 'mcq',
        marks: 1,
        text: 'القانون الصحيح لحساب شدة المحصلة هنا هو:',
        options: [
          { c: 'A', t: '⟦F=F_{1}+F_{2}⟧' },
          { c: 'B', t: '⟦F=\\sqrt{F_{1}^{2}+F_{2}^{2}}⟧' },
          { c: 'C', t: '⟦F=\\sqrt{F_{1}^{2}-F_{2}^{2}}⟧' },
          { c: 'D', t: '⟦F=F_{1}\\times F_{2}⟧' },
        ],
        answer: 'B',
        solution: [
          'كما في الكتاب (ص 59): ⟦F=\\sqrt{F_{1}^{2}+F_{2}^{2}}⟧ للقوتين المتلاقيتين المتعامدتين فقط.',
          'الجمع المباشر ⟦F_{1}+F_{2}⟧ يخص القوى المتوازية بجهة واحدة، لا المتلاقية المتعامدة.',
        ],
      },
      {
        id: 'q2c',
        type: 'num',
        marks: 1,
        answer: 10,
        unit: '\\mathrm{N}',
        tol: 0.01,
        text: 'احسب شدة المحصلة ⟦F⟧:',
        solution: [
          '⟦F=\\sqrt{6^{2}+8^{2}}=\\sqrt{36+64}=\\sqrt{100}⟧.',
          '⟦F=10\\,\\mathrm{N}⟧ — الوحدة نيوتن.',
          'التحقق من الشرط: القوتان متعامدتان، فالتطبيق صحيح (وهي ثلاثية ⟦6,8,10⟧).',
        ],
      },
      {
        id: 'q2d',
        type: 'mcq',
        marks: 1,
        /* تصحيح نحوي: «لو لم تكون» → «لو لم تكن» (جزم المضارع بعد لم) */
        text: 'لو لم تكن القوتان متعامدتين، فالتمثيل الهندسي المناسب لإيجاد محصلتهما هو:',
        options: [
          { c: 'A', t: 'قاعدة متوازي الأضلاع (المحصلة قُطره المار بنقطة التلاقي)' },
          { c: 'B', t: 'علاقة فيثاغورس مباشرةً' },
          { c: 'C', t: 'جمع الشدتين جبرياً' },
          { c: 'D', t: 'طرح الشدتين' },
        ],
        answer: 'A',
        solution: [
          'القاعدة العامة للقوى المتلاقية في الدرس هي قاعدة متوازي الأضلاع: نرسم شعاعي القوتين من نقطة التلاقي، ونتمم متوازي الأضلاع، فيكون قُطره المار بالنقطة هو شعاع المحصلة.',
          'فيثاغورس حالة خاصة منها عند التعامد فقط.',
        ],
      },
      {
        id: 'q2e',
        type: 'tf',
        marks: 1,
        answer: 'T',
        text: '«حامل محصلة القوتين المتلاقيتين يمر بنقطة تلاقي حواملهما ⟦\\mathrm{O}⟧.»',
        solution: [
          'صحيح: المحصلة قوة مكافئة تؤثر في نقطة التلاقي نفسها، وقُطر متوازي الأضلاع ينطلق من ⟦\\mathrm{O}⟧.',
        ],
      },
    ],
  },
  /* ---------- Q3 — Mixed : true/false with correction (manual) ---------- */
  {
    id: 'q3',
    n: 3,
    lesson: 0,
    lessons: [1, 2],
    skill: 'صواب / خطأ مع تصحيح العبارة الخاطئة',
    topic: 'تمييز مفاهيم الدرسين',
    pages: '55–70',
    refs: [
      'lesson-1.html — ص 55–56 (عناصر شعاع القوة)، ص 59 (شرط فيثاغورس)',
      'lesson-2.html — ص 64–68 (الجمع والفرق)',
      'src/lesson-content.js',
      'src/lesson-2-content.js',
    ],
    diagram: null,
    intro:
      'بيّن صحة كل عبارة من العبارات الآتية. إن كانت خاطئة فصوّبها بعبارة صحيحة كاملة، وإن كانت صحيحة فعلّل صحتها بجملة علمية. (التصحيح والتعليل يُقيَّمان من المعلم.)',
    parts: [
      {
        id: 'q3a',
        type: 'tf',
        marks: 1,
        answer: 'F',
        child: 'q3a2',
        text: '«محصلة قوتين متوازيتين بجهة واحدة تساوي فرق شدتيهما.»',
        solution: [
          'الحكم: خطأ (علامة آلية).',
          'التصحيح النموذجي: محصلة قوتين متوازيتين بجهة واحدة تساوي مجموع شدتيهما ⟦F=F_{1}+F_{2}⟧، أما الفرق ⟦F=F_{2}-F_{1}⟧ فهو لحالة الجهتين المتعاكستين.',
        ],
      },
      {
        id: 'q3a2',
        type: 'text',
        marks: 1,
        manual: true,
        childOf: 'q3a',
        /* إزالة التلميح المسرَّب للإجابة: كان النص «صحّح العبارة الخاطئة أعلاه بعبارة كاملة:» */
        text: 'صحّح العبارة إن كانت خاطئة، أو علّل صحتها إن كانت صحيحة:',
        rubric: ['يذكر أن المحصلة تساوي المجموع لا الفرق (1 علامة).'],
        model: 'محصلة قوتين متوازيتين بجهة واحدة تساوي مجموع شدتيهما وتكون بجهتهما.',
        solution: [
          'التصحيح النموذجي: «محصلة قوتين متوازيتين بجهة واحدة تساوي مجموع شدتيهما ⟦F=F_{1}+F_{2}⟧.»',
        ],
      },
      {
        id: 'q3b',
        type: 'tf',
        marks: 1,
        answer: 'F',
        child: 'q3b2',
        text: '«تتحدد القوة بوصفها كمية متجهة بعنصرين فقط هما الشدة والجهة.»',
        solution: [
          'الحكم: خطأ (علامة آلية).',
          'التصحيح النموذجي: القوة كمية متجهة تتحدد بأربعة عناصر: نقطة التأثير، الحامل، الجهة، الشدة.',
        ],
      },
      {
        id: 'q3b2',
        type: 'text',
        marks: 1,
        manual: true,
        childOf: 'q3b',
        /* إزالة التلميح المسرَّب للإجابة */
        text: 'صحّح العبارة إن كانت خاطئة، أو علّل صحتها إن كانت صحيحة:',
        rubric: ['يذكر العناصر الأربعة كاملة: نقطة التأثير، الحامل، الجهة، الشدة (1 علامة).'],
        model: 'القوة كمية متجهة تتحدد بأربعة عناصر: نقطة التأثير والحامل والجهة والشدة.',
        solution: [
          'العناصر الأربعة كما في الدرس الأول (ص 55): نقطة التأثير (مبدأ السهم)، الحامل (المستقيم الحامل)، الجهة (رأس السهم)، الشدة (طول السهم وفق مقياس الرسم، وتقاس بالنيوتن ⟦\\mathrm{N}⟧).',
        ],
      },
      {
        id: 'q3c',
        type: 'tf',
        marks: 1,
        answer: 'T',
        child: 'q3c2',
        text: '«في القوى المتوازية ذات الجهة الواحدة تكون جهة المحصلة هي جهة القوتين.»',
        solution: [
          'الحكم: صحيح (علامة آلية).',
          'التعليل: المحصلة مكافئة للقوتين، ومجموع قوتين بجهة واحدة يعطي قوة بالجهة نفسها وشدتها ⟦F_{1}+F_{2}⟧.',
        ],
      },
      {
        id: 'q3c2',
        type: 'text',
        marks: 1,
        manual: true,
        childOf: 'q3c',
        /* إزالة التلميح المسرَّب للإجابة: كان النص «علّل صحة العبارة أعلاه:» */
        text: 'صحّح العبارة إن كانت خاطئة، أو علّل صحتها إن كانت صحيحة:',
        /* تصحيح نحوي: «ذواتي» (جمع) → «ذاتَي» (مثنى مؤنث مجرور) */
        rubric: ['يربط جهة المحصلة بكونها مكافئة للقوتين ذاتَي الجهة الواحدة (1 علامة).'],
        model:
          'لأن المحصلة قوة وحيدة تُحدث الأثر نفسه للقوتين، وبما أن القوتين بجهة واحدة فإن أثرهما المشترك يكون بالجهة نفسها.',
        solution: [
          'التعليل النموذجي: المحصلة تعادل القوتين في الأثر، والقوتان تشدان بالجهة نفسها، فيبقى الأثر المشترك بتلك الجهة.',
        ],
      },
      {
        id: 'q3d',
        type: 'tf',
        marks: 1,
        answer: 'F',
        child: 'q3d2',
        text: '«يمكن استخدام علاقة فيثاغورس لحساب محصلة أي قوتين متلاقيتين مهما كانت الزاوية بينهما.»',
        solution: [
          'الحكم: خطأ (علامة آلية).',
          'التصحيح النموذجي: تُستخدم علاقة فيثاغورس ⟦F=\\sqrt{F_{1}^{2}+F_{2}^{2}}⟧ فقط عندما تكون القوتان المتلاقيتان متعامدتين، وفي غير ذلك نعود إلى قاعدة متوازي الأضلاع.',
        ],
      },
      {
        id: 'q3d2',
        type: 'text',
        marks: 1,
        manual: true,
        childOf: 'q3d',
        /* إزالة التلميح المسرَّب للإجابة */
        text: 'صحّح العبارة إن كانت خاطئة، أو علّل صحتها إن كانت صحيحة:',
        rubric: ['يقيّد تطبيق فيثاغورس بحالة التعامد فقط (1 علامة).'],
        model:
          'تُستخدم علاقة فيثاغورس فقط إذا كانت القوتان المتلاقيتان متعامدتين (الزاوية بينهما قائمة).',
        solution: [
          'شرط فيثاغورس: تعامد القوتين؛ وعندها يكون قُطر المستطيل وتر مثلث قائم.',
        ],
      },
    ],
  },
  /* ---------- Q4 — Lesson 2 : opposite-sense parallel forces ---------- */
  {
    id: 'q4',
    n: 4,
    lesson: 2,
    lessons: [2],
    skill: 'مسألة حسابية + تحديد عناصر المحصلة',
    topic: 'القوى المتوازية — جهتان متعاكستان',
    pages: '67–69',
    refs: [
      'lesson-2.html — الدرس الثاني، ص 67–69',
      'src/lesson-2-content.js — OPPOSITE_DIFF',
      'src/lesson-2-physics.js — oppositeSenseParallelResultant / BOOK_EXAMPLE_OPPOSITE (مثال الكتاب ص 68: 200 N و300 N و60 cm)',
    ],
    diagram: 'q4',
    intro:
      'على قضيب أفقي تؤثر قوتان متوازيتان بجهتين متعاكستين: ⟦F_{1}=45\\,\\mathrm{N}⟧ في ⟦\\mathrm{A}⟧ نحو الأعلى، و⟦F_{2}=25\\,\\mathrm{N}⟧ في ⟦\\mathrm{B}⟧ نحو الأسفل، و⟦\\mathrm{AB}=40\\,\\mathrm{cm}⟧.',
    parts: [
      {
        id: 'q4a',
        type: 'mcq',
        marks: 1,
        text: 'شدة محصلة قوتين متوازيتين بجهتين متعاكستين تساوي:',
        options: [
          { c: 'A', t: 'مجموع شدتي القوتين' },
          { c: 'B', t: 'فرق شدتي القوتين (الأكبر ناقص الأصغر)' },
          { c: 'C', t: 'جداء شدتي القوتين' },
          { c: 'D', t: 'متوسط شدتي القوتين' },
        ],
        answer: 'B',
        solution: [
          'كما في الكتاب: ⟦F=F_{2}-F_{1}⟧ حيث ⟦F_{2}⟧ الأكبر؛ أي فرق الشدتين، لا مجموعهما.',
        ],
      },
      {
        id: 'q4b',
        type: 'num',
        marks: 1,
        answer: 20,
        unit: '\\mathrm{N}',
        tol: 0.01,
        text: 'احسب شدة المحصلة ⟦F⟧:',
        solution: ['⟦F=45-25=20\\,\\mathrm{N}⟧ — نطرح الأصغر من الأكبر، والوحدة نيوتن.'],
      },
      {
        id: 'q4c',
        type: 'mcq',
        marks: 1,
        text: 'جهة المحصلة ⟦F⟧ تكون:',
        options: [
          { c: 'A', t: 'بجهة القوة الأصغر ⟦F_{2}⟧' },
          { c: 'B', t: 'بجهة القوة الأكبر ⟦F_{1}⟧ (نحو الأعلى)' },
          { c: 'C', t: 'عكس جهة القوتين' },
          { c: 'D', t: 'لا جهة محددة لها' },
        ],
        answer: 'B',
        solution: [
          'جهة المحصلة هي جهة القوة الأكبر ⟦F_{1}=45\\,\\mathrm{N}⟧، أي نحو الأعلى في هذا الرسم.',
        ],
      },
      {
        id: 'q4d',
        type: 'mcq',
        marks: 1,
        text: 'موضع نقطة تأثير المحصلة ⟦\\mathrm{C}⟧:',
        options: [
          { c: 'A', t: 'بين ⟦\\mathrm{A}⟧ و⟦\\mathrm{B}⟧ على القطعة الواصلة' },
          {
            c: 'B',
            t: 'على امتداد ⟦\\mathrm{AB}⟧ من جهة القوة الأكبر ⟦F_{1}⟧ (خارج القطعة من جهة ⟦\\mathrm{A}⟧)',
          },
          { c: 'C', t: 'على امتداد ⟦\\mathrm{AB}⟧ من جهة القوة الأصغر ⟦F_{2}⟧' },
          { c: 'D', t: 'في منتصف ⟦\\mathrm{AB}⟧ تماماً' },
        ],
        answer: 'B',
        solution: [
          'في الجهتين المتعاكستين تقع نقطة تأثير المحصلة خارج القطعة ⟦\\mathrm{AB}⟧ على امتدادها من جهة القوة الأكبر.',
          'هنا الأكبر ⟦F_{1}⟧ عند ⟦\\mathrm{A}⟧، فتقع ⟦\\mathrm{C}⟧ على الامتداد من جهة ⟦\\mathrm{A}⟧، ويكون ⟦d_{2}=d_{1}+40⟧.',
        ],
      },
      {
        id: 'q4e',
        type: 'mcq',
        marks: 1,
        text: 'لحساب ⟦d_{1}⟧ (بُعد ⟦\\mathrm{C}⟧ عن ⟦\\mathrm{A}⟧) نعوّض في ⟦F_{1}\\times d_{1}=F_{2}\\times d_{2}⟧ مع ⟦d_{2}=d_{1}+40⟧. التعويض الصحيح:',
        options: [
          { c: 'A', t: '⟦45\\times d_{1}=25\\times(40-d_{1})⟧' },
          { c: 'B', t: '⟦45\\times d_{1}=25\\times(d_{1}+40)⟧' },
          { c: 'C', t: '⟦25\\times d_{1}=45\\times(d_{1}+40)⟧' },
          { c: 'D', t: '⟦45\\times d_{1}=25\\times d_{1}+40⟧' },
        ],
        answer: 'B',
        solution: [
          '⟦\\mathrm{C}⟧ أبعد عن ⟦\\mathrm{B}⟧ بمقدار طول القطعة: ⟦d_{2}=d_{1}+\\mathrm{AB}=d_{1}+40⟧.',
          '⟦45\\times d_{1}=25\\times(d_{1}+40)⟧ — لاحظ أن ⟦40⟧ تُضرب في ⟦25⟧ داخل القوس، فالخيار D خطأ تعويض.',
        ],
      },
      {
        id: 'q4f',
        type: 'num',
        marks: 1,
        answer: 50,
        unit: '\\mathrm{cm}',
        tol: 0.01,
        text: 'احسب المسافة ⟦d_{1}⟧:',
        solution: [
          '⟦45\\,d_{1}=25\\,d_{1}+1000⟧ ⟸ ⟦20\\,d_{1}=1000⟧.',
          '⟦d_{1}=\\dfrac{1000}{20}=50\\,\\mathrm{cm}⟧، ومنه ⟦d_{2}=50+40=90\\,\\mathrm{cm}⟧.',
          'التحقق: ⟦45\\times50=2250⟧ و⟦25\\times90=2250⟧ ✓، و⟦d_{2}-d_{1}=40=\\mathrm{AB}⟧ ✓ — الوحدة cm.',
        ],
      },
    ],
  },
  /* ---------- Q5 — Lesson 1 : force resolution from a scaled grid ---------- */
  {
    id: 'q5',
    n: 5,
    lesson: 1,
    lessons: [1],
    skill: 'قراءة رسم مقياسي + تحليل القوة',
    topic: 'تحليل القوة إلى مركبتين متعامدتين',
    pages: '60–61',
    refs: [
      'lesson-1.html — الدرس الأول، ص 60–61 (تحليل القوة)',
      'src/lesson-content.js — vectorSumIdentity / inversePythagoras',
      'src/diagrams.js + محاكاة ص 60 (التحليل على المحورين)',
    ],
    diagram: 'q5',
    intro:
      'الرسم الآتي بمقياس: طول ضلع المربع الواحد يمثل ⟦10\\,\\mathrm{N}⟧. القوة ⟦F⟧ (السهم الكحلي) تؤثر في النقطة ⟦\\mathrm{O}⟧، وحُلِّلت إلى مركبتين ⟦F_{x}⟧ الأفقية و⟦F_{y}⟧ الشاقولية (السهمان التركوازيان) بإسقاط رأس السهم على المحورين.',
    parts: [
      {
        id: 'q5a',
        type: 'num',
        marks: 1,
        answer: 30,
        unit: '\\mathrm{N}',
        tol: 0.01,
        text: 'اقرأ من الشبكة شدة المركبة الأفقية ⟦F_{x}⟧:',
        solution: [
          'سهم ⟦F_{x}⟧ يمتد ⟦3⟧ مربعات أفقياً، وكل مربع ⟦10\\,\\mathrm{N}⟧.',
          '⟦F_{x}=3\\times10=30\\,\\mathrm{N}⟧.',
        ],
      },
      {
        id: 'q5b',
        type: 'num',
        marks: 1,
        answer: 40,
        unit: '\\mathrm{N}',
        tol: 0.01,
        text: 'اقرأ من الشبكة شدة المركبة الشاقولية ⟦F_{y}⟧:',
        solution: [
          'سهم ⟦F_{y}⟧ يمتد ⟦4⟧ مربعات شاقولياً.',
          '⟦F_{y}=4\\times10=40\\,\\mathrm{N}⟧.',
        ],
      },
      {
        id: 'q5c',
        type: 'mcq',
        marks: 1,
        text: 'المركبتان متعامدتان، فالقانون الذي يعيد شدة القوة ⟦F⟧ من مركبتيها هو:',
        options: [
          { c: 'A', t: '⟦F=F_{x}+F_{y}⟧' },
          { c: 'B', t: '⟦F=\\sqrt{F_{x}^{2}+F_{y}^{2}}⟧' },
          { c: 'C', t: '⟦F=F_{x}^{2}+F_{y}^{2}⟧' },
          { c: 'D', t: '⟦F=\\sqrt{F_{x}^{2}-F_{y}^{2}}⟧' },
        ],
        answer: 'B',
        solution: [
          'التحليل عكس التركيب: المركبتان قوتان متعامدتان محصلتهما ⟦F⟧، لذا ⟦F=\\sqrt{F_{x}^{2}+F_{y}^{2}}⟧ (شرط التعامد متحقق).',
        ],
      },
      {
        id: 'q5d',
        type: 'num',
        marks: 1,
        answer: 50,
        unit: '\\mathrm{N}',
        tol: 0.01,
        text: 'احسب شدة القوة ⟦F⟧ من مركبتيها:',
        solution: [
          '⟦F=\\sqrt{30^{2}+40^{2}}=\\sqrt{900+1600}=\\sqrt{2500}⟧.',
          '⟦F=50\\,\\mathrm{N}⟧ — ويتوافق مع طول سهم ⟦F⟧ على الشبكة (وتر مثلث ضلعاه ⟦3⟧ و⟦4⟧ مربعات).',
        ],
      },
      {
        id: 'q5e',
        type: 'text',
        marks: 1,
        manual: true,
        text: 'علّل: لماذا يجوز استبدال القوة ⟦F⟧ بمركبتيها ⟦F_{x}⟧ و⟦F_{y}⟧ عند دراسة أثرها؟',
        rubric: ['يذكر أن أثر المركبتين معاً يساوي أثر القوة الأصلية (المحصلة/التكافؤ) (1 علامة).'],
        /* تصحيح نحوي: «فيحدثان» → «فتُحدثان» (الفاعل مثنى مؤنث: المركبتان/قوتان) */
        model:
          'لأن المركبتين قوتان محصلتهما تساوي القوة الأصلية ⟦F⟧، فتُحدثان في الجسم الأثر نفسه الذي تُحدثه، فاستبدالها بهما لا يغيّر شيئاً في الأثر.',
        solution: [
          'التعليل النموذجي: التحليل عملية عكسية لتركيب القوى؛ المركبتان المتعامدتان قوتان متلاقيتان محصلتهما ⟦F⟧ نفسها (قُطر المستطيل)، فيكون أثرهما المشترك مطابقاً لأثر ⟦F⟧.',
        ],
      },
    ],
  },
  /* ---------- Q6 — Mixed : matching ---------- */
  {
    id: 'q6',
    n: 6,
    lesson: 0,
    lessons: [1, 2],
    skill: 'مطابقة مصطلح بتعريفه',
    topic: 'مصطلحات الدرسين',
    pages: '55–70',
    refs: [
      'lesson-1.html — ص 55–57',
      'lesson-2.html — ص 63–64',
      'src/lesson-content.js',
      'src/lesson-2-content.js',
    ],
    diagram: null,
    intro:
      'طابق كل مصطلح (في اليمين) مع التعريف المناسب له من القائمة المنسدلة. لكل مصطلح تعريف واحد صحيح.',
    parts: [
      {
        id: 'q6a',
        type: 'select',
        marks: 1,
        text: 'حامل القوة',
        options: MATCH_DEFS,
        answer: 2,
        solution: [
          'الحامل: المستقيم غير المحدود الذي يعمل سهم القوة على استقامته (خط التأثير) — ولا يُخلط بينه وبين الجهة.',
        ],
      },
      {
        id: 'q6b',
        type: 'select',
        marks: 1,
        text: 'القوى المتلاقية',
        options: MATCH_DEFS,
        answer: 1,
        solution: ['القوى المتلاقية: قوى تتقاطع حواملها (أو امتداداتها) في نقطة واحدة.'],
      },
      {
        id: 'q6c',
        type: 'select',
        marks: 1,
        text: 'القوى المتوازية',
        options: MATCH_DEFS,
        answer: 3,
        solution: ['القوى المتوازية: قوى حواملها مستقيمات متوازية لا تتقاطع، كسلسلتي الأرجوحة.'],
      },
      {
        id: 'q6d',
        type: 'select',
        marks: 1,
        text: 'محصلة القوى',
        options: MATCH_DEFS,
        answer: 0,
        solution: ['المحصلة: قوة وحيدة تُحدث الأثر نفسه الذي تحدثه القوى مجتمعة.'],
      },
    ],
  },
  /* ---------- Q7 — Lesson 1 : concepts & the Pythagoras condition ---------- */
  {
    id: 'q7',
    n: 7,
    lesson: 1,
    lessons: [1],
    skill: 'اختيار من متعدد + تقويم ادعاء',
    topic: 'القوة كمية متجهة وشرط فيثاغورس',
    pages: '55–59',
    refs: [
      'lesson-1.html — ص 55 (عناصر الشعاع)، ص 58–59 (شرط التعامد)',
      'src/lesson-content.js — pythagoreanFormula',
      'src/teacher-content.js — تنبيه سوء الفهم الشائع حول فيثاغورس',
    ],
    diagram: null,
    intro:
      'قوتان متلاقيتان ⟦F_{1}=3\\,\\mathrm{N}⟧ و⟦F_{2}=4\\,\\mathrm{N}⟧ تؤثران في نقطة واحدة، والزاوية بين حامليهما ⟦60^{\\circ}⟧ (ليست قائمة). حسب طالب محصلتهما بالعلاقة ⟦F=\\sqrt{3^{2}+4^{2}}=5\\,\\mathrm{N}⟧.',
    parts: [
      {
        id: 'q7a',
        type: 'mcq',
        marks: 1,
        text: 'قوّم عمل الطالب:',
        options: [
          { c: 'A', t: 'صحيح، لأن فيثاغورس تُطبق على أي قوتين متلاقيتين' },
          { c: 'B', t: 'خطأ، لأن شرط فيثاغورس هو التعامد والزاوية هنا ⟦60^{\\circ}⟧' },
          { c: 'C', t: 'خطأ، لأن الصواب جمع الشدتين ⟦7\\,\\mathrm{N}⟧' },
          { c: 'D', t: 'خطأ، لأن الصواب طرح الشدتين ⟦1\\,\\mathrm{N}⟧' },
        ],
        answer: 'B',
        solution: [
          '⟦5\\,\\mathrm{N}⟧ نتيجة غير مبررة: علاقة فيثاغورس تشترط زاوية ⟦90^{\\circ}⟧ بين القوتين، والزاوية هنا ⟦60^{\\circ}⟧.',
          'الجمع ⟦7\\,\\mathrm{N}⟧ والطرح ⟦1\\,\\mathrm{N}⟧ يخصان القوى المتوازية (جهة واحدة/متعاكستان) ولا ينطبقان هنا؛ والقاعدة العامة للمتلاقيتين هي متوازي الأضلاع.',
        ],
      },
      {
        id: 'q7b',
        type: 'mcq',
        marks: 1,
        text: 'أي مما يأتي ليس عنصراً من عناصر شعاع القوة؟',
        options: [
          { c: 'A', t: 'نقطة التأثير' },
          { c: 'B', t: 'الحامل' },
          { c: 'C', t: 'الجهة' },
          { c: 'D', t: 'زمن التأثير' },
        ],
        answer: 'D',
        solution: [
          'عناصر شعاع القوة أربعة: نقطة التأثير، الحامل، الجهة، الشدة. زمن التأثير ليس منها.',
        ],
      },
      {
        id: 'q7c',
        type: 'tf',
        marks: 1,
        answer: 'T',
        text: '«القوى المتلاقية هي القوى التي تتقاطع حواملها في نقطة واحدة.»',
        solution: [
          'صحيح: هذا هو تعريف القوى المتلاقية في الدرس الأول؛ نقطة التقاطع هي نقطة تأثير المحصلة.',
        ],
      },
      {
        id: 'q7d',
        type: 'mcq',
        marks: 1,
        text: 'واحدة قياس شدة القوة في الجملة الدولية هي:',
        options: [
          { c: 'A', t: '⟦\\mathrm{kg}⟧' },
          { c: 'B', t: '⟦\\mathrm{m}⟧' },
          { c: 'C', t: '⟦\\mathrm{N}⟧' },
          { c: 'D', t: '⟦\\mathrm{s}⟧' },
        ],
        answer: 'C',
        solution: [
          'الشدة تقاس بالربيعة (الدينامومتر) وواحدتها النيوتن ⟦\\mathrm{N}⟧؛ الكيلوغرام للكتلة والمتر للطول والثانية للزمن.',
        ],
      },
    ],
  },
  /* ---------- Q8 — Lesson 2 : transfer problem with unknowns ---------- */
  {
    id: 'q8',
    n: 8,
    lesson: 2,
    lessons: [2],
    skill: 'مسألة عكسية متعددة الخطوات',
    topic: 'القوى المتوازية — حساب مجاهيل من المحصلة',
    pages: '66–70',
    refs: [
      'lesson-2.html — ص 66–67 (العلاقة)، ص 70 (أختبر نفسي)',
      'src/lesson-2-physics.js — sameSenseFromD1 / BOOK_PROBLEM_1',
    ],
    diagram: 'q8',
    intro:
      'حصانان يشدان عربة بقوتين متوازيتين بجهة واحدة: ⟦F_{1}=40\\,\\mathrm{N}⟧ عند ⟦\\mathrm{A}⟧ وقوة مجهولة ⟦F_{2}⟧ عند ⟦\\mathrm{B}⟧. محصلتهما ⟦F=70\\,\\mathrm{N}⟧ تؤثر في النقطة ⟦\\mathrm{C}⟧ الواقعة بين ⟦\\mathrm{A}⟧ و⟦\\mathrm{B}⟧، وبعدها عن ⟦\\mathrm{A}⟧ هو ⟦d_{1}=15\\,\\mathrm{cm}⟧ (الرسم تخطيطي).',
    parts: [
      {
        id: 'q8a',
        type: 'num',
        marks: 1,
        answer: 30,
        unit: '\\mathrm{N}',
        tol: 0.01,
        text: 'احسب شدة القوة ⟦F_{2}⟧:',
        solution: [
          '⟦F=F_{1}+F_{2}⟧ ⟸ ⟦F_{2}=F-F_{1}⟧.',
          '⟦F_{2}=70-40=30\\,\\mathrm{N}⟧.',
        ],
      },
      {
        id: 'q8b',
        type: 'mcq',
        marks: 1,
        text: 'التعويض الصحيح في علاقة الموقع لإيجاد ⟦d_{2}⟧ (بُعد ⟦F_{2}⟧ عن ⟦\\mathrm{C}⟧):',
        options: [
          { c: 'A', t: '⟦40\\times15=30\\times d_{2}⟧' },
          { c: 'B', t: '⟦40\\times d_{2}=30\\times15⟧' },
          { c: 'C', t: '⟦40\\times15=70\\times d_{2}⟧' },
          { c: 'D', t: '⟦40\\times d_{2}=70\\times15⟧' },
        ],
        answer: 'A',
        solution: [
          'كل قوة تُضرب في بُعدها هي عن ⟦\\mathrm{C}⟧: ⟦F_{1}\\times d_{1}=F_{2}\\times d_{2}⟧.',
          '⟦40\\times15=30\\times d_{2}⟧ — المحصلة ⟦70⟧ لا تدخل في هذا الجداء.',
        ],
      },
      {
        id: 'q8c',
        type: 'num',
        marks: 1,
        answer: 20,
        unit: '\\mathrm{cm}',
        tol: 0.01,
        text: 'احسب المسافة ⟦d_{2}⟧:',
        solution: [
          '⟦600=30\\,d_{2}⟧ ⟸ ⟦d_{2}=\\dfrac{600}{30}=20\\,\\mathrm{cm}⟧.',
          'التحقق: ⟦40\\times15=600⟧ و⟦30\\times20=600⟧ ✓ — و⟦\\mathrm{C}⟧ أقرب إلى ⟦F_{1}=40\\,\\mathrm{N}⟧ الأكبر ✓.',
        ],
      },
      {
        id: 'q8d',
        type: 'num',
        marks: 1,
        answer: 35,
        unit: '\\mathrm{cm}',
        tol: 0.01,
        text: 'احسب طول القطعة ⟦\\mathrm{AB}⟧:',
        solution: [
          '⟦\\mathrm{C}⟧ بين ⟦\\mathrm{A}⟧ و⟦\\mathrm{B}⟧ (جهة واحدة)، لذا ⟦d=d_{1}+d_{2}⟧.',
          '⟦\\mathrm{AB}=15+20=35\\,\\mathrm{cm}⟧.',
        ],
      },
    ],
  },
  /* ---------- Q9 — Mixed : completion ---------- */
  {
    id: 'q9',
    n: 9,
    lesson: 0,
    lessons: [1, 2],
    skill: 'إكمال فراغات من بنك كلمات',
    topic: 'خلاصات الدرسين',
    pages: '55–70',
    refs: [
      'lesson-1.html — ص 56، 60',
      'lesson-2.html — ص 64، 68',
      'src/lesson-content.js',
      'src/lesson-2-content.js',
    ],
    diagram: null,
    /* تصحيح لغوي موثّق: «متعامدتين — متوازيتين» → «متعامدين — متوازيين» لمطابقة «محورين» */
    intro:
      'أكمل كل فراغ بالكلمة المناسبة من بنك الكلمات: (متلاقية — فرق — الأكبر — متعامدين — متوازيين). قد لا تُستخدم كل الكلمات.',
    parts: [
      {
        id: 'q9a',
        type: 'select',
        marks: 1,
        text: 'القوى التي تتقاطع حواملها في نقطة واحدة تسمى قوى …',
        options: FILL_BANK,
        answer: 0,
        solution: ['متلاقية — نسبة إلى تلاقي الحوامل في نقطة واحدة (الدرس الأول).'],
      },
      {
        id: 'q9b',
        type: 'select',
        marks: 1,
        text: 'محصلة قوتين متوازيتين بجهتين متعاكستين تساوي … شدتيهما.',
        options: FILL_BANK,
        answer: 1,
        solution: [
          'فرق — ⟦F=F_{2}-F_{1}⟧ (الأكبر ناقص الأصغر)، بينما الجهة الواحدة تعطي المجموع.',
        ],
      },
      {
        id: 'q9c',
        type: 'select',
        marks: 1,
        text: 'في الحالة السابقة تكون جهة المحصلة بجهة القوة …',
        options: FILL_BANK,
        answer: 2,
        solution: [
          'الأكبر — ونقطة تأثير المحصلة على امتداد القطعة من جهة القوة الأكبر أيضاً.',
        ],
      },
      {
        id: 'q9d',
        type: 'select',
        marks: 1,
        text: 'عند تحليل القوة نُسقط رأس سهمها على محورين … لنحصل على المركبتين.',
        options: FILL_BANK,
        answer: 3,
        solution: [
          'متعامدين — نُسقط رأس السهم على محورين متعامدين فنحصل على مركبتين متعامدتين، وعندها تصلح علاقة فيثاغورس.',
        ],
      },
    ],
  },
  /* ---------- Q10 — Lesson 2 : verification + explanation (manual) ---------- */
  {
    id: 'q10',
    n: 10,
    lesson: 2,
    lessons: [2],
    skill: 'تحقق من ادعاء + تعليل علمي',
    topic: 'موقع نقطة تأثير المحصلة',
    pages: '66–67',
    refs: [
      'lesson-2.html — ص 66–67',
      'src/lesson-2-content.js — SAME_MOMENT / PROPORTION',
      'src/lesson-2-physics.js — momentProducts / sameSenseParallelResultant',
    ],
    diagram: null,
    intro:
      'قوتان متوازيتان بجهة واحدة: ⟦F_{1}=10\\,\\mathrm{N}⟧ في ⟦\\mathrm{A}⟧ و⟦F_{2}=30\\,\\mathrm{N}⟧ في ⟦\\mathrm{B}⟧، و⟦\\mathrm{AB}=40\\,\\mathrm{cm}⟧. ادّعى طالب أن نقطة تأثير المحصلة تقع على بعد ⟦10\\,\\mathrm{cm}⟧ من ⟦\\mathrm{A}⟧.',
    parts: [
      {
        id: 'q10a',
        type: 'mcq',
        marks: 1,
        text: 'قوّم ادعاء الطالب:',
        options: [
          { c: 'A', t: 'صحيح تماماً' },
          { c: 'B', t: 'خاطئ — الصواب ⟦30\\,\\mathrm{cm}⟧ من ⟦\\mathrm{A}⟧' },
          { c: 'C', t: 'خاطئ — الصواب ⟦20\\,\\mathrm{cm}⟧ من ⟦\\mathrm{A}⟧' },
          { c: 'D', t: 'خاطئ — الصواب ⟦15\\,\\mathrm{cm}⟧ من ⟦\\mathrm{A}⟧' },
        ],
        answer: 'B',
        solution: [
          'من ⟦F_{1}\\times d_{1}=F_{2}\\times d_{2}⟧ مع ⟦d_{2}=40-d_{1}⟧:',
          '⟦10\\,d_{1}=30\\times(40-d_{1})⟧ ⟸ ⟦10\\,d_{1}=1200-30\\,d_{1}⟧ ⟸ ⟦40\\,d_{1}=1200⟧ ⟸ ⟦d_{1}=30\\,\\mathrm{cm}⟧.',
          'الادعاء (⟦10\\,\\mathrm{cm}⟧ من ⟦\\mathrm{A}⟧) يجعل ⟦\\mathrm{C}⟧ أقرب إلى القوة الأصغر، وهذا يخالف العلاقة العكسية.',
        ],
      },
      {
        id: 'q10b',
        type: 'num',
        marks: 1,
        answer: 30,
        unit: '\\mathrm{cm}',
        tol: 0.01,
        text: 'اكتب القيمة الصحيحة للمسافة ⟦d_{1}⟧ بين ⟦\\mathrm{A}⟧ ونقطة تأثير المحصلة:',
        solution: [
          '⟦d_{1}=30\\,\\mathrm{cm}⟧ و⟦d_{2}=10\\,\\mathrm{cm}⟧.',
          'التحقق: ⟦10\\times30=300⟧ و⟦30\\times10=300⟧ ✓ — النقطة أقرب إلى ⟦F_{2}=30\\,\\mathrm{N}⟧ الأكبر ✓.',
        ],
      },
      {
        id: 'q10c',
        type: 'text',
        marks: 2,
        manual: true,
        text: 'علّل علمياً: لماذا تقع نقطة تأثير محصلة قوتين متوازيتين بجهة واحدة أقرب إلى القوة الأكبر؟',
        rubric: [
          'يستند إلى العلاقة ⟦F_{1}\\times d_{1}=F_{2}\\times d_{2}⟧ ويبيّن أن الشدة والبُعد متناسبان عكساً (1 علامة).',
          'يستنتج أنه كلما زادت شدة القوة صغر بُعدها عن نقطة التأثير، فتقترب النقطة من القوة الأكبر (1 علامة).',
        ],
        model:
          'لأن العلاقة ⟦F_{1}\\times d_{1}=F_{2}\\times d_{2}⟧ تفرض تناسباً عكسياً بين شدة القوة وبُعدها عن نقطة تأثير المحصلة؛ فالقوة الأكبر يجب أن يكون بُعدها أصغر حتى يتساوى الجداءان، ولذلك تقع نقطة التأثير أقرب إليها.',
        solution: [
          'التعليل النموذجي: من ⟦F_{1}\\times d_{1}=F_{2}\\times d_{2}⟧ نجد ⟦\\dfrac{F_{1}}{F_{2}}=\\dfrac{d_{2}}{d_{1}}⟧؛ أي أن نسبة الشدتين تساوي مقلوب نسبة البُعدين.',
          'فإذا كانت ⟦F_{2}⟧ أكبر من ⟦F_{1}⟧ وجب أن يكون ⟦d_{2}⟧ أصغر من ⟦d_{1}⟧ ليبقى الجداءان متساويين، ولذلك تقع ⟦\\mathrm{C}⟧ أقرب إلى القوة الأكبر.',
        ],
      },
    ],
  },
]

export interface IndexedPart {
  part: ExamPart
  question: ExamQuestion
}

export function qMarks(q: ExamQuestion): number {
  return q.parts.reduce((s, p) => s + p.marks, 0)
}

export function qAutoMarks(q: ExamQuestion): number {
  return q.parts.filter((p) => !p.manual).reduce((s, p) => s + p.marks, 0)
}

export function qManualMarks(q: ExamQuestion): number {
  return q.parts.filter((p) => Boolean(p.manual)).reduce((s, p) => s + p.marks, 0)
}

export const ALL_INDEXED_PARTS: readonly IndexedPart[] = QUESTIONS.flatMap((q) =>
  q.parts.map((part) => ({ part, question: q })),
)
export const ALL_PARTS: readonly ExamPart[] = ALL_INDEXED_PARTS.map((x) => x.part)
export const TOP_BRANCH_COUNT = ALL_PARTS.filter((p) => !p.childOf).length
export const CHILD_BRANCH_COUNT = ALL_PARTS.filter((p) => Boolean(p.childOf)).length
export const TOTAL_MARKS = QUESTIONS.reduce((s, q) => s + qMarks(q), 0)
export const AUTO_MAX = QUESTIONS.reduce((s, q) => s + qAutoMarks(q), 0)
export const MANUAL_MAX = TOTAL_MARKS - AUTO_MAX

export function partById(id: string): ExamPart | undefined {
  return ALL_PARTS.find((p) => p.id === id)
}

export function questionByPartId(id: string): ExamQuestion | undefined {
  return ALL_INDEXED_PARTS.find((x) => x.part.id === id)?.question
}

export function partLetter(q: ExamQuestion, p: ExamPart): string {
  if (p.childOf) return '↳'
  let li = 0
  for (const item of q.parts) {
    if (item.childOf) continue
    if (item.id === p.id) return LETTERS[li] ?? '•'
    li++
  }
  return '•'
}

export function partLabelPlain(q: ExamQuestion, p: ExamPart): string {
  if (p.childOf) {
    const parent = q.parts.find((x) => x.id === p.childOf)
    const pLet = parent ? partLetter(q, parent) : ''
    return `${pLet} — تصحيح/تعليل`
  }
  return partLetter(q, p)
}
