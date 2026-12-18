/* =========================================================================
   English Exam – Grade 4 · source-verified question bank
   -------------------------------------------------------------------------
   Curriculum source: English Curriculum – Grade 4 (Lessons 1–7 only)
   Grammar source:    English Grammar Course
                      (Lessons 1, 2, 3, 4, 5, 16, 17, 18, 19, 20, 21, 22 only)

   Every branch below carries its own exact source reference. The prose of the
   two reading passages and the fifteen Arabic vocabulary prompts are taken
   from the curriculum data files named in the citations.
   ========================================================================= */

export const CURRICULUM_REPO_URL =
  "https://github.com/jakm92331-debug/English-Curriculum-SY";
export const GRAMMAR_REPO_URL =
  "https://github.com/johntaylorjt8870-cell/English-Course";

export const ALLOWED_CURRICULUM_LESSONS = [1, 2, 3, 4, 5, 6, 7] as const;
export const ALLOWED_GRAMMAR_LESSONS = [
  1, 2, 3, 4, 5, 16, 17, 18, 19, 20, 21, 22,
] as const;

const CURRICULUM_FILE_BASE = `${CURRICULUM_REPO_URL}/blob/main/syrian-english-curriculum-platform/src/data/`;
const GRAMMAR_FILE_BASE = `${GRAMMAR_REPO_URL}/blob/main/src/lessons/`;

const GRAMMAR_TITLES: Record<number, string> = {
  1: "Sentence Structure",
  2: "Pronouns and Verb to be",
  3: "Verb to be: Affirmative, Negative, Questions and Short Answers",
  4: "Nouns and a / an / the",
  5: "Adjectives and Descriptive Sentences",
  16: "Possessive Adjectives",
  17: "Possessive Pronouns",
  18: "Plural Nouns",
  19: "Possessive Nouns",
  20: "Demonstratives",
  21: "There is / There are",
  22: "Prepositions of Place",
};

export type Category = "curriculum" | "grammar";

export type SourceRef = {
  category: Category;
  /** Lesson identity, for example "Grade 4 · Lesson 3" or "Grammar · Lesson 16 — Possessive Adjectives". */
  lesson: string;
  /** Exact section, panel, rule or exercise identifier inside the source file. */
  section: string;
  /** File path inside the source repository. */
  file: string;
  url: string;
};

export type BranchFormat =
  | "arabic-to-english"
  | "true-false"
  | "choice"
  | "type-in"
  | "order"
  | "fix";

export type Branch = {
  id: string;
  format: BranchFormat;
  /** Instruction, statement, question or sentence with a blank written as ___. */
  prompt?: string;
  /** The Arabic prompt for the fifteen vocabulary branches (the only Arabic in the app). */
  arabic?: string;
  options?: string[];
  /** Words the learner may choose from for a written answer. */
  bank?: string[];
  /** Scrambled word chips for an ordering branch. */
  words?: string[];
  /** Incorrect sentence shown in a correction branch. */
  wrong?: string;
  /** Canonical correct answer as it is shown in the key. */
  answer: string;
  /** Other legitimate answers accepted in addition to `answer`. */
  accepted?: string[];
  explanation: string;
  source: SourceRef;
};

export type Passage = {
  /** Source title, shown to the teacher only. */
  title: string;
  paragraphs: string[];
  source: SourceRef;
};

export type Question = {
  id: string;
  number: number;
  /** Source family for teacher review only; never shown as a student heading. */
  category: Category;
  /** Teacher-only description of what the question assesses. */
  focus: string;
  /** Teacher-facing summary of the source lesson(s) and section(s). */
  sourceSummary: string;
  /** Neutral student-facing instruction for the whole question. */
  intro?: string;
  passage?: Passage;
  branches: Branch[];
};

const g4 = (lesson: number, section: string): SourceRef => ({
  category: "curriculum",
  lesson: `Grade 4 · Lesson ${lesson}`,
  section,
  file: `syrian-english-curriculum-platform/src/data/grade4Lesson${lesson}.ts`,
  url: `${CURRICULUM_FILE_BASE}grade4Lesson${lesson}.ts`,
});

const gr = (lesson: number, section: string): SourceRef => ({
  category: "grammar",
  lesson: `Grammar · Lesson ${lesson} — ${GRAMMAR_TITLES[lesson]}`,
  section,
  file: `src/lessons/lesson${lesson}/data.ts`,
  url: `${GRAMMAR_FILE_BASE}lesson${lesson}/data.ts`,
});

const GRAMMAR_SUMMARY = (lessons: number[]) =>
  `English Grammar Course → src/lessons/lesson*/data.ts → ${lessons
    .map((n) => `Lesson ${n}`)
    .join(", ")}`;

/* -------------------------------------------------------------------------
   The twenty main questions, already in their final mixed order.
   Positions: C G C G C G C G G C G C C G C G C G C G  (C = curriculum,
   G = grammar). No source label is shown anywhere in the student exam.
   ------------------------------------------------------------------------- */
