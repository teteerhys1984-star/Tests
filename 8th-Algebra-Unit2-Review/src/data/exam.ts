/**
 * مصدر الأسئلة الوحيد: التفريغ الوارد في ورقة الاختبار الأصلية
 * (الجبر – الصف الثامن – الوحدة الثالثة).
 * لم يُضف سؤال جديد، ولم يُحذف أي سؤال أو فرع، ولم تتغير الأعداد أو الأسس أو الوحدات.
 */

export type Letter = "A" | "B" | "C" | "D";

export interface McqQuestion {
  kind: "mcq";
  no: number;
  section: 1 | 2 | 3;
  prompt: string;
  options: { letter: Letter; tex: string }[];
  answer: Letter;
  marks: number;
  solution: string[];
}

export interface FillBlank {
  /** علامة هذا الفراغ */
  marks: number;
  /** صيغ مقبولة للإجابة (تُطبَّق عليها التطبيع) */
  accepts: string[];
  /** صيغة الإجابة الصحيحة للعرض */
  answerTex: string;
}

export interface FillQuestion {
  kind: "fill";
  no: number;
  section: 1 | 2 | 3;
  prompt: string;
  /** صيغة رياضية منفصلة تظهر بعد النص (السؤالان 9 و11) */
  block?: string;
  blanks: FillBlank[];
  solution: string[];
}

export interface ProblemPart {
  prompt: string;
  marks: number;
  finalMarks: number;
  final: { accepts: string[]; answerTex: string };
  steps: { points: number; text: string; match: string[] }[];
}

export interface ProblemQuestion {
  kind: "problem";
  no: number;
  section: 1 | 2 | 3;
  label: string;
  stem?: string;
  parts: ProblemPart[];
  solution: string[];
}

export type Question = McqQuestion | FillQuestion | ProblemQuestion;

export const EXAM_TITLE = "اختبار الجبر – الصف الثامن – الوحدة الثالثة";
export const TEACHER_PASSWORD = "somer173";

export const SECTIONS: { id: 1 | 2 | 3; title: string; hint: string }[] = [
  {
    id: 1,
    title: "القسم الأول: اختر الإجابة الصحيحة",
    hint: "اضغط على الحرف المناسب.",
  },
  {
    id: 2,
    title: "القسم الثاني: املأ الفراغات التالية بما يناسبها",
    hint: "اكتب الإجابة في الفراغ المناسب، ويمكن كتابة الأسس بالصيغة 7^3.",
  },
  {
    id: 3,
    title: "القسم الثالث: أجب عن المسائل التالية مع توضيح الخطوات",
    hint: "اكتب خطوات الحل ثم الإجابة النهائية.",
  },
];

/* ------------------------------------------------------------------ */
/* القسم الأول – اختيار من متعدد                                        */
/* ------------------------------------------------------------------ */

