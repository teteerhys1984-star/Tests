import curriculum from "./curriculum.json";

export type AnswerOption = { value: string; label: string };
export type DisplayPart = { text: string } | { slotId: string };

export type AnswerSlot = {
  id: string;
  kind: "select" | "text";
  points: number;
  modelAnswer: string;
  acceptedAnswers: string[];
  options?: AnswerOption[];
};

export type QuizBranch = {
  id: string;
  parts: DisplayPart[];
  slots: AnswerSlot[];
  maxPoints: number;
  modelAnswer: string;
  acceptedPhrases: string[];
  requiredElements: string[];
  rubric: string;
};

export type SourceExcerpt = { heading: string; text: string };

export type QuestionSource = {
  grade: string;
  semester: string;
  unitTitle: string;
  lessonTitle: string;
  lessonSlug: string;
  pageReference: string;
  headings: string[];
  verseOrders: number[];
  excerpts: SourceExcerpt[];
  file: string;
  repositoryUrl: string;
};

export type QuizQuestion = {
  id: number;
  unit: 1 | 2 | 3;
  branches: QuizBranch[];
  source: QuestionSource;
};

type SourceVerse = { order: number; verseText: string; explanation: string; glossary: string };
type SourceBlock = { kind: string; title: string; body: string };
type SourceLesson = {
  gradeSlug: string;
  semesterSlug: string;
  unitTitle: string;
  slug: string;
  title: string;
  isPoem: boolean;
  lessonType: string;
  intro: string;
  blocks: SourceBlock[];
  vocab: { word: string; meaning: string; example: string }[];
  verses: SourceVerse[];
};

const sourceLessons = curriculum.lessons as unknown as SourceLesson[];
const requestedSlugs = [
  "grade-5-semester-1-the-golden-fish",
  "grade-5-s1-opinion-and-other",
  "grade-5-s1-my-language",
  "grade-5-s1-inventor",
  "grade-5-s1-with-knowledge-we-rise",
  "grade-5-s1-little-scientists",
  "grade-5-s1-my-dream-true",
  "grade-5-s1-arabic-calligraphy",
];

const getLesson = (slug: string) => {
  const lesson = sourceLessons.find((item) => item.slug === slug);
  if (!lesson) throw new Error(`Curriculum source not found: ${slug}`);
  return lesson;
};

function makeSource(slug: string, headings: string[], verseOrders: number[] = []): QuestionSource {
  const lesson = getLesson(slug);
  const excerpts: SourceExcerpt[] = [];

  for (const heading of headings) {
    if (heading === "الفقرة التمهيدية") {
      const opening = lesson.blocks.find((block) => block.kind === "paragraph" && !block.title);
      if (opening?.body) excerpts.push({ heading, text: opening.body });
      continue;
    }

    const block = lesson.blocks.find((item) => item.title === heading);
    if (block?.body) excerpts.push({ heading, text: block.body });
  }

  for (const order of verseOrders) {
    const verse = lesson.verses.find((item) => item.order === order);
    if (!verse) throw new Error(`Verse ${order} not found in ${slug}`);
    excerpts.push({ heading: `البيت رقم ${verse.order} في ملف المصدر`, text: verse.verseText });
  }

  const grade = curriculum.grades.find((item) => item.slug === lesson.gradeSlug)?.name ?? "الصف الخامس";
  const semester = curriculum.semesters.find(
    (item) => item.gradeSlug === lesson.gradeSlug && item.slug === lesson.semesterSlug,
  )?.name ?? "الفصل الأول";

  return {
    grade,
    semester,
    unitTitle: lesson.unitTitle,
    lessonTitle: lesson.title,
    lessonSlug: lesson.slug,
    pageReference: "لا يحدد ملف المنهاج رقم صفحة لهذا الدرس؛ أُدرجت عناوين المواضع والأبيات من المصدر.",
    headings,
    verseOrders,
    excerpts,
    file: "src/content/curriculum.json",
    repositoryUrl: "https://github.com/jakm92331-debug/Arabic_Curriculum-Full",
  };
}

const text = (value: string): DisplayPart => ({ text: value });
const slotPart = (slotId: string): DisplayPart => ({ slotId });