const BANK: Omit<Question, "number">[] = [
  /* ---------------------------------------------------------------- Q01 */
  {
    id: "Q01",
    category: "curriculum",
    focus: "Vocabulary — Arabic to English",
    sourceSummary:
      "Grade 4 curriculum · Lesson 1 → Vocabulary and Grammar → vocabulary list",
    branches: [
      {
        id: "Q01a",
        format: "arabic-to-english",
        prompt: "Write the English word.",
        arabic: "صباح الخير",
        answer: "good morning",
        explanation:
          "The Lesson 1 vocabulary list gives 'good morning' for this greeting. It is two words: good + morning.",
        source: g4(
          1,
          'Vocabulary and Grammar → vocabulary list → entry "good morning"',
        ),
      },
      {
        id: "Q01b",
        format: "arabic-to-english",
        prompt: "Write the English word.",
        arabic: "صديق",
        answer: "friend",
        explanation:
          "The Lesson 1 vocabulary list gives 'friend' for this person. The singular noun friend is the answer here.",
        source: g4(
          1,
          'Vocabulary and Grammar → vocabulary list → entry "friend"',
        ),
      },
      {
        id: "Q01c",
        format: "arabic-to-english",
        prompt: "Write the English word.",
        arabic: "طبيب",
        answer: "doctor",
        explanation:
          "The Lesson 1 vocabulary list gives 'doctor' for this job. Spell it d-o-c-t-o-r.",
        source: g4(
          1,
          'Vocabulary and Grammar → vocabulary list → entry "doctor"',
        ),
      },
    ],
  },

  /* ---------------------------------------------------------------- Q02 */
  {
    id: "Q02",
    category: "grammar",
    focus: "Grammar — be negative, a/an, demonstratives",
    sourceSummary: `${GRAMMAR_SUMMARY([3, 4, 20])} (rules and exercise banks only)`,
    branches: [
      {
        id: "Q02a",
        format: "choice",
        prompt: "My cousins ___ at the park right now.",
        options: ["is not", "are not", "am not", "not are"],
        answer: "are not",
        explanation:
          "The subject 'My cousins' is plural, so the form of be is 'are'. To make a negative sentence with be, put 'not' after it: are not.",
        source: gr(
          3,
          "SLIDES → kind 'negRule' (negative sentences: put not after am / is / are); exercise EX2 (negative transform)",
        ),
      },
      {
        id: "Q02b",
        format: "type-in",
        prompt: "Nadia is ___ artist.",
        bank: ["a", "an"],
        answer: "an",
        explanation:
          "'Artist' begins with a vowel sound, so 'an' is used before it: Nadia is an artist.",
        source: gr(
          4,
          "SLIDES → 'Compare a and an' and 'When do we use an?' (an before a vowel sound)",
        ),
      },
      {
        id: "Q02c",
        format: "choice",
        prompt:
          "Look at the sky. The kites are far away. ___ kites are colourful.",
        options: ["This", "That", "These", "Those"],
        answer: "Those",
        explanation:
          "'Kites' is plural and the kites are far away, so we use 'Those'. 'Those' also goes with 'are': Those kites are colourful.",
        source: gr(
          20,
          "SLIDES → kind 'that' / 'those' (plural + far → those); BE_CONNECTIONS_20 (those → are)",
        ),
      },
    ],
  },

  /* ---------------------------------------------------------------- Q03 */
  {
    id: "Q03",
    category: "curriculum",
    focus: "Reading comprehension — True / False",
    sourceSummary:
      "Grade 4 curriculum · Lesson 3 · Pupil's Book → Reading · Dan's daily routine → paragraph text",
    intro: "Read the passage, then choose True or False for each sentence.",
    passage: {
      title: "Reading · Dan's daily routine",
      paragraphs: [
        "Dan is an English boy. He lives in London. He is eleven years old. He lives with his family. He usually wakes up at half past six, brushes his teeth and gets dressed. At seven o'clock, he leaves for school. At three o'clock in the afternoon, he comes back home. He usually has lunch at half past three and then he does his homework. In the evening, he sometimes watches TV before he goes to bed at nine o'clock.",
      ],
      source: g4(
        3,
        "Pupil's Book → block 'readingPassage' → Reading · Dan's daily routine → paragraph text",
      ),
    },
    branches: [
      {
        id: "Q03a",
        format: "true-false",
        prompt: "Dan wakes up at half past six.",
        answer: "True",
        explanation:
          "The passage says: 'He usually wakes up at half past six.' The sentence matches the passage, so it is true.",
        source: g4(
          3,
          "Pupil's Book → Reading · Dan's daily routine → sentence 'He usually wakes up at half past six'",
        ),
      },
      {
        id: "Q03b",
        format: "true-false",
        prompt: "Dan has lunch at three o'clock.",
        answer: "False",
        explanation:
          "The passage says he comes back home at three o'clock, but he usually has lunch at half past three. So the sentence is false.",
        source: g4(
          3,
          "Pupil's Book → Reading · Dan's daily routine → sentences 'At three o'clock in the afternoon, he comes back home' and 'He usually has lunch at half past three'",
        ),
      },
      {
        id: "Q03c",
        format: "true-false",
        prompt: "Dan watches TV every evening.",
        answer: "False",
        explanation:
          "The passage says he 'sometimes' watches TV in the evening. It does not say that he watches TV every evening, so the sentence is false.",
        source: g4(
          3,
          "Pupil's Book → Reading · Dan's daily routine → sentence 'In the evening, he sometimes watches TV'",
        ),
      },
    ],
  },

  /* ---------------------------------------------------------------- Q04 */
  {
    id: "Q04",
    category: "grammar",
    focus: "Grammar — possessive adjectives, possessive pronouns, demonstratives",
    sourceSummary: `${GRAMMAR_SUMMARY([16, 17, 20])} (rules and exercise banks only)`,
    branches: [
      {
        id: "Q04a",
        format: "choice",
        prompt: "My aunt has a new camera. ___ camera is blue.",
        options: ["His", "Its", "Her", "Their"],
        answer: "Her",
        explanation:
          "'My aunt' is one female owner, so the possessive adjective is 'her': Her camera is blue.",
        source: gr(
          16,
          "SLIDES → She → her (possessive adjectives follow the owner); SHE_HER_EXAMPLES",
        ),
      },
      {
        id: "Q04b",
        format: "choice",
        prompt: "We have a big garden. The garden is ___.",
        options: ["our", "ours", "us", "mine"],
        answer: "ours",
        explanation:
          "The garden belongs to 'we'. No noun follows the blank, so we use the possessive pronoun 'ours', not the possessive adjective 'our'.",
        source: gr(
          17,
          "SLIDES → our → ours; kind 'myMine' / CORE_MAP_17 and OUR_OURS_17 (possessive pronoun stands without a noun)",
        ),
      },
      {
        id: "Q04c",
        format: "choice",
        prompt: "I am holding a small box. ___ box is heavy.",
        options: ["That", "This", "Those", "These"],
        answer: "This",
        explanation:
          "There is one box and it is close to the speaker (in their hands), so we use 'This' with 'box is'. 'This box is heavy.'",
        source: gr(
          20,
          "SLIDES → kind 'this' (singular + near → this); BE_CONNECTIONS_20 (this → is)",
        ),
      },
    ],
  },

  /* ---------------------------------------------------------------- Q05 */
  {
    id: "Q05",
    category: "curriculum",
    focus: "Vocabulary — Arabic to English",
    sourceSummary:
      "Grade 4 curriculum · Lessons 2 and 3 → Vocabulary and Grammar → vocabulary lists",
    branches: [
      {
        id: "Q05a",
        format: "arabic-to-english",
        prompt: "Write the English word.",
        arabic: "جد",
        answer: "grandfather",
        accepted: ["grandpa", "grandad", "granddad"],
        explanation:
          "The Lesson 2 vocabulary list gives 'grandfather' for this family member. The equivalents grandpa, grandad and granddad are also accepted.",
        source: g4(
          2,
          'Vocabulary and Grammar → vocabulary list → entry "grandfather"',
        ),
      },
      {
        id: "Q05b",
        format: "arabic-to-english",
        prompt: "Write the English word.",
        arabic: "نظارات",
        answer: "glasses",
        explanation:
          "The Lesson 2 vocabulary list gives 'glasses' for what you wear to help you see. It ends in -es.",
        source: g4(
          2,
          'Vocabulary and Grammar → vocabulary list → entry "glasses"',
        ),
      },
      {
        id: "Q05c",
        format: "arabic-to-english",
        prompt: "Write the English word.",
        arabic: "روتين يومي",
        answer: "daily routine",
        explanation:
          "The Lesson 3 vocabulary list gives 'daily routine' for the things you do every day. Two words are needed.",
        source: g4(
          3,
          'Vocabulary and Grammar → vocabulary list → entry "daily routine"',
        ),
      },
    ],
  },

  /* ---------------------------------------------------------------- Q06 */
  {
    id: "Q06",
    category: "grammar",
    focus: "Grammar — pronouns, adjectives, sentence order",
    sourceSummary: `${GRAMMAR_SUMMARY([2, 5, 1])} (rules and exercise banks only)`,
    branches: [
      {
        id: "Q06a",
        format: "choice",
        prompt: "My uncle works in a hospital. ___ is a doctor.",
        options: ["He", "She", "It", "They"],
        answer: "He",
        explanation:
          "'My uncle' is one male person, so the pronoun that replaces him is 'He': He is a doctor.",
        source: gr(
          2,
          "SLIDES → pronoun grid and 'He = one male' (replace the name with the correct pronoun); EXERCISES type 'mc'",
        ),
      },
      {
        id: "Q06b",
        format: "choice",
        prompt: "These flowers are very ___.",
        options: ["beautifuls", "a beautiful", "beautiful", "beautifully"],
        answer: "beautiful",
        explanation:
          "After 'are' we use an adjective. Adjectives do not take -s for plural nouns: These flowers are very beautiful.",
        source: gr(
          5,
          "SLIDES → 'Adjectives do not change with plural nouns' (kind 'pluralAdj'); be + adjective pattern",
        ),
      },
      {
        id: "Q06c",
        format: "order",
        prompt: "Tap the words in the correct order to make a sentence.",
        words: ["plays", "Leila", "the", "piano"],
        answer: "Leila plays the piano.",
        explanation:
          "An English sentence puts the subject before the verb and then the object: Leila (subject) + plays (verb) + the piano (object).",
        source: gr(
          1,
          "SLIDES → 'The basic sentence shape' (Subject + Verb + Object) and the word-order rule; exercise 'order'",
        ),
      },
    ],
  },

  /* ---------------------------------------------------------------- Q07 */
  {
    id: "Q07",
    category: "curriculum",
    focus: "Curriculum — sentence completion with place words",
    sourceSummary:
      "Grade 4 curriculum · Lesson 6 → Pupil's Book → referenceBoard 'Grammar · Let's learn: in, on and by'; Vocabulary and Grammar → grammar panel 'Place prepositions: in, on and by'",
    intro:
      "Read each sentence. Write one word from the word box to complete it.",
    branches: [
      {
        id: "Q07a",
        format: "type-in",
        prompt:
          "My grandfather lives ___ the country. It is quiet and green there.",
        bank: ["in", "on", "by"],
        answer: "in",
        explanation:
          "Lesson 6 teaches 'in the country' for the countryside: My grandfather lives in the country.",
        source: g4(
          6,
          "Vocabulary and Grammar → grammar panel 'Place prepositions: in, on and by' → 'in' for an area or enclosed place (in the country); Pupil's Book referenceBoard 'Grammar · Let's learn: in, on and by'",
        ),
      },
      {
        id: "Q07b",
        format: "type-in",
        prompt:
          "My cousins are farmers. They live and work ___ a farm. They look after the animals every day.",
        bank: ["in", "on", "under"],
        answer: "on",
        explanation:
          "Lesson 6 teaches the place phrase 'on a farm'. Farmers live and work on a farm: My cousins are farmers. They live and work on a farm.",
        source: g4(
          6,
          "Vocabulary and Grammar → grammar panel 'Place prepositions: in, on and by' → 'on a farm'; Pupil's Book referenceBoard 'Grammar · Let's learn: in, on and by'",
        ),
      },
      {
        id: "Q07c",
        format: "type-in",
        prompt:
          "Our house is ___ the river. It is on dry land, and we can see the boats from our window.",
        bank: ["in", "by", "under"],
        answer: "by",
        explanation:
          "'By the river' means near or beside the river. The house is on dry land, so 'in' and 'under' do not fit: Our house is by the river.",
        source: g4(
          6,
          "Vocabulary and Grammar → grammar panel 'Place prepositions: in, on and by' → 'by' meaning near or beside (by the river); Pupil's Book referenceBoard 'Grammar · Let's learn: in, on and by'",
        ),
      },
    ],
  },

  /* ---------------------------------------------------------------- Q08 */
  {
    id: "Q08",
    category: "grammar",
    focus: "Grammar — opposite, demonstrative correction, there is question",
    sourceSummary: `${GRAMMAR_SUMMARY([22, 20, 21])} (rules and exercise banks only)`,
    branches: [
      {
        id: "Q08a",
        format: "choice",
        prompt:
          "The hospital is ___ the school. It is on the other side of the road.",
        options: ["opposite", "inside", "under", "on"],
        answer: "opposite",
        explanation:
          "'Opposite' means in the facing position, on the other side. The hospital is opposite the school.",
        source: gr(
          22,
          "SLIDES → 'opposite' (in the facing position / on the other side); OPPOSITE_LEAD and OPPOSITE_EXAMPLES",
        ),
      },
      {
        id: "Q08b",
        format: "fix",
        prompt:
          "One word is wrong. The books are right in front of you. Write the whole sentence correctly.",
        wrong: "This books are new.",
        answer: "These books are new.",
        explanation:
          "The books are close to you and there is more than one, so the demonstrative is 'These' (plural + near) and the verb is 'are': These books are new. 'This' is only for a singular noun.",
        source: gr(
          20,
          "SLIDES → kind 'these' (These + plural noun + are); correction pattern in IQ200_CHALLENGE2_20",
        ),
      },
      {
        id: "Q08c",
        format: "type-in",
        prompt: "___ there a hospital near your house?",
        bank: ["am", "is", "are"],
        answer: "Is",
        explanation:
          "The question pattern is 'Is there ...?' for one place or thing. Begin with a capital letter: Is there a hospital near your house?",
        source: gr(
          21,
          "SLIDES → QUESTIONS_21 ('There is... ↓ Is there...?') and SHORT_ANSWERS_21; singular be question",
        ),
      },
    ],
  },

  /* ---------------------------------------------------------------- Q09 */
  {
    id: "Q09",
    category: "grammar",
    focus: "Grammar — possessive adjectives, possessive nouns, was/were",
    sourceSummary: `${GRAMMAR_SUMMARY([16, 19, 18])} (rules and exercise banks only)`,
    branches: [
      {
        id: "Q09a",
        format: "choice",
        prompt:
          "My parents love old films. ___ favourite film is about a red boat.",
        options: ["Their", "Our", "Its", "Her"],
        answer: "Their",
        explanation:
          "'My parents' means more than one owner (they), so the possessive adjective is 'their': Their favourite film is about a red boat.",
        source: gr(
          16,
          "SLIDES → They → their; THEY_THEIR_EXAMPLES (possessive adjectives follow the owner)",
        ),
      },
      {
        id: "Q09b",
        format: "choice",
        prompt:
          "The dog with the red collar belongs to my grandparents. It is my ___ dog.",
        options: ["grandparent's", "grandparents", "grandparents'", "grandparents's"],
        answer: "grandparents'",
        explanation:
          "'Grandparents' is a plural noun that already ends in -s. To show possession we add only an apostrophe after the -s: my grandparents' dog.",
        source: gr(
          19,
          "SLIDES / RULE_SYSTEM_19 → plural noun ending in -s takes only an apostrophe; S4_MULTI_19 (boys' bags pattern)",
        ),
      },
      {
        id: "Q09c",
        format: "type-in",
        prompt: "The children ___ at the park yesterday.",
        bank: ["was", "were"],
        answer: "were",
        explanation:
          "'The children' is a plural subject, so the past form of be is 'were': The children were at the park yesterday.",
        source: gr(
          18,
          "WAS_WERE_18 → plural subjects take were (the children were ...); singular/plural be agreement",
        ),
      },
    ],
  },

  /* ---------------------------------------------------------------- Q10 */
  {
    id: "Q10",
    category: "curriculum",
    focus: "Vocabulary — Arabic to English",
    sourceSummary:
      "Grade 4 curriculum · Lessons 3 and 4 → Vocabulary and Grammar → vocabulary lists",
    branches: [
      {
        id: "Q10a",
        format: "arabic-to-english",
        prompt: "Write the English word.",
        arabic: "صباح",
        answer: "morning",
        explanation:
          "The Lesson 3 vocabulary list gives 'morning' for this noun. It is one word: morning.",
        source: g4(
          3,
          'Vocabulary and Grammar → vocabulary list → entry "morning"',
        ),
      },
      {
        id: "Q10b",
        format: "arabic-to-english",
        prompt: "Write the English word.",
        arabic: "مطبخ",
        answer: "kitchen",
        explanation:
          "The Lesson 4 vocabulary list gives 'kitchen' for the room where we cook.",
        source: g4(
          4,
          'Vocabulary and Grammar → vocabulary list → entry "kitchen"',
        ),
      },
      {
        id: "Q10c",
        format: "arabic-to-english",
        prompt: "Write the English word.",
        arabic: "شرفة",
        answer: "balcony",
        explanation:
          "The Lesson 4 vocabulary list gives 'balcony' for the small outdoor area of a house or flat.",
        source: g4(
          4,
          'Vocabulary and Grammar → vocabulary list → entry "balcony"',
        ),
      },
    ],
  },

  /* ---------------------------------------------------------------- Q11 */
  {
    id: "Q11",
    category: "grammar",
    focus: "Grammar — there is/are negative and question, between",
    sourceSummary: `${GRAMMAR_SUMMARY([21, 21, 22])} (rules and exercise banks only)`,
    branches: [
      {
        id: "Q11a",
        format: "choice",
        prompt: "There ___ any oranges in the basket.",
        options: ["isn't", "aren't", "is", "are"],
        answer: "aren't",
        explanation:
          "'Oranges' is plural and the sentence is negative. We say 'There aren't any oranges ...' (There are not any oranges).",
        source: gr(
          21,
          "NEGATIVE_21 → 'There are not any ...' / 'There aren't any ...'; ANY_21 → any in negative sentences with plural nouns",
        ),
      },
      {
        id: "Q11b",
        format: "choice",
        prompt: "Ali: ___ there a library near here?\nBen: Yes, there is.",
        options: ["Is", "Are", "Do", "Does"],
        answer: "Is",
        explanation:
          "The answer is 'Yes, there is', so the question is 'Is there ...?' for one library. We do not use do or does with 'there is / there are'.",
        source: gr(
          21,
          "QUESTIONS_21 ('There is... ↓ Is there...?'); SHORT_ANSWERS_21 and IMPORTANT_MISTAKE_21 ('Yes, there is.' is the short answer to an 'Is there ...?' question)",
        ),
      },
      {
        id: "Q11c",
        format: "choice",
        prompt:
          "In the photo, the small table is ___ the two chairs. One chair is on its left and the other is on its right.",
        options: ["among", "between", "on", "above"],
        answer: "between",
        explanation:
          "'Between' is used for two specific things. One chair is on each side, so the table is between them. 'Among' is used for a group, not for two separate things.",
        source: gr(
          22,
          "SLIDES → between for two specific things (BETWEEN_RULE and BETWEEN_EXAMPLES); among for a group (AMONG_EXAMPLES)",
        ),
      },
    ],
  },

  /* ---------------------------------------------------------------- Q12 */
  {
    id: "Q12",
    category: "curriculum",
    focus: "Vocabulary — Arabic to English",
    sourceSummary:
      "Grade 4 curriculum · Lessons 5 and 6 → Vocabulary and Grammar → vocabulary lists",
    branches: [
      {
        id: "Q12a",
        format: "arabic-to-english",
        prompt: "Write the English word.",
        arabic: "المادة المفضلة",
        answer: "favourite subject",
        accepted: [
          "favorite subject",
          "the favourite subject",
          "the favorite subject",
        ],
        explanation:
          "The Lesson 5 vocabulary list gives 'favourite subject' for this phrase. The American spelling 'favorite subject' and the form with 'the' are also accepted.",
        source: g4(
          5,
          'Vocabulary and Grammar → vocabulary list → entry "favourite subject"',
        ),
      },
      {
        id: "Q12b",
        format: "arabic-to-english",
        prompt: "Write the English word.",
        arabic: "مفيد",
        answer: "useful",
        explanation:
          "The Lesson 5 vocabulary list gives 'useful' for something that helps us.",
        source: g4(
          5,
          'Vocabulary and Grammar → vocabulary list → entry "useful"',
        ),
      },
      {
        id: "Q12c",
        format: "arabic-to-english",
        prompt: "Write the English word.",
        arabic: "قرية",
        answer: "village",
        explanation:
          "The Lesson 6 vocabulary list gives 'village' for a small place in the countryside.",
        source: g4(
          6,
          'Vocabulary and Grammar → vocabulary list → entry "village"',
        ),
      },
    ],
  },

  /* ---------------------------------------------------------------- Q13 */
  {
    id: "Q13",
    category: "curriculum",
    focus: "Reading comprehension — True / False",
    sourceSummary:
      "Grade 4 curriculum · Lesson 4 · Pupil's Book → Reading · Linda's dream house → paragraph text",
    intro: "Read the passage, then choose True or False for each sentence.",
    passage: {
      title: "Reading · Linda's dream house",
      paragraphs: [
        "My dream house is very big. It has many rooms. There is a huge living room with sofas and a big TV screen on the wall for my family and me to enjoy watching films. My bedroom is blue with a library to put my books in. There is a brand-new computer, a sound system and a telescope because I love to watch the stars. My bed is special. It is under the roof window. I can see the stars at night.",
      ],
      source: g4(
        4,
        "Pupil's Book → block 'readingPassage' → Reading · Linda's dream house → paragraph text",
      ),
    },
    branches: [
      {
        id: "Q13a",
        format: "true-false",
        prompt: "Linda's dream house has only a few rooms.",
        answer: "False",
        explanation:
          "The passage says the dream house 'is very big' and 'has many rooms'. 'Only a few rooms' does not match, so the sentence is false.",
        source: g4(
          4,
          "Pupil's Book → Reading · Linda's dream house → sentences 'My dream house is very big' and 'It has many rooms'",
        ),
      },
      {
        id: "Q13b",
        format: "true-false",
        prompt: "Her bed is under the roof window.",
        answer: "True",
        explanation:
          "The passage says: 'My bed is special. It is under the roof window.' The sentence matches, so it is true.",
        source: g4(
          4,
          "Pupil's Book → Reading · Linda's dream house → sentences 'My bed is special' and 'It is under the roof window'",
        ),
      },
      {
        id: "Q13c",
        format: "true-false",
        prompt: "Her bedroom is green.",
        answer: "False",
        explanation:
          "The passage says: 'My bedroom is blue with a library to put my books in.' Her bedroom is blue, not green, so the sentence is false.",
        source: g4(
          4,
          "Pupil's Book → Reading · Linda's dream house → sentence 'My bedroom is blue with a library to put my books in'",
        ),
      },
    ],
  },

  /* ---------------------------------------------------------------- Q14 */
  {
    id: "Q14",
    category: "grammar",
    focus: "Grammar — possessive adjectives and possessive nouns",
    sourceSummary: `${GRAMMAR_SUMMARY([16, 19, 19])} (rules and exercise banks only)`,
    branches: [
      {
        id: "Q14a",
        format: "choice",
        prompt: "Our cat is licking ___ paws.",
        options: ["its", "it's", "it", "it is"],
        answer: "its",
        explanation:
          "'Its' is the possessive form that belongs to an animal or thing: its paws. 'It's' is the short form of 'it is', so it cannot be used here.",
        source: gr(
          16,
          "SLIDES → It → its; ITS_EXAMPLES ('its' is possessive, 'it's' = it is)",
        ),
      },
      {
        id: "Q14b",
        format: "choice",
        prompt: "The toys belong to the children. They are the ___ toys.",
        options: ["childrens'", "childrens", "children's", "childrens's"],
        answer: "children's",
        explanation:
          "'Children' is an irregular plural that does not end in -s, so it takes 's to show possession: the children's toys.",
        source: gr(
          19,
          "S6_IRREGULAR_19 and RULE_SYSTEM_19 → a plural that does not end in -s takes 's (children's toys)",
        ),
      },
      {
        id: "Q14c",
        format: "choice",
        prompt: "This pencil case belongs to Leila. It is ___ pencil case.",
        options: ["Leila", "Leilas'", "Leila's", "Leilas"],
        answer: "Leila's",
        explanation:
          "'Leila' is one person, so we add 's to the singular name to show possession: Leila's pencil case.",
        source: gr(
          19,
          "S3_SINGULAR_19 and RULE_SYSTEM_19 → a singular name takes 's (name's pencil case)",
        ),
      },
    ],
  },

  /* ---------------------------------------------------------------- Q15 */
  {
    id: "Q15",
    category: "curriculum",
    focus: "Curriculum — sentence order (present simple routines)",
    sourceSummary:
      "Grade 4 curriculum · Lesson 3 → Pupil's Book → referenceBoard 'Let's learn · Present simple'; Vocabulary and Grammar → grammar panel 'Present simple: affirmative routines'",
    intro: "Put the words in order to make a correct sentence.",
    branches: [
      {
        id: "Q15a",
        format: "order",
        prompt: "Tap the words in the correct order to make a sentence.",
        words: ["brushes", "Hala", "her", "teeth"],
        answer: "Hala brushes her teeth.",
        explanation:
          "The subject comes first. 'Hala' is she, so the present simple verb takes -es: Hala brushes her teeth.",
        source: g4(
          3,
          "Pupil's Book referenceBoard 'Let's learn · Present simple'; Vocabulary and Grammar → grammar panel 'Present simple: affirmative routines' and vocabulary entry 'brush my teeth'",
        ),
      },
      {
        id: "Q15b",
        format: "order",
        prompt: "Tap the words in the correct order to make a sentence.",
        words: ["does", "Omar", "homework", "his"],
        answer: "Omar does his homework.",
        explanation:
          "The order is subject + verb + object. 'Omar' is he, so the present simple verb is 'does': Omar does his homework.",
        source: g4(
          3,
          "Pupil's Book referenceBoard 'Let's learn · Present simple'; Vocabulary and Grammar → grammar panel 'Present simple: affirmative routines' and vocabulary entry 'do homework'",
        ),
      },
      {
        id: "Q15c",
        format: "order",
        prompt: "Tap the words in the correct order to make a sentence.",
        words: ["wakes", "Nour", "up", "early"],
        answer: "Nour wakes up early.",
        explanation:
          "'Nour' is one person (she), so the present simple verb is 'wakes': Nour wakes up early. The two parts of the verb, 'wakes up', stay together.",
        source: g4(
          3,
          "Pupil's Book referenceBoard 'Let's learn · Present simple'; Vocabulary and Grammar → grammar panel 'Present simple: affirmative routines' and vocabulary entry 'wake up'",
        ),
      },
    ],
  },

  /* ---------------------------------------------------------------- Q16 */
  {
    id: "Q16",
    category: "grammar",
    focus: "Grammar — the article, plural sheep, nouns",
    sourceSummary: `${GRAMMAR_SUMMARY([4, 18, 4])} (rules and exercise banks only)`,
    branches: [
      {
        id: "Q16a",
        format: "type-in",
        prompt:
          "This room has just one window. Please close ___ only window.",
        bank: ["a", "an", "the"],
        answer: "the",
        explanation:
          "The window is a specific one: it is the only window in the room. We say 'the only window', not 'a only window' or 'an only window'.",
        source: gr(
          4,
          "SLIDES → 'What about the?' and kind 'aThenThe' (a first, then the for the specific thing we know)",
        ),
      },
      {
        id: "Q16b",
        format: "type-in",
        prompt: "Write the plural of 'sheep': A farmer has three ___.",
        answer: "sheep",
        explanation:
          "'Sheep' has the same form in the singular and the plural: one sheep, three sheep. It does not take -s.",
        source: gr(
          18,
          "SAME_FORM_18 and SAME_FORM_EXTRA_18 → sheep has the same singular and plural form (one sheep / five sheep)",
        ),
      },
      {
        id: "Q16c",
        format: "choice",
        prompt: "Which word is a noun?",
        options: ["pencil", "write", "happy", "tall"],
        answer: "pencil",
        explanation:
          "A noun names a person, place, animal or thing. 'Pencil' is a thing, so it is a noun. 'Write' is a verb, and 'happy' and 'tall' are adjectives.",
        source: gr(
          4,
          "SLIDES → 'What is a Noun?' (person, place, animal, thing) and exercise 'Is the word a Noun?'",
        ),
      },
    ],
  },

  /* ---------------------------------------------------------------- Q17 */
  {
    id: "Q17",
    category: "curriculum",
    focus: "Vocabulary — Arabic to English",
    sourceSummary:
      "Grade 4 curriculum · Lessons 6 and 7 → Vocabulary and Grammar → vocabulary lists",
    branches: [
      {
        id: "Q17a",
        format: "arabic-to-english",
        prompt: "Write the English word.",
        arabic: "جزيرة",
        answer: "island",
        explanation:
          "The Lesson 6 vocabulary list gives 'island' for land with water all around it.",
        source: g4(
          6,
          'Vocabulary and Grammar → vocabulary list → entry "island"',
        ),
      },
      {
        id: "Q17b",
        format: "arabic-to-english",
        prompt: "Write the English word.",
        arabic: "هواية",
        answer: "hobby",
        explanation:
          "The Lesson 7 vocabulary list gives 'hobby' for something you enjoy doing in your free time.",
        source: g4(
          7,
          'Vocabulary and Grammar → vocabulary list → entry "hobby"',
        ),
      },
      {
        id: "Q17c",
        format: "arabic-to-english",
        prompt: "Write the English word.",
        arabic: "قلعة",
        answer: "castle",
        explanation:
          "The Lesson 7 vocabulary list gives 'castle' for a large old building with high walls.",
        source: g4(
          7,
          'Vocabulary and Grammar → vocabulary list → entry "castle"',
        ),
      },
    ],
  },

  /* ---------------------------------------------------------------- Q18 */
  {
    id: "Q18",
    category: "grammar",
    focus: "Grammar — be negative, identifying the verb, possessive pronouns",
    sourceSummary: `${GRAMMAR_SUMMARY([3, 1, 17])} (rules and exercise banks only)`,
    branches: [
      {
        id: "Q18a",
        format: "choice",
        prompt: "My brother ___ at home now.",
        options: ["are not", "is not", "am not", "not is"],
        answer: "is not",
        explanation:
          "'My brother' is one person (he), so the form of be is 'is'. To make the negative, put 'not' after it: is not.",
        source: gr(
          3,
          "SLIDES → kind 'negRule' (put not after am / is / are); exercise EX2 (negative transform)",
        ),
      },
      {
        id: "Q18b",
        format: "choice",
        prompt:
          "Which word is the verb in this sentence? 'My uncle drives a blue truck.'",
        options: ["My", "uncle", "drives", "blue", "truck"],
        answer: "drives",
        explanation:
          "The verb tells us what the subject does. 'Drives' is the action word: My uncle drives a blue truck.",
        source: gr(
          1,
          "SLIDES → 'What is the Verb?' (the verb tells us what the subject does); exercise 'tag'",
        ),
      },
      {
        id: "Q18c",
        format: "choice",
        prompt: "You have a new camera, right? Is this red camera ___?",
        options: ["your", "yours", "you", "your's"],
        answer: "yours",
        explanation:
          "The camera belongs to 'you'. No noun comes after the blank, so we use the possessive pronoun 'yours', not the possessive adjective 'your'.",
        source: gr(
          17,
          "SLIDES → your → yours (YOUR_YOURS_17); possessive pronoun stands without a noun",
        ),
      },
    ],
  },

  /* ---------------------------------------------------------------- Q19 */
  {
    id: "Q19",
    category: "curriculum",
    focus: "Curriculum — matching rooms and clues",
    sourceSummary:
      "Grade 4 curriculum · Lesson 4 → Vocabulary and Grammar → vocabulary list (rooms) and Pupil's Book → Reading · Linda's dream house",
    intro: "Read each clue. Choose the room that matches it.",
    branches: [
      {
        id: "Q19a",
        format: "choice",
        prompt: "You sleep in this room. Which room is it?",
        options: ["bedroom", "kitchen", "garage", "living room"],
        answer: "bedroom",
        explanation:
          "A bedroom is the room where you sleep. Lesson 4 gives the word 'bedroom' for this room.",
        source: g4(4, 'Vocabulary and Grammar → vocabulary list → entry "bedroom"'),
      },
      {
        id: "Q19b",
        format: "choice",
        prompt:
          "This room has sofas and a big TV screen on the wall. Which room is it?",
        options: ["kitchen", "living room", "bedroom", "garage"],
        answer: "living room",
        explanation:
          "Lesson 4's reading describes a huge living room with sofas and a big TV screen on the wall. Sofas and a TV belong in the living room.",
        source: g4(
          4,
          "Pupil's Book → Reading · Linda's dream house → 'There is a huge living room with sofas and a big TV screen on the wall'; vocabulary list → entry 'living room'",
        ),
      },
      {
        id: "Q19c",
        format: "choice",
        prompt: "Our car is in this room of the house. Which room is it?",
        options: ["garden", "balcony", "garage", "kitchen"],
        answer: "garage",
        explanation:
          "A garage is the room or building where a car is kept. Lesson 4 gives the word 'garage' for this place.",
        source: g4(4, 'Vocabulary and Grammar → vocabulary list → entry "garage"'),
      },
    ],
  },

  /* ---------------------------------------------------------------- Q20 */
  {
    id: "Q20",
    category: "grammar",
    focus: "Grammar — pronouns, possessive pronouns, adjectives",
    sourceSummary: `${GRAMMAR_SUMMARY([2, 17, 5])} (rules and exercise banks only)`,
    branches: [
      {
        id: "Q20a",
        format: "choice",
        prompt: "My sister and I are twins. ___ are in Grade 4.",
        options: ["He", "She", "We", "They"],
        answer: "We",
        explanation:
          "'My sister and I' means the speaker plus another person, so the pronoun is 'We': We are in Grade 4.",
        source: gr(
          2,
          "SLIDES → 'We = I + another person' (replace two subjects, including I, with We); EXERCISES type 'mc' and 'transform'",
        ),
      },
      {
        id: "Q20b",
        format: "choice",
        prompt: "This scarf belongs to Layla. It is ___.",
        options: ["her", "hers", "she", "her's"],
        answer: "hers",
        explanation:
          "The scarf belongs to Layla (she). No noun comes after the blank, so we use the possessive pronoun 'hers', not 'her'.",
        source: gr(
          17,
          "SLIDES → her → hers; HER_HERS_17 (possessive pronoun is used without a following noun)",
        ),
      },
      {
        id: "Q20c",
        format: "choice",
        prompt:
          "My grandfather is old. Choose the opposite for my little cousin: My little cousin is ___.",
        options: ["strong", "tall", "young", "fast"],
        answer: "young",
        explanation:
          "'Old' and 'young' are opposites. The word that gives the opposite of 'old' is 'young': My little cousin is young.",
        source: gr(
          5,
          "SLIDES → opposites (old ↔ young, and other adjective pairs) and be + adjective pattern",
        ),
      },
    ],
  },
];

