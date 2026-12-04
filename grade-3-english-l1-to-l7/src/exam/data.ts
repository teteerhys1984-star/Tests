/* ============================================================
   Grade 3 · Unit 1 · Lessons 1–7 — Interactive English Exam
   Curriculum source (authoritative):
   github.com/teteerhys1984-star/E_Curriculum_1_9
   Files inspected: grade3-unit1-lesson{1..7}-{vocabulary,
   pupil-book,workbook,test}.html  (PB = Pupil's Book, WB = Workbook)
   All items below were checked against those files.
   ============================================================ */

export const EXAM_META = {
  title: "English Exam",
  grade: "Grade 3",
  unit: "Unit 1",
  scope: "Lessons 1–7",
  durationSec: 40 * 60,
  teacherPassword: "somer173",
  engineer: {
    name: "Eng. Somer Shaheen",
    phone: "0930215022",
    whatsapp: "https://wa.me/963930215022",
  },
};

export const LESSONS: Record<number, string> = {
  1: "Back to School",
  2: "School Subjects",
  3: "My Lovely School",
  4: "My Five Senses",
  5: "Revision 1",
  6: "My Daily Routine",
  7: "TV Programmes",
};

export type SubKind = "mcq" | "select" | "match" | "vocab";

export interface Sub {
  id: string;
  kind: SubKind;
  prompt: string;          // English prompt (vocab items: English gloss is NEVER shown to students)
  ar?: string;             // Arabic prompt — vocab question only
  lesson?: number;         // vocab item lesson (teacher key only)
  options?: { key: string; text: string }[]; // MCQ options, keys A–D
  choices?: string[];      // select / match list
  answer: string;          // letter for mcq; exact text for select/match; canonical word for vocab
  accepted?: string[];     // accepted normalized spellings (vocab)
  explain: string;
  mark: 1;
}

export interface Question {
  n: number;
  title: string;
  type: string;
  instruction: string;
  lessons: number[];
  stimulus?: "map" | "timetable" | "passage" | "likes" | "flowers";
  subs: Sub[];
  ref: string;
}

const mcq = (
  id: string,
  prompt: string,
  opts: string[],
  answer: string,
  explain: string
): Sub => ({
  id,
  kind: "mcq",
  prompt,
  options: opts.map((text, i) => ({ key: "ABCD"[i], text })),
  answer,
  explain,
  mark: 1,
});

/* ---------- Stimulus data (all original, built from lesson language) ---------- */

export const SCHOOL_MAP = {
  name: "Sunshine School",
  upstairs: ["Laboratory", "Library", "Art room"],
  downstairs: ["Classroom", "Gym", "Cafeteria"],
};

export const TIMETABLE = {
  days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
  rows: [
    { label: "Lesson 1", cells: ["English", "Science", "Maths", "Art", "Sports"] },
    { label: "Lesson 2", cells: ["Maths", "English", "Music", "Science", "English"] },
    { label: "Lesson 3", cells: ["Art", "Sports", "English", "Maths", "Music"] },
  ],
};

export const FLOWER_SCALE = [
  { word: "always", flowers: 5 },
  { word: "usually", flowers: 4 },
  { word: "often", flowers: 3 },
  { word: "sometimes", flowers: 2 },
  { word: "never", flowers: 0 },
];

export const LIKES_CHART = {
  columns: ["Cartoons", "Football", "Quiz shows", "Cooking programmes"],
  rows: [
    { name: "Huda", likes: [true, false, true, false] },
    { name: "Fadi", likes: [true, true, false, false] },
    { name: "Maya", likes: [false, true, false, true] },
  ],
};

export const PASSAGE = {
  title: "Adam's Week",
  text: [
    "Hello! My name is Adam. I am eight years old. I live with my family in a flat.",
    "I have got one sister. Her name is Lina. My friend is Sami. He is eight too.",
    "Our school is big and lovely. The library is between the music room and the art room. I read books there.",
    "I always wash my face in the morning. I usually tidy my bedroom. On Monday, we have got Science and English. My favourite lesson is Science!",
    "I often read a story with my grandfather. I never stay late at night.",
    "On TV, I prefer cartoons. My father likes football, and my mother likes cooking programmes. I love my family!",
  ],
};