function selectSlot(
  id: string,
  modelAnswer: string,
  points: number,
  distractors: string[],
  acceptedAnswers: string[] = [modelAnswer],
): AnswerSlot {
  const choices = [...new Set([...acceptedAnswers, ...distractors])];
  return {
    id,
    kind: "select",
    points,
    modelAnswer,
    acceptedAnswers,
    options: choices.map((value) => ({ value, label: value })),
  };
}

function textSlot(id: string, modelAnswer: string, points: number): AnswerSlot {
  return {
    id,
    kind: "text",
    points,
    modelAnswer,
    acceptedAnswers: [modelAnswer],
  };
}

function branch(id: string, parts: DisplayPart[], slots: AnswerSlot[], acceptedPhrases: string[] = []): QuizBranch {
  const maxPoints = slots.reduce((total, item) => total + item.points, 0);
  return {
    id,
    parts,
    slots,
    maxPoints,
    modelAnswer: slots.map((item) => item.modelAnswer).join("، "),
    acceptedPhrases,
    requiredElements: slots.map((item) => item.modelAnswer),
    rubric:
      slots.length > 1
        ? "تُمنح درجة كل فراغ صحيح على حدة؛ لا تُخصم درجة فراغ صحيح بسبب خطأ في فراغ آخر."
        : "تُمنح درجة الفرع عند اختيار الإجابة المعتمدة؛ وتُقبل الصيغ البديلة المدرجة لهذا الفراغ.",
  };
}

function poemBranch(
  id: string,
  lessonSlug: string,
  verseOrder: number,
  missingWords: string[],
  pointsPerWord: number,
): QuizBranch {
  const lesson = getLesson(lessonSlug);
  const verse = lesson.verses.find((item) => item.order === verseOrder);
  if (!verse) throw new Error(`Verse ${verseOrder} not found in ${lessonSlug}`);

  const slots = missingWords.map((word, index) => textSlot(`${id}-word-${index + 1}`, word, pointsPerWord));
  const slotByWord = new Map(missingWords.map((word, index) => [word, slots[index].id]));
  const found = new Set<string>();
  const parts: DisplayPart[] = [text("أكملي البيت: ")];

  for (const token of verse.verseText.split(/(\s+)/)) {
    const slotId = slotByWord.get(token);
    if (slotId) {
      parts.push(slotPart(slotId));
      found.add(token);
    } else {
      parts.push(text(token));
    }
  }

  const missing = missingWords.filter((word) => !found.has(word));
  if (missing.length) {
    throw new Error(`Could not find memorization words in source verse ${verseOrder}: ${missing.join(", ")}`);
  }

  return {
    ...branch(id, parts, slots),
    rubric: "تُمنح علامة كل كلمة محفوظة صحيحة على حدة. تُقبل الكلمة دون حركات التشكيل إذا بقي لفظها واضحاً مطابقاً للأصل.",
  };
}

const fish = "grade-5-semester-1-the-golden-fish";
const opinion = "grade-5-s1-opinion-and-other";
const language = "grade-5-s1-my-language";
const inventor = "grade-5-s1-inventor";
const knowledge = "grade-5-s1-with-knowledge-we-rise";
const scientists = "grade-5-s1-little-scientists";
const dream = "grade-5-s1-my-dream-true";
const calligraphy = "grade-5-s1-arabic-calligraphy";