const MCQ: McqQuestion[] = [
  {
    kind: "mcq",
    no: 1,
    section: 1,
    prompt: "مربع مساحته $9^{12}\\ \\text{cm}^2$، فإن طول ضلعه يساوي:",
    options: [
      { letter: "A", tex: "9^6\\ \\text{cm}" },
      { letter: "B", tex: "9^{10}\\ \\text{cm}" },
      { letter: "C", tex: "3^6\\ \\text{cm}" },
      { letter: "D", tex: "9^{24}\\ \\text{cm}" },
    ],
    answer: "A",
    marks: 2,
    solution: [
      "مساحة المربع = مربع طول الضلع، إذن طول الضلع = $\\sqrt{9^{12}}$.",
      "نصف الأُس: $12 \\div 2 = 6$، وبالتالي طول الضلع = $9^6\\ \\text{cm}$.",
    ],
  },
  {
    kind: "mcq",
    no: 2,
    section: 1,
    prompt: "مكعب حجمه $5^{18}\\ \\text{cm}^3$، فإن طول حرفه يساوي:",
    options: [
      { letter: "A", tex: "5^{15}\\ \\text{cm}" },
      { letter: "B", tex: "5^9\\ \\text{cm}" },
      { letter: "C", tex: "5^6\\ \\text{cm}" },
      { letter: "D", tex: "5^3\\ \\text{cm}" },
    ],
    answer: "C",
    marks: 2,
    solution: [
      "حجم المكعب = مكعب طول الحرف، إذن الحرف = $\\sqrt[3]{5^{18}}$.",
      "نُقسم الأُس على 3: $18 \\div 3 = 6$، إذن طول الحرف = $5^6\\ \\text{cm}$.",
    ],
  },
  {
    kind: "mcq",
    no: 3,
    section: 1,
    prompt: "إذا كان طول ضلع مربع هو $4^3\\ \\text{cm}$، فإن مساحته تساوي:",
    options: [
      { letter: "A", tex: "4^5\\ \\text{cm}^2" },
      { letter: "B", tex: "4^6\\ \\text{cm}^2" },
      { letter: "C", tex: "4^9\\ \\text{cm}^2" },
      { letter: "D", tex: "16^6\\ \\text{cm}^2" },
    ],
    answer: "B",
    marks: 2,
    solution: [
      "المساحة = $(4^3)^2$.",
      "قاعدة $(a^m)^n = a^{m \\times n}$، إذن المساحة = $4^{3 \\times 2} = 4^6\\ \\text{cm}^2$.",
    ],
  },
  {
    kind: "mcq",
    no: 4,
    section: 1,
    prompt: "مكعب حجمه $8^{12}\\ \\text{cm}^3$، فإن مجموع أطوال جميع أحرفه يساوي:",
    options: [
      { letter: "A", tex: "8^4\\ \\text{cm}" },
      { letter: "B", tex: "12 \\times 8^4\\ \\text{cm}" },
      { letter: "C", tex: "12 \\times 8^9\\ \\text{cm}" },
      { letter: "D", tex: "96^4\\ \\text{cm}" },
    ],
    answer: "B",
    marks: 2,
    solution: [
      "طول الحرف = $\\sqrt[3]{8^{12}} = 8^{12 \\div 3} = 8^4\\ \\text{cm}$.",
      "للمكعب 12 حرفاً، إذن مجموع الأطوال = $12 \\times 8^4\\ \\text{cm}$.",
    ],
  },
  {
    kind: "mcq",
    no: 5,
    section: 1,
    prompt:
      "مثلث قائم الزاوية، طولا ضلعيه القائمين $x$ و$4x$، فتكون مساحته بدلالة $x$ هي:",
    options: [
      { letter: "A", tex: "4x^2" },
      { letter: "B", tex: "2x^2" },
      { letter: "C", tex: "5x" },
      { letter: "D", tex: "2x" },
    ],
    answer: "B",
    marks: 2,
    solution: [
      "مساحة المثلث القائم = نصف حاصل ضرب طولي الضلعين القائمين: $\\frac{1}{2} \\times x \\times 4x$.",
      "= $\\frac{1}{2} \\times x \\times 4x = 2x^2$.",
    ],
  },
  {
    kind: "mcq",
    no: 6,
    section: 1,
    prompt:
      "مستطيل طوله يساوي ثلاثة أمثال عرضه، رمزنا لعرضه بالرمز $x$، وكانت مساحته $75\\ \\text{cm}^2$، فإن قيمة $x$ تساوي:",
    options: [
      { letter: "A", tex: "25\\ \\text{cm}" },
      { letter: "B", tex: "5\\ \\text{cm}" },
      { letter: "C", tex: "15\\ \\text{cm}" },
      { letter: "D", tex: "3\\ \\text{cm}" },
    ],
    answer: "B",
    marks: 2,
    solution: [
      "الطول = $3x$، والمساحة = $x \\times 3x = 3x^2$.",
      "$3x^2 = 75 \\Rightarrow x^2 = 25 \\Rightarrow x = 5\\ \\text{cm}$.",
    ],
  },
];

