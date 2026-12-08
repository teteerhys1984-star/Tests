/**
 * Grade 5 · English Examination — Grade 5 English L1 (Semester 1)
 *
 * المصدر الحرفي لهذا الملف: المجلد `5th-English-L1-new` في هذا المستودع
 * (src/data/exam.ts) وهو بدوره مبني على:
 *   github.com/jakm92331-debug/English-Curriculum-SY
 *   syrian-english-curriculum-platform/src/data/grade5Lesson1.ts
 *   (Unit 1 · At School — Pupil's Book, Workbook, Vocabulary and Grammar)
 *
 * حُفظت الأسئلة الثمانية والفروع الـ 21 والخيارات والإجابات والشروحات والترتيب
 * والعلامات كما هي. أُضيفت لهذا الملف بيانات وصفية فقط (`title` و`lesson` لكل سؤال)
 * لتغذية تقرير توزيع الدروس وحمولة Google Sheets، دون أي تغيير في المحتوى.
 */

export type McqBranch = {
  kind: "mcq";
  prompt: string;
  options: string[];
  answer: number;
  explain: string;
};

export type TextBranch = {
  kind: "text";
  ar: string;
  en: string;
  accept: string[];
  explain: string;
};

export type OrderBranch = {
  kind: "order";
  prompt: string;
  chips: string[];
  answer: string;
  explain: string;
};

export type Branch = McqBranch | TextBranch | OrderBranch;

export type Question = {
  id: string;
  /** short instruction shown above the branches — never a section/source label */
  instruction: string;
  kind: "vocab" | "reading" | "set";
  passage?: string[];
  /** عنوان وصفي للسؤال — بيانات وصفية للتقرير وحمولة الإرسال، لا يُعرض أثناء الاختبار */
  title: string;
  /** الدرس الذي ينتمي إليه السؤال — لتوزيع العلامات في التقرير */
  lesson: string;
  branches: Branch[];
};

/** اسم الدرس الرئيسي — كما في مصدر المحتوى (Unit 1 · At School). */
export const LESSON_MAIN = "Lesson 1 – Unit 1: At School";

/** الأسئلة الإضافية بطلب المعلمة (Present Simple) — ليست من قواعد Lesson 1. */
export const LESSON_EXTRA = "Extra – Present Simple (teacher-requested additions)";

export const MARKS_PER_BRANCH = 2;

/**
 * Fixed display order. It is hard-coded on purpose so the order never changes
 * on refresh, on restore, or between attempts. It is deliberately mixed:
 * it follows neither the lesson sequence nor the order of the book sections.
 */
export const DISPLAY_ORDER = [
  "ps-routine", // Present Simple (extra)  — 1
  "vocab", // Vocabulary                — 2
  "stages", // Lesson content            — 3
  "reading", // Reading                   — 4
  "silent-h", // Lesson content            — 5
  "do-does", // Present Simple (extra)    — 6
  "word-order", // Lesson content            — 7
  "have-to", // Lesson content            — 8
];