const authoredQuestions: QuizQuestion[] = [
  {
    id: 1,
    unit: 1,
    source: makeSource(fish, ["ما الذي يريد النص أن يقوله؟", "تسلسل أحداث القصة"]),
    branches: [
      branch(
        "q1-a",
        [text("كلمة «وفير» في عبارة «الرزق الوفير» تعني "), slotPart("q1-a-1"), text("." )],
        [selectSlot("q1-a-1", "كثير غزير", 2, ["قليل يسير", "قوي ثابت"], ["كثير غزير", "كثير", "غزير"])],
      ),
      branch(
        "q1-b",
        [text("كان الصياد يبيع ما يصطاده بثمن "), slotPart("q1-b-1"), text("." )],
        [selectSlot("q1-b-1", "يسير", 2, ["وفير", "مستطاباً", "متيناً"])],
      ),
      branch(
        "q1-c",
        [
          text("لا تتحقق الأحلام بالتمني وحده، بل تحتاج إلى "),
          slotPart("q1-c-1"),
          text(" و"),
          slotPart("q1-c-2"),
          text(" و"),
          slotPart("q1-c-3"),
          text("."),
        ],
        [
          selectSlot("q1-c-1", "تفكير سليم", 1, ["الاعتماد على الخرافة", "الانتظار فقط"]),
          selectSlot("q1-c-2", "تعاون صادق", 1, ["التمني وحده", "التكاسل عن العمل"]),
          selectSlot("q1-c-3", "صبر في العمل", 1, ["الفوضى", "الوقوف اليومي على الشاطئ"]),
        ],
        ["تفكير سليم وتعاون صادق وصبر في العمل"],
      ),
    ],
  },
  {
    id: 2,
    unit: 1,
    source: makeSource(opinion, ["أفكار القصيدة مرتبة"], [1, 2, 3, 4]),
    branches: [
      poemBranch("q2-a", opinion, 1, ["بالحُبِّ", "نَتَحاوَرْ"], 1),
      branch(
        "q2-b",
        [text("في البيت الثاني، تعني «نتباهى» "), slotPart("q2-b-1"), text("." )],
        [selectSlot("q2-b-1", "نفتخر ونعتزّ", 2, ["نتبادل الآراء", "ننَال ونفوز", "نتأخر عن السعي"], ["نفتخر ونعتزّ", "نفتخر", "نعتزّ"])],
      ),
      branch(
        "q2-c",
        [
          text("يدعو البيتان الثالث والرابع إلى الابتعاد عن "),
          slotPart("q2-c-1"),
          text("، ويربطان نضج الحكمة بـ"),
          slotPart("q2-c-2"),
          text("."),
        ],
        [
          selectSlot("q2-c-1", "الخصام والتشاجر", 1.5, ["الحوار الهادئ", "تبادل الآراء"]),
          selectSlot("q2-c-2", "الرأي والرأي الآخر", 1.5, ["الفوضى", "الجمود في الحاضر"]),
        ],
        ["رفض الخصام وقبول الرأي المختلف"],
      ),
    ],
  },
  {
    id: 3,
    unit: 1,
    source: makeSource(language, ["أفكار القصيدة بالترتيب"], [1, 2, 3, 4, 5, 6]),
    branches: [
      branch(
        "q3-a",
        [text("«المنى» في البيت الأول تعني "), slotPart("q3-a-1"), text("." )],
        [selectSlot("q3-a-1", "الأمنية والحلم", 2, ["الحبر", "الناس", "المرتفعات"], ["الأمنية والحلم", "الأمنية", "الحلم"])],
      ),
      branch(
        "q3-b",
        [text("قول الشاعر «برداً على الأكباد» يصوّر اللغة على أنها تمنح "), slotPart("q3-b-1"), text("." )],
        [selectSlot("q3-b-1", "راحة وسكينة للنفوس والقلوب", 2, ["الخصام والتشاجر", "الجهل والكسل"], ["راحة وسكينة للنفوس والقلوب", "راحة وسكينة", "راحة وطمأنينة للنفوس"])],
        ["راحة وطمأنينة للنفوس"],
      ),
      branch(
        "q3-c",
        [
          text("تؤكد الأبيات أن العربية رابطةٌ "),
          slotPart("q3-c-1"),
          text("، وأن تقارب الأرواح لا يضرّه "),
          slotPart("q3-c-2"),
          text("."),
        ],
        [
          selectSlot("q3-c-1", "تؤلف بين أبنائها", 1, ["تباعد بين أبنائها", "تمنعهم من التواصل"], ["تؤلف بين أبنائها", "تجمع أبناءها", "توحدهم"]),
          selectSlot("q3-c-2", "تباعد الأجساد", 1, ["الحوار والاحترام", "تبادل الآراء"], ["تباعد الأجساد", "تباعد الديار", "بعد المسافات"]),
        ],
        ["اللغة تجمع أبناءها رغم اختلاف أماكنهم"],
      ),
    ],
  },
  {
    id: 4,
    unit: 1,
    source: makeSource(fish, ["لماذا ضحك البحر؟", "تسلسل أحداث القصة", "قيم نتعلّمها من الدرس"]),
    branches: [
      branch(
        "q4-a",
        [text("ضحك البحر لأن الناس "), slotPart("q4-a-1"), text(" حوله." )],
        [selectSlot("q4-a-1", "نسجوا حكايات يتسلّون بها", 2, ["بنوا مركباً للجميع", "جهّزوا الشباك المتينة"])],
      ),
      branch(
        "q4-b",
        [text("أرشد البحر الصياد إلى أن طريق الرزق الأفضل هو "), slotPart("q4-b-1"), text("." )],
        [
          selectSlot(
            "q4-b-1",
            "التعاون مع الصيادين على صنع مركب للجميع",
            2,
            ["انتظار سمكة سحرية", "الاعتماد على الخرافة", "العمل منفرداً بلا مشاركة"],
            ["التعاون مع الصيادين على صنع مركب للجميع", "الاتحاد مع الصيادين", "العمل المشترك مع الزملاء"],
          ),
        ],
      ),
      branch(
        "q4-c",
        [text("ضد «قليلاً» في وصف الصيد هو "), slotPart("q4-c-1"), text("." )],
        [selectSlot("q4-c-1", "وفير", 3, ["يسير", "متين", "شارد الذهن"])],
      ),
    ],
  },
  {
    id: 5,
    unit: 1,
    source: makeSource(opinion, ["أفكار القصيدة مرتبة", "قيم نتعلمها"], [5, 7, 8, 9, 10]),
    branches: [
      branch(
        "q5-a",
        [text("في البيت الخامس، «نحظى» تعني "), slotPart("q5-a-1"), text("." )],
        [selectSlot("q5-a-1", "ننَال ونفوز", 2, ["نفتخر ونعتزّ", "نتخاصم ونتشاجر"], ["ننَال ونفوز", "ننَال", "نفوز"])],
      ),
      branch(
        "q5-b",
        [text("الوطن «الأمثل» هو الوطن "), slotPart("q5-b-1"), text("." )],
        [selectSlot("q5-b-1", "الأفضل والأكمل", 2, ["المحبوس في الحاضر", "المليء بالفوضى"], ["الأفضل والأكمل", "الأفضل", "الأكمل"])],
      ),
      branch(
        "q5-c",
        [
          text("في سؤالها عن الفوضى، تنفي القصيدة أن تصنع "),
          slotPart("q5-c-1"),
          text(" حلاً، وتدعو إلى جعل "),
          slotPart("q5-c-2"),
          text(" طريقاً إليه."),
        ],
        [
          selectSlot("q5-c-1", "الفوضى", 1, ["الحوار البنّاء", "الرأي الآخر"]),
          selectSlot("q5-c-2", "الحوار البنّاء", 1, ["الخصام", "الجمود في الحاضر"]),
        ],
        ["الفوضى لا تصنع حلاً، والحوار البنّاء طريق الحل"],
      ),
    ],
  },
  {
    id: 6,
    unit: 2,
    source: makeSource(inventor, ["الفقرة التمهيدية", "الأحداث بالترتيب", "الحكمة من الدرس"]),
    branches: [
      branch(
        "q6-a",
        [text("كان الطفل «شارد الذهن»؛ أي إنه "), slotPart("q6-a-1"), text("." )],
        [selectSlot("q6-a-1", "مشغول الفكر وكثير التأمل", 2, ["متكاسل عن العمل", "قليل الصيد", "يتبادل الآراء"], ["مشغول الفكر وكثير التأمل", "مشغول الفكر", "كثير التأمل والتفكير"])],
        ["مشغول الفكر، كثير التأمل والتفكير"],
      ),
      branch(
        "q6-b",
        [text("استثمر سليمان كل لحظة في "), slotPart("q6-b-1"), text("." )],
        [selectSlot("q6-b-1", "البحث", 2, ["الانتظار", "الخصام", "الراحة فقط"])],
      ),
      branch(
        "q6-c",
        [text("تقول حكمة الدرس إن الحاجة أم الاختراع، وإن الإيمان بالقدرات يصنع "), slotPart("q6-c-1"), text("." )],
        [selectSlot("q6-c-1", "المستحيل", 3, ["الفوضى", "العجمة", "الجمود"])],
      ),
    ],
  },
  {
    id: 7,
    unit: 2,
    source: makeSource(knowledge, ["مسار الأفكار في الأبيات", "القيمة التربوية"], [1, 2, 3, 4, 5, 6]),
    branches: [
      poemBranch("q7-a", knowledge, 1, ["مهلاً", "الكتابا"], 1),
      poemBranch("q7-b", knowledge, 6, ["الضادِ", "العُجمةَ"], 1),
      branch(
        "q7-c",
        [text("«مستطاباً» تصف علماً "), slotPart("q7-c-1"), text("." )],
        [selectSlot("q7-c-1", "طيباً محبوباً لذيذاً", 3, ["غير فصيح", "قليل الوجود", "شديد الارتباط"], ["طيباً محبوباً لذيذاً", "طيباً محبوباً", "لذيذاً"])],
      ),
    ],
  },
  {
    id: 8,
    unit: 2,
    source: makeSource(inventor, ["الأحداث بالترتيب", "سمات شخصية المخترع"]),
    branches: [
      branch(
        "q8-a",
        [text("حين سمع سليمان ترددات الصوت أنشأ "), slotPart("q8-a-1"), text("." )],
        [selectSlot("q8-a-1", "محطة إذاعة ومذياعاً بالطاقة البديلة", 2, ["آلة خياطة", "مروحة تولّد الكهرباء", "غربالاً للدراسات"])],
      ),
      branch(
        "q8-b",
        [
          text("تستمد السيارة طاقتها من "),
          slotPart("q8-b-1"),
          text("، وتساعد على حماية "),
          slotPart("q8-b-2"),
          text("."),
        ],
        [
          selectSlot("q8-b-1", "الشمس", 1, ["الإذاعة", "الحبر", "الشاطئ"]),
          selectSlot("q8-b-2", "البيئة", 1, ["الفوضى", "العجمة", "المجهول"]),
        ],
      ),
      branch(
        "q8-c",
        [text("في المقطع الثالث، سبق اختراع السيارة اختراع "), slotPart("q8-c-1"), text("." )],
        [selectSlot("q8-c-1", "مروحة تولّد الطاقة الكهربائية", 3, ["آلة خياطة", "غربال للدراسات", "محطة إذاعة"])],
      ),
    ],
  },
  {
    id: 9,
    unit: 2,
    source: makeSource(knowledge, ["مسار الأفكار في الأبيات", "القيمة التربوية"], [2, 3, 4, 6]),
    branches: [
      branch(
        "q9-a",
        [text("«اكتساباً» في البيت الرابع تعني "), slotPart("q9-a-1"), text("." )],
        [selectSlot("q9-a-1", "تحصيلاً وطلباً بالجد والاجتهاد", 2, ["إهمالاً وتركاً", "تزييناً وتحسيناً", "راحة وسكينة"], ["تحصيلاً وطلباً بالجد والاجتهاد", "تحصيلاً بالجد والاجتهاد", "طلباً بالجد والاجتهاد"])],
      ),
      branch(
        "q9-b",
        [text("العلم الذي تدعو إليه القصيدة يزينه "), slotPart("q9-b-1"), text("." )],
        [selectSlot("q9-b-1", "خلق قويم", 2, ["الخصام والتشاجر", "العجمة", "الفوضى"])],
      ),
      branch(
        "q9-c",
        [text("ضد «العجمة» في سياق سلامة اللسان هو "), slotPart("q9-c-1"), text("." )],
        [selectSlot("q9-c-1", "الفصاحة", 2, ["الجهل", "الفوضى", "الجمود"])],
      ),
    ],
  },
  {
    id: 10,
    unit: 2,
    source: makeSource(inventor, ["الأحداث بالترتيب", "سمات شخصية المخترع", "الفقرة التمهيدية"]),
    branches: [
      branch(
        "q10-a",
        [text("«تتجلّى» في سياق النص تعني "), slotPart("q10-a-1"), text("." )],
        [selectSlot("q10-a-1", "تتضح وتظهر", 2, ["تستمد طاقتها من الشمس", "يتنقل في عالم الفكر", "يتكاسل عن طلب العلم"], ["تتضح وتظهر", "تتضح", "تظهر", "تنكشف"])],
      ),
      branch(
        "q10-b",
        [text("«يجول ويصول في عالم الفكر» تعني أنه "), slotPart("q10-b-1"), text("." )],
        [selectSlot("q10-b-1", "يتنقل بحرية ونشاط في مجال واسع", 2, ["يبقى محبوساً في الحاضر", "يتوقف عن البحث", "يبيع صيداً قليلاً"], ["يتنقل بحرية ونشاط في مجال واسع", "يجول بحرية في مجال واسع", "يتنقل بنشاط في عالم الفكر"])],
      ),
      branch(
        "q10-c",
        [text("من صفات سليمان التي يذكرها النص: "), slotPart("q10-c-1"), text(" و"), slotPart("q10-c-2"), text("." )],
        [
          selectSlot("q10-c-1", "الصبر", 1, ["التكاسل", "الجمود", "الفوضى"]),
          selectSlot("q10-c-2", "الإصرار على تحويل الأفكار إلى واقع", 1, ["ترك البحث", "الاعتماد على الخرافة", "التكاسل عن العمل"]),
        ],
        ["الصبر والإصرار على تحويل الأفكار إلى واقع"],
      ),
    ],
  },
  {
    id: 11,
    unit: 3,
    source: makeSource(scientists, ["الأفكار الجزئية مرتبة", "قيمة الدرس"], [1, 2, 3, 4]),
    branches: [
      branch(
        "q11-a",
        [text("«نتوانى» عن طلب العلم تعني "), slotPart("q11-a-1"), text("." )],
        [selectSlot("q11-a-1", "نتكاسل أو نتأخر أو نفتر", 2, ["نرتفع ونعلو", "نتعلم ونتباحث", "نفتخر ونعتزّ"], ["نتكاسل أو نتأخر أو نفتر", "نتكاسل", "نتأخر", "نفتر"])],
      ),
      branch(
        "q11-b",
        [text("«نُدارس» في البيت الرابع تعني "), slotPart("q11-b-1"), text("." )],
        [selectSlot("q11-b-1", "نتعلم ونتباحث معاً", 2, ["نتخاصم ونتشاجر", "نتأخر عن العمل", "نستمد الطاقة من الشمس"], ["نتعلم ونتباحث معاً", "نتعلم معاً", "نتباحث معاً"])],
      ),
      branch(
        "q11-c",
        [text("تسمو همم الصغار نحو "), slotPart("q11-c-1"), text("، ويهديهم "), slotPart("q11-c-2"), text("." )],
        [
          selectSlot("q11-c-1", "النور", 1.5, ["الفوضى", "العجمة", "الحاضر"]),
          selectSlot("q11-c-2", "العقل", 1.5, ["الجهل", "الكسل", "التشاجر"]),
        ],
        ["يسير الصغار نحو النور ويقودهم العقل"],
      ),
    ],
  },
  {
    id: 12,
    unit: 3,
    source: makeSource(dream, ["الفقرة التمهيدية", "تسلسل أحداث النص", "فكرة محورية ينبغي تذكرها"], []),
    branches: [
      branch(
        "q12-a",
        [text("«اجتازت» مراحل المسابقة تعني "), slotPart("q12-a-1"), text("." )],
        [selectSlot("q12-a-1", "تجاوزت بنجاح", 2, ["انتظرت بترقب", "وقفت على المنصة", "تراجعت عن السعي"], ["تجاوزت بنجاح", "تجاوزت", "اجتازت بنجاح"])],
      ),
      branch(
        "q12-b",
        [text("قبل التتويج والفوز، اجتازت التلميذة "), slotPart("q12-b-1"), text("." )],
        [selectSlot("q12-b-1", "المسابقة مع زملاء من محافظات سورية", 2, ["منصة التتويج", "مشروع صنع مركب للجميع", "التعلم واكتساب المعارف"])],
      ),
      branch(
        "q12-c",
        [
          text("يصبح الحلم حقيقة باجتماع "),
          slotPart("q12-c-1"),
          text(" و"),
          slotPart("q12-c-2"),
          text(" و"),
          slotPart("q12-c-3"),
          text(" و"),
          slotPart("q12-c-4"),
          text("."),
        ],
        [
          selectSlot("q12-c-1", "الجهد", 0.75, ["الانتظار فقط", "الفوضى"]),
          selectSlot("q12-c-2", "التخطيط", 0.75, ["الخصام", "الجهل"]),
          selectSlot("q12-c-3", "وضوح الهدف", 0.75, ["التكاسل", "العجمة"]),
          selectSlot("q12-c-4", "الإصرار على بلوغه", 0.75, ["ترك العمل", "الاعتماد على الخرافة"]),
        ],
        ["الجهد والتخطيط ووضوح الهدف والإصرار على بلوغه"],
      ),
    ],
  },
  {
    id: 13,
    unit: 3,
    source: makeSource(calligraphy, ["الفقرة التمهيدية", "أهم أفكار الدرس", "قيمة الدرس"]),
    branches: [
      branch(
        "q13-a",
        [text("«وثيق الصلة» تعني "), slotPart("q13-a-1"), text("." )],
        [selectSlot("q13-a-1", "شديد الارتباط", 2, ["قليل الوجود", "سهل الحركة", "طيب محبوب"], ["شديد الارتباط", "مرتبط ارتباطاً وثيقاً"])],
      ),
      branch(
        "q13-b",
        [text("«التناسق» في وصف الخط هو "), slotPart("q13-b-1"), text("." )],
        [selectSlot("q13-b-1", "الانسجام والترتيب الجميل بين الأجزاء", 2, ["غياب النظام", "الانتقال إلى مكان آخر", "قوة لا تضعف سريعاً"], ["الانسجام والترتيب الجميل بين الأجزاء", "انسجام الأجزاء", "ترتيب جميل بين الأجزاء"])],
      ),
      branch(
        "q13-c",
        [text("لم يقتصر الخط العربي على الكتابة، بل دخل "), slotPart("q13-c-1"), text(" و"), slotPart("q13-c-2"), text(" و"), slotPart("q13-c-3"), text("." )],
        [
          selectSlot("q13-c-1", "الزخرفة", 1, ["الأرقام", "الفوضى", "الخصام"]),
          selectSlot("q13-c-2", "المشغولات", 1, ["المجهول", "الأجساد", "المنصة"]),
          selectSlot("q13-c-3", "الكتب", 1, ["الشواطئ", "الأقمار", "الإذاعة"]),
        ],
        ["الزخرفة والمشغولات والكتب"],
      ),
    ],
  },
  {
    id: 14,
    unit: 3,
    source: makeSource(dream, ["تسلسل أحداث النص", "قيم الدرس", "فكرة محورية ينبغي تذكرها"], []),
    branches: [
      branch(
        "q14-a",
        [text("طلبت المعلمة من التلاميذ أن يتخيلوا "), slotPart("q14-a-1"), text(" المستقبلية." )],
        [selectSlot("q14-a-1", "أحلامهم", 2, ["الشباك المتينة", "أشكال الحروف", "ترددات الصوت"])],
      ),
      branch(
        "q14-b",
        [text("تخيّلت التلميذة نفسها على منصة "), slotPart("q14-b-1"), text(" ممثلةً لوطنها." )],
        [selectSlot("q14-b-1", "الأولمبياد العلمي", 2, ["التتويج بالخط العربي", "الإذاعة", "المشغولات"])],
      ),
      branch(
        "q14-c",
        [text("تفتح رعاية المواهب والاجتهاد الطريق إلى "), slotPart("q14-c-1"), text(" و"), slotPart("q14-c-2"), text("." )],
        [
          selectSlot("q14-c-1", "التميز", 1.5, ["الجمود", "العجمة", "الفوضى"]),
          selectSlot("q14-c-2", "الإبداع", 1.5, ["الخصام", "التكاسل", "الجهل"]),
        ],
        ["التميز والإبداع"],
      ),
    ],
  },
  {
    id: 15,
    unit: 3,
    source: makeSource(scientists, ["الأفكار الجزئية مرتبة", "قيمة الدرس"], [5, 6, 7, 8]),
    branches: [
      poemBranch("q15-a", scientists, 5, ["المجهولَ", "تفشلُ"], 1),
      branch(
        "q15-b",
        [text("«سواعدنا» في البيت السادس يراد بها "), slotPart("q15-b-1"), text("." )],
        [selectSlot("q15-b-1", "أذرعنا وأيدينا، ويراد بها العمل والجهد", 2, ["الأقمار المضيئة", "الحاضر", "الأمر غير المعروف"])],
      ),
      branch(
        "q15-c",
        [text("بالعلم والعمل يزهو الوطن، وبالصغار العاملين يغدو الحاضر "), slotPart("q15-c-1"), text("." )],
        [selectSlot("q15-c-1", "أجمل", 2, ["مسجوناً في الحاضر", "غلبه الجهل", "الفوضى لا تصنع حلاً"])],
      ),
    ],
  },
];

