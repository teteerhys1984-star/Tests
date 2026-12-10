import type { Question } from "../lib/types";

/* ═══════════════════════════════════════════════════════════════════
   GRADE 5 ENGLISH TEST — MODEL C
   Content scope: strictly Unit 1 (At School) + Unit 2 (Family)
   Source repository (content only, files untouched):
   jakm92331-debug/English-Curriculum-SY
     · syrian-english-curriculum-platform/src/data/grade5Lesson1.ts
     · syrian-english-curriculum-platform/src/data/grade5Lesson2.ts
   ═══════════════════════════════════════════════════════════════════ */

export const TEST_META = {
  titleAr: "اختبار اللغة الإنجليزية",
  gradeAr: "الصف الخامس الأساسي",
  model: "C",
  totalPoints: 100,
  source:
    "syrian-english-curriculum-platform/src/data/grade5Lesson1.ts (Unit 1 · At School) + grade5Lesson2.ts (Unit 2 · Family)",
};

export const TEACHER_PASSWORD = "somer173";

export const QUESTIONS: Question[] = [
  /* ────────────────────────── Q1 · VOCABULARY (24) ────────────────────────── */
  {
    id: "q1",
    number: 1,
    titleAr: "المفردات",
    titleEn: "Vocabulary",
    instructionAr: "اكتبي ترجمة كل كلمة أو عبارة إلى اللغة الإنجليزية في الحقل besideها.",
    instructionEn: "Write each word or phrase in English.",
    topic: "mixed",
    points: 24,
    reference:
      "مفردات الوحدة 1 (grade5Lesson1.ts · Vocabulary and Grammar: computer lab, bathroom, roll call, classroom rules, raise your hand, secondary school) + مفردات الوحدة 2 (grade5Lesson2.ts · Vocabulary and Grammar: brother, children, grandfather, niece, nephew, housework). تُقبل الترجمات المكافئة صحيحة المعنى.",
    subs: [
      {
        id: "q1-v1", label: "مختبر الحاسوب", points: 2, fuzzy: true,
        kind: "text", prompt: "مختبر الحاسوب",
        accepted: ["computer lab", "the computer lab", "a computer lab", "computer room"],
        explanation: "الترجمة المقررة في مفردات الدرس الأول: computer lab (مختبر الحاسوب). تُقبل computer room كمعنى مكافئ.",
      },
      {
        id: "q1-v2", label: "الحمّام", points: 2, fuzzy: true,
        kind: "text", prompt: "الحمّام",
        accepted: ["bathroom", "the bathroom", "a bathroom", "bathrooms", "toilet", "toilets", "the toilet", "restroom"],
        explanation: "في مفردات الدرس الأول: bathroom (الحمّام). تُقبل toilet كمرادف صحيح المعنى.",
      },
      {
        id: "q1-v3", label: "التفقد / مناداة الأسماء", points: 2,
        kind: "text", prompt: "التفقد / مناداة الأسماء",
        accepted: ["roll call", "the roll call", "register", "the register", "registration", "rollcall"],
        explanation: "وردت في قراءة الدرس الأول (Ameer's school): the teacher reads the roll call، والمقابل البريطاني الشائع register. تُقبل الصيغتان.",
      },
      {
        id: "q1-v4", label: "قواعد الصف", points: 2,
        kind: "text", prompt: "قواعد الصف",
        accepted: ["classroom rules", "class rules", "the classroom rules", "the class rules", "rules of the classroom", "rules of the class"],
        explanation: "في مفردات الدرس الأول: classroom rules (قواعد الصف). تُقبل class rules كمكافئ.",
      },
      {
        id: "q1-v5", label: "ترفع يدك", points: 2,
        kind: "text", prompt: "ترفع يدك",
        accepted: [
          "raise your hand", "to raise your hand", "raise my hand", "raise the hand",
          "put up your hand", "put your hand up", "put up my hand", "put my hand up",
          "raise your hands", "you raise your hand",
        ],
        explanation: "في مفردات الدرس الأول: to raise your hand (ترفع يدك)، وورد في نموذج الكتابة put our hand up. تُقبل الصيغتان بضمائر مختلفة.",
      },
      {
        id: "q1-v6", label: "المدرسة الثانوية", points: 2, fuzzy: true,
        kind: "text", prompt: "المدرسة الثانوية",
        accepted: ["secondary school", "the secondary school", "a secondary school", "secondary"],
        explanation: "في مفردات الدرس الأول: secondary school (المدرسة الثانوية).",
      },
      {
        id: "q1-v7", label: "أخ", points: 2, fuzzy: true,
        kind: "text", prompt: "أخ",
        accepted: ["brother", "a brother", "my brother"],
        explanation: "في مفردات الدرس الثاني: brother (أخ).",
      },
      {
        id: "q1-v8", label: "أطفال / أولاد", points: 2, fuzzy: true,
        kind: "text", prompt: "أطفال / أولاد",
        accepted: ["children", "kids", "boys", "the children"],
        explanation: "في مفردات الدرس الثاني: children (أطفال / أولاد). تُقبل kids وboys كمكافئات للمعنى الثاني.",
      },
      {
        id: "q1-v9", label: "جدّ", points: 2, fuzzy: true,
        kind: "text", prompt: "جدّ",
        accepted: ["grandfather", "grandpa", "grandad", "granddad", "my grandfather", "grand father"],
        explanation: "في مفردات الدرس الثاني: grandfather (جدّ). تُقبل الصيغ الودية grandpa/grandad.",
      },
      {
        id: "q1-v10", label: "ابنة الأخ أو الأخت", points: 2, fuzzy: true,
        kind: "text", prompt: "ابنة الأخ أو الأخت",
        accepted: ["niece", "a niece", "my niece"],
        explanation: "في مفردات الدرس الثاني: niece (ابنة الأخ أو الأخت).",
      },
      {
        id: "q1-v11", label: "ابن الأخ أو الأخت", points: 2, fuzzy: true,
        kind: "text", prompt: "ابن الأخ أو الأخت",
        accepted: ["nephew", "a nephew", "my nephew"],
        explanation: "في مفردات الدرس الثاني: nephew (ابن الأخ أو الأخت).",
      },
      {
        id: "q1-v12", label: "أعمال المنزل", points: 2,
        kind: "text", prompt: "أعمال المنزل",
        accepted: ["housework", "the housework", "house work", "chores", "house chores", "household chores", "household work"],
        explanation: "في قراءة الدرس الثاني (My mother): She does all the housework، ومفردات الدرس: housework (أعمال المنزل). تُقبل chores كمكافئ.",
      },
    ],
  },

  /* ────────────────────────── Q2 · SCHOOL PLACES (8) ──────────────────────── */
  {
    id: "q2",
    number: 2,
    titleAr: "أماكن في المدرسة",
    titleEn: "School Places",
    instructionAr: "اقرئي كل وصف واكتبي اسم المكان المناسب من كلمات الدرس.",
    instructionEn: "Read each description and write the name of the place.",
    topic: "school",
    points: 8,
    reference:
      "أماكن المدرسة في grade5Lesson1.ts: Speaking (library, playground, computer lab…) + Workbook Vocabulary exercise (bathroom, science lab…).",
    subs: [
      {
        id: "q2-a", label: "الوصف a", points: 2, fuzzy: true,
        kind: "text",
        prompt: "We borrow books and read stories here. It is quiet. → the ____________",
        accepted: ["library", "the library", "a library", "school library"],
        explanation: "I borrow books from the library (تمرين الاستماع في الدرس الأول).",
      },
      {
        id: "q2-b", label: "الوصف b", points: 2, fuzzy: true,
        kind: "text",
        prompt: "We work on computers and have our computer lessons in this room. → the ____________",
        accepted: ["computer lab", "the computer lab", "a computer lab", "computer room"],
        explanation: "They work on computers in the computer lab (تمرين المفردات في كتاب الأنشطة).",
      },
      {
        id: "q2-c", label: "الوصف c", points: 2, fuzzy: true,
        kind: "text",
        prompt: "The children run and play football here at break. → the ____________",
        accepted: ["playground", "the playground", "a playground", "play ground", "school playground"],
        explanation: "The children run and play football here at break → playground (تمرين الاستماع في الدرس الأول).",
      },
      {
        id: "q2-d", label: "الوصف d", points: 2, fuzzy: true,
        kind: "text",
        prompt: "There are taps, soap and mirrors in this room. We wash our hands here. → the ____________",
        accepted: ["bathroom", "the bathroom", "a bathroom", "toilet", "the toilet", "toilets"],
        explanation: "I wash my hands in the bathroom (تمرين المفردات في كتاب الأنشطة، الدرس الأول).",
      },
    ],
  },

  /* ────────────────────── Q3 · HAVE GOT / HAS GOT (8) ─────────────────────── */
  {
    id: "q3",
    number: 3,
    titleAr: "القاعدة: have got / has got",
    titleEn: "Have got · Has got",
    instructionAr: "أكملي، وحوّلي إلى النفي، وكوّني سؤالاً باستخدام have got / has got.",
    instructionEn: "Complete the sentence, make it negative, then make a question.",
    topic: "family",
    points: 8,
    reference:
      "قاعدة have got / has got في grade5Lesson2.ts (قسم Vocabulary and Grammar: النفي haven't got / hasn't got، والسؤال بتقديم Have / Has قبل الفاعل).",
    subs: [
      {
        id: "q3-a", label: "إكمال الجملة المثبتة", points: 2,
        kind: "text",
        prompt: "My parents ____________ got two children: my baby sister and me.",
        accepted: ["have", "have got"],
        explanation: "الفاعل My parents جمع → have got (مثل: My parents have got two children في نص John's family).",
      },
      {
        id: "q3-b", label: "التحويل إلى النفي", points: 3,
        kind: "text", wide: true,
        prompt: "Make it negative: She has got short brown hair.",
        accepted: [
          "she hasn't got short brown hair",
          "she has not got short brown hair",
          "she hasn't got short brown hair now",
        ],
        partial: [
          { contains: ["hasn't got"], points: 2, note: "استخدمت hasn't got بشكل صحيح مع نقص بسيط في الجملة." },
          { contains: ["has not got"], points: 2, note: "استخدمت has not got بشكل صحيح مع نقص بسيط في الجملة." },
          { contains: ["not"], points: 1, note: "حاولت النفي لكن الصيغة غير مكتملة (الصحيح: hasn't got)." },
        ],
        explanation: "النفي مع she: hasn't got (أو has not got) — من قاعدة الدرس الثاني: He hasn't got a pet.",
      },
      {
        id: "q3-c", label: "تكوين السؤال", points: 3,
        kind: "text", wide: true,
        prompt: "Make a question: Maya has got a small cat.",
        accepted: ["has maya got a small cat", "has maya got a cat", "has she got a small cat"],
        partial: [
          { contains: ["has maya got"], points: 2, note: "بنية السؤال صحيحة تقريباً مع خطأ بسيط في بقية الجملة." },
          { contains: ["has", "maya", "got"], points: 1, note: "عناصر السؤال موجودة لكن الترتيب غير صحيح (الصحيح: Has Maya got …?)." },
        ],
        explanation: "لتكوين السؤال نقدّم Has قبل الفاعل: Has Maya got a small cat? (نمط: Has he got a pet? في الدرس الثاني).",
      },
    ],
  },

  /* ──────────────────── Q4 · HAVE TO DIALOGUE (9) ─────────────────────────── */
  {
    id: "q4",
    number: 4,
    titleAr: "قواعد المدرسة: حوار",
    titleEn: "School Rules Dialogue",
    instructionAr: "اختاري الصيغة الصحيحة لكل فراغ في الحوار بين لينا وسارة.",
    instructionEn: "Choose the correct form for each gap: have to · has to · don't have to · doesn't have to.",
    topic: "school",
    points: 9,
    reference:
      "قاعدة have to / has to في grade5Lesson1.ts (Let's learn: I/we/you/they + have to، he/she/it + has to، النفي don't/doesn't have to).",
    dialogue: {
      lines: [
        { speaker: "Lina", parts: ["Hi Sara! Do you ", { blank: "q4-1" }, " wear a school uniform at your school?"] },
        { speaker: "Sara", parts: ["Yes, I do. My little brother ", { blank: "q4-2" }, " wear one too, but he doesn't like it!"] },
        { speaker: "Lina", parts: ["Lucky you! I ", { blank: "q4-3" }, " wear a uniform at my school — I wear jeans and a T-shirt."] },
      ],
    },
    subs: [
      {
        id: "q4-1", label: "الفراغ 1 (Do you …?)", points: 3,
        kind: "mcq", prompt: "Do you ______ wear a school uniform?",
        choices: ["have to", "has to", "don't have to", "doesn't have to"],
        answer: 0,
        explanation: "بعد Do you نستخدم have to: السؤال Do you have to …? (قاعدة الدرس الأول: بعد do/does يأتي have to دائماً).",
      },
      {
        id: "q4-2", label: "الفراغ 2 (My little brother …)", points: 3,
        kind: "mcq", prompt: "My little brother ______ wear one too.",
        choices: ["have to", "has to", "don't have to", "doesn't have to"],
        answer: 1,
        explanation: "My little brother = he → has to (السياق مثبت لأنه يرتدي الزي فعلاً).",
      },
      {
        id: "q4-3", label: "الفراغ 3 (I …)", points: 3,
        kind: "mcq", prompt: "I ______ wear a uniform at my school.",
        choices: ["have to", "has to", "don't have to", "doesn't have to"],
        answer: 2,
        explanation: "لينا لا ترتدي زياً موحداً (ترتدي jeans) → النفي مع I: don't have to.",
      },
    ],
  },

  /* ──────────────────────── Q5 · READING (10) ─────────────────────────────── */
  {
    id: "q5",
    number: 5,
    titleAr: "فهم المقروء: عائلة مايا",
    titleEn: "Reading: Maya's Family",
    instructionAr: "اقرئي النص ثم أجيبي عن الأسئلة الثلاثة.",
    instructionEn: "Read the text, then answer the three questions.",
    topic: "family",
    points: 10,
    reference:
      "فقرة أصلية للنموذج C مبنية على مفردات الوحدة 2 (grade5Lesson2.ts: أفراد العائلة، have got، صلات القرابة uncle/aunt/cousin، nursery school من الدرس الأول).",
    passage: {
      title: "Maya's Family",
      paragraphs: [
        "Hello! My name is Maya and I am ten years old. There are five people in my family: my father, my mother, my brother and my sister.",
        "My father's name is Nader and he is a doctor. My mother's name is Salma and she is a teacher. My brother Sami is fifteen, and my little sister Lina is only three — she goes to nursery school!",
        "My father has got a brother called Fadi. He is my uncle, and his daughter Nour is my cousin. We have got a small cat called Snow. I love my family very much.",
      ],
    },
    subs: [
      {
        id: "q5-a", label: "اختيار من متعدد", points: 3,
        kind: "mcq",
        prompt: "How many people are there in Maya's family?",
        choices: ["Four", "Five", "Six"],
        answer: 1,
        explanation: "تقول مايا: There are five people in my family (الأب والأم والأخ والأخت ومايا).",
      },
      {
        id: "q5-b", label: "صح أم خطأ", points: 3,
        kind: "tf",
        prompt: "Salma is a doctor.",
        answer: false,
        explanation: "خطأ: سلمى معلمة (she is a teacher)؛ الطبيب هو الأب نادر.",
      },
      {
        id: "q5-c", label: "إجابة قصيرة", points: 4,
        kind: "text", wide: true,
        prompt: "Who is Nour? (Write a full sentence.)",
        accepted: [
          "she is maya's cousin", "she is mayas cousin", "nour is maya's cousin", "nour is mayas cousin",
          "she is her cousin", "she is the cousin", "maya's cousin", "mayas cousin", "her cousin",
          "she is fadi's daughter", "she is fadis daughter", "she is the daughter of fadi",
          "she is her uncle's daughter", "she is her uncles daughter", "she is the daughter of maya's uncle",
          "nour is the daughter of fadi", "she is her cousin nour",
        ],
        partial: [
          { contains: ["cousin"], points: 4, note: "ذكرت صلة القرابة الصحيحة (cousin)." },
          { contains: ["uncle"], points: 2, note: "أشارت إلى العم دون ذكر كلمة cousin." },
          { contains: ["fadi", "daughter"], points: 2, note: "ذكرت أنها ابنة فادي دون كلمة cousin." },
        ],
        explanation: "نور هي ابنة العم فادي، أي أنها cousin (ابنة العم/الخال) لمايا: She is Maya's cousin.",
      },
    ],
  },

  /* ────────────────────────── Q6 · SILENT H (8) ───────────────────────────── */
  {
    id: "q6",
    number: 6,
    titleAr: "النطق: حرف H الصامت",
    titleEn: "The Silent h",
    instructionAr: "اضغطي على الكلمات التي يكون فيها حرف h صامتاً (لا نلفظه)، ثم اختاري a أو an.",
    instructionEn: "Tap every word where the letter h is silent, then choose a or an.",
    topic: "school",
    points: 8,
    reference:
      "النطق في grade5Lesson1.ts: the silent h in what, when, why, hour, honest and honour — an hour, an honest boy, a hat.",
    subs: [
      {
        id: "q6-words", label: "تحديد الكلمات (6 كلمات)", points: 6,
        kind: "select", perOption: 1,
        prompt: "Which words have a silent h? Tap all the words where you cannot hear the h.",
        options: [
          { word: "hour", silent: true },
          { word: "house", silent: false },
          { word: "honest", silent: true },
          { word: "hat", silent: false },
          { word: "what", silent: true },
          { word: "when", silent: true },
        ],
        explanation: "الـ h صامتة في hour وhonest (وبداية الكلمة صوت علة) وفي what وwhen لأن wh تُلفظ /w/. أما house وhat فالـ h فيهما ملفوظة. علامة واحدة لكل كلمة حُددت حالتها بشكل صحيح.",
      },
      {
        id: "q6-an", label: "اختيار a أو an", points: 2,
        kind: "mcq",
        prompt: "My father waits for me for ______ hour after school.",
        choices: ["a", "an"],
        answer: 1,
        explanation: "hour تبدأ بصوت علة لأن الـ h صامتة، لذلك نستخدم an: an hour (كما في الدرس: an hour, an honest boy).",
      },
    ],
  },

  /* ─────────────────────── Q7 · IRREGULAR PLURALS (8) ─────────────────────── */
  {
    id: "q7",
    number: 7,
    titleAr: "الجمع غير المنتظم",
    titleEn: "Irregular Plurals",
    instructionAr: "اكتبي صيغة الجمع الصحيحة لكل كلمة.",
    instructionEn: "Write the correct plural form of each word.",
    topic: "family",
    points: 8,
    reference:
      "الجمع غير المنتظم في grade5Lesson2.ts (Let's learn: child → children, man → men, wife → wives, person → people…).",
    subs: [
      {
        id: "q7-a", label: "child", points: 2, fuzzy: true,
        kind: "text", prompt: "one child → two ____________",
        accepted: ["children"],
        explanation: "child → children (جمع غير منتظم من جدول الدرس الثاني).",
      },
      {
        id: "q7-b", label: "man", points: 2, fuzzy: true,
        kind: "text", prompt: "one man → three ____________",
        accepted: ["men"],
        explanation: "man → men (يتغير حرف العلة داخل الكلمة).",
      },
      {
        id: "q7-c", label: "wife", points: 2, fuzzy: true,
        kind: "text", prompt: "one wife → two ____________",
        accepted: ["wives"],
        explanation: "wife → wives (تتحول f إلى v ثم نضيف es).",
      },
      {
        id: "q7-d", label: "person", points: 2, fuzzy: true,
        kind: "text", prompt: "one person → many ____________",
        accepted: ["people"],
        explanation: "person → people (جمع غير منتظم يُحفظ كما هو).",
      },
    ],
  },

  /* ───────────────────────── Q8 · SCHOOL STAGES (8) ───────────────────────── */
  {
    id: "q8",
    number: 8,
    titleAr: "مراحل المدرسة في سوريا وبريطانيا",
    titleEn: "Stages of School",
    instructionAr: "اختاري المرحلة الدراسية الصحيحة لكل طفل حسب المعلومات الواردة في الدرس.",
    instructionEn: "Choose the right stage of school for each child, according to the lesson.",
    topic: "school",
    points: 8,
    reference:
      "مراحل الدراسة في grade5Lesson1.ts (Reading: سوريا — الحضانة 3، التعليم الأساسي 6 (الصفوف 1–9)، الثانوية 15 · بريطانيا — الحضانة 3، الابتدائية 5، الثانوية 11).",
    subs: [
      {
        id: "q8-a", label: "عمر — 7 سنوات — سوريا", points: 2,
        kind: "mcq",
        prompt: "Omar is seven years old. He lives in Syria. He is at ____________.",
        choices: ["nursery school", "basic / primary school", "secondary school"],
        answer: 1,
        explanation: "في سوريا يبدأ التعليم الأساسي في السادسة (مثل مثال الدرس: Adam is seven — he is in basic school).",
      },
      {
        id: "q8-b", label: "إيما — 13 سنة — بريطانيا", points: 2,
        kind: "mcq",
        prompt: "Emma is thirteen years old. She lives in Britain. She is at ____________.",
        choices: ["nursery school", "basic / primary school", "secondary school"],
        answer: 2,
        explanation: "في بريطانيا تبدأ المدرسة الثانوية في الحادية عشرة، فعمر 13 عاماً يعني secondary school.",
      },
      {
        id: "q8-c", label: "رشا — 17 سنة — سوريا", points: 2,
        kind: "mcq",
        prompt: "Rasha is seventeen years old. She lives in Syria. She is at ____________.",
        choices: ["nursery school", "basic / primary school", "secondary school"],
        answer: 2,
        explanation: "في سوريا تبدأ الثانوية في الخامسة عشرة (مثل مثال الدرس: Rasha is seventeen — she is in secondary school).",
      },
      {
        id: "q8-d", label: "جاك — 9 سنوات — بريطانيا", points: 2,
        kind: "mcq",
        prompt: "Jack is nine years old. He lives in Britain. He is at ____________.",
        choices: ["nursery school", "basic / primary school", "secondary school"],
        answer: 1,
        explanation: "في بريطانيا تكون المرحلة من 5 إلى 11 عاماً primary school (وهي مرحلة التعليم الأساسي هناك).",
      },
    ],
  },

  /* ───────────────────────── Q9 · POSSESSIVE 'S (9) ───────────────────────── */
  {
    id: "q9",
    number: 9,
    titleAr: "الملكية: الفاصلة العليا",
    titleEn: "The Possessive 's",
    instructionAr: "أعيدي كتابة كل تركيب بشكل صحيح لإظهار الملكية.",
    instructionEn: "Rewrite each phrase using the possessive ('s or ').",
    topic: "family",
    points: 9,
    reference:
      "الملكية في grade5Lesson2.ts (Let's learn: المفرد + 's مثل Sami's bag، الجمع المنتظم + ' مثل the students' books، الجمع غير المنتظم + 's مثل the children's toys).",
    subs: [
      {
        id: "q9-a", label: "اسم مفرد", points: 3,
        kind: "text",
        prompt: "the bag of Sami → ____________",
        accepted: ["sami's bag", "samis bag", "it's sami's bag", "its sami's bag"],
        partial: [
          { contains: ["sami's"], points: 2, note: "كتبت Sami's بشكل صحيح مع خطأ بسيط في بقية التركيب." },
          { contains: ["sami", "bag"], points: 1, note: "الكلمتان موجودتان لكن فاصلة الملكية ('s) ناقصة." },
        ],
        explanation: "الاسم المفرد يأخذ 's: Sami's bag (مثل: Fred's bag في كتاب الأنشطة).",
      },
      {
        id: "q9-b", label: "جمع منتظم ينتهي بـ s", points: 3,
        kind: "text",
        prompt: "the books of the students → ____________",
        accepted: ["the students' books", "students' books", "the students books", "students books"],
        partial: [
          { contains: ["students'"], points: 2, note: "وضعت الفاصلة بعد s بشكل صحيح مع نقص بسيط." },
          { contains: ["students", "books"], points: 1, note: "الكلمتان موجودتان لكن فاصلة الجمع (') ناقصة." },
        ],
        explanation: "الجمع المنتظم المنتهي بـ s يأخذ الفاصلة فقط بعد s: the students' books (من أمثلة الدرس الثاني).",
      },
      {
        id: "q9-c", label: "جمع غير منتظم لا ينتهي بـ s", points: 3,
        kind: "text",
        prompt: "the toys of the children → ____________",
        accepted: ["the children's toys", "children's toys", "the childrens toys", "childrens toys"],
        partial: [
          { contains: ["children's"], points: 2, note: "كتبت children's بشكل صحيح مع نقص بسيط في التركيب." },
          { contains: ["children", "toys"], points: 1, note: "الكلمتان موجودتان لكن 's ناقصة (لا نقول the childrens')." },
        ],
        explanation: "الجمع غير المنتظم لا ينتهي بـ s فيأخذ 's مثل المفرد: the children's toys (من أمثلة الدرس الثاني).",
      },
    ],
  },

  /* ───────────────────── Q10 · FAMILY RELATIONSHIPS (8) ───────────────────── */
  {
    id: "q10",
    number: 10,
    titleAr: "صلات القرابة",
    titleEn: "Family Relationships",
    instructionAr: "اكتبي كلمة العائلة المناسبة في كل فراغ.",
    instructionEn: "Complete each sentence with the right family word.",
    topic: "family",
    points: 8,
    reference:
      "صلات القرابة في grade5Lesson2.ts: تمرين Guess who? في كتاب الأنشطة (aunt, cousins, grandmother…) وجدول العلاقات (parents).",
    subs: [
      {
        id: "q10-a", label: "أخت الأب", points: 2, fuzzy: true,
        kind: "text",
        prompt: "My father has got a sister. She is my ____________.",
        accepted: ["aunt", "my aunt"],
        explanation: "أخت الأب (أو الأم) هي aunt — من تمرين Guess who? في الدرس الثاني.",
      },
      {
        id: "q10-b", label: "أبناء العم والخال", points: 2, fuzzy: true,
        kind: "text",
        prompt: "My uncle and aunt's children are my ____________.",
        accepted: ["cousins", "my cousins"],
        explanation: "أبناء العم أو الخال أو العمة أو الخالة هم cousins (بالجمع لأن السؤال عن أطفال).",
      },
      {
        id: "q10-c", label: "أم الأم", points: 2, fuzzy: true,
        kind: "text",
        prompt: "My mother's mother is my ____________.",
        accepted: ["grandmother", "grandma", "my grandmother", "grandmom", "grandmother grandma"],
        explanation: "أم الأم (أو أم الأب) هي grandmother.",
      },
      {
        id: "q10-d", label: "الأم والأب معاً", points: 2, fuzzy: true,
        kind: "text",
        prompt: "My mother and my father are my ____________.",
        accepted: ["parents", "my parents"],
        explanation: "الأم والأب معاً هما parents (الوالدان) من مفردات الدرس الثاني.",
      },
    ],
  },
];

export const TOTAL_POINTS = QUESTIONS.reduce((s, q) => s + q.points, 0);
export const SUB_COUNT = QUESTIONS.reduce((s, q) => s + q.subs.length, 0);
