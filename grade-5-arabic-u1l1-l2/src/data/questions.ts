/**
 * أسئلة الاختبار الثمانية — مستخرجة من ملف المحتوى الفعلي
 * src/content/curriculum.json
 * المستودع: https://github.com/jakm92331-debug/Arabic_Curriculum-Full
 * الصف الخامس الأساسي — الفصل الأول — الوحدة الأولى: الطموح والأسماء
 * الدروس المقصورة: «السمكة الذهبية» و«بالرأي والرأي الآخر» حصراً.
 *
 * البنية: كل سؤال رئيسي يتكوّن من ثلاثة فروع موسومة «أ» و«ب» و«ج».
 * الحقل `source` لا يُعرض للطالبة إطلاقاً، وهو لصالح منطقة المعلم فقط.
 */

export type Kind =
  | "sentenceType"
  | "mcq"
  | "classify"
  | "fill"
  | "irab"
  | "trueFalse";

export type BranchKey = "a" | "b" | "c";
export type Difficulty = "سهل" | "متوسط" | "يحتاج انتباهًا";

export const BRANCH_LETTER: Record<BranchKey, string> = {
  a: "أ",
  b: "ب",
  c: "ج",
};
export const BRANCH_KEYS: BranchKey[] = ["a", "b", "c"];

export interface Source {
  lesson: string;
  section: string;
  note?: string;
}

export interface Choice {
  key: "A" | "B" | "C" | "D";
  text: string;
}

export interface IrabWord {
  word: string;
  model: string;
  groups: string[][];
}

/** فرع واحد من ثلاثة فروع السؤال */
export interface Branch {
  key: BranchKey;
  kind: Kind;
  marks: number;

  /** sentenceType */
  sentence?: string;
  options?: string[];
  answer?: string;

  /** mcq */
  stem?: string;
  choices?: Choice[];
  correct?: string;

  /** classify */
  word?: string;

  /** fill */
  before?: string;
  after?: string;
  accept?: string[];

  /** irab */
  irabWords?: IrabWord[];

  /** trueFalse */
  text?: string;
  isTrue?: boolean;
  corrections?: Choice[];
  correctCorrection?: string;
  verdictMarks?: number;
  correctionMarks?: number;
}

export interface Question {
  id: string;
  kind: Kind;
  /** تعليق محايد — لا يذكر الدرس ولا مصدر السؤال */
  instruction: string;
  marks: number;
  difficulty: Difficulty;
  source: Source;
  explanation: string;
  /** الجملة المعروضة في سؤالَي الإعراب */
  sentence?: string;
  /** ثلاثة فروع دائماً */
  branches: Branch[];
}

const L1 = "الدرس الأول: السمكة الذهبية";
const L2 = "الدرس الثاني: بالرأي والرأي الآخر";

/* ------------------------------------------------------------------ */
/* الترتيب المعروض للطالبة — مخلوط وثابت، ولا يُبنى على تسلسل الدروس */
/* ------------------------------------------------------------------ */
export const DISPLAY_ORDER: string[] = [
  "q-type", // قواعد | درس 1
  "q-hamza-fix", // إملاء | درس 2
  "q-irab-1", // إعراب | درس 1
  "q-classify", // إملاء | درس 1
  "q-masdar", // قواعد | درس 2
  "q-irab-2", // إعراب | درس 1
  "q-hamza-fill", // إملاء | درس 2
  "q-sentence-rules", // قواعد | درس 1
];

