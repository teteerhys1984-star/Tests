import { gradeRule, isBlank, norm, slipOf, stripLead, lev } from "../lib/grading";

/* =====================================================================
   Grade 5 English L1 L2-NORM2
   Content scope: only Lesson 1 (school) and Lesson 2 (family) of
   syrian-english-curriculum-platform/src/data/grade5Lesson1.ts / grade5Lesson2.ts
   ===================================================================== */

export const F1 = "syrian-english-curriculum-platform/src/data/grade5Lesson1.ts";
export const F2 = "syrian-english-curriculum-platform/src/data/grade5Lesson2.ts";
export const F0 = "syrian-english-curriculum-platform/src/data/curriculum.ts";

export type LessonId = "unit1" | "unit2" | "shared";
export type QuestionLessonId = LessonId | "mixed";
export type Kind = "mcq" | "select" | "text" | "multi" | "vocab";

export interface Item {
  id: string;
  lessonId?: LessonId;
  label: string;
  marks: number;
  kind: Kind;
  heading?: string;
  prompt: string;
  options?: string[];
  answer: string; // model answer shown after submission
  accepted?: string[]; // equivalent accepted answers (teacher key)
  explanation: string;
  rubric?: string; // partial-credit note for the teacher (Arabic)
  chips?: boolean; // prompt is a list of scrambled words
  grade: (resp: string) => number;
}

export interface Ref {
  lesson: string;
  file: string;
  where: string;
  page: string;
}

export interface Question {
  id: string;
  lessonId?: QuestionLessonId;
  title: string;
  instruction: string;
  instructionAr?: string;
  passage?: string[];
  dialogue?: { who: string; text: string }[];
  items: Item[];
  topic: string; // Arabic, teacher only
  skill: string; // Arabic, teacher only
  lessonTag: string; // Arabic, teacher only
  refs: Ref[];
  note: string; // general explanation
}

/* ───────── factories ───────── */
const mcq = (id: string, label: string, marks: number, prompt: string, options: string[], answer: string, explanation: string): Item => ({
  id, label, marks, kind: "mcq", prompt, options, answer, explanation,
  grade: (r) => (r === answer ? marks : 0),
});

const select = (id: string, label: string, marks: number, options: string[], answer: string, explanation: string, prompt = ""): Item => ({
  id, label, marks, kind: "select", prompt, options, answer, explanation,
  grade: (r) => (r === answer ? marks : 0),
});

interface TextOpts {
  id: string; label: string; marks: number; prompt: string; answer: string; accepted: string[];
  explanation: string; heading?: string; rubric?: string;
  partial?: (n: string) => number;
  slip?: boolean;
}
const text = (o: TextOpts): Item => ({
  id: o.id, label: o.label, marks: o.marks, kind: "text", heading: o.heading, prompt: o.prompt,
  answer: o.answer, accepted: o.accepted, explanation: o.explanation, rubric: o.rubric,
  grade: (r) => {
    const n = norm(r);
    if (!n) return 0;
    const acc = o.accepted.map(norm);
    if (acc.includes(n)) return o.marks;
    if (o.partial) return Math.min(o.marks, o.partial(n));
    if (o.slip && slipOf(n, acc)) return Math.max(0, o.marks - 1);
    return 0;
  },
});

const orderItem = (id: string, label: string, scrambled: string, accepted: string[], explanation: string, heading?: string): Item => {
  const main = norm(accepted[0]);
  const sortedMain = main.split(" ").sort().join(" ");
  const first2 = main.split(" ").slice(0, 2).join(" ");
  return {
    id, label, marks: 2, kind: "text", heading, prompt: scrambled, chips: true,
    answer: accepted[0], accepted, explanation,
    rubric: "علامتان للجملة الصحيحة. علامة واحدة إذا استخدمت الطالبة كل الكلمات وبدأت الجملة بشكل صحيح لكن الترتيب بعد ذلك خاطئ.",
    grade: (r) => {
      const n = norm(r);
      if (!n) return 0;
      if (accepted.map(norm).includes(n)) return 2;
      if (n.split(" ").sort().join(" ") === sortedMain && n.split(" ").slice(0, 2).join(" ") === first2) return 1;
      return 0;
    },
  };
};

