/* ═══════════════════════════════════════════════════════════════════════
   اختبار اللغة الإنجليزية – الصف الخامس الأساسي – النموذج A
   المحتوى مستمد حصراً من:
   · grade5Lesson1.ts — Unit 1 · At School  (Pupil's Book pp. 3–5 · Workbook pp. 5–7)
   · grade5Lesson2.ts — Unit 2 · Family     (Pupil's Book pp. 6–8 · Workbook pp. 8–10)
   مستودع المصدر: jakm92331-debug/English-Curriculum-SY
   ترتيب الأسئلة متداخل عمداً بين الدرسين (لا يتبع تسلسل الدروس).
   ═══════════════════════════════════════════════════════════════════════ */

export type AccentKey = "primary" | "blush" | "teal" | "sun";
export type SubKind = "text" | "mcq" | "classify";

/** قاعدة علامة جزئية للسؤال المفتوح: إذا تحققت أي مجموعة (AND) من الكلمات */
export interface PartialRule {
  /** تمنح العلامة الكاملة إذا احتوت الإجابة كل كلمات أي مجموعة */
  fullIf: string[][];
  /** تمنح هذه النقاط إذا احتوت الإجابة كل كلمات أي مجموعة (ولم تتحقق fullIf) */
  partialIf: { need: string[][]; points: number };
}

export interface SubQuestion {
  id: string;
  kind: SubKind;
  /** نص السؤال بالإنجليزية (يُعرض LTR) */
  prompt: string;
  /** الكلمة العربية — لسؤال المفردات فقط */
  arabic?: string;
  /** الخيارات — لـ mcq و classify */
  options?: string[];
  /** الإجابة النموذجية المعروضة في المفتاح والتقارير */
  answer: string;
  /** إجابات نصية مقبولة (تُقارن بعد التطبيع: صيغة مكافئة، تجاهل الحالة) */
  accepted?: string[];
  /** معيار تصحيح السؤال المفتوح */
  rubric?: PartialRule;
  points: number;
  /** التفسير/الحل — يظهر بعد التسليم وفي منطقة المعلم */
  explanation: string;
}

export interface Question {
  id: string;
  skillEn: string;
  titleAr: string;
  /** التعليمات بالإنجليزية (تُعرض LTR) */
  instruction: string;
  /** ترجمة التعليمات للعربية (مساعدة للطالبة دون كشف الإجابات) */
  instructionAr: string;
  accent: AccentKey;
  /** منطقة المعلم فقط — لا يظهر للطالبة */
  lesson: string;
  /** منطقة المعلم فقط — ربط بمصدر المحتوى */
  source: string;
  subs: SubQuestion[];
}

export const QUIZ_META = {
  name: "اختبار اللغة الإنجليزية – الصف الخامس الأساسي",
  model: "النموذج A",
  grade: "الصف الخامس",
  totalMarks: 100,
  password: "somer173", // حاجز واجهة فقط — ليس حماية خادمية (انظر ملاحظة منطقة المعلم)
};