export const QUESTIONS: Record<string, Question> = {
  /* 1) تحديد نوع الجملة -------------------------------------------- */
  "q-type": {
    id: "q-type",
    kind: "sentenceType",
    instruction:
      "حدّدي نوع كلِّ جملةٍ من الجمل الثلاث الآتية: أهي جملةٌ اسمية أم جملةٌ فعلية؟",
    marks: 12,
    difficulty: "متوسط",
    source: {
      lesson: L1,
      section: "قواعد اللغة: الجملة — معناها وأنواعها",
      note: "من أمثلة قاعدة الجملة في الدرس (التعاونُ قوةٌ / فاضَ الماءُ / الزورقُ يتحرّكُ).",
    },
    branches: [
      {
        key: "a",
        kind: "sentenceType",
        marks: 4,
        sentence: "التعاونُ قوةٌ.",
        options: ["اسمية", "فعلية"],
        answer: "اسمية",
      },
      {
        key: "b",
        kind: "sentenceType",
        marks: 4,
        sentence: "فاضَ الماءُ على الشاطئِ.",
        options: ["اسمية", "فعلية"],
        answer: "فعلية",
      },
      {
        key: "c",
        kind: "sentenceType",
        marks: 4,
        sentence: "الزورقُ يتحرّكُ في الماءِ.",
        options: ["اسمية", "فعلية"],
        answer: "اسمية",
      },
    ],
    explanation:
      "نوع الجملة يُحدَّد بالكلمة الأولى لا بوجود الفعل فيها: فإن بدأت باسم فهي جملة اسمية، وإن بدأت بفعل فهي جملة فعلية. «التعاونُ قوةٌ» اسمية لأن أولها اسم. و«فاضَ الماءُ على الشاطئِ» فعلية لأنها بدأت بالفعل «فاضَ»، و«على الشاطئِ» شبه جملة متعلّقة بالفعل. و«الزورقُ يتحرّكُ في الماءِ» اسمية لأن أولها اسم «الزورقُ»، و«يتحرّكُ في الماءِ» جملة فعلية في محل رفع خبر؛ فوجود الفعل لا يغيّر النوع.",
  },

  /* 2) إملاء: ثلاثة فروع اختيار من متعدد --------------------------- */
  "q-hamza-fix": {
    id: "q-hamza-fix",
    kind: "mcq",
    instruction:
      "أجيبي عن الفروع الثلاثة الآتية، واختاري الحرف الصحيح من: A, B, C, D.",
    marks: 12,
    difficulty: "يحتاج انتباهًا",
    source: {
      lesson: L2,
      section: "إملاء: همزة القطع وهمزة الوصل — مواضعها والأخطاء الشائعة",
      note: "من تنبيهات الدروس: «حذف رأس الهمزة من إكرام أو إحسان»، ومواضع الوصل في الخماسي والسداسي والتعريف.",
    },
    branches: [
      {
        key: "a",
        kind: "mcq",
        marks: 4,
        stem: "أيُّ الكلمات الآتية كُتبت خطأً؟",
        choices: [
          { key: "A", text: "إحسانٌ" },
          { key: "B", text: "إكرامٌ" },
          { key: "C", text: "احسانٌ" },
          { key: "D", text: "إقبالٌ" },
        ],
        correct: "C",
      },
      {
        key: "b",
        kind: "mcq",
        marks: 4,
        stem: "أيُّ الكلمات الآتية تبدأ بهمزة وصل؟",
        choices: [
          { key: "A", text: "أمّا" },
          { key: "B", text: "استعملَ" },
          { key: "C", text: "إكرامٌ" },
          { key: "D", text: "أكرمَ" },
        ],
        correct: "B",
      },
      {
        key: "c",
        kind: "mcq",
        marks: 4,
        stem: "أيُّ الكلمات الآتية تبدأ بهمزة قطع؟",
        choices: [
          { key: "A", text: "انطلاقٌ" },
          { key: "B", text: "استعمالٌ" },
          { key: "C", text: "اجتهدْ" },
          { key: "D", text: "إلى" },
        ],
        correct: "D",
      },
    ],
    explanation:
      "همزة القطع تُكتب رأساً على الألف وتُنطق في الابتداء والوصل: «إحسانٌ» و«إكرامٌ» و«إقبالٌ» مصادر أفعال رباعية على وزن إفعال، أما «احسانٌ» فقد حُذف رأس الهمزة منها فهو الخطأ. وهمزة الوصل ألف مجرّدة بلا رأس: «استعملَ» فعل سداسي، فهمزته وصل، بخلاف «أمّا» و«أكرمَ» و«إكرامٌ» فكلّها قطع. و«إلى» حرف فهمزته قطع، و«انطلاقٌ» و«استعمالٌ» مصدرا خماسي وسداسي فهمزتهما وصل، و«اجتهدْ» فعل خماسي فهمزته وصل.",
  },

  /* 3) الإعراب الأول — ثلاثة فروع: فعل، فاعل، مفعول به -------------- */
  "q-irab-1": {
    id: "q-irab-1",
    kind: "irab",
    instruction:
      "أعربي كلَّ فرعٍ من فروع الجملة الآتية إعراباً كاملاً في السطر المخصص له.",
    marks: 15,
    difficulty: "متوسط",
    source: {
      lesson: L1,
      section: "قواعد اللغة: الجملة الفعلية — فعل وفاعل ومفعول به",
      note: "الجملة من أمثلة الدرس النموذجية نفسها.",
    },
    sentence: "صنعَ العمّالُ مركباً.",
    branches: [
      {
        key: "a",
        kind: "irab",
        marks: 5,
        irabWords: [
          {
            word: "صنعَ",
            model: "فعل ماضٍ مبني على الفتح.",
            groups: [["فعل ماض", "فعل ماضٍ"], ["مبني على الفتح", "الفتح"]],
          },
        ],
      },
      {
        key: "b",
        kind: "irab",
        marks: 5,
        irabWords: [
          {
            word: "العمّالُ",
            model: "فاعل مرفوع، وعلامة رفعه الضمة الظاهرة على آخره.",
            groups: [["فاعل"], ["مرفوع"], ["ضمة"]],
          },
        ],
      },
      {
        key: "c",
        kind: "irab",
        marks: 5,
        irabWords: [
          {
            word: "مركباً",
            model: "مفعول به منصوب، وعلامته الفتحة الظاهرة على آخره.",
            groups: [["مفعول به"], ["منصوب"], ["فتحة"]],
          },
        ],
      },
    ],
    explanation:
      "الجملة فعلية لأنها بدأت بالفعل «صنعَ»: الفرع (أ) «صنعَ» فعل ماضٍ مبني على الفتح؛ والفرع (ب) «العمّالُ» فاعل مرفوع وعلامة رفعه الضمة الظاهرة؛ والفرع (ج) «مركباً» مفعول به منصوب وعلامته الفتحة الظاهرة. وبذلك اكتملت أركان الجملة الفعلية الثلاثة.",
  },

  /* 4) تصنيف: همزة قطع / همزة وصل ---------------------------------- */
  "q-classify": {
    id: "q-classify",
    kind: "classify",
    instruction: "صنّفي كلَّ كلمةٍ من الكلمات الثلاث: همزة قطع أم همزة وصل؟",
    marks: 9,
    difficulty: "سهل",
    source: {
      lesson: L1,
      section: "إملاء: الهمزة الأولية — همزة القطع وهمزة الوصل",
      note: "الكلمات من أمثلة الدرس في مواضع القطع والوصل.",
    },
    branches: [
      { key: "a", kind: "classify", marks: 3, word: "إكرامٌ", answer: "قطع" },
      { key: "b", kind: "classify", marks: 3, word: "انطلاقٌ", answer: "وصل" },
      { key: "c", kind: "classify", marks: 3, word: "أحمدُ", answer: "قطع" },
    ],
    explanation:
      "ملاك التمييز أمران: النطق عند الوصل، وشكل الرسم. «إكرامٌ» مصدر رباعي و«أحمدُ» اسم، فمَنطوقهما عند الوصل يبقى ظاهراً ورأس الهمزة مرسوم فوق الألف أو تحتها: قطع. و«انطلاقٌ» مصدر خماسي، فتسقط همزته عند الوصل وألفها مجرّدة بلا رأس: وصل.",
  },

  /* 5) المصادر — ثلاثة فروع إكمال ---------------------------------- */
  "q-masdar": {
    id: "q-masdar",
    kind: "fill",
    instruction: "اكتبي مصدر كلِّ فعلٍ من الأفعال الثلاثة في السطر المخصص له.",
    marks: 12,
    difficulty: "متوسط",
    source: {
      lesson: L2,
      section: "قواعد اللغة: المصادر — اسم يدل على حدث مجرد من الزمن",
      note: "من تمارين الدرس: «أذكر مصدر كل من الأفعال: أسهمَ — أخبرَ» ومن لعبة «ألعب وأتعلم»: قرأَ.",
    },
    branches: [
      {
        key: "a",
        kind: "fill",
        marks: 4,
        before: "أسهمَ",
        after: "",
        accept: ["إسهام", "اسهام"],
      },
      {
        key: "b",
        kind: "fill",
        marks: 4,
        before: "أخبرَ",
        after: "",
        accept: ["إخبار", "اخبار"],
      },
      {
        key: "c",
        kind: "fill",
        marks: 4,
        before: "قرأَ",
        after: "",
        accept: ["قراءة", "قراءه", "قرائة"],
      },
    ],
    explanation:
      "المصدر اسمٌ يدلّ على حدثٍ مجرّدٍ من الزمن، وهو أصل الفعل لأن الفعل اشتُقّ منه. «أسهمَ» فعل رباعي على وزن أفعَلَ فمصدره على وزن إفعال: إسهام. و«أخبرَ» رباعي فمصدره إخبار. و«قرأَ» ثلاثي فمصدره قراءة. ولاحظي أنّ «إسهام» و«إخبار» بهمزة قطع لأن فعلهما رباعي.",
  },

  /* 6) الإعراب الثاني — ثلاثة فروع تحتوي كل العناصر الخمسة --------- */
  "q-irab-2": {
    id: "q-irab-2",
    kind: "irab",
    instruction:
      "أعربي كلَّ فرعٍ من فروع الجملة الآتية إعراباً كاملاً، مبيّنةً الفاعل وحرف الجرّ والاسم المجرور والمضاف والمضاف إليه.",
    marks: 16,
    difficulty: "يحتاج انتباهًا",
    source: {
      lesson: L1,
      section: "قواعد اللغة: الجملة الفعلية وشبه الجملة (جار ومجرور ومضاف إليه)",
      note: "جملة مُعدّة وفق مواصفات الاختبار الرسمية، قائمة على أركان الدرس: فعل وفاعل وحرف جر واسم مجرور ومضاف إليه.",
    },
    sentence: "سارَ الصيادُ إلى شاطئِ البحرِ.",
    branches: [
      {
        key: "a",
        kind: "irab",
        marks: 6,
        irabWords: [
          {
            word: "سارَ",
            model: "فعل ماضٍ مبني على الفتح.",
            groups: [["فعل ماض", "فعل ماضٍ"], ["مبني على الفتح", "الفتح"]],
          },
          {
            word: "الصيادُ",
            model: "فاعل مرفوع، وعلامة رفعه الضمة الظاهرة على آخره.",
            groups: [["فاعل"], ["مرفوع"], ["ضمة"]],
          },
        ],
      },
      {
        key: "b",
        kind: "irab",
        marks: 4,
        irabWords: [
          {
            word: "إلى",
            model: "حرف جرّ.",
            groups: [["حرف جر", "حرف جرّ"]],
          },
        ],
      },
      {
        key: "c",
        kind: "irab",
        marks: 6,
        irabWords: [
          {
            word: "شاطئِ",
            model: "اسم مجرور بـ«إلى» وعلامة جره الكسرة الظاهرة على آخره، وهو مضاف.",
            groups: [["اسم مجرور"], ["كسرة"], ["مضاف"], ["إلى", "بإلى", "حرف الجر"]],
          },
          {
            word: "البحرِ",
            model: "مضاف إليه مجرور، وعلامة جره الكسرة الظاهرة على آخره.",
            groups: [["مضاف إليه"], ["مجرور"], ["كسرة"]],
          },
        ],
      },
    ],
    explanation:
      "الفرع (أ): «سارَ» فعل ماضٍ مبني على الفتح، و«الصيادُ» فاعل مرفوع وعلامة رفعه الضمة الظاهرة. والفرع (ب): «إلى» حرف جرّ. والفرع (ج): «شاطئِ» اسم مجرور بـ«إلى» وعلامة جره الكسرة الظاهرة وهو مضاف، و«البحرِ» مضاف إليه مجرور وعلامة جره الكسرة الظاهرة. ولا تُعدّ «إلى شاطئِ البحرِ» جملة، بل شبه جملة متعلّقة بالفعل «سارَ».",
  },

  /* 7) إكمال جمل بكلمات تبدأ بهمزة قطع ----------------------------- */
  "q-hamza-fill": {
    id: "q-hamza-fill",
    kind: "fill",
    instruction:
      "أكملي الجمل الثلاث بكلمةٍ صحيحة تبدأ بهمزة قطع، ثم اكتبي الكلمة كاملةً.",
    marks: 12,
    difficulty: "متوسط",
    source: {
      lesson: L2,
      section: "إملاء: همزة القطع — تطبيقات",
      note: "من تطبيقات الدرس: «أقبلَ الربيعُ… / أخذَ التلميذُ… / كُنْ صاحبَ إرادةٍ».",
    },
    branches: [
      {
        key: "a",
        kind: "fill",
        marks: 4,
        before: "………………",
        after: "الربيعُ بأزهاره الملوّنة.",
        accept: ["أقبل", "اقبل"],
      },
      {
        key: "b",
        kind: "fill",
        marks: 4,
        before: "………………",
        after: "التلميذُ من زميله كتاباً.",
        accept: ["أخذ", "اخذ"],
      },
      {
        key: "c",
        kind: "fill",
        marks: 4,
        before: "كُنْ صاحبَ",
        after: "قويةٍ لتحقّقي أهدافك.",
        accept: ["إرادة", "اراده"],
      },
    ],
    explanation:
      "«أقبلَ» فعل رباعي همزته قطع، و«أخذَ» فعل ثلاثي مهموز همزته أصلية من بنية الكلمة فتقطع، و«إرادةٌ» مصدر رباعي على وزن إفعال فهمزته قطع مكسورة. وانتبهي: «استعارَ» فعل خماسي همزته وصل، فلا تصلح لبداية جملةٍ يُطلب فيها ابتداءٌ بهمزة قطع.",
  },

  /* 8) صح أم خطأ مع اختيار التصحيح — ثلاثة فروع ------------------- */
  "q-sentence-rules": {
    id: "q-sentence-rules",
    kind: "trueFalse",
    instruction:
      "اقرأي العبارات الثلاث، ثم اختاري (صحيح) أو (خطأ)، واختاري التصحيح الصحيح للعبارة الخاطئة.",
    marks: 12,
    difficulty: "يحتاج انتباهًا",
    source: {
      lesson: L1,
      section: "قواعد اللغة: الجملة وشبه الجملة — أخطاء شائعة",
      note: "من تنبيهات الدرس: الحكم على الجملة بوجود فعل، وجعل شبه الجملة جملة مستقلة، واعتبار المركب الناقص جملة.",
    },
    branches: [
      {
        key: "a",
        kind: "trueFalse",
        marks: 4,
        verdictMarks: 2,
        correctionMarks: 2,
        text: "«الزورقُ يتحرّكُ في الماءِ» جملة فعلية؛ لأنها بدأت بفعل.",
        isTrue: false,
        corrections: [
          { key: "A", text: "صحيحة؛ لأن «يتحرّكُ» فعلٌ وقع فيها." },
          { key: "B", text: "خاطئة؛ لأنها جملة اسمية بدأت بالاسم «الزورقُ»." },
          { key: "C", text: "خاطئة؛ لأنها ليست جملة أصلاً." },
        ],
        correctCorrection: "B",
      },
      {
        key: "b",
        kind: "trueFalse",
        marks: 4,
        verdictMarks: 2,
        correctionMarks: 2,
        text: "«في الماءِ» جملة اسمية مستقلة؛ لأنها بدأت بالاسم.",
        isTrue: false,
        corrections: [
          { key: "A", text: "خاطئة؛ إنها شبه جملة من جارٍ ومجرور، وليست جملة تامة." },
          { key: "B", text: "صحيحة؛ لأن «في» اسمٌ و«الماءِ» خبرُها." },
          { key: "C", text: "خاطئة؛ لأنها جملة فعلية." },
        ],
        correctCorrection: "A",
      },
      {
        key: "c",
        kind: "trueFalse",
        marks: 4,
        verdictMarks: 4,
        correctionMarks: 0,
        text: "«صنعَ العمّالُ مركباً» جملة فعلية؛ لأنها بدأت بالفعل «صنعَ».",
        isTrue: true,
      },
    ],
    explanation:
      "المعيار هو تمام الإفادة: فإن تمّ المعنى وبداية الاسم فهي جملة اسمية، وإن بدا بفعل فهي جملة فعلية. «الزورقُ يتحرّكُ في الماءِ» اسمية لأن أولها اسم، وخبرها جملة فعلية في محل رفع؛ ووجود الفعل لا يغيّر النوع. و«في الماءِ» شبه جملة من جار ومجرور متعلّقة بما قبلها وليست جملة؛ فالجار والمجرور والظرف لا يُعدّان جملة. و«صنعَ العمّالُ مركباً» فعلية لأنها بدأت بالفعل «صنعَ».",
  },
};

