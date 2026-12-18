/* =========================================================================
   English Exam – Grade 5 · Lessons 1–6
   -------------------------------------------------------------------------
   Every item is based on the Grade 5 lesson files of the repository
   jakm92331-debug/English-Curriculum-SY
   (syrian-english-curriculum-platform/src/data/grade5Lesson1.ts … Lesson6.ts).
   Vocabulary words are copied from the "Vocabulary and Grammar" section of
   each lesson. Reading passages are copied word-for-word from the lessons.
   ========================================================================= */

export type Letter = "A" | "B" | "C" | "D";

export type LessonMeta = {
  number: number;
  title: string;
  file: string;
  pages: string;
};

const REPO_DIR = "syrian-english-curriculum-platform/src/data/";

export const LESSONS: Record<number, LessonMeta> = {
  1: { number: 1, title: "Unit 1 · At School", file: `${REPO_DIR}grade5Lesson1.ts`, pages: "Pupil's Book pp. 3–5 · Workbook pp. 5–7" },
  2: { number: 2, title: "Unit 2 · Family", file: `${REPO_DIR}grade5Lesson2.ts`, pages: "Pupil's Book pp. 6–8 · Workbook pp. 8–10" },
  3: { number: 3, title: "Unit 3 · Daily Routines", file: `${REPO_DIR}grade5Lesson3.ts`, pages: "Pupil's Book pp. 9–11 · Workbook pp. 11–13" },
  4: { number: 4, title: "Unit 4 · The Five Senses", file: `${REPO_DIR}grade5Lesson4.ts`, pages: "Pupil's Book pp. 12–14 · Workbook pp. 14–16" },
  5: { number: 5, title: "Unit 5 · Clothes", file: `${REPO_DIR}grade5Lesson5.ts`, pages: "Pupil's Book pp. 15–19 (incl. Revision 1) · Workbook pp. 17–21" },
  6: { number: 6, title: "Unit 6 · Healthy Lifestyle", file: `${REPO_DIR}grade5Lesson6.ts`, pages: "Pupil's Book pp. 21–23 · Workbook pp. 22–24" },
};

export type Source = {
  lesson: number;
  /** Where in the lesson file the material comes from. */
  location: string;
};

export type Option = { letter: Letter; text: string };

export type Difficulty = "Basic" | "Intermediate" | "Challenging";

export type SubQuestion = {
  id: string;
  kind: "mcq" | "tf" | "type" | "order";
  /** Text shown to the student. */
  prompt: string;
  /** Language of the prompt – only the vocabulary prompts are Arabic. */
  promptLang?: "ar";
  /** Optional lead-in (for example the first line of a dialogue). */
  lead?: string;
  options?: Option[];
  /** Words to arrange (order questions). */
  tokens?: string[];
  /** The key. A letter for mcq, True/False for tf, the word or sentence otherwise. */
  answer: string;
  /** For mcq/tf: the display text of the correct answer. */
  answerText?: string;
  /** Extra accepted answers (typed and order questions). Compared after normalising. */
  accepted?: string[];
  explanation: string;
  source: Source;
  /** A phrase that appears word-for-word in the lesson file (used by the QA script). */
  evidence: string;
  difficulty: Difficulty;
};

export type Passage = {
  title: string;
  paragraphs: string[];
  source: Source;
  note: string;
};

export type MainQuestion = {
  id: string;
  /** Short instruction shown to the student. */
  instruction: string;
  /** Teacher-only description of what is tested. */
  teacherLabel: string;
  passage?: Passage;
  /** An option list shown once above the sub-questions. */
  sharedOptions?: Option[];
  items: [SubQuestion, SubQuestion, SubQuestion];
};

const opts = (a: string, b: string, c: string, d: string): Option[] => [
  { letter: "A", text: a },
  { letter: "B", text: b },
  { letter: "C", text: c },
  { letter: "D", text: d },
];

const optText = (o: Option[], l: Letter) => o.find((x) => x.letter === l)!.text;

function mcq(
  id: string,
  prompt: string,
  options: Option[],
  answer: Letter,
  explanation: string,
  source: Source,
  evidence: string,
  difficulty: Difficulty,
  lead?: string,
): SubQuestion {
  return { id, kind: "mcq", prompt, lead, options, answer, answerText: optText(options, answer), explanation, source, evidence, difficulty };
}