const questions: Question[] = [
  /* ─────────────── extra · Present Simple (1 of 2) ─────────────── */
  {
    id: "ps-routine",
    title: "Present Simple (1) – extra",
    lesson: LESSON_EXTRA,
    kind: "set",
    instruction: "اختر الإجابة الصحيحة.",
    branches: [
      {
        kind: "mcq",
        prompt: "Lina __________ her English homework every evening.",
        options: ["do", "does", "doing", "is do"],
        answer: 1,
        explain:
          "Lina = she, so in the present simple we use “does” with he / she / it. The verb after it stays in its base form: does her homework.",
      },
      {
        kind: "mcq",
        prompt: "My brother and I __________ TV after school.",
        options: ["watches", "watch", "watching", "watchs"],
        answer: 1,
        explain:
          "“My brother and I” = we. We use the base form of the verb with I / we / you / they — no  -s.",
      },
    ],
  },

  /* ─────────────── Vocabulary · 5 Arabic words ─────────────── */
  {
    id: "vocab",
    title: "Vocabulary – five school words",
    lesson: LESSON_MAIN,
    kind: "vocab",
    instruction: "اكتب المقابل الإنكليزي لكل كلمة.",
    branches: [
      {
        kind: "text",
        ar: "الممر",
        en: "corridor",
        accept: ["corridor", "hallway", "the corridor"],
        explain:
          "corridor = الممر. The lesson lists it among the places of the school: we walk, we never run, in the corridors.",
      },
      {
        kind: "text",
        ar: "المكتبة",
        en: "library",
        accept: ["library", "school library", "the library"],
        explain:
          "library = المكتبة. We borrow books from the library, and we have to be quiet there.",
      },
      {
        kind: "text",
        ar: "الزي المدرسي",
        en: "school uniform",
        accept: ["school uniform", "uniform", "a school uniform"],
        explain:
          "school uniform = الزي المدرسي. In the lesson: “She has to wear a school uniform.”",
      },
      {
        kind: "text",
        ar: "ساحة اللعب",
        en: "playground",
        accept: ["playground", "play ground", "school playground", "the playground"],
        explain:
          "playground = ساحة اللعب. We play in the playground at break.",
      },
      {
        kind: "text",
        ar: "مختبر الحاسوب",
        en: "computer lab",
        accept: ["computer lab", "computer laboratory", "computer room", "the computer lab"],
        explain:
          "computer lab = مختبر الحاسوب. Pupils work on computers in the computer lab.",
      },
    ],
  },

  /* ─────────────── Lesson content · the three stages ─────────────── */
  {
    id: "stages",
    title: "The three stages of school",
    lesson: LESSON_MAIN,
    kind: "set",
    instruction: "اختر الإجابة الصحيحة.",
    branches: [
      {
        kind: "mcq",
        prompt: "Lili is four years old. She is in the __________ school.",
        options: ["nursery", "basic", "secondary", "university"],
        answer: 0,
        explain:
          "Nursery school is for the youngest children — in Syria children go to nursery school at the age of three.",
      },
      {
        kind: "mcq",
        prompt: "In Britain, children start secondary school at __________.",
        options: ["five", "eleven", "fifteen", "eighteen"],
        answer: 1,
        explain:
          "In Britain: nursery at three, primary at five, secondary at eleven. In Syria secondary starts at fifteen.",
      },
    ],
  },

  /* ─────────────── Reading · original training passage ─────────────── */
  {
    id: "reading",
    title: "Reading – our school",
    lesson: LESSON_MAIN,
    kind: "reading",
    instruction: "اقرأ النص ثم أجب عن الأسئلة.",
    passage: [
      "Our school is small but very nice. It has twenty classrooms, a library, a science lab and a big playground. On Monday we have computer lessons in the computer lab.",
      "At break I play with my friends in the playground. My friend Sara does not like the playground; she reads story books in the library. We have to keep our classrooms clean, and we have to walk — never run — in the corridors.",
    ],
    branches: [
      {
        kind: "mcq",
        prompt: "What is the text about?",
        options: [
          "The writer's school and its rules",
          "How to do homework at home",
          "A visit to the city",
          "Games at the park",
        ],
        answer: 0,
        explain:
          "The whole text describes the writer's school — its rooms, what the pupils do there and the rules they follow.",
      },
      {
        kind: "mcq",
        prompt: "Where does Sara read her story books?",
        options: ["In the science lab", "In the library", "In the playground", "In the computer lab"],
        answer: 1,
        explain: "The text says: “My friend Sara … reads story books in the library.”",
      },
      {
        kind: "mcq",
        prompt: "What do the pupils have to do in the corridors?",
        options: ["Run fast", "Play football", "Walk", "Shout"],
        answer: 2,
        explain: "“We have to walk — never run — in the corridors.”",
      },
      {
        kind: "mcq",
        prompt: "In the text, the word “break” means:",
        options: ["a short time for play", "a lesson", "an exam", "a long holiday"],
        answer: 0,
        explain:
          "From the context — “At break I play with my friends” — break is the short time between lessons when pupils play.",
      },
    ],
  },

  /* ─────────────── Lesson content · pronunciation ─────────────── */
  {
    id: "silent-h",
    title: "Pronunciation – silent h",
    lesson: LESSON_MAIN,
    kind: "set",
    instruction: "اختر الإجابة الصحيحة.",
    branches: [
      {
        kind: "mcq",
        prompt: "Which word has a silent h?",
        options: ["hat", "home", "hour", "behind"],
        answer: 2,
        explain:
          "The h is silent in hour, honest and honour. In hat, home and behind the h is pronounced.",
      },
      {
        kind: "mcq",
        prompt: "Choose the correct sentence.",
        options: [
          "He is a honest boy.",
          "He is an honest boy.",
          "He is a the honest boy.",
          "He is honest a boy.",
        ],
        answer: 1,
        explain:
          "“honest” begins with a silent h, so the word starts with a vowel sound and we use “an”: an honest boy.",
      },
    ],
  },

  /* ─────────────── extra · Present Simple (2 of 2) ─────────────── */
  {
    id: "do-does",
    title: "Present Simple (2) – extra",
    lesson: LESSON_EXTRA,
    kind: "set",
    instruction: "اختر الإجابة الصحيحة.",
    branches: [
      {
        kind: "mcq",
        prompt: "__________ your sister have to wear a school uniform?",
        options: ["Do", "Does", "Is", "Has"],
        answer: 1,
        explain:
          "“Your sister” = she, so the question takes “Does”. After does we always use “have”, never “has”.",
      },
      {
        kind: "mcq",
        prompt: "Nader __________ the school bus; he walks to school.",
        options: ["don't take", "doesn't take", "doesn't takes", "not take"],
        answer: 1,
        explain:
          "Negative of the present simple with he / she / it: doesn't + base form — “doesn't take”.",
      },
    ],
  },

  /* ─────────────── Lesson content · places (word order) ─────────────── */
  {
    id: "word-order",
    title: "Word order – school places",
    lesson: LESSON_MAIN,
    kind: "set",
    instruction: "رتّب الكلمات لتكوين جملة صحيحة.",
    branches: [
      {
        kind: "order",
        prompt: "Make a sentence with these words.",
        chips: ["library", "from", "I", "the", "books", "borrow"],
        answer: "I borrow books from the library",
        explain:
          "I borrow books from the library. We use “from” with borrow: she borrows stories from the library.",
      },
      {
        kind: "order",
        prompt: "Make a sentence with these words.",
        chips: ["playground", "play", "at", "We", "the", "in", "break"],
        answer: "We play in the playground at break",
        explain:
          "We play in the playground at break. We use “in” with the places of a school, and “at” with school moments: at school, at break.",
      },
    ],
  },

  /* ─────────────── Lesson content · have to / has to ─────────────── */
  {
    id: "have-to",
    title: "have to / has to",
    lesson: LESSON_MAIN,
    kind: "set",
    instruction: "اختر الإجابة الصحيحة.",
    branches: [
      {
        kind: "mcq",
        prompt: "She __________ arrive at school on time.",
        options: ["have to", "has to", "having to", "has"],
        answer: 1,
        explain:
          "She takes “has to”, and the verb after “to” stays in its base form: has to arrive.",
      },
      {
        kind: "mcq",
        prompt: "“You don't have to bring a sandwich.” This means:",
        options: [
          "it is not necessary to bring one",
          "you must not bring one",
          "you must bring one",
          "you cannot bring one",
        ],
        answer: 0,
        explain:
          "don't have to = it is not necessary. “Mustn't” would mean it is forbidden — that is a different meaning.",
      },
    ],
  },
];