export const TOTAL_MARKS = DISPLAY_ORDER.reduce(
  (sum, id) => sum + QUESTIONS[id].marks,
  0
);

export const orderedQuestions = (): Question[] =>
  DISPLAY_ORDER.map((id) => QUESTIONS[id]);

/** خريطة المصدر — لمنطقة المعلم فقط */
export const SOURCE_MAP = DISPLAY_ORDER.map((id, i) => {
  const q = QUESTIONS[id];
  return {
    position: i + 1,
    id: q.id,
    kind: q.kind,
    lesson: q.source.lesson,
    section: q.source.section,
    note: q.source.note,
    marks: q.marks,
    branchMarks: q.branches.map((b) => b.marks),
  };
});

export const COVERAGE = (() => {
  const spelling = ["q-hamza-fix", "q-classify", "q-hamza-fill"];
  const irab = ["q-irab-1", "q-irab-2"];
  const grammar = DISPLAY_ORDER.filter((id) => !spelling.includes(id));
  return {
    grammar: grammar.map((id) => QUESTIONS[id]),
    spelling: spelling.map((id) => QUESTIONS[id]),
    irab: irab.map((id) => QUESTIONS[id]),
    grammarCount: grammar.length,
    spellingCount: spelling.length,
    branchCount: DISPLAY_ORDER.reduce(
      (n, id) => n + QUESTIONS[id].branches.length,
      0
    ),
    fromLesson1: DISPLAY_ORDER.filter(
      (id) => QUESTIONS[id].source.lesson === L1
    ).length,
    fromLesson2: DISPLAY_ORDER.filter(
      (id) => QUESTIONS[id].source.lesson === L2
    ).length,
  };
})();