function vocab(
  id: string,
  ar: string,
  en: string,
  lesson: number,
  difficulty: Difficulty,
  article = true,
): SubQuestion {
  return {
    id,
    kind: "type",
    prompt: ar,
    promptLang: "ar",
    answer: en,
    accepted: article ? [en, `the ${en}`] : [en],
    explanation: `The Arabic word ${ar} means “${en}”. It is in the vocabulary list of Lesson ${lesson} (${LESSONS[lesson].title}).`,
    source: {
      lesson,
      location: `“Vocabulary and Grammar” part → vocabulary list, entry { en: "${en}", ar: "${ar}" }`,
    },
    evidence: `"en":"${en}","ar":"${ar}"`,
    difficulty,
  };
}

function tf(
  id: string,
  prompt: string,
  answer: "True" | "False",
  explanation: string,
  source: Source,
  difficulty: Difficulty,
): SubQuestion {
  return { id, kind: "tf", prompt, answer, answerText: answer, explanation, source, evidence: "", difficulty };
}

/* ───────────────────────── Reading passages (verbatim) ───────────────────────── */

const MIRA: Passage = {
  title: "Mira's Friday",
  paragraphs: [
    "I am Mira, I love Friday. It's a holiday. I don't get up early. I usually take a shower and have breakfast with my family. Then I tidy my room and my brother cleans the garage, he doesn't ask me to help him. In the afternoon, I sometimes go out with my family on a picnic. We like to spend time together. In the evening, my father watches the news. My mother doesn't watch the news, she likes to cook dinner. The whole family shares in the housework. We never go to bed early on Thursdays so we always watch a film after dinner.",
  ],
  source: {
    lesson: 3,
    location:
      "Pupil's Book page 10, exercise 6 — block “Reading · Mira's Friday” (readingPassage, part “Pupil's Book”). Full text, unchanged.",
  },
  note:
    "The passage is reproduced in full, word for word, from the lesson file. The lesson file itself notes that the printed book spells garage and housework differently and that the clean spelling is used; the exam uses the lesson file's text exactly.",
};

const MY_PLATE: Passage = {
  title: "My Plate",
  paragraphs: [
    "Healthy eating could be easy and fun. When you eat the right food, you will feel good and have more energy. There are four main groups of food you need every day. Dairy makes your teeth and bones strong. Meat and fish are good for you. They give you energy to work and play. Grains should be in every meal. When you eat wheat, cereal or rice, you will have a healthy heart. Fruit and vegetables are the most important part of a healthy diet. They are full of vitamins. You also need fat. Healthy food is delicious.",
  ],
  source: {
    lesson: 6,
    location:
      "Pupil's Book page 22, exercise 5 — block “Reading · My Plate” (readingPassage, part “Pupil's Book”). Full text, unchanged.",
  },
  note: "The passage is reproduced in full, word for word, from the lesson file.",
};

/* ───────────────────────────── The 15 questions ───────────────────────────── */

const TIME_OPTIONS = opts("8:45", "6:15", "7:40", "6:45");