/* ───────── Vocabulary (12 Arabic prompts, 2 marks each) ───────── */
interface V { ar: string; en: string; acc: string[]; src: string; ex: string }
const VOCAB: V[] = [
  { ar: "مختبر العلوم", en: "science lab", acc: ["science lab", "science laboratory", "science labs"], src: "الدرس الأول", ex: "We do chemical experiments in the science lab." },
  { ar: "ساحة اللعب", en: "playground", acc: ["playground", "school playground"], src: "الدرس الأول", ex: "We play football in the playground at break." },
  { ar: "المقصف", en: "canteen", acc: ["canteen", "school canteen", "cafeteria", "school cafeteria"], src: "الدرس الأول", ex: "There is a canteen in the school, so you don't have to bring a sandwich." },
  { ar: "تصل في الوقت المحدد", en: "arrive on time", acc: ["arrive on time", "arrives on time", "be on time", "come on time", "get there on time", "arrive at school on time", "you arrive on time"], src: "الدرس الأول", ex: "We have to arrive on time." },
  { ar: "مدرسة الحضانة", en: "nursery school", acc: ["nursery school", "nursery", "kindergarten", "preschool", "pre school"], src: "الدرس الأول", ex: "Lili is four years old. She is in nursery school." },
  { ar: "صادق", en: "honest", acc: ["honest", "truthful"], src: "الدرس الأول", ex: "He is an honest boy (the h is silent)." },
  { ar: "أب", en: "father", acc: ["father", "dad", "daddy"], src: "الدرس الثاني", ex: "My father is tall and funny." },
  { ar: "ابنة", en: "daughter", acc: ["daughter"], src: "الدرس الثاني", ex: "She is my aunt's daughter." },
  { ar: "حفيد", en: "grandson", acc: ["grandson"], src: "الدرس الثاني", ex: "My grandfather's grandson is ten." },
  { ar: "عمّة / خالة", en: "aunt", acc: ["aunt", "auntie", "aunty"], src: "الدرس الثاني", ex: "My aunt has got a cat." },
  { ar: "طفل وحيد", en: "only child", acc: ["only child", "only kid"], src: "الدرس الثاني", ex: "I am an only child." },
  { ar: "شجرة العائلة", en: "family tree", acc: ["family tree"], src: "الدرس الثاني", ex: "We label the people on a family tree." },
];

const vocabItems: Item[] = VOCAB.map((v, i) => ({
  id: `vocab-${i + 1}`,
  label: String(i + 1),
  lessonId: v.src === "الدرس الأول" ? "unit1" : "unit2",
  marks: 2,
  kind: "vocab" as Kind,
  prompt: v.ar,
  answer: v.en,
  accepted: v.acc,
  explanation: `${v.ar} = ${v.en}. Example: ${v.ex}`,
  rubric: "علامتان للترجمة الصحيحة (أي صياغة مكافئة مقبولة، ولا يُخصم بسبب الأحرف الكبيرة/الصغيرة). علامة واحدة إذا كان المعنى صحيحاً مع خطأ إملائي واحد في حرف واحد.",
  grade: (r: string) => {
    const n = stripLead(norm(r));
    if (!n) return 0;
    const acc = v.acc;
    if (acc.includes(n)) return 2;
    if (acc.some((a) => lev(n, a) === 1 && a.length >= 5)) return 1;
    return 0;
  },
}));