/* ---------- The 10 main questions (mixed lesson order) ---------- */

export const QUESTIONS: Question[] = [
  {
    n: 1,
    title: "TV Programmes",
    type: "Multiple choice",
    instruction: "Read about each programme. Choose the correct answer.",
    lessons: [7],
    subs: [
      mcq("q1a", "They are funny moving pictures. Children love watching them.",
        ["cartoons", "football", "quiz shows", "cooking programmes"], "A",
        "Cartoons are moving pictures (Lesson 7, PB p. 21). Football is a game, and quiz shows and cooking programmes are not pictures."),
      mcq("q1b", "People answer questions and win.",
        ["a film", "a cartoon", "a quiz show", "a cooking programme"], "C",
        "In a quiz show people answer questions to win (Lesson 7 vocabulary, PB p. 21; WB p. 22)."),
      mcq("q1c", "We watch it to learn how to make food.",
        ["a cooking programme", "a football match", "a quiz show", "a cartoon"], "A",
        "A cooking programme shows how to make food (Lesson 7, PB p. 21; WB p. 22)."),
      mcq("q1d", "Two teams play. The players kick a ball.",
        ["a film", "a football match", "a quiz show", "a cooking programme"], "B",
        "A game of football is a match (Lesson 7, WB p. 23: match). Players kick the ball; teams play a match."),
    ],
    ref: "Lesson 7 · TV Programmes — grade3-unit1-lesson7-vocabulary.html; grade3-unit1-lesson7-pupil-book.html (pp. 21–23); Workbook pp. 22–23.",
  },
  {
    n: 2,
    title: "My School Map",
    type: "Look and choose",
    instruction: "Look at the map of Sunshine School. Choose the correct answer.",
    lessons: [3, 5],
    stimulus: "map",
    subs: [
      mcq("q2a", "The library is ___ the laboratory and the art room.",
        ["on the left of", "on the right of", "between", "upstairs"], "C",
        "The library is in the middle: laboratory – library – art room, so it is between them (Lesson 3: between, PB p. 10; WB p. 11)."),
      mcq("q2b", "The laboratory is ___ the library.",
        ["on the left of", "on the right of", "between", "downstairs"], "A",
        "Looking at the map, the laboratory is on the left of the library (Lesson 3: on the left of, PB p. 9; WB p. 10)."),
      mcq("q2c", "The art room is ___ the library.",
        ["on the left of", "between", "on the right of", "upstairs"], "C",
        "The art room is on the right of the library (Lesson 3: on the right of, PB pp. 9–10; Lesson 5 model sentence, PB p. 15)."),
      mcq("q2d", "How many rooms are there downstairs?",
        ["two", "three", "four", "five"], "B",
        "Downstairs there are three rooms: classroom, gym and cafeteria (Lesson 3: how many / there are, PB p. 10; WB p. 10)."),
    ],
    ref: "Lesson 3 · My Lovely School — grade3-unit1-lesson3-vocabulary.html (places; locations: between, on the left/right of, upstairs/downstairs; PB pp. 9–11, WB pp. 9–11). Lesson 5 revision places (PB p. 15). Map is original.",
  },
  {
    n: 3,
    title: "Every Day or Some Days?",
    type: "Complete the sentences",
    instruction: "Choose the correct word from the list to complete each sentence.",
    lessons: [6],
    stimulus: "flowers",
    subs: [
      { id: "q3a", kind: "select", prompt: "I ___ brush my teeth in the morning. I do it every day!",
        choices: ["always", "usually", "often", "sometimes", "never"], answer: "always",
        explain: "Every day = always (five flowers on the Lesson 6 frequency table, PB p. 19).", mark: 1 },
      { id: "q3b", kind: "select", prompt: "Rami does not like fish. He ___ eats fish. Not one day!",
        choices: ["always", "usually", "often", "sometimes", "never"], answer: "never",
        explain: "Zero days = never (no flowers on the frequency table, PB p. 19).", mark: 1 },
      { id: "q3c", kind: "select", prompt: "Lina watches cartoons on one day only. She ___ watches cartoons.",
        choices: ["always", "usually", "often", "sometimes", "never"], answer: "sometimes",
        explain: "One day only = sometimes (two flowers, PB p. 19). Not never — she does watch cartoons.", mark: 1 },
      { id: "q3d", kind: "select", prompt: "Sami plays basketball on four days: Sunday, Monday, Tuesday and Wednesday. He ___ plays basketball.",
        choices: ["always", "usually", "often", "sometimes", "never"], answer: "often",
        explain: "Many days (four of seven) = often (three flowers, PB p. 19). Basketball is Lesson 5 vocabulary (PB p. 15).", mark: 1 },
      { id: "q3e", kind: "select", prompt: "Huda reads a story on six days of the week. She ___ reads a story.",
        choices: ["always", "usually", "often", "sometimes", "never"], answer: "usually",
        explain: "Most days (six of seven) = usually (four flowers, PB p. 19). Not always — one day she does not.", mark: 1 },
    ],
    ref: "Lesson 6 · My Daily Routine — grade3-unit1-lesson6-vocabulary.html (always, usually, often, sometimes, never); PB p. 18 (routine phrases) & p. 19 (flower frequency table); WB p. 18.",
  },
  {
    n: 4,
    title: "Our School Timetable",
    type: "Read the timetable",
    instruction: "Look at the timetable for Grade 3. Choose the correct answer.",
    lessons: [2],
    stimulus: "timetable",
    subs: [
      mcq("q4a", "On which days have they got Science?",
        ["Sunday and Monday", "Monday and Wednesday", "Tuesday and Thursday", "Wednesday and Thursday"], "B",
        "Science appears on Monday (Lesson 1) and Wednesday (Lesson 2) — two days (Lesson 2 subjects, PB pp. 6–7)."),
      mcq("q4b", "What lesson have they got on Tuesday, lesson 2?",
        ["Music", "Maths", "English", "Art"], "A",
        "Read across Tuesday, then down to Lesson 2: Music (Lesson 2 timetable language, PB p. 7)."),
      mcq("q4c", "How many English lessons have they got in the week?",
        ["three", "four", "five", "six"], "B",
        "English is on Sunday L1, Monday L2, Tuesday L3 and Thursday L2 = four lessons (counting practice, numbers 21–30, PB p. 8)."),
      mcq("q4d", "Which day has got Sports and Music?",
        ["Monday", "Tuesday", "Wednesday", "Thursday"], "D",
        "Thursday has Sports (Lesson 1) and Music (Lesson 3). The subject is called Sports in this curriculum (PB pp. 6–7)."),
    ],
    ref: "Lesson 2 · School Subjects — grade3-unit1-lesson2-vocabulary.html (subjects, days Sunday–Thursday, numbers 21–30); PB pp. 6–8 (timetable model p. 7); WB pp. 6–8. Timetable is original.",
  },
  {
    n: 5,
    title: "My Five Senses",
    type: "Matching",
    instruction: "Match each body part with the correct sense. Choose from the list.",
    lessons: [4],
    subs: [
      { id: "q5a", kind: "match", prompt: "Eyes", choices: ["see", "hear", "smell", "taste", "touch"], answer: "see",
        explain: "I can see with my eyes (Lesson 4 language focus, PB pp. 12–14).", mark: 1 },
      { id: "q5b", kind: "match", prompt: "Ears", choices: ["see", "hear", "smell", "taste", "touch"], answer: "hear",
        explain: "I can hear with my ears (Lesson 4, PB pp. 12–14; WB pp. 12–13).", mark: 1 },
      { id: "q5c", kind: "match", prompt: "Nose", choices: ["see", "hear", "smell", "taste", "touch"], answer: "smell",
        explain: "I can smell with my nose (Lesson 4 senses and body parts, PB pp. 12–14; WB pp. 12–14).", mark: 1 },
      { id: "q5d", kind: "match", prompt: "Mouth", choices: ["see", "hear", "smell", "taste", "touch"], answer: "taste",
        explain: "I can taste with my mouth (Lesson 4 senses: see, hear, smell, taste, touch; body parts include mouth, PB p. 13).", mark: 1 },
      { id: "q5e", kind: "match", prompt: "Hands", choices: ["see", "hear", "smell", "taste", "touch"], answer: "touch",
        explain: "I can touch with my hands (Lesson 4 language focus, PB pp. 12–14).", mark: 1 },
    ],
    ref: "Lesson 4 · My Five Senses — grade3-unit1-lesson4-vocabulary.html (body parts: eye, nose, ear, mouth, hand; senses: see, hear, smell, taste, touch); PB pp. 12–14; WB pp. 12–14.",
  },
  {
    n: 6,
    title: "Choose the Correct Sentence",
    type: "Choose the sentence",
    instruction: "Only one sentence in each group is correct. Choose it.",
    lessons: [1],
    subs: [
      mcq("q6a", "Which sentence is correct?",
        ["We has got a big house.", "We have got a big house.", "We have got a big houses."], "B",
        "Use have got with we; a big house is singular (Lesson 1, PB Activity 2: We have got a big house)."),
      mcq("q6b", "Which sentence is correct?",
        ["She has got two sisters.", "She have got two sisters.", "She has got two sister."], "A",
        "Use has got with she; two sisters is plural (Lesson 1, PB Activities 2 & 4)."),
      mcq("q6c", "Which sentence is correct?",
        ["I lives with my family in a flat.", "I live with my family in a flats.", "I live with my family in a flat."], "C",
        "I live (not lives); a flat is singular (Lesson 1 vocabulary: live, flat, family; Lesson 5 WB p. 15: live with)."),
      mcq("q6d", "Which sentence is correct?",
        ["This is my brother. Her name is Sami.", "This is my brother. His name is Sami.", "This is my brother. Its name is Sami."], "B",
        "A brother is a boy, so we say his name (Lesson 1: brother; questions about a brother's name, PB learning goals)."),
    ],
    ref: "Lesson 1 · Back to School — grade3-unit1-lesson1-vocabulary.html (family, friend, live, house, flat); grade3-unit1-lesson1-pupil-book.html (have got / has got, Activity 2; family talk, Activity 4).",
  },
  {
    n: 7,
    title: "Reading: Adam's Week",
    type: "Reading comprehension",
    instruction: "Read the passage once. Then choose the correct answer.",
    lessons: [1, 2, 3, 6, 7],
    stimulus: "passage",
    subs: [
      mcq("q7a", "How old is Adam?",
        ["seven", "eight", "nine", "ten"], "B",
        "The passage says: I am eight years old (Lesson 1: asking and answering about age)."),
      mcq("q7b", "Where does Adam live?",
        ["in a house", "in a school", "in a flat", "in a toy shop"], "C",
        "I live with my family in a flat (Lesson 1 vocabulary: flat; Lesson 5: live with, WB p. 15)."),
      mcq("q7c", "The library is between the music room and the ___.",
        ["art room", "gym", "cafeteria", "playground"], "A",
        "The passage says the library is between the music room and the art room (Lesson 3 places and between)."),
      mcq("q7d", "\u201cI read books there.\u201d The word \u201cthere\u201d means ___.",
        ["the flat", "the library", "the playground", "the bedroom"], "B",
        "There points back to the library in the sentence before — vocabulary in context (Lesson 3: library, read)."),
      mcq("q7e", "What does Adam usually do?",
        ["wash his face", "stay late at night", "tidy his bedroom", "watch football"], "C",
        "I usually tidy my bedroom. Washing his face is always, and he never stays late (Lesson 6 frequency words)."),
      mcq("q7f", "What does Adam's mother like?",
        ["cartoons", "quiz shows", "football", "cooking programmes"], "D",
        "My mother likes cooking programmes. Adam prefers cartoons; his father likes football (Lesson 7 programmes)."),
    ],
    ref: "Original passage written for this exam from Lessons 1–7 language only: family & flat (L1), lessons & days (L2), school places & between (L3), routine & frequency (L6), TV programmes & prefer (L7). Not copied from any book or test.",
  },
  {
    n: 8,
    title: "Vocabulary Translation",
    type: "Arabic → English",
    instruction: "Translate each word into English. Type the English word in the box.",
    lessons: [1, 2, 3, 4, 5, 6, 7],
    subs: [
      { id: "v1", kind: "vocab", prompt: "between", ar: "بين", lesson: 3, answer: "between", accepted: ["between"],
        explain: "Lesson 3 Vocabulary: between = بين (PB p. 10; WB p. 11).", mark: 1 },
      { id: "v2", kind: "vocab", prompt: "always", ar: "دائمًا", lesson: 6, answer: "always", accepted: ["always"],
        explain: "Lesson 6 Vocabulary: always = دائمًا (PB pp. 18–19; WB p. 18).", mark: 1 },
      { id: "v3", kind: "vocab", prompt: "family", ar: "عائلة", lesson: 1, answer: "family", accepted: ["family"],
        explain: "Lesson 1 Vocabulary: family = عائلة.", mark: 1 },
      { id: "v4", kind: "vocab", prompt: "cartoons", ar: "رسوم متحركة", lesson: 7, answer: "cartoons", accepted: ["cartoons", "cartoon"],
        explain: "Lesson 7 Vocabulary: cartoons = رسوم متحركة (PB p. 21; WB p. 22). Singular cartoon is also accepted.", mark: 1 },
      { id: "v5", kind: "vocab", prompt: "eye", ar: "عين", lesson: 4, answer: "eye", accepted: ["eye"],
        explain: "Lesson 4 Vocabulary: eye = عين (PB p. 13; WB pp. 12, 14).", mark: 1 },
      { id: "v6", kind: "vocab", prompt: "tomorrow", ar: "غدًا", lesson: 2, answer: "tomorrow", accepted: ["tomorrow"],
        explain: "Lesson 2 Vocabulary: tomorrow = غدًا (PB p. 6).", mark: 1 },
      { id: "v7", kind: "vocab", prompt: "library", ar: "مكتبة", lesson: 3, answer: "library", accepted: ["library"],
        explain: "Lesson 3 Vocabulary: library = مكتبة (PB p. 9; WB p. 9).", mark: 1 },
      { id: "v8", kind: "vocab", prompt: "never", ar: "أبدًا", lesson: 6, answer: "never", accepted: ["never"],
        explain: "Lesson 6 Vocabulary: never = أبدًا (PB pp. 18–19; WB p. 18).", mark: 1 },
      { id: "v9", kind: "vocab", prompt: "friend", ar: "صديق", lesson: 1, answer: "friend", accepted: ["friend"],
        explain: "Lesson 1 Vocabulary: friend = صديق.", mark: 1 },
      { id: "v10", kind: "vocab", prompt: "smell", ar: "يشمّ", lesson: 4, answer: "smell", accepted: ["smell", "smells"],
        explain: "Lesson 4 Vocabulary: smell = يشمّ (PB pp. 12–14). The verb form smells is also accepted.", mark: 1 },
      { id: "v11", kind: "vocab", prompt: "science", ar: "العلوم", lesson: 2, answer: "science", accepted: ["science"],
        explain: "Lesson 2 Vocabulary: Science = العلوم (PB pp. 6–7; WB pp. 6, 8). Capitalisation is free.", mark: 1 },
      { id: "v12", kind: "vocab", prompt: "quiz show", ar: "برنامج مسابقات", lesson: 7, answer: "quiz show", accepted: ["quiz show"],
        explain: "Lesson 7 Vocabulary: quiz show = برنامج مسابقات (PB p. 21; WB p. 22). Two words; a leading article is ignored.", mark: 1 },
      { id: "v13", kind: "vocab", prompt: "laboratory", ar: "مختبر", lesson: 5, answer: "laboratory", accepted: ["laboratory", "lab"],
        explain: "Lesson 5 Vocabulary: laboratory = مختبر (PB pp. 15, 17; WB p. 15). The short form lab is also accepted.", mark: 1 },
      { id: "v14", kind: "vocab", prompt: "basketball", ar: "كرة السلة", lesson: 5, answer: "basketball", accepted: ["basketball", "basket ball"],
        explain: "Lesson 5 Vocabulary: basketball = كرة السلة (PB p. 15; WB p. 15). The two-word spelling basket ball is also accepted.", mark: 1 },
    ],
    ref: "Vocabulary sections of all seven lessons — grade3-unit1-lesson{1..7}-vocabulary.html. Exactly two words per lesson: L1 family/friend · L2 Science/tomorrow · L3 library/between · L4 eye/smell · L5 laboratory/basketball · L6 always/never · L7 cartoons/quiz show.",
  },
  {
    n: 9,
    title: "Revision Round",
    type: "Mixed questions",
    instruction: "Choose the correct answer.",
    lessons: [5, 2, 4],
    subs: [
      mcq("q9a", "20 + 6 = ___",
        ["twenty-four", "twenty-five", "twenty-six", "twenty-seven"], "C",
        "20 + 6 = 26 = twenty-six (Lesson 2 numbers 21–30, PB p. 8; WB p. 7; revision numbers, L5 WB p. 15)."),
      mcq("q9b", "We do Science in the ___.",
        ["cafeteria", "laboratory", "playground", "gym"], "B",
        "Science is done in the laboratory (Lesson 5 revision: laboratory, PB pp. 15, 17; Science, PB p. 17)."),
      mcq("q9c", "We throw and catch a ball. We play ___.",
        ["football", "basketball", "films", "cartoons"], "B",
        "In basketball we throw and catch the ball; in football we kick it (Lesson 5: basketball, PB p. 15; WB p. 15)."),
      mcq("q9d", "I can smell with my ___.",
        ["ears", "hands", "nose", "eyes"], "C",
        "I can smell with my nose (Lesson 4 senses and body parts, PB pp. 12–14)."),
      mcq("q9e", "Choose the different word.",
        ["nose", "ear", "hand", "cake"], "D",
        "Nose, ear and hand are body parts; cake is food (Lesson 4 vocabulary groups; cake appears in Revision 1, WB p. 15)."),
    ],
    ref: "Lesson 5 · Revision 1 — grade3-unit1-lesson5-vocabulary.html (laboratory, basketball, cake; PB pp. 15–17, WB pp. 15–17); numbers (L2 PB p. 8); senses (L4 PB pp. 12–14).",
  },
  {
    n: 10,
    title: "What Do They Like?",
    type: "True or false",
    instruction: "Look at the likes chart. Choose True or False for each sentence.",
    lessons: [7],
    stimulus: "likes",
    subs: [
      mcq("q10a", "Huda likes cartoons.", ["True", "False"], "A",
        "Huda's row shows a tick under Cartoons, so True (Lesson 7 programme words, PB p. 21)."),
      mcq("q10b", "Fadi likes cooking programmes.", ["True", "False"], "B",
        "Fadi's row shows a cross under Cooking programmes, so False (Lesson 7: I don't like…, PB p. 21)."),
      mcq("q10c", "Maya likes football and cooking programmes.", ["True", "False"], "A",
        "Maya has ticks under Football and Cooking programmes — both, so True."),
      mcq("q10d", "Maya likes cartoons.", ["True", "False"], "B",
        "Maya's row shows a cross under Cartoons, so False."),
      mcq("q10e", "Huda likes quiz shows.", ["True", "False"], "A",
        "Huda has a tick under Quiz shows, so True (quiz show, PB p. 21; WB p. 22)."),
    ],
    ref: "Lesson 7 · TV Programmes — grade3-unit1-lesson7-vocabulary.html; PB p. 21 (preferences: I prefer / I love / I don't like); WB p. 22 (programme words). Chart is original.",
  },
];

export const TOTAL_MARKS = QUESTIONS.reduce((s, q) => s + q.subs.length, 0); // 56
export const TOTAL_SUBS = TOTAL_MARKS;

export const MARKING_CRITERIA = [
  "Every subpart is worth exactly 1 mark. The exam total is 56 marks across 10 main questions.",
  "Multiple choice, True/False, matching and sentence completion: 1 mark for the exact correct choice, 0 otherwise. No negative marking.",
  "Vocabulary translation: 1 mark when the typed word matches an accepted answer. Marking is case-insensitive; extra spaces, end punctuation and a leading a/an/the are ignored; only the listed spelling variants are accepted.",
  "Partial credit: a main question's score is the sum of its correct subparts (for example 3/4). There are no half marks on a single subpart.",
  "Unanswered subparts score 0 and are reported separately as unanswered.",
  "Percentage = round(score ÷ 56 × 100). Bands: 90+ Excellent · 75–89 Very good · 60–74 Good · 40–59 Keep practising · below 40 Try again.",
];

export function bandFor(percent: number): string {
  if (percent >= 90) return "Excellent";
  if (percent >= 75) return "Very good";
  if (percent >= 60) return "Good";
  if (percent >= 40) return "Keep practising";
  return "Try again";
}