const mixedAuthoredOrder = [1, 6, 11, 3, 9, 12, 2, 8, 13, 5, 10, 15, 4, 7, 14];
export const quizQuestions: QuizQuestion[] = mixedAuthoredOrder.map((sourceId, index) => {
  const question = authoredQuestions.find((item) => item.id === sourceId);
  if (!question) throw new Error(`Authored question not found: ${sourceId}`);
  return { ...question, id: index + 1 };
});

export const sourceCatalog: SourceLesson[] = requestedSlugs.map(getLesson);

export const sourceReadingBlocks: Record<string, string[]> = {
  [fish]: ["ما الذي يريد النص أن يقوله؟", "تسلسل أحداث القصة", "قيم نتعلّمها من الدرس", "لماذا ضحك البحر؟", "خلاصة الدرس"],
  [opinion]: ["الفكرة العامة للقصيدة", "أفكار القصيدة مرتبة", "قيم نتعلمها"],
  [language]: ["الفكرة العامة", "أفكار القصيدة بالترتيب", "قيم نتعلمها"],
  [inventor]: ["الفقرة التمهيدية", "الأحداث بالترتيب", "سمات شخصية المخترع", "الحكمة من الدرس"],
  [knowledge]: ["مسار الأفكار في الأبيات", "القيمة التربوية"],
  [scientists]: ["الأفكار الجزئية مرتبة", "قيمة الدرس"],
  [dream]: ["الفقرة التمهيدية", "تسلسل أحداث النص", "قيم الدرس", "فكرة محورية ينبغي تذكرها"],
  [calligraphy]: ["الفقرة التمهيدية", "أهم أفكار الدرس", "قيمة الدرس", "ابن مقلة"],
};