export const QUESTIONS: Question[] = [
  /* ────────────────────────── 1 · Vocabulary (24) ────────────────────────── */
  {
    id: "q1",
    skillEn: "Vocabulary",
    titleAr: "اكتبي الكلمة الإنجليزية",
    instruction: "Write the English word for each Arabic word.",
    instructionAr: "اكتبي ترجمة كل كلمة عربية بالإنجليزية في الحقل المخصص لها. لا توجد خيارات أو قرائن مساعدة.",
    accent: "primary",
    lesson: "Unit 1 · At School + Unit 2 · Family (مفردات مشتركة)",
    source:
      "grade5Lesson1.ts: أماكن المدرسة وقواعدها (Pupil's Book pp. 3–5، قائمة المفردات: classroom, library, corridor, uniform, borrow, hour) · grade5Lesson2.ts: جدول مفردات العائلة (Pupil's Book pp. 6–8: family, parents, grandmother, uncle, cousin, pet)",
    subs: [
      {
        id: "q1a",
        kind: "text",
        prompt: "Write the English word:",
        arabic: "غرفة الصف",
        answer: "classroom",
        accepted: ["classroom", "class room"],
        points: 2,
        explanation:
          "غرفة الصف = classroom. من مفردات أماكن المدرسة في الدرس الأول (Speaking: places in our school).",
      },
      {
        id: "q1b",
        kind: "text",
        prompt: "Write the English word:",
        arabic: "المكتبة",
        answer: "library",
        accepted: ["library"],
        points: 2,
        explanation:
          "المكتبة = library. المكان الذي نستعير منه الكتب: “I borrow books from the library.”",
      },
      {
        id: "q1c",
        kind: "text",
        prompt: "Write the English word:",
        arabic: "الممر",
        answer: "corridor",
        accepted: ["corridor", "hall", "hallway"],
        points: 2,
        explanation:
          "الممر = corridor. من قاعدة الدرس الأول: “Don't run in the corridor, you have to walk.”",
      },
      {
        id: "q1d",
        kind: "text",
        prompt: "Write the English word:",
        arabic: "الزي المدرسي",
        answer: "school uniform",
        accepted: ["school uniform", "uniform"],
        points: 2,
        explanation:
          "الزي المدرسي = school uniform (وتُقبل uniform وحدها). من قواعد المدرسة: “We have to wear a school uniform.”",
      },
      {
        id: "q1e",
        kind: "text",
        prompt: "Write the English word:",
        arabic: "يستعير",
        answer: "borrow",
        accepted: ["borrow", "to borrow"],
        points: 2,
        explanation:
          "يستعير = borrow (وتُقبل to borrow). من الدرس الأول: “Where do you borrow books? — I borrow books from the library.”",
      },
      {
        id: "q1f",
        kind: "text",
        prompt: "Write the English word:",
        arabic: "ساعة",
        answer: "hour",
        accepted: ["hour", "clock", "watch"],
        points: 2,
        explanation:
          "ساعة = hour (كلمة الدرس ذات الهمزة الصامتة، وتُقبل clock أو watch لأن الكلمة العربية محتملة). وردت في صندوق النطق: an hour.",
      },
      {
        id: "q1g",
        kind: "text",
        prompt: "Write the English word:",
        arabic: "عائلة",
        answer: "family",
        accepted: ["family"],
        points: 2,
        explanation:
          "عائلة = family. عنوان الدرس الثاني ومفردته الأساسية: “I come from a small family.”",
      },
      {
        id: "q1h",
        kind: "text",
        prompt: "Write the English word:",
        arabic: "والدان",
        answer: "parents",
        accepted: ["parents"],
        points: 2,
        explanation:
          "والدان = parents (جمع father وmother). وردت في نص John's family: “My parents have got two children.”",
      },
      {
        id: "q1i",
        kind: "text",
        prompt: "Write the English word:",
        arabic: "جدّة",
        answer: "grandmother",
        accepted: ["grandmother", "grandma", "granny", "grandmom"],
        points: 2,
        explanation:
          "جدّة = grandmother (وتُقبل الصيغ الودودة grandma / granny). من جدول صلات القرابة في الدرس الثاني.",
      },
      {
        id: "q1j",
        kind: "text",
        prompt: "Write the English word:",
        arabic: "عمّ / خال",
        answer: "uncle",
        accepted: ["uncle"],
        points: 2,
        explanation:
          "عمّ أو خال = uncle. من نص القراءة: “My mother has got a brother. His name is Richard. He is my uncle.”",
      },
      {
        id: "q1k",
        kind: "text",
        prompt: "Write the English word:",
        arabic: "ابن أو ابنة العمّ أو الخال",
        answer: "cousin",
        accepted: ["cousin"],
        points: 2,
        explanation:
          "ابن/ابنة العم أو الخال = cousin. من أسئلة المحادثة في الدرس الثاني: “Have you got any cousins?”",
      },
      {
        id: "q1l",
        kind: "text",
        prompt: "Write the English word:",
        arabic: "حيوان أليف",
        answer: "pet",
        accepted: ["pet", "pets"],
        points: 2,
        explanation:
          "حيوان أليف = pet. من نص John's family: “We've got two pets: a cat called Lucy and a dog called Puppy.”",
      },
    ],
  },

  /* ──────────────── 2 · Grammar: Have got / Has got dialogue (9) ──────────────── */
  {
    id: "q2",
    skillEn: "Grammar",
    titleAr: "أكملي الحوار",
    instruction: "Complete the dialogue. Choose the correct word for each gap.",
    instructionAr: "اختاري الكلمة الصحيحة لكل فراغ في الحوار.",
    accent: "blush",
    lesson: "Lesson 2 – Unit 2: Family",
    source:
      "grade5Lesson2.ts: صيغة have got / has got في نص John's family (“My parents have got two children”, “She has got...”) وأسئلة المحادثة “Have you got any cousins?” (Pupil's Book pp. 6–8)",
    subs: [
      {
        id: "q2a",
        kind: "mcq",
        prompt: "Lina: “______ you got any brothers or sisters?”",
        options: ["Have", "Has", "Are"],
        answer: "Have",
        points: 3,
        explanation:
          "مع you نستخدم Have في السؤال: Have you got...? — (has مع he/she/it فقط).",
      },
      {
        id: "q2b",
        kind: "mcq",
        prompt: "Rana: “Yes, I ______. I've got one brother.”",
        options: ["have", "has", "had"],
        answer: "have",
        points: 3,
        explanation:
          "الإجابة القصيرة مع I هي: Yes, I have. — لا نقول Yes, I has.",
      },
      {
        id: "q2c",
        kind: "mcq",
        prompt: "Lina: “Lovely! ______ your brother got a pet?”",
        options: ["Has", "Have", "Is"],
        answer: "Has",
        points: 3,
        explanation:
          "your brother = he، ومع الغائب المفرد نستخدم Has: Has your brother got...?",
      },
    ],
  },

  /* ──────────────────── 3 · Grammar MCQ: have to (6) ──────────────────── */
  {
    id: "q3",
    skillEn: "Grammar",
    titleAr: "اختاري الجملة الصحيحة",
    instruction: "Choose the correct sentence.",
    instructionAr: "اختاري الجملة الصحيحة قواعدياً من بين الخيارات الأربعة.",
    accent: "teal",
    lesson: "Lesson 1 – Unit 1: At School",
    source:
      "grade5Lesson1.ts: قاعدة have to / has to — “he / she / it + has to” مع مثال “We have to wear a school uniform” وتمرين (Does she have to…?) (Pupil's Book pp. 3–4)",
    subs: [
      {
        id: "q3a",
        kind: "mcq",
        prompt: "Which sentence is correct?",
        options: [
          "She has to wear a school uniform.",
          "She have to wear a school uniform.",
          "She having to wear a school uniform.",
          "She has wear a school uniform.",
        ],
        answer: "She has to wear a school uniform.",
        points: 6,
        explanation:
          "مع She (غائب مفرد) نستخدم has to + الفعل بأصله: She has to wear… — الخيار الثاني يستخدم have، والثالث يضيف ing، والرابع يحذف to، وكلها أخطاء.",
      },
    ],
  },

  /* ──────────────────── 4 · Family relationships (9) ──────────────────── */
  {
    id: "q4",
    skillEn: "Family",
    titleAr: "صلات القرابة",
    instruction: "Who is it? Write the family word or choose the correct answer.",
    instructionAr: "حددي صلة القرابة: اكتبي الكلمة أو اختاري الإجابة الصحيحة.",
    accent: "sun",
    lesson: "Lesson 2 – Unit 2: Family",
    source:
      "grade5Lesson2.ts: جدول صلات القرابة male/female (father, aunt, uncle, nephew…) وأسئلة نص John's family (“She is my aunt”, “He is my uncle”) (Pupil's Book pp. 6–8)",
    subs: [
      {
        id: "q4a",
        kind: "text",
        prompt: "Your father's sister is your ______.",
        answer: "aunt",
        accepted: ["aunt", "auntie", "aunty"],
        points: 3,
        explanation:
          "أخت الأب هي العمّة = aunt (وتُقبل auntie/aunty). قارني بنص القراءة: “My father has got a sister… She is my aunt.”",
      },
      {
        id: "q4b",
        kind: "text",
        prompt: "Your mother's son is your ______.",
        answer: "brother",
        accepted: ["brother"],
        points: 3,
        explanation:
          "ابن أمك هو أخوك = brother. كما في نص الاستماع: “Ben is Clark's brother, and they are both my mother's sons.”",
      },
      {
        id: "q4c",
        kind: "mcq",
        prompt: "Your father's father is your ______.",
        options: ["grandfather", "grandmother", "uncle"],
        answer: "grandfather",
        points: 3,
        explanation:
          "أبو الأب هو الجد = grandfather. (أما grandmother فهي الجدة، وuncle هو العم/الخال.)",
      },
    ],
  },

  /* ──────────────────── 5 · Reading comprehension (10) ──────────────────── */
  {
    id: "q5",
    skillEn: "Reading",
    titleAr: "فهم المقروء",
    instruction: "Read the text, then answer the two questions.",
    instructionAr: "اقرئي النص جيداً ثم أجيبـي عن السؤالين.",
    accent: "primary",
    lesson: "Lesson 1 – Unit 1: At School",
    source:
      "نص أصلي مبني على مفردات grade5Lesson1.ts: أماكن المدرسة (library, classroom, garden) وقواعدها (wear a school uniform, be quiet in the library) وصيغة have to (Pupil's Book pp. 3–5)",
    subs: [
      {
        id: "q5passage",
        kind: "mcq",
        prompt: "", // النص يُعرض من الحقل passage أدناه — هذا الفرع هو سؤال الاختيار الأول
        options: [],
        answer: "",
        points: 0,
        explanation: "",
      },
    ],
  },

  /* ──────────────────── 6 · Irregular plurals (9) ──────────────────── */
  {
    id: "q6",
    skillEn: "Plurals",
    titleAr: "الجمع الشاذ",
    instruction: "Complete each sentence with the correct plural of the word in brackets.",
    instructionAr: "أكملي كل جملة بصيغة الجمع الصحيحة للكلمة بين القوسين.",
    accent: "blush",
    lesson: "Lesson 2 – Unit 2: Family",
    source:
      "grade5Lesson2.ts: جدول الجموع الشاذة — child → children · man → men · woman → women · wife → wives · person → people · family → families (Let's learn, Pupil's Book p. 8)",
    subs: [
      {
        id: "q6a",
        kind: "text",
        prompt: "There are forty ______ playing in the school garden. (child)",
        answer: "children",
        accepted: ["children"],
        points: 3,
        explanation:
          "جمع child الشاذ هو children (لا نضيف s): There are forty children…",
      },
      {
        id: "q6b",
        kind: "text",
        prompt: "The two ______ are carrying big boxes to the classroom. (man)",
        answer: "men",
        accepted: ["men"],
        points: 3,
        explanation: "جمع man الشاذ هو men: The two men are carrying…",
      },
      {
        id: "q6c",
        kind: "text",
        prompt: "My two uncles are here with their families; the two ______ are helping my grandmother. (wife)",
        answer: "wives",
        accepted: ["wives"],
        points: 3,
        explanation:
          "جمع wife الشاذ هو wives (نقلب f إلى v ثم نضيف es): the two wives are helping…",
      },
    ],
  },

  /* ──────────────────── 7 · Silent h — sorting (8) ──────────────────── */
  {
    id: "q7",
    skillEn: "Pronunciation",
    titleAr: "حرف h الصامت",
    instruction: "Is the letter h silent or pronounced in each word? Choose.",
    instructionAr: "هل حرف h صامت أم يُنطق في كل كلمة؟ اختاري التصنيف الصحيح.",
    accent: "teal",
    lesson: "Lesson 1 – Unit 1: At School",
    source:
      "grade5Lesson1.ts: صندوق النطق Silent h — “In what, when and why the letters wh are pronounced /w/… In hour, honest and honour the h is silent too” (Pupil's Book p. 3)",
    subs: [
      {
        id: "q7a",
        kind: "classify",
        prompt: "hour",
        options: ["Silent h", "Pronounced h"],
        answer: "Silent h",
        points: 2,
        explanation:
          "في hour لا ننطق h، بل نبدأ بصوت متحرك، ولذلك نقول an hour.",
      },
      {
        id: "q7b",
        kind: "classify",
        prompt: "happy",
        options: ["Silent h", "Pronounced h"],
        answer: "Pronounced h",
        points: 2,
        explanation: "في happy ننطق h بوضوح: /ˈhæpi/ — نقول a happy day.",
      },
      {
        id: "q7c",
        kind: "classify",
        prompt: "when",
        options: ["Silent h", "Pronounced h"],
        answer: "Silent h",
        points: 2,
        explanation:
          "في what / when / why ننطق wh مثل /w/، أي أن h صامتة.",
      },
      {
        id: "q7d",
        kind: "classify",
        prompt: "home",
        options: ["Silent h", "Pronounced h"],
        answer: "Pronounced h",
        points: 2,
        explanation: "في home ننطق h بوضوح: /həʊm/ — نقول a home.",
      },
    ],
  },

  /* ──────────────────── 8 · Possessive 's (12) ──────────────────── */
  {
    id: "q8",
    skillEn: "Possessive",
    titleAr: "حالة الملكية",
    instruction: "Choose the correct possessive form to complete each sentence.",
    instructionAr: "اختاري صيغة الملكية الصحيحة لإكمال كل جملة.",
    accent: "sun",
    lesson: "Lesson 2 – Unit 2: Family",
    source:
      "grade5Lesson2.ts: قاعدة الملكية — Singular + 's (Lara's) · Plural ending in s + ' (the students' books) · Irregular plural + 's (the children's toys) (Let's learn, Pupil's Book p. 8)",
    subs: [
      {
        id: "q8a",
        kind: "mcq",
        prompt: "This is ______ bag. (Rana)",
        options: ["Rana's", "Ranas", "Rana"],
        answer: "Rana's",
        points: 4,
        explanation:
          "الاسم المفرد يأخذ 's: Rana's bag — مثل Lara's uncle في قاعدة الدرس.",
      },
      {
        id: "q8b",
        kind: "mcq",
        prompt: "Those are the ______ books. (the pupils)",
        options: ["pupils'", "pupils's", "pupil's"],
        answer: "pupils'",
        points: 4,
        explanation:
          "الجمع المنتظم الذي ينتهي بـ s يأخذ فاصلة عليا فقط بعد الـ s: the pupils' books — مثل the students' books في قاعدة الدرس.",
      },
      {
        id: "q8c",
        kind: "mcq",
        prompt: "These are the ______ toys. (the children)",
        options: ["children's", "childrens'", "childrens"],
        answer: "children's",
        points: 4,
        explanation:
          "الجمع الشاذ لا ينتهي بـ s، لذلك يأخذ 's مثل المفرد: the children's toys — وليس childrens'.",
      },
    ],
  },

  /* ──────────────────── 9 · a / an with silent h (4) ──────────────────── */
  {
    id: "q9",
    skillEn: "Pronunciation",
    titleAr: "أداة النكرة a / an",
    instruction: "Choose a or an for each sentence.",
    instructionAr: "اختاري a أو an المناسبة لكل جملة.",
    accent: "primary",
    lesson: "Lesson 1 – Unit 1: At School",
    source:
      "grade5Lesson1.ts: تمرين النطق — “Complete: ……… hour · ……… honest boy · ……… honour · ……… hat → an hour · an honest boy · an honour · a hat” (Pupil's Book p. 3)",
    subs: [
      {
        id: "q9a",
        kind: "mcq",
        prompt: "We have got Maths for ______ hour on Sunday.",
        options: ["a", "an"],
        answer: "an",
        points: 2,
        explanation:
          "hour تبدأ بصوت متحرك لأن h صامتة، لذلك نستخدم an: an hour.",
      },
      {
        id: "q9b",
        kind: "mcq",
        prompt: "Maya is ______ helpful pupil.",
        options: ["a", "an"],
        answer: "a",
        points: 2,
        explanation:
          "في helpful ننطق h (ليست صامتة)، لذلك نستخدم a: a helpful pupil.",
      },
    ],
  },

  /* ──────────────────── 10 · School stages (9) ──────────────────── */
  {
    id: "q10",
    skillEn: "Reading & School",
    titleAr: "مراحل المدرسة",
    instruction: "Read each situation and choose the correct school stage.",
    instructionAr: "اقرئي كل موقف واختاري المرحلة الدراسية الصحيحة حسب ما ورد في الدرس.",
    accent: "blush",
    lesson: "Lesson 1 – Unit 1: At School",
    source:
      "grade5Lesson1.ts: نص القراءة “Schools in Syria and Britain” وجدول المراحل: Syria (Nursery 3 · Basic 6 · Secondary 15) · Britain (Nursery 3 · Primary 5 · Secondary 11) (Pupil's Book p. 4)",
    subs: [
      {
        id: "q10a",
        kind: "mcq",
        prompt: "Omar is six years old and lives in Syria. It is time to start school. Omar goes to ______ school.",
        options: ["basic", "nursery", "secondary"],
        answer: "basic",
        points: 3,
        explanation:
          "في سوريا يلتحق الأطفال بالمدرسة الأساسية (basic school) في سن السادسة حسب نص القراءة.",
      },
      {
        id: "q10b",
        kind: "mcq",
        prompt: "Emma is eleven years old and lives in Britain. This year she starts ______ school.",
        options: ["secondary", "primary", "nursery"],
        answer: "secondary",
        points: 3,
        explanation:
          "في بريطانيا يبدأ الأطفال المدرسة الثانوية (secondary school) في الحادية عشرة.",
      },
      {
        id: "q10c",
        kind: "mcq",
        prompt: "Adam is three years old and lives in Syria. He goes to ______ school.",
        options: ["nursery", "basic", "secondary"],
        answer: "nursery",
        points: 3,
        explanation:
          "في سوريا (كما في بريطانيا) يذهب الأطفال إلى الروضة (nursery school) في سن الثالثة.",
      },
    ],
  },
];