/* ------------------------------------------------------------------ */
/* القسم الثاني – ملء الفراغات                                         */
/* ------------------------------------------------------------------ */

const FILLS: FillQuestion[] = [
  {
    kind: "fill",
    no: 7,
    section: 2,
    prompt:
      "مكعب طول حرفه $6^4\\ \\text{cm}$، يكون حجمه مساوياً لـ ........ $\\text{cm}^3$.",
    blanks: [{ marks: 2, accepts: ["6^12"], answerTex: "6^{12}" }],
    solution: [
      "حجم المكعب = مكعب طول الحرف، إذن الحجم = $(6^4)^3$.",
      "قاعدة $(a^m)^n = a^{m \\times n}$، إذن الحجم = $6^{4 \\times 3} = 6^{12}\\ \\text{cm}^3$.",
    ],
  },
  {
    kind: "fill",
    no: 8,
    section: 2,
    prompt:
      "مربع محيطه $4 \\times 11^5\\ \\text{cm}$، يكون طول ضلعه ........ $\\text{cm}$، وتكون مساحته ........ $\\text{cm}^2$.",
    blanks: [
      { marks: 1, accepts: ["11^5"], answerTex: "11^5\\ \\text{cm}" },
      { marks: 1, accepts: ["11^10"], answerTex: "11^{10}\\ \\text{cm}^2" },
    ],
    solution: [
      "محيط المربع = 4 أضعاف طول الضلع، إذن طول الضلع = $11^5\\ \\text{cm}$.",
      "المساحة = $(11^5)^2 = 11^{5 \\times 2} = 11^{10}\\ \\text{cm}^2$.",
    ],
  },
  {
    kind: "fill",
    no: 9,
    section: 2,
    prompt:
      "إذا كان مجموع أطوال أحرف مكعب هو $10^{10}\\ \\text{cm}$، فإن طول الحرف الواحد يساوي:",
    block: "\\frac{10^{10}}{\\text{........}}\\ \\text{cm}",
    blanks: [{ marks: 2, accepts: ["12"], answerTex: "12" }],
    solution: [
      "للمكعب 12 حرفاً متساوية الطول، إذن طول الحرف = $\\frac{10^{10}}{12}\\ \\text{cm}$، إذن الفراغ = 12.",
    ],
  },
  {
    kind: "fill",
    no: 10,
    section: 2,
    prompt:
      "مثلث قائم الزاوية في $B$، فيه $BC = 6AB$. إذا فرضنا أن $AB = x$، فإن مساحة المثلث بدلالة $x$ هي ........، وإذا كانت مساحته $48\\ \\text{cm}^2$، فإن قيمة $x$ تساوي ........ $\\text{cm}$.",
    blanks: [
      { marks: 1, accepts: ["3x^2"], answerTex: "3x^2\\ \\text{cm}^2" },
      { marks: 1, accepts: ["4", "x=4"], answerTex: "x = 4\\ \\text{cm}" },
    ],
    solution: [
      "الضلعان القائمان: $AB = x$ و $BC = 6AB = 6x$.",
      "المساحة = $\\frac{1}{2} \\times x \\times 6x = 3x^2\\ \\text{cm}^2$.",
      "$3x^2 = 48 \\Rightarrow x^2 = 16 \\Rightarrow x = 4\\ \\text{cm}$.",
    ],
  },
  {
    kind: "fill",
    no: 11,
    section: 2,
    prompt: "مربع مساحته $2^{16}\\ \\text{cm}^2$، فإن محيطه يساوي:",
    block: "4 \\times \\text{........} = 2^{\\text{........}}\\ \\text{cm}",
    blanks: [
      { marks: 1, accepts: ["2^8"], answerTex: "2^8" },
      { marks: 1, accepts: ["10"], answerTex: "10" },
    ],
    solution: [
      "طول الضلع = $\\sqrt{2^{16}} = 2^{16 \\div 2} = 2^8\\ \\text{cm}$.",
      "المحيط = $4 \\times 2^8 = 2^2 \\times 2^8 = 2^{10}\\ \\text{cm}$، إذن الفراغ الثاني = 10.",
    ],
  },
];