export const QUESTIONS: MainQuestion[] = [
  /* 1 · Vocabulary */
  {
    id: "q1",
    instruction: "Type the English word for each Arabic word.",
    teacherLabel: "Vocabulary — Arabic to English (Lessons 1, 3, 5)",
    items: [
      vocab("q1a", "المكتبة", "library", 1, "Basic"),
      vocab("q1b", "نزهة", "picnic", 3, "Intermediate", false),
      vocab("q1c", "مظلة", "umbrella", 5, "Intermediate", false),
    ],
  },

  /* 2 · Word order */
  {
    id: "q2",
    instruction: "Tap the words to build a correct sentence. Tap a word in your sentence to take it back.",
    teacherLabel: "Word order — present simple with adverbs of frequency (Lesson 3)",
    items: [
      {
        id: "q2a",
        kind: "order",
        prompt: "Make a sentence.",
        tokens: ["six", "I", "at", "get", "always", "up", "o'clock"],
        answer: "I always get up at six o'clock",
        accepted: ["I always get up at six o'clock", "At six o'clock I always get up"],
        explanation:
          "An adverb of frequency (always) goes BEFORE the main verb: I always get up. “At six o'clock” can come at the end or at the start.",
        source: { lesson: 3, location: "“Vocabulary and Grammar” part → grammar “Adverbs of frequency”; Pupil's Book page 11, exercise 8" },
        evidence: "I always get up at six o'clock.",
        difficulty: "Intermediate",
      },
      {
        id: "q2b",
        kind: "order",
        prompt: "Make a sentence.",
        tokens: ["never", "the", "Lili", "at", "piano", "plays", "night"],
        answer: "Lili never plays the piano at night",
        accepted: ["Lili never plays the piano at night", "At night Lili never plays the piano"],
        explanation:
          "Never goes before the main verb plays. With she/he/it (Lili) the verb takes -s: plays. Never is already negative, so we do not add don't or doesn't.",
        source: { lesson: 3, location: "“Vocabulary and Grammar” part → grammar “Adverbs of frequency”" },
        evidence: "Lili never plays the piano at night.",
        difficulty: "Intermediate",
      },
      {
        id: "q2c",
        kind: "order",
        prompt: "Make a sentence.",
        tokens: ["watch", "my", "doesn't", "news", "mother", "the"],
        answer: "My mother doesn't watch the news",
        accepted: ["My mother doesn't watch the news"],
        explanation:
          "For a negative with she/he/it we use doesn't, and the main verb stays in the base form: doesn't watch (not doesn't watches).",
        source: { lesson: 3, location: "“Vocabulary and Grammar” part → grammar “Present simple · negatives and questions”; reading “Mira's Friday”, Pupil's Book page 10" },
        evidence: "My mother doesn't watch the news.",
        difficulty: "Challenging",
      },
    ],
  },

  /* 3 · Reading passage 1 */
  {
    id: "q3",
    instruction: "Read the text. Then choose True or False for each sentence.",
    teacherLabel: "Reading comprehension — Passage 1: “Mira's Friday” (Lesson 3, Pupil's Book page 10)",
    passage: MIRA,
    items: [
      tf(
        "q3a",
        "Mira sometimes goes on a picnic with her family in the afternoon.",
        "True",
        "The text says: “In the afternoon, I sometimes go out with my family on a picnic.”",
        MIRA.source,
        "Basic",
      ),
      tf(
        "q3b",
        "Mira's brother asks her to help him clean the garage.",
        "False",
        "The text says: “my brother cleans the garage, he doesn't ask me to help him.”",
        MIRA.source,
        "Intermediate",
      ),
      tf(
        "q3c",
        "Mira's mother watches the news in the evening.",
        "False",
        "The text says: “my father watches the news. My mother doesn't watch the news, she likes to cook dinner.”",
        MIRA.source,
        "Intermediate",
      ),
    ],
  },

  /* 4 · have to / has to */
  {
    id: "q4",
    instruction: "Choose the correct answer: A, B, C or D.",
    teacherLabel: "Multiple choice — have to / has to (Lesson 1)",
    items: [
      mcq(
        "q4a",
        "Rana is in the library. She ___ be quiet there.",
        opts("have to", "having to", "has to", "have"),
        "C",
        "We use has to with he, she and it: She has to be quiet. Have to is for I, we, you and they.",
        { lesson: 1, location: "“Vocabulary and Grammar” part → grammar “Have to / has to · obligation”; Pupil's Book “Let's learn · have to and has to”" },
        "She has to wear a school uniform.",
        "Basic",
      ),
      mcq(
        "q4b",
        "Omar can buy his lunch in the canteen. Which sentence is correct?",
        opts(
          "He doesn't have to bring a sandwich.",
          "He doesn't has to bring a sandwich.",
          "He don't have to bring a sandwich.",
          "He not have to bring a sandwich.",
        ),
        "A",
        "After doesn't we always use have to (not has to). With he we use doesn't, not don't.",
        { lesson: 1, location: "“Vocabulary and Grammar” part → grammar “Have to / has to · obligation”; Pupil's Book “Let's learn · have to and has to”" },
        "He doesn't have to bring a sandwich.",
        "Challenging",
      ),
      mcq(
        "q4c",
        "“Do you have to do your homework at school?” — “No, we ___. We have to do it at home.”",
        opts("doesn't have to", "has to", "aren't", "don't"),
        "D",
        "The short answer to a question with Do … have to is No, we don't. Doesn't is for he, she and it.",
        { lesson: 1, location: "Pupil's Book “Grammar · Circle the correct word” (dialogue about homework)" },
        "Do we have to wear a uniform? Yes, we do. / No, we don't.",
        "Intermediate",
      ),
    ],
  },

  /* 5 · Vocabulary */
  {
    id: "q5",
    instruction: "Type the English word for each Arabic word.",
    teacherLabel: "Vocabulary — Arabic to English (Lessons 2, 4, 6)",
    items: [
      vocab("q5a", "جدّة", "grandmother", 2, "Basic", false),
      vocab("q5b", "اللسان", "tongue", 4, "Intermediate"),
      vocab("q5c", "خضروات", "vegetables", 6, "Intermediate", false),
    ],
  },

  /* 6 · The five senses */
  {
    id: "q6",
    instruction: "Choose the correct answer: A, B, C or D.",
    teacherLabel: "Multiple choice — senses, body parts and sense verbs + adjective (Lesson 4)",
    items: [
      mcq(
        "q6a",
        "We hear sounds with our ___.",
        opts("eyes", "nose", "tongue", "ears"),
        "D",
        "Each sense has a body part: eyes for sight, nose for smell, ears for hearing, tongue for taste and skin for touch.",
        { lesson: 4, location: "“Vocabulary and Grammar” part → grammar “The five senses and their organs”; Workbook page 15, exercise 2" },
        "I hear with my ears.",
        "Basic",
      ),
      mcq(
        "q6b",
        "The rabbit ___ soft.",
        opts("feel", "feels", "feeling", "feel to"),
        "B",
        "The rabbit is singular, so the present simple verb takes -s: feels. An adjective (soft) comes after a sense verb.",
        { lesson: 4, location: "“Vocabulary and Grammar” part → grammar “Verbs of the senses + adjective”; Pupil's Book page 14, “Let's learn”" },
        "The rabbit feels soft.",
        "Intermediate",
      ),
      mcq(
        "q6c",
        "Hot chocolate tastes ___.",
        opts("sweetly", "sweets", "sweet", "sweetness"),
        "C",
        "After a sense verb (look, smell, taste, sound, feel) we use an adjective, not an adverb: tastes sweet.",
        { lesson: 4, location: "“Vocabulary and Grammar” part → grammar “Verbs of the senses + adjective”; Pupil's Book page 14, “Let's learn”" },
        "Hot chocolate tastes sweet.",
        "Challenging",
      ),
    ],
  },

  /* 7 · Irregular plurals */
  {
    id: "q7",
    instruction: "Write the missing word.",
    teacherLabel: "Complete the sentence — irregular plurals (Lesson 2)",
    items: [
      {
        id: "q7a",
        kind: "type",
        prompt: "One man, three ___.",
        answer: "men",
        accepted: ["men"],
        explanation: "The plural of man is men. The spelling changes inside the word.",
        source: { lesson: 2, location: "“Vocabulary and Grammar” part → grammar “Irregular plurals”; Workbook “Grammar · Write the plural”" },
        evidence: "man → men",
        difficulty: "Basic",
      },
      {
        id: "q7b",
        kind: "type",
        prompt: "One family, many ___.",
        answer: "families",
        accepted: ["families"],
        explanation: "The plural of family is families: the y changes to ies.",
        source: { lesson: 2, location: "“Vocabulary and Grammar” part → grammar “Irregular plurals”; Workbook “Grammar · Write the plural”" },
        evidence: "family → families",
        difficulty: "Intermediate",
      },
      {
        id: "q7c",
        kind: "type",
        prompt: "One person, two ___.",
        answer: "people",
        accepted: ["people"],
        explanation: "The plural of person is people. It has to be learned by heart.",
        source: { lesson: 2, location: "“Vocabulary and Grammar” part → grammar “Irregular plurals”; Workbook “Grammar · Write the plural”" },
        evidence: "person → people",
        difficulty: "Challenging",
      },
    ],
  },

  /* 8 · Vocabulary */
  {
    id: "q8",
    instruction: "Type the English word for each Arabic word.",
    teacherLabel: "Vocabulary — Arabic to English (Lessons 1, 3, 5)",
    items: [
      vocab("q8a", "الممر", "corridor", 1, "Intermediate"),
      vocab("q8b", "مستشفى", "hospital", 3, "Basic", false),
      vocab("q8c", "وشاح", "scarf", 5, "Challenging", false),
    ],
  },

  /* 9 · should / shouldn't / Why don't you */
  {
    id: "q9",
    instruction: "Choose the correct answer: A, B, C or D.",
    teacherLabel: "Select the correct response — advice with should / shouldn't / Why don't you (Lesson 6)",
    items: [
      mcq(
        "q9a",
        "Rana says: “I feel tired every morning.” Which advice is best?",
        opts(
          "You shouldn't go to bed early.",
          "You should get enough sleep.",
          "You should eat many sweets.",
          "Why don't you stay up late?",
        ),
        "B",
        "Getting enough sleep is good advice. The other answers suggest bad habits (going to bed late, eating many sweets).",
        { lesson: 6, location: "“Vocabulary and Grammar” part → grammar “should and shouldn't — giving advice”; Pupil's Book page 23, “Let's learn”" },
        "You should get enough sleep.",
        "Intermediate",
      ),
      mcq(
        "q9b",
        "Sweets are not a healthy choice. You ___ eat many of them.",
        opts("shouldn't", "should", "should to", "shouldn't to"),
        "A",
        "Shouldn't is for a bad idea: You shouldn't eat many sweets. After should and shouldn't the verb has no to.",
        { lesson: 6, location: "Pupil's Book page 23, exercise 6 and “Let's learn · should / shouldn't / Why don't you”" },
        "You shouldn't eat many sweets.",
        "Basic",
      ),
      mcq(
        "q9c",
        "Which sentence is a correct friendly suggestion?",
        opts(
          "Why you don't walk every day?",
          "Why don't you walks every day?",
          "Why you walk don't every day?",
          "Why don't you walk every day?",
        ),
        "D",
        "The pattern is: Why + don't + you + base verb. The verb stays in the base form (walk).",
        { lesson: 6, location: "“Vocabulary and Grammar” part → grammar “Why don't you …? — making suggestions”" },
        "Why don't you walk for an hour every day?",
        "Challenging",
      ),
    ],
  },

  /* 10 · Reading passage 2 */
  {
    id: "q10",
    instruction: "Read the text. Then choose True or False for each sentence.",
    teacherLabel: "Reading comprehension — Passage 2: “My Plate” (Lesson 6, Pupil's Book page 22)",
    passage: MY_PLATE,
    items: [
      tf(
        "q10a",
        "The text says that fruit and vegetables are the most important food for a healthy diet.",
        "True",
        "The text says: “Fruit and vegetables are the most important part of a healthy diet.”",
        MY_PLATE.source,
        "Basic",
      ),
      tf(
        "q10b",
        "Eating wheat, cereal or rice makes your teeth and bones strong.",
        "False",
        "The text says dairy makes teeth and bones strong. Wheat, cereal and rice give you a healthy heart.",
        MY_PLATE.source,
        "Challenging",
      ),
      tf(
        "q10c",
        "Meat and fish help you to have energy for working and playing.",
        "True",
        "The text says: “Meat and fish are good for you. They give you energy to work and play.”",
        MY_PLATE.source,
        "Intermediate",
      ),
    ],
  },

  /* 11 · Shop dialogue */
  {
    id: "q11",
    instruction: "Choose the best answer: A, B, C or D.",
    teacherLabel: "Complete short dialogues — shopping language and present continuous (Lesson 5)",
    items: [
      mcq(
        "q11a",
        "Salesman: “What size, madam?”\nCustomer: ___",
        opts("“Thirty-eight.”", "“It's 3000 SP.”", "“Good morning.”", "“In the fitting room.”"),
        "A",
        "The salesman asks about the size, so the customer gives a size: Thirty-eight.",
        { lesson: 5, location: "Pupil's Book page 16, exercise 6 — dialogue “Reading · Buying Clothes”" },
        "What size, madam?",
        "Basic",
      ),
      mcq(
        "q11b",
        "Salesman: “Will you try this one, please? How does it fit?”\nCustomer: ___",
        opts("“It's red and striped.”", "“I'm looking for a sweater.”", "“Thirty-eight.”", "“It's perfect.”"),
        "D",
        "How does it fit? asks if the clothes are the right size. “It's perfect.” answers that question. The other answers talk about colour, what she wants or the size.",
        { lesson: 5, location: "Pupil's Book page 16, exercise 6 — dialogue “Reading · Buying Clothes”" },
        "How does it fit?",
        "Challenging",
      ),
      mcq(
        "q11c",
        "Look at Dana! She ___ a pink floral dress now.",
        opts("wears", "is wearing", "wear", "is wear"),
        "B",
        "The word now shows that the action is happening at this moment, so we use the present continuous: is wearing.",
        { lesson: 5, location: "“Vocabulary and Grammar” part → grammar “The present continuous”; Pupil's Book page 17, “Let's learn”" },
        "She is wearing a dotted pink dress now.",
        "Intermediate",
      ),
    ],
  },

  /* 12 · Vocabulary */
  {
    id: "q12",
    instruction: "Type the English word for each Arabic word.",
    teacherLabel: "Vocabulary — Arabic to English (Lessons 2, 4, 6)",
    items: [
      vocab("q12a", "ابن أو ابنة العمّ أو الخال", "cousin", 2, "Intermediate", false),
      vocab("q12b", "مرّ", "bitter", 4, "Challenging", false),
      vocab("q12c", "نصيحة", "advice", 6, "Challenging", false),
    ],
  },

  /* 13 · Telling the time */
  {
    id: "q13",
    instruction: "Match each time in words with the correct clock time. Choose A, B, C or D.",
    teacherLabel: "Match words with meanings — telling the time (Lesson 3)",
    sharedOptions: TIME_OPTIONS,
    items: [
      mcq(
        "q13a",
        "quarter past six",
        TIME_OPTIONS,
        "B",
        "Quarter past six is 15 minutes after six o'clock: 6:15.",
        { lesson: 3, location: "“Vocabulary and Grammar” part → grammar “Telling the time and time prepositions”; Workbook page 12, exercise 3" },
        "quarter past",
        "Basic",
      ),
      mcq(
        "q13b",
        "twenty to eight",
        TIME_OPTIONS,
        "C",
        "After 30 minutes we count the minutes to the NEXT hour. Twenty to eight means 20 minutes before eight o'clock: 7:40.",
        { lesson: 3, location: "“Vocabulary and Grammar” part → grammar “Telling the time and time prepositions”; Workbook page 12, exercise 3" },
        "I go to school at twenty to eight.",
        "Challenging",
      ),
      mcq(
        "q13c",
        "quarter to nine",
        TIME_OPTIONS,
        "A",
        "Quarter to nine means 15 minutes before nine o'clock: 8:45. (6:45 is quarter to seven.)",
        { lesson: 3, location: "“Vocabulary and Grammar” part → grammar “Telling the time and time prepositions”; Workbook page 12, exercise 3" },
        "quarter to",
        "Intermediate",
      ),
    ],
  },

  /* 14 · Possessive 's and have got */
  {
    id: "q14",
    instruction: "Choose the correct answer: A, B, C or D.",
    teacherLabel: "Identify the correct form — possessive 's and has got (Lesson 2)",
    items: [
      mcq(
        "q14a",
        "I forgot my book at my ___ house.",
        opts("aunt", "aunts", "aunts'", "aunt's"),
        "D",
        "We add 's to a singular noun to show that something belongs to it: my aunt's house.",
        { lesson: 2, location: "Pupil's Book “Grammar · Complete the sentences using the possessive ('s)”; grammar “The possessive 's”" },
        "my aunt's house",
        "Basic",
      ),
      mcq(
        "q14b",
        "Those books belong to the students. They are the ___ books.",
        opts("student's", "students's", "students'", "student"),
        "C",
        "Students is a regular plural that ends in s, so we add only an apostrophe after the s: the students' books.",
        { lesson: 2, location: "“Vocabulary and Grammar” part → grammar “The possessive 's”; Pupil's Book “Let's learn”" },
        "These are the students' books.",
        "Challenging",
      ),
      mcq(
        "q14c",
        "She ___ got short brown hair.",
        opts("has", "have", "having", "is have"),
        "A",
        "We use has got with he, she and it: She has got short brown hair.",
        { lesson: 2, location: "“Vocabulary and Grammar” part → grammar “Have got / has got · possession”" },
        "She has got short brown hair.",
        "Intermediate",
      ),
    ],
  },

  /* 15 · Vocabulary */
  {
    id: "q15",
    instruction: "Type the English word for each Arabic word.",
    teacherLabel: "Vocabulary — Arabic to English (Lessons 1, 3, 5)",
    items: [
      vocab("q15a", "المقصف", "canteen", 1, "Challenging"),
      vocab("q15b", "عطلة نهاية الأسبوع", "weekend", 3, "Intermediate", false),
      vocab("q15c", "خزانة ملابس", "wardrobe", 5, "Challenging", false),
    ],
  },
];

export const ALL_SUBS: SubQuestion[] = QUESTIONS.flatMap((q) => q.items);
export const TOTAL_MARKS = ALL_SUBS.length;
export const MARKS_PER_SUB = 1;

export const EXAM_TITLE = "Grade 5 English-L1L6-Model-A-FRI1812";
export const EXAM_SUBTITLE = "Lessons 1–6 · Model A";

export function lessonLabel(lesson: number): string {
  return `Lesson ${lesson} · ${LESSONS[lesson].title}`;
}

export function findMain(subId: string): MainQuestion {
  return QUESTIONS.find((q) => q.items.some((i) => i.id === subId))!;
}