/* ── نص القراءة للسؤال الخامس (يُعرض قبل فرعيه) ─────────────────────────── */
export const READING_PASSAGE = {
  title: "Maya's School",
  paragraphs: [
    "My name is Maya and I am ten years old. I am a pupil at Al-Yasmin School. My school is big and clean. It has got a large library, a computer room and a beautiful garden.",
    "My classroom is next to the library. We have to wear a school uniform, and we have to be quiet in the library. We don't have to go to school on Friday.",
    "I love my school because the teachers are kind and I can borrow my favourite storybooks every week.",
  ],
};

/* فرعا سؤال القراءة — يُعالجان كفرعين مستقلين في التصحيح */
export const READING_SUBS: SubQuestion[] = [
  {
    id: "q5a",
    kind: "mcq",
    prompt: "Where is Maya's classroom?",
    options: [
      "Next to the library",
      "In the garden",
      "Inside the computer room",
      "Behind the school",
    ],
    answer: "Next to the library",
    points: 4,
    explanation:
      "ورد في النص صراحة: “My classroom is next to the library.”",
  },
  {
    id: "q5b",
    kind: "text",
    prompt: "Why does Maya love her school?",
    answer: "Because the teachers are kind and she can borrow her favourite storybooks.",
    accepted: [
      "because the teachers are kind and she can borrow her favourite storybooks",
      "because the teachers are kind and she can borrow storybooks",
      "the teachers are kind and she can borrow her favourite storybooks",
      "the teachers are kind and she can borrow storybooks",
      "because the teachers are kind",
      "the teachers are kind",
      "because she can borrow her favourite storybooks",
      "she can borrow her favourite storybooks",
    ],
    rubric: {
      fullIf: [
        ["teacher", "kind"],
        ["borrow", "book"],
      ],
      partialIf: {
        need: [["teacher"], ["kind"], ["borrow"], ["book"], ["story"]],
        points: 3,
      },
    },
    points: 6,
    explanation:
      "السبب في النص: “I love my school because the teachers are kind and I can borrow my favourite storybooks every week.” — معيار التصحيح: 6 علامات لذكر السببين أو أحدهما كاملاً (المعلمات لطيفات / استعارة القصص)، و3 علامات لجواب ناقص يذكر جزءاً من السبب، وصفر للجواب غير المرتبط بالنص.",
  },
];