/* ------------------------------------------------------------------ */
/* القسم الثالث – المسائل مع الخطوات                                    */
/* ------------------------------------------------------------------ */

const PROBLEMS: ProblemQuestion[] = [
  {
    kind: "problem",
    no: 12,
    section: 3,
    label: "المسألة الأولى – مساحة وحجم",
    parts: [
      {
        prompt:
          "كم يبلغ طول ضلع مربع مساحته $13^{14}\\ \\text{cm}^2$؟",
        marks: 6,
        finalMarks: 2,
        final: { accepts: ["13^7"], answerTex: "13^7\\ \\text{cm}" },
        steps: [
          {
            points: 2,
            text: "طول الضلع = الجذر التربيعي للمساحة: $\\sqrt{13^{14}}$",
            match: ["جذر", "√", "14/2", "14÷2", "14:2"],
          },
          {
            points: 2,
            text: "نصف الأُس: $14 \\div 2 = 7$، إذن الضلع = $13^7\\ \\text{cm}$",
            match: ["14/2", "14÷2", "13^7", "(13^7)^2"],
          },
        ],
      },
      {
        prompt: "كم يبلغ طول حرف مكعب حجمه $9^{24}\\ \\text{cm}^3$؟",
        marks: 6,
        finalMarks: 2,
        final: { accepts: ["9^8"], answerTex: "9^8\\ \\text{cm}" },
        steps: [
          {
            points: 2,
            text: "طول الحرف = الجذر التكعيبي للحجم: $\\sqrt[3]{9^{24}}$",
            match: ["جذر", "√", "∛", "1/3", "24/3"],
          },
          {
            points: 2,
            text: "نُقسم الأُس على 3: $24 \\div 3 = 8$، إذن الحرف = $9^8\\ \\text{cm}$",
            match: ["24/3", "24÷3", "24:3", "9^8"],
          },
        ],
      },
      {
        prompt:
          "كم يبلغ مجموع أطوال أحرف مكعب حجمه $12^{27}\\ \\text{cm}^3$؟",
        marks: 6,
        finalMarks: 2,
        final: { accepts: ["12^10"], answerTex: "12^{10}\\ \\text{cm}" },
        steps: [
          {
            points: 2,
            text: "طول الحرف = $12^{27 \\div 3} = 12^9\\ \\text{cm}$",
            match: ["27/3", "27÷3", "27:3", "12^9", "جذر"],
          },
          {
            points: 2,
            text: "للمكعب 12 حرفاً: $12 \\times 12^9 = 12^{10}\\ \\text{cm}$",
            match: ["12x12^9", "12(12^9)", "12^10", "1212^9"],
          },
        ],
      },
    ],
    solution: [
      "(أ) ضلع المربع: $\\sqrt{13^{14}} = 13^{14 \\div 2} = 13^7\\ \\text{cm}$.",
      "(ب) حرف المكعب: $\\sqrt[3]{9^{24}} = 9^{24 \\div 3} = 9^8\\ \\text{cm}$.",
      "(ج) حرف المكعب: $12^{27 \\div 3} = 12^9\\ \\text{cm}$، ومجموع الأطوال = $12 \\times 12^9 = 12^{10}\\ \\text{cm}$.",
    ],
  },
  {
    kind: "problem",
    no: 13,
    section: 3,
    label: "المسألة الثانية – مساحة ومعادلة",
    stem: "ليكن $EFG$ مثلثاً قائم الزاوية في $E$، علماً أن: $EG = 4EF$. نرمز بالرمز $x$ إلى طول الضلع $EF$ بالسنتيمترات.",
    parts: [
      {
        prompt: "احسب مساحة المثلث $EFG$ بدلالة $x$.",
        marks: 10,
        finalMarks: 4,
        final: { accepts: ["2x^2"], answerTex: "2x^2\\ \\text{cm}^2" },
        steps: [
          {
            points: 3,
            text: "مساحة المثلث القائم = $\\frac{1}{2} \\times EF \\times EG$",
            match: ["½", "1/2", "0.5", "نصف", "EFxEG", "EF·EG"],
          },
          {
            points: 3,
            text: "بما أن $EG = 4EF = 4x$: المساحة = $\\frac{1}{2} \\times x \\times 4x$",
            match: ["4x", "EG=4x", "EG=4EF"],
          },
        ],
      },
      {
        prompt:
          "عند أية قيمة للرمز $x$ تكون مساحة المثلث $72\\ \\text{cm}^2$؟",
        marks: 10,
        finalMarks: 4,
        final: { accepts: ["6", "x=6"], answerTex: "x = 6\\ \\text{cm}" },
        steps: [
          {
            points: 3,
            text: "نضع المساحة = 72: $2x^2 = 72$",
            match: ["2x^2=72", "2x^2", "=72", "72"],
          },
          {
            points: 3,
            text: "$x^2 = 36$، ثم $x = \\sqrt{36} = 6$",
            match: ["36", "√36", "جذر"],
          },
        ],
      },
    ],
    solution: [
      "المساحة = $\\frac{1}{2} \\times x \\times 4x = 2x^2\\ \\text{cm}^2$.",
      "$2x^2 = 72 \\Rightarrow x^2 = 36 \\Rightarrow x = 6\\ \\text{cm}$ (نأخذ القيمة الموجبة).",
    ],
  },
  {
    kind: "problem",
    no: 14,
    section: 3,
    label: "المسألة الثالثة",
    parts: [
      {
        prompt:
          "مستطيل أبعاده $3^7\\ \\text{cm}$ و$3^5\\ \\text{cm}$، ومربع له نفس مساحة هذا المستطيل. أوجد طول ضلع المربع.",
        marks: 10,
        finalMarks: 6,
        final: { accepts: ["3^6"], answerTex: "3^6\\ \\text{cm}" },
        steps: [
          {
            points: 2,
            text: "مساحة المستطيل = $3^7 \\times 3^5 = 3^{7+5} = 3^{12}\\ \\text{cm}^2$",
            match: ["3^12", "7+5", "12"],
          },
          {
            points: 2,
            text: "ضلع المربع = $\\sqrt{3^{12}} = 3^{12 \\div 2}$",
            match: ["√", "جذر", "12/2", "12÷2"],
          },
        ],
      },
      {
        prompt:
          "متوازي مستطيلات أبعاده $2^4\\ \\text{cm}$ و$2^5\\ \\text{cm}$ و$2^6\\ \\text{cm}$، ومكعب له نفس حجم هذا المتوازي. احسب طول حرف المكعب.",
        marks: 6,
        finalMarks: 3,
        final: { accepts: ["2^5"], answerTex: "2^5\\ \\text{cm}" },
        steps: [
          {
            points: 3,
            text: "الحجم = $2^4 \\times 2^5 \\times 2^6 = 2^{4+5+6} = 2^{15}\\ \\text{cm}^3$",
            match: ["2^15", "4+5+6", "15"],
          },
        ],
      },
      {
        prompt: "ثم أوجد مجموع أطوال أحرف هذا المكعب.",
        marks: 6,
        finalMarks: 3,
        final: { accepts: ["384"], answerTex: "12 \\times 2^5 = 384\\ \\text{cm}" },
        steps: [
          {
            points: 3,
            text: "مجموع الأطوال = $12 \\times 2^5 = 12 \\times 32 = 384\\ \\text{cm}$",
            match: ["12x2^5", "12(2^5)", "12×2^5", "384", "12x32"],
          },
        ],
      },
    ],
    solution: [
      "(أ) مساحة المستطيل = $3^7 \\times 3^5 = 3^{12}\\ \\text{cm}^2$، وضلع المربع = $\\sqrt{3^{12}} = 3^6\\ \\text{cm}$.",
      "(ب) حجم المتوازي = $2^4 \\times 2^5 \\times 2^6 = 2^{15}\\ \\text{cm}^3$، وطول حرف المكعب = $\\sqrt[3]{2^{15}} = 2^5\\ \\text{cm}$.",
      "(ج) مجموع أطوال أحرف المكعب = $12 \\times 2^5 = 384\\ \\text{cm}$.",
    ],
  },
  {
    kind: "problem",
    no: 15,
    section: 3,
    label: "المسألة الرابعة",
    parts: [
      {
        prompt:
          "مربع طول ضلعه $x$، ومثلث قائم الزاوية طولا ضلعيه القائمين $2x$ و$9\\ \\text{cm}$. أوجد قيمة $x$ الموجبة التي تجعل مساحة المربع مساوية لمساحة المثلث القائم.",
        marks: 18,
        finalMarks: 5,
        final: { accepts: ["9", "x=9"], answerTex: "x = 9\\ \\text{cm}" },
        steps: [
          {
            points: 4,
            text: "مساحة المربع = $x^2$",
            match: ["x^2"],
          },
          {
            points: 5,
            text: "مساحة المثلث = $\\frac{1}{2} \\times 2x \\times 9 = 9x$",
            match: ["9x", "½", "1/2", "0.5"],
          },
          {
            points: 4,
            text: "$x^2 = 9x \\Rightarrow x(x - 9) = 0$، وبما أن $x$ موجبة فإن $x = 9$",
            match: ["x^2=9x", "x(x-9)", "x-9", "9x"],
          },
        ],
      },
    ],
    solution: [
      "مساحة المربع = $x^2$، ومساحة المثلث = $\\frac{1}{2} \\times 2x \\times 9 = 9x$.",
      "$x^2 = 9x \\Rightarrow x^2 - 9x = 0 \\Rightarrow x(x - 9) = 0$.",
      "وبما أن $x$ قيمة موجبة، إذن $x = 9\\ \\text{cm}$.",
    ],
  },
];