export const QUESTIONS_BY_ID: Record<string, Question> = Object.fromEntries(
  questions.map((q) => [q.id, q]),
);

/** The eight main questions, in the exact order the pupil sees them. */
export const EXAM: Question[] = DISPLAY_ORDER.map((id) => {
  const q = QUESTIONS_BY_ID[id];
  if (!q) throw new Error(`Unknown question id: ${id}`);
  return q;
});

export const BRANCH_COUNT = EXAM.reduce((n, q) => n + q.branches.length, 0);
export const TOTAL_MARKS = BRANCH_COUNT * MARKS_PER_BRANCH;

export const LETTERS = ["A", "B", "C", "D"];

export const branchKey = (qid: string, i: number) => `${qid}#${i}`;

export const TEACHER_NOTES = {
  passwordDefault: "somer173",
  examId: "grade-5-english-l1-new",
  addedAt: "08-12-2026",
  source:
    "مجلد المصدر داخل المستودع: 5th-English-L1-new (src/data/exam.ts) — ومصدره الأصلي github.com/jakm92331-debug/English-Curriculum-SY — syrian-english-curriculum-platform/src/data/grade5Lesson1.ts (Grade 5 · Unit 1 · At School · Pupil's Book pp. 3–5, Workbook pp. 5–7).",
  readingNote:
    "قطعة تدريبية أصلية كتبتها لهذا الاختبار، مستوحاة من موضوع الدرس (أماكن المدرسة وقواعدها). ليست نصاً من الكتاب، ولا تُنسب إليه.",
  presentSimpleNote:
    "سؤالا Present Simple (ps-routine و do-does) إضافتان طلبتهما المعلمة. محتوى Lesson 1 في المصدر يركز على have to / has to ولا يتناول قواعد Present Simple، لذا لا يُنسب هذان السؤالان إلى قواعد الدرس.",
  securityNote:
    "كلمة المرور هنا حاجز واجهة في تطبيق يعمل من جهة المتصفح فقط. ليست حماية خادمية، ولا يوجد تشفير أو أمان خادمي في هذا المشروع.",
  correctionsNote:
    "التصحيح المؤكد الوحيد في المحتوى: كتابة أول كلمة في إجابتَي سؤال ترتيب الكلمات بحرف كبير (\"I borrow books from the library\" و\"We play in the playground at break\") بعد أن كانتا بحرف صغير في المصدر. تصحيح إملائي في مفتاح الإجابة لا يغيّر الإجابة المقبولة ولا العلامة لأن التصحيح يتجاهل حالة الأحرف. لا توجد تلميحات إجابات في المصدر.",
  coverage: [
    {
      topic: "أماكن المدرسة ووظيفة كل مكان",
      in: "word-order (جملتا المكتبة وساحة اللعب)، vocab (library / playground / computer lab / corridor)",
    },
    { topic: "مراحل التعليم: nursery, basic, secondary", in: "stages" },
    { topic: "have to / has to للقواعد والوجوب", in: "have-to، وword-order" },
    { topic: "النفي: don't have to = غير ضروري", in: "have-to (الفرع الثاني)" },
    { topic: "النطق: silent h و wh", in: "silent-h" },
    { topic: "قواعد المدرسة والسلوك الصحيح", in: "نص القراءة + have-to" },
    {
      topic: "Present Simple: s/es و do / does",
      in: "ps-routine و do-does — إضافتان بطلب المعلمة، ليستا من قواعد Lesson 1 في المصدر",
    },
    { topic: "قسم Writing", in: "غير مُدرج إطلاقاً — لا فقرات ولا تعبير كتابي" },
  ],
  marksNote:
    "علامة كل فرع 2 — المصدر نفسه يعلن في شاشة البداية: 8 questions · 42 marks، وهو ما يطابق 21 فرعاً × 2.",
  order: DISPLAY_ORDER.map((id, i) => `${i + 1}. ${QUESTIONS_BY_ID[id].id}`),
};