/** بناء قائمة الأسئلة النهائية: استبدال حامل نص القراءة بفرعيه الفعليين */
export const FINAL_QUESTIONS: Question[] = QUESTIONS.map((q) =>
  q.id === "q5" ? { ...q, subs: READING_SUBS } : q
);

/* ── فحوصات داخلية (تُستخدم في اختبار القبول scripts/verify.ts) ────────── */
export function selfCheck(): string[] {
  const errors: string[] = [];
  const qs = FINAL_QUESTIONS;
  if (qs.length !== 10) errors.push(`عدد الأسئلة ${qs.length} وليس 10`);
  const vocab = qs[0];
  if (vocab.skillEn !== "Vocabulary") errors.push("السؤال الأول ليس Vocabulary");
  if (vocab.subs.length !== 12) errors.push(`فروع المفردات ${vocab.subs.length} وليس 12`);
  const total = qs.reduce((s, q) => s + q.subs.reduce((a, b) => a + b.points, 0), 0);
  if (total !== 100) errors.push(`مجموع العلامات ${total} وليس 100`);
  for (const q of qs) {
    for (const s of q.subs) {
      if (s.kind === "mcq" || s.kind === "classify") {
        if (!s.options || !s.options.includes(s.answer))
          errors.push(`إجابة ${s.id} غير موجودة ضمن خياراته`);
      }
      if (s.points <= 0) errors.push(`فرع ${s.id} بلا علامات`);
    }
  }
  return errors;
}