/* ------------------------------------------------------------------ */
/* الترتيب المعروض: ترتيب ورقة الاختبار الأصلية 1 → 15                 */
/* (مع بقاء ترتيب الفروع داخل كل سؤال كما هو)                          */
/* ------------------------------------------------------------------ */

const DISPLAY_ORDER: number[] = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
];

const ALL: Question[] = [...MCQ, ...FILLS, ...PROBLEMS];
const BY_NO = new Map<number, Question>(ALL.map((q) => [q.no, q]));

export const QUESTIONS: Question[] = DISPLAY_ORDER.map((n) => {
  const q = BY_NO.get(n);
  if (!q) throw new Error(`missing question ${n}`);
  return q;
});

export function marksOf(q: Question): number {
  if (q.kind === "mcq") return q.marks;
  if (q.kind === "fill") return q.blanks.reduce((s, b) => s + b.marks, 0);
  return q.parts.reduce((s, p) => s + p.marks, 0);
}

export const TOTAL_MARKS = QUESTIONS.reduce((s, q) => s + marksOf(q), 0);

export const COUNTS = {
  questions: QUESTIONS.length,
  mcq: MCQ.length,
  fills: FILLS.length,
  fillBlanks: FILLS.reduce((s, f) => s + f.blanks.length, 0),
  problems: PROBLEMS.length,
  problemParts: PROBLEMS.reduce((s, p) => s + p.parts.length, 0),
};

export const SECTION_OF = (id: 1 | 2 | 3) =>
  QUESTIONS.filter((q) => q.section === id);

/** كل الأسئلة بترتيبها في ورقة الاختبار الأصلية (لمنطقة المعلم) */
export const ALL_QUESTIONS: Question[] = [...ALL].sort((a, b) => a.no - b.no);