export function validateAssessmentData() {
  const branchCount = quizQuestions.reduce((total, question) => total + question.branches.length, 0);
  const marks = quizQuestions.reduce(
    (total, question) => total + question.branches.reduce((sum, item) => sum + item.maxPoints, 0),
    0,
  );
  const unitCounts = [1, 2, 3].map((unit) => quizQuestions.filter((question) => question.unit === unit).length);
  const sourceSlugs = new Set(quizQuestions.map((question) => question.source.lessonSlug));

  if (quizQuestions.length !== 15) throw new Error(`Expected 15 questions, got ${quizQuestions.length}`);
  if (branchCount !== 45 || quizQuestions.some((question) => question.branches.length !== 3)) {
    throw new Error(`Expected 45 branches (3 per question), got ${branchCount}`);
  }
  if (unitCounts.some((count) => count !== 5)) throw new Error(`Expected 5 questions per unit, got ${unitCounts.join(", ")}`);
  if (marks !== 100) throw new Error(`Expected 100 total marks, got ${marks}`);
  if (sourceSlugs.size !== 8 || [...sourceSlugs].some((slug) => !requestedSlugs.includes(slug))) {
    throw new Error("Question source catalog must use only the eight requested lessons");
  }

  for (const slug of requestedSlugs) {
    const lesson = getLesson(slug);
    if (lesson.gradeSlug !== "grade-5" || lesson.semesterSlug !== "semester-1" || lesson.lessonType === "تقويم") {
      throw new Error(`Out-of-scope curriculum source: ${slug}`);
    }
  }

  for (const question of quizQuestions) {
    const lesson = getLesson(question.source.lessonSlug);
    if (!lesson.isPoem && question.branches.some((item) => item.slots.some((slot) => slot.kind === "text"))) {
      throw new Error(`Only poem memorization may use typed word blanks: question ${question.id}`);
    }
    for (const item of question.branches) {
      if (item.maxPoints !== item.slots.reduce((sum, slot) => sum + slot.points, 0)) {
        throw new Error(`Branch marks do not match its slots: ${item.id}`);
      }
      for (const slot of item.slots) {
        if (slot.kind === "select" && slot.acceptedAnswers.some((answer) => !slot.options?.some((option) => option.value === answer))) {
          throw new Error(`An accepted dropdown answer is missing from its options: ${slot.id}`);
        }
      }
    }
  }

  return { questionCount: quizQuestions.length, branchCount, marks, unitCounts, sourceCount: sourceSlugs.size };
}

validateAssessmentData();