export const QUESTIONS: Question[] = BANK.map((question, index) => ({
  ...question,
  number: index + 1,
}));

/* -------------------------------------------------------------------------
   Marking
   ------------------------------------------------------------------------- */
export const MARKS_PER_BRANCH = 1;

export type Answers = Record<string, string>;

export type BranchStatus = "correct" | "incorrect" | "unanswered";

export type BranchGrade = {
  status: BranchStatus;
  studentText: string;
  score: number;
  maxScore: number;
};

export type QuestionGrade = {
  question: Question;
  correct: number;
  incorrect: number;
  unanswered: number;
  score: number;
  maxScore: number;
  branches: Array<{ branch: Branch; grade: BranchGrade }>;
};

export type ExamResult = {
  score: number;
  total: number;
  percentage: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  totalBranches: number;
  questions: QuestionGrade[];
};

export const TOTAL_BRANCHES = QUESTIONS.reduce(
  (sum, question) => sum + question.branches.length,
  0,
);

export const TOTAL_MARKS = TOTAL_BRANCHES * MARKS_PER_BRANCH;

/** Comparison form used for all written answers: case, spacing and end punctuation are ignored. */
export function normaliseAnswer(value: string): string {
  return value
    .normalize("NFKC")
    .replace(/[\u2018\u2019\u201B\u0060\u00B4]/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase()
    .replace(/[.!?]+$/u, "")
    .trim();
}

/** Every accepted written form of an answer, including the canonical key. */
export function acceptedAnswers(branch: Branch): string[] {
  return [branch.answer, ...(branch.accepted ?? [])];
}

function pickedIndexes(branch: Branch, raw: string): number[] {
  return raw
    .split(",")
    .filter((part) => part !== "")
    .map((part) => Number(part))
    .filter(
      (part) =>
        Number.isInteger(part) &&
        part >= 0 &&
        part < (branch.words ?? []).length,
    );
}

/** True only when a complete answer has been supplied. */
export function isAnswered(branch: Branch, raw: string | undefined): boolean {
  if (raw === undefined || raw === null || raw === "") return false;
  if (branch.format === "order") {
    return pickedIndexes(branch, raw).length === (branch.words ?? []).length;
  }
  return raw.trim().length > 0;
}

/** The answer text as the student gave it (ordering chips are turned back into words). */
export function studentAnswerText(
  branch: Branch,
  raw: string | undefined,
): string {
  if (raw === undefined || raw === null || raw === "") return "";
  if (branch.format === "order") {
    return pickedIndexes(branch, raw)
      .map((index) => branch.words?.[index] ?? "")
      .filter(Boolean)
      .join(" ");
  }
  return raw.trim();
}

export function gradeBranch(
  branch: Branch,
  raw: string | undefined,
): BranchGrade {
  const studentText = studentAnswerText(branch, raw);
  if (!isAnswered(branch, raw)) {
    return {
      status: "unanswered",
      studentText,
      score: 0,
      maxScore: MARKS_PER_BRANCH,
    };
  }
  const acceptable = acceptedAnswers(branch).map(normaliseAnswer);
  const isCorrect = acceptable.includes(normaliseAnswer(studentText));
  return {
    status: isCorrect ? "correct" : "incorrect",
    studentText,
    score: isCorrect ? MARKS_PER_BRANCH : 0,
    maxScore: MARKS_PER_BRANCH,
  };
}

export function gradeExam(answers: Answers): ExamResult {
  const questionGrades: QuestionGrade[] = QUESTIONS.map((question) => {
    const branches = question.branches.map((branch) => ({
      branch,
      grade: gradeBranch(branch, answers[branch.id]),
    }));
    const correct = branches.filter((item) => item.grade.status === "correct").length;
    const incorrect = branches.filter(
      (item) => item.grade.status === "incorrect",
    ).length;
    const unanswered = branches.filter(
      (item) => item.grade.status === "unanswered",
    ).length;
    return {
      question,
      correct,
      incorrect,
      unanswered,
      score: correct * MARKS_PER_BRANCH,
      maxScore: question.branches.length * MARKS_PER_BRANCH,
      branches,
    };
  });

  const score = questionGrades.reduce((sum, item) => sum + item.score, 0);
  const correct = questionGrades.reduce((sum, item) => sum + item.correct, 0);
  const incorrect = questionGrades.reduce((sum, item) => sum + item.incorrect, 0);
  const unanswered = questionGrades.reduce(
    (sum, item) => sum + item.unanswered,
    0,
  );

  return {
    score,
    total: TOTAL_MARKS,
    percentage: Math.round((score / TOTAL_MARKS) * 1000) / 10,
    correct,
    incorrect,
    unanswered,
    totalBranches: TOTAL_BRANCHES,
    questions: questionGrades,
  };
}

/** One-line reading of a branch task, used in reports, teacher key and printing. */
export function branchTaskText(branch: Branch): string {
  switch (branch.format) {
    case "arabic-to-english":
      return `Write the English word for the Arabic prompt: ${branch.arabic ?? ""}`;
    case "true-false":
      return `True or False: ${branch.prompt ?? ""}`;
    case "choice":
      return `${branch.prompt ?? ""} [${(branch.options ?? []).join(" / ")}]`;
    case "type-in":
      return `${(branch.prompt ?? "").replace(/\n/g, " ")} (Word box: ${(branch.bank ?? []).join(", ")})`;
    case "order":
      return `Put the words in order: ${(branch.words ?? []).join(" / ")}`;
    case "fix":
      return `Write this sentence correctly: "${branch.wrong ?? ""}"`;
  }
}

export function formatPercentage(percentage: number): string {
  const rounded = Math.round(percentage * 10) / 10;
  return `${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded.toFixed(1)}%`;
}

export const EXAM_NAME = "Grade 4 English-L1L7&Grammar-Model-A-FRI1812";
export const EXAM_SHORT_NAME = "Grade 4 English Model A";
export const GRADE_LABEL = "Grade 4";