/* ───────── The ten questions, in the order the student sees them ───────── */
export const QUESTIONS: Question[] = [
  /* 1 · have got / has got (Family) */
  {
    id: "q-havegot",
    lessonId: "unit2",
    title: "Pick the right word",
    instruction: "Choose the correct answer to complete each sentence about a family.",
    items: [
      mcq("hg-a", "a", 2, "My grandparents ____ got a big garden.", ["have", "has", "having", "haves"], "have",
        "“My grandparents” means “they”, so we use have got: They have got a big garden."),
      mcq("hg-b", "b", 2, "Omar is an only child. He ____ got any brothers or sisters.", ["haven't", "hasn't", "doesn't", "isn't"], "hasn't",
        "Omar is “he”, so the negative is hasn't got: He hasn't got any brothers or sisters."),
      mcq("hg-c", "c", 2, "____ your cousin got a pet?", ["Have", "Has", "Does", "Is"], "Has",
        "“Your cousin” is one person (he/she), so the question starts with Has: Has your cousin got a pet?"),
      mcq("hg-d", "d", 2, "Have you got a sister?  — No, I ____.", ["don't", "haven't", "hasn't", "am not"], "haven't",
        "The short answer repeats the helper word of the question: Have you got…? — No, I haven't."),
    ],
    topic: "have got / has got (إثبات، نفي، سؤال، إجابة قصيرة)",
    skill: "اختيار من متعدد",
    lessonTag: "الدرس الثاني – العائلة",
    refs: [
      { lesson: "الدرس الثاني · Unit 2 · Family", file: F2, where: "Vocabulary and Grammar › Have got / has got · possession", page: "الصفحة غير محددة في المصدر (كتاب الطالب ص 6–8)" },
      { lesson: "الدرس الثاني · Unit 2 · Family", file: F2, where: "Pupil's Book › Speaking · Ask and answer about your family", page: "كتاب الطالب ص 6–8" },
    ],
    note: "Have got goes with I / we / you / they; has got with he / she / it. Questions begin with Have / Has; short answers are Yes, I have / No, she hasn't.",
  },

  /* 2 · school places (School) */
  {
    id: "q-places",
    lessonId: "unit1",
    title: "Where in school?",
    instruction: "Read each sentence and choose the place in the school that it describes.",
    items: [
      select("pl-a", "a", 1, ["canteen", "classroom", "computer lab", "corridor", "library", "playground", "science lab", "bathroom"], "canteen",
        "You buy a sandwich or a drink in the canteen.", "You can buy a sandwich or a drink here at break."),
      select("pl-b", "b", 1, ["canteen", "classroom", "computer lab", "corridor", "library", "playground", "science lab", "bathroom"], "science lab",
        "A white coat and chemical experiments belong to the science lab.", "You put on a white coat here and do chemical experiments."),
      select("pl-c", "c", 1, ["canteen", "classroom", "computer lab", "corridor", "library", "playground", "science lab", "bathroom"], "corridor",
        "The corridor is the long place between the rooms. The rule is: Don't run in the corridor, you have to walk.", "This is the long place between the classrooms. We walk here and we do not run."),
      select("pl-d", "d", 1, ["canteen", "classroom", "computer lab", "corridor", "library", "playground", "science lab", "bathroom"], "computer lab",
        "We work on computers in the computer lab.", "You type on a computer and work with a keyboard here."),
      select("pl-e", "e", 1, ["canteen", "classroom", "computer lab", "corridor", "library", "playground", "science lab", "bathroom"], "playground",
        "We run and play games in the playground at break.", "You run, jump and play football here at break."),
    ],
    topic: "أماكن المدرسة (مطابقة وصف بمكان)",
    skill: "مطابقة",
    lessonTag: "الدرس الأول – المدرسة",
    refs: [
      { lesson: "الدرس الأول · Unit 1 · At School", file: F1, where: "Pupil's Book › Listening · Places in the school", page: "كتاب الطالب ص 3–5" },
      { lesson: "الدرس الأول · Unit 1 · At School", file: F1, where: "Workbook › Vocabulary · Fill in the spaces", page: "دفتر التمارين ص 5–7" },
      { lesson: "الدرس الأول · Unit 1 · At School", file: F1, where: "Vocabulary and Grammar › vocabulary (classroom, science lab, computer lab, library, playground, bathroom, canteen, corridor)", page: "—" },
    ],
    note: "All eight places come from the vocabulary list. Three of them (classroom, library, bathroom) are not used as answers.",
  },

  /* 3 · Vocabulary (12 branches × 2) */
  {
    id: "q-vocab",
    lessonId: "mixed",
    title: "Vocabulary",
    instruction: "Write the English word or phrase for each Arabic word.",
    instructionAr: "اكتبي الترجمة الإنجليزية لكل كلمة عربية.",
    items: vocabItems,
    topic: "المفردات (12 فرعاً، علامتان لكل مفردة)",
    skill: "ترجمة / إجابة قصيرة",
    lessonTag: "الدرسان الأول والثاني",
    refs: [
      { lesson: "الدرس الأول · Unit 1 · At School (المفردات 1–6)", file: F1, where: "Vocabulary and Grammar › vocabulary (science lab, playground, canteen, to arrive on time, nursery school, honest)", page: "—" },
      { lesson: "الدرس الثاني · Unit 2 · Family (المفردات 7–12)", file: F2, where: "Vocabulary and Grammar › vocabulary (father, daughter, grandson, aunt, only child, family tree)", page: "—" },
    ],
    note: "The twelve words are taken from the vocabulary lists of both lessons. Equivalent correct translations are accepted and capital letters are ignored.",
  },

  /* 4 · Reading (Family) */
  {
    id: "q-reading",
    lessonId: "unit2",
    title: "Layla's family",
    instruction: "Read the text, then answer the questions.",
    passage: [
      "Hello! My name is Layla. I am ten years old and I come from a big family. My father's name is Fadi. He is tall and very funny. My mother's name is Sana and she is a nurse.",
      "I have got one brother and two sisters. My brother Omar is fourteen. My sisters, Rima and Dana, are seven and four. Dana is too young for school, so she goes to nursery school.",
      "My grandparents live in our street. My grandfather has got white hair and my grandmother is very kind. My aunt Huda hasn't got any children, but she has got a lovely cat.",
    ],
    items: [
      mcq("rd-a", "a", 3, "How many sisters has Layla got?", ["One", "Two", "Three", "Four"], "Two",
        "The text says: “I have got one brother and two sisters.” Rima and Dana are her sisters."),
      text({
        id: "rd-b", label: "b", marks: 3, prompt: "How old is Layla's brother, Omar?",
        answer: "He is fourteen.", accepted: ["fourteen", "14", "he is fourteen", "he's fourteen", "omar is fourteen", "fourteen years old", "he is 14", "he is fourteen years old", "14 years old"],
        explanation: "The text says: “My brother Omar is fourteen.” (Seven and four are the ages of her sisters.)",
        rubric: "3 علامات لأي صياغة تذكر العمر 14/fourteen. لا علامة جزئية.",
        partial: (n) => (/\b(fourteen|14)\b/.test(n) && !/\b(seven|four|7|4|ten|10)\b/.test(n) ? 3 : 0),
      }),
      mcq("rd-c", "c", 3, "Which sentence is true?",
        ["Layla's father is short and quiet.", "Layla's mother is a nurse.", "Layla's brother is seven.", "Layla's aunt has got two children."],
        "Layla's mother is a nurse.",
        "“My mother's name is Sana and she is a nurse.” Her father is tall and funny, Omar is fourteen, and her aunt hasn't got any children."),
    ],
    topic: "قراءة وفهم: فقرة عن عائلة ليلى (أفرادها وأعمارهم وصفاتهم)",
    skill: "قراءة وفهم: اختيار من متعدد + إجابة قصيرة",
    lessonTag: "الدرس الثاني – العائلة (مع إشارة إلى الحضانة من الدرس الأول)",
    refs: [
      { lesson: "الدرس الثاني · Unit 2 · Family", file: F2, where: "Pupil's Book › Reading · John's family (نموذج الفقرة والأسئلة)", page: "كتاب الطالب ص 7 (تمرين 5 قبل القراءة) – ص 6–8" },
      { lesson: "الدرس الثاني · Unit 2 · Family", file: F2, where: "Workbook › Reading · My mother", page: "دفتر التمارين ص 8–10" },
    ],
    note: "The paragraph is an original text that uses only family words, has got / hasn't got, ages and adjectives (tall, funny, kind) from the lesson.",
  },

  /* 5 · Silent h (School) */
  {
    id: "q-silenth",
    lessonId: "unit1",
    title: "Tricky h",
    instruction: "Tick all the words in which the letter h is silent (you do not hear it). Then complete the sentence with a or an.",
    items: [
      {
        id: "sh-a", label: "a", marks: 4, kind: "multi",
        prompt: "Tick the words with a silent h.",
        options: ["hat", "hour", "what", "home", "honest", "he", "behind", "honour"],
        answer: "hour, what, honest, honour",
        explanation: "The h is silent in hour, honest and honour (they begin with a vowel sound). In what, the letters wh sound like /w/, so the h is not heard either. The h is pronounced in hat, home, he and behind.",
        rubric: "علامة واحدة لكل كلمة صحيحة مختارة، ويُخصم علامة عن كل كلمة خاطئة مختارة (الحد الأدنى صفر).",
        grade: (r) => {
          const sel = r.split("|").filter(Boolean);
          const good = new Set(["hour", "what", "honest", "honour"]);
          const right = sel.filter((s) => good.has(s)).length;
          const wrong = sel.length - right;
          return Math.max(0, right - wrong);
        },
      },
      text({
        id: "sh-b", label: "b", marks: 2, prompt: "Write a or an:  Hana is ____ honest girl.",
        answer: "an", accepted: ["an"],
        explanation: "Honest begins with a vowel sound (the h is silent), so we say an honest girl.",
        rubric: "علامتان للإجابة an فقط.",
      }),
    ],
    topic: "الحرف h الصامت و a / an",
    skill: "اختيار متعدد (تحديد) + إكمال",
    lessonTag: "الدرس الأول – المدرسة",
    refs: [
      { lesson: "الدرس الأول · Unit 1 · At School", file: F1, where: "Pupil's Book › Pronunciation · Silent h (hour, honest, honour, what, when, why)", page: "كتاب الطالب ص 3 (صندوق النطق)" },
      { lesson: "الدرس الأول · Unit 1 · At School", file: F1, where: "Vocabulary and Grammar › The silent h", page: "—" },
    ],
    note: "Silent h: hour, honest, honour (vowel sound → an) and wh- = /w/ in what, when, why.",
  },

  /* 6 · irregular plurals (Family) */
  {
    id: "q-plurals",
    lessonId: "unit2",
    title: "More than one",
    instruction: "Write the plural of the word in brackets.",
    items: [
      text({ id: "ip-a", label: "a", marks: 2, prompt: "There are twenty ____ in my class. (child)", answer: "children", accepted: ["children"],
        explanation: "child → children (irregular plural).", rubric: "علامتان للإجابة الصحيحة. لا علامة جزئية لـ childrens." }),
      text({ id: "ip-b", label: "b", marks: 2, prompt: "The two uncles came to the party with their ____. (wife)", answer: "wives", accepted: ["wives"],
        explanation: "wife → wives (f changes to v, then -es).", rubric: "علامتان للإجابة الصحيحة." }),
      text({ id: "ip-c", label: "c", marks: 2, prompt: "Many ____ read books in the school library. (person)", answer: "people", accepted: ["people"],
        explanation: "person → people (irregular plural).", rubric: "علامتان للإجابة الصحيحة." }),
      text({ id: "ip-d", label: "d", marks: 2, prompt: "My grandparents have six ____. (grandchild)", answer: "grandchildren", accepted: ["grandchildren"],
        explanation: "grandchild → grandchildren, like child → children.", rubric: "علامتان للإجابة الصحيحة، وعلامة واحدة عند خطأ إملائي في حرف واحد.", slip: true }),
    ],
    topic: "صيغ الجمع غير المنتظمة",
    skill: "إكمال",
    lessonTag: "الدرس الثاني – العائلة",
    refs: [
      { lesson: "الدرس الثاني · Unit 2 · Family", file: F2, where: "Workbook › Grammar · Write the plural", page: "دفتر التمارين ص 8–10" },
      { lesson: "الدرس الثاني · Unit 2 · Family", file: F2, where: "Pupil's Book › Let's learn · The possessive 's and irregular plurals", page: "كتاب الطالب ص 6–8" },
      { lesson: "الدرس الثاني · Unit 2 · Family", file: F2, where: "Vocabulary and Grammar › Irregular plurals", page: "—" },
    ],
    note: "The four words (child, wife, person, grandchild) are all listed in the lesson's irregular plurals.",
  },

  /* 7 · school rules (School) */
  {
    id: "q-rules",
    lessonId: "unit1",
    title: "Write the rule",
    instruction: "Read each situation and write one rule in a full sentence. Use have to, has to or don't have to.",
    items: [
      {
        id: "ru-a", label: "a", marks: 4, kind: "text",
        prompt: "Situation 1: Many pupils are reading and doing their homework in the library. Write a rule for the library.",
        answer: "We have to be quiet in the library.",
        accepted: ["We have to be quiet in the library.", "Pupils have to keep quiet.", "You have to speak quietly."],
        explanation: "The library is a place for reading, so being quiet is necessary: We have to be quiet. Use have to for I / we / you / they.",
        rubric: "4 علامات: (1) نوع القاعدة: have to (ضرورة)؛ (2) تطابق have/has مع الفاعل؛ (3) فكرة مناسبة للموقف (الهدوء)؛ (4) جملة كاملة بفعل مجرد بعد to.",
        grade: (r) => gradeRule(r, { polarity: "pos", content: /quiet|silen|whisper|noise|noisy|loud|shout|talk|speak|read/ }),
      },
      {
        id: "ru-b", label: "b", marks: 4, kind: "text",
        prompt: "Situation 2: Our school has a canteen, so pupils can buy lunch every day. Write a sentence about bringing food from home.",
        answer: "We don't have to bring a sandwich from home.",
        accepted: ["We don't have to bring a sandwich.", "Pupils don't have to bring lunch from home.", "You don't have to bring food."],
        explanation: "Because there is a canteen, bringing food is not necessary: don't have to. (It is not forbidden — it is just not necessary.)",
        rubric: "4 علامات: (1) don't have to (عدم الضرورة وليس المنع)؛ (2) don't مع I/we/you/they أو doesn't مع he/she؛ (3) فكرة الطعام/الشطيرة/الغداء؛ (4) جملة كاملة بفعل مجرد.",
        grade: (r) => gradeRule(r, { polarity: "neg", content: /sandwich|lunch|food|bring|eat|drink|meal/ }),
      },
      {
        id: "ru-c", label: "c", marks: 4, kind: "text",
        prompt: "Situation 3: Sara's school asks every girl to wear a blue shirt and a grey skirt. Write a sentence about Sara.",
        answer: "Sara has to wear a school uniform.",
        accepted: ["Sara has to wear a blue shirt and a grey skirt.", "She has to wear the school uniform."],
        explanation: "It is a school rule, so it is necessary. Sara is “she”, so we use has to: Sara has to wear a uniform.",
        rubric: "4 علامات: (1) has to (ضرورة)؛ (2) has مع الفاعل المفرد الغائب؛ (3) فكرة الزي/الارتداء؛ (4) جملة كاملة بفعل مجرد.",
        grade: (r) => gradeRule(r, { polarity: "pos", content: /uniform|wear|shirt|skirt|clothes|dress/ }),
      },
    ],
    topic: "قواعد المدرسة: have to / has to / don't have to",
    skill: "كتابة جملة (إنتاج)",
    lessonTag: "الدرس الأول – المدرسة",
    refs: [
      { lesson: "الدرس الأول · Unit 1 · At School", file: F1, where: "Pupil's Book › Speaking · Don't run in the corridor", page: "كتاب الطالب ص 4 (تمرين 4)" },
      { lesson: "الدرس الأول · Unit 1 · At School", file: F1, where: "Pupil's Book › Let's learn · have to and has to", page: "كتاب الطالب ص 3–5" },
      { lesson: "الدرس الأول · Unit 1 · At School", file: F1, where: "Workbook › Writing · Four classroom rules from the text / Things they don't have to do", page: "دفتر التمارين ص 5–7" },
    ],
    note: "have to / has to = necessary; don't have to / doesn't have to = not necessary (this is not the same as “not allowed”).",
  },

  /* 8 · possessive 's (Family) */
  {
    id: "q-possessive",
    lessonId: "unit2",
    title: "Whose is it?",
    instruction: "Choose or write the correct possessive form.",
    items: [
      mcq("po-a", "a", 2, "This is my ____ bedroom. (I have one sister.)", ["sister", "sister's", "sisters", "sisters'"], "sister's",
        "One sister (singular) → add 's: my sister's bedroom."),
      text({
        id: "po-b", label: "b", marks: 3, prompt: "The (teachers / room) is next to the library.  →  The ____ is next to the library.",
        answer: "teachers' room", accepted: ["teachers' room"],
        explanation: "“Teachers” is a regular plural ending in s, so we add only an apostrophe after the s: the teachers' room.",
        rubric: "3 علامات للصيغة الصحيحة teachers' room. علامة واحدة إذا كُتبت الكلمتان بترتيب صحيح مع خطأ في الفاصلة العليا.",
        partial: (n) => (/^teachers?'?s? room$/.test(n) ? 1 : 0),
      }),
      text({
        id: "po-c", label: "c", marks: 3, prompt: "The (children / playground) is very big.  →  The ____ is very big.",
        answer: "children's playground", accepted: ["children's playground"],
        explanation: "“Children” is an irregular plural that does not end in s, so it takes 's like a singular noun: the children's playground (not “childrens'”).",
        rubric: "3 علامات للصيغة الصحيحة children's playground. علامة واحدة إذا كُتبت الكلمتان بترتيب صحيح مع خطأ في الفاصلة العليا (مثل childrens').",
        partial: (n) => (/^childrens?'?s? playground$/.test(n) ? 1 : 0),
      }),
    ],
    topic: "صيغة الملكية 's (مفرد، جمع ينتهي بـ s، جمع غير منتظم)",
    skill: "اختيار + كتابة",
    lessonTag: "الدرس الثاني – العائلة",
    refs: [
      { lesson: "الدرس الثاني · Unit 2 · Family", file: F2, where: "Pupil's Book › Grammar · Complete the sentences using the possessive ('s)", page: "كتاب الطالب ص 6–8" },
      { lesson: "الدرس الثاني · Unit 2 · Family", file: F2, where: "Workbook › Grammar · Write ('s) or (')", page: "دفتر التمارين ص 8–10" },
      { lesson: "الدرس الثاني · Unit 2 · Family", file: F2, where: "Vocabulary and Grammar › The possessive 's", page: "—" },
    ],
    note: "Singular + 's (sister's); regular plural + ' (teachers'); irregular plural + 's (children's).",
  },

  /* 9 · order words + correct mistakes (mixed) */
  {
    id: "q-fix",
    lessonId: "shared",
    title: "Put it right",
    instruction: "Do the two tasks. Write each sentence correctly.",
    items: [
      orderItem("fx-a", "a", "to / be / the / We / library / quiet / in / have", ["We have to be quiet in the library.", "In the library we have to be quiet."],
        "Subject + have to + base verb + place: We have to be quiet in the library.", "Put the words in the right order."),
      orderItem("fx-b", "b", "has / aunt / My / daughters / two / got", ["My aunt has got two daughters."],
        "Subject + has got + object: My aunt has got two daughters."),
      text({
        id: "fx-c", label: "c", marks: 2, heading: "Find the mistake and write the correct sentence.", prompt: "Does she has to wear a uniform?",
        answer: "Does she have to wear a uniform?", accepted: ["Does she have to wear a uniform?", "Does she have to wear a school uniform?"],
        explanation: "After does we use have to, never has to: Does she have to wear a uniform?",
        rubric: "علامتان للجملة الصحيحة. علامة واحدة إذا صُحّح have to لكن بقي خطأ آخر.",
        partial: (n) => (/^does she have to\b/.test(n) ? 1 : 0),
      }),
      text({
        id: "fx-d", label: "d", marks: 2, prompt: "Tom haven't got any cousins.",
        answer: "Tom hasn't got any cousins.", accepted: ["Tom hasn't got any cousins.", "Tom has not got any cousins."],
        explanation: "Tom is “he”, so the negative is hasn't got: Tom hasn't got any cousins.",
        rubric: "علامتان للجملة الصحيحة. علامة واحدة إذا صُحّح hasn't got لكن بقي خطأ آخر.",
        partial: (n) => (/\b(hasn't|has not) got\b/.test(n) ? 1 : 0),
      }),
    ],
    topic: "ترتيب كلمات وتصحيح أخطاء (have to / has got)",
    skill: "ترتيب كلمات + تصحيح",
    lessonTag: "مزيج من الدرسين",
    refs: [
      { lesson: "الدرس الأول · Unit 1 · At School", file: F1, where: "Pupil's Book › Grammar · Put the words in the right order; Reading · Ameer's school (تصحيح الأفعال)", page: "الصفحة غير محددة في المصدر (كتاب الطالب ص 3–5 / دفتر التمارين ص 5–7)" },
      { lesson: "الدرس الثاني · Unit 2 · Family", file: F2, where: "Vocabulary and Grammar › Have got / has got · possession", page: "—" },
    ],
    note: "Word order: subject + verb + rest. After do / does / don't / doesn't we use have to; with he / she / it we use has got / hasn't got.",
  },

  /* 10 · dialogue (mixed grammar in context) */
  {
    id: "q-dialogue",
    lessonId: "shared",
    title: "Finish the chat",
    instruction: "Rama and Dana are talking. Choose the correct words for the gaps.",
    dialogue: [
      { who: "Dana", text: "Hi, Rama! {1} you got any brothers or sisters?" },
      { who: "Rama", text: "Yes, I {2} one sister, Hana. She {3} a cat called Coco." },
      { who: "Dana", text: "Does Hana look after the cat?" },
      { who: "Rama", text: "Yes, she {4} feed Coco every morning. It is her job." },
      { who: "Dana", text: "I see. What about school?" },
      { who: "Rama", text: "At school, we {5} wear a blue uniform. It is a school rule. But we {6} go to school on Fridays, because it is a weekend." },
    ],
    items: [
      select("dl-1", "1", 2, ["Have", "Has", "Do", "Does"], "Have", "Have you got…? is the question with “you”."),
      select("dl-2", "2", 2, ["have got", "has got", "have to", "has to"], "have got", "“I” takes have got: I have got one sister (possession)."),
      select("dl-3", "3", 2, ["has got", "have got", "has to", "have to"], "has got", "“She” takes has got: She has got a cat."),
      select("dl-4", "4", 2, ["has to", "have to", "has got", "have got"], "has to", "Feeding the cat is her job (an obligation), and “she” takes has to: she has to feed Coco."),
      select("dl-5", "5", 2, ["have to", "has to", "don't have to", "doesn't have to"], "have to", "It is a school rule, so it is necessary; “we” takes have to."),
      select("dl-6", "6", 2, ["don't have to", "doesn't have to", "haven't got", "hasn't got"], "don't have to", "Friday is a weekend, so going to school is not necessary: we don't have to go."),
    ],
    topic: "القواعد في سياق حوار: have to / has to + have got / has got",
    skill: "إكمال حوار (اختيار لكل فراغ)",
    lessonTag: "مزيج من الدرسين",
    refs: [
      { lesson: "الدرس الأول · Unit 1 · At School", file: F1, where: "Pupil's Book › Grammar · Circle the correct word (حوار have to / has to)", page: "الصفحة غير محددة في المصدر (كتاب الطالب ص 3–5)" },
      { lesson: "الدرس الثاني · Unit 2 · Family", file: F2, where: "Vocabulary and Grammar › Have got / has got · possession", page: "—" },
    ],
    note: "Each gap has one clear answer from its context: question with “you” (Have), possession (have got / has got), job or rule (have to / has to), not necessary (don't have to).",
  },
];

/* ───────── helpers ───────── */
export const qMarks = (q: Question): number => q.items.reduce((s, i) => s + i.marks, 0);
export const TOTAL_MARKS = QUESTIONS.reduce((s, q) => s + qMarks(q), 0);
export const ALL_ITEMS: Item[] = QUESTIONS.flatMap((q) => q.items);

export type Status = "correct" | "partial" | "wrong" | "blank";

export interface ItemResult {
  item: Item;
  response: string;
  earned: number;
  status: Status;
}
export interface QuestionResult {
  q: Question;
  index: number;
  items: ItemResult[];
  earned: number;
  max: number;
}
export interface ExamResult {
  questions: QuestionResult[];
  score: number;
  total: number;
  percent: number;
  correct: number;
  partial: number;
  wrong: number;
  blank: number;
  branches: number;
}

export function scoreExam(answers: Record<string, string>): ExamResult {
  let score = 0, correct = 0, partial = 0, wrong = 0, blank = 0, branches = 0;
  const questions: QuestionResult[] = QUESTIONS.map((q, index) => {
    const items: ItemResult[] = q.items.map((item) => {
      const response = answers[item.id] ?? "";
      let earned = 0;
      let status: Status = "blank";
      if (!isBlank(response)) {
        earned = Math.round(item.grade(response) * 100) / 100;
        status = earned >= item.marks ? "correct" : earned > 0 ? "partial" : "wrong";
      }
      score += earned;
      branches += 1;
      if (status === "correct") correct += 1;
      else if (status === "partial") partial += 1;
      else if (status === "wrong") wrong += 1;
      else blank += 1;
      return { item, response, earned, status };
    });
    return { q, index, items, earned: items.reduce((s, i) => s + i.earned, 0), max: qMarks(q) };
  });
  return { questions, score, total: TOTAL_MARKS, percent: Math.round((score / TOTAL_MARKS) * 100), correct, partial, wrong, blank, branches };
}

/** how much of a question has been answered (no information about correctness) */
export function progressOf(q: Question, answers: Record<string, string>): "none" | "some" | "all" {
  const n = q.items.filter((i) => !isBlank(answers[i.id])).length;
  if (n === 0) return "none";
  return n === q.items.length ? "all" : "some";
}
