// ---------------------------------------------------------------------------
// Grade 3 English Exam – question bank (20 main questions x 3 sub-questions)
// All questions are original. They test the learning objectives of
//   * Grade 3 English Curriculum, Lessons 1-9
//   * English Course grammar lessons 1, 2, 3, 4, 5, 16, 17, 18, 19, 20, 21
// ---------------------------------------------------------------------------

export type Kind = "choice" | "tf" | "text" | "order" | "vocab";

export interface Sub {
  id: string; // e.g. "q7a"
  label: "a" | "b" | "c";
  kind: Kind;
  prompt: string;
  promptAr?: string; // only used by the 15 vocabulary items
  options?: string[]; // choice / tf
  clock?: { h: number; m: number }; // optional analogue clock picture
  chips?: string[]; // word tiles for ordering tasks (already scrambled)
  answer: string; // the model answer (shown only after submission / to the teacher)
  accepted?: string[]; // accepted answers for typed items
  marks: number; // marks configured for this sub-question
  partial?: "spelling" | "order"; // partial-credit rule, if any
  explanation: string;
  source: string; // source lesson for this sub-question
}

export interface Main {
  n: number;
  origin: "curriculum" | "grammar";
  focus: string; // teacher-only description of the skill
  instruction: string;
  passage?: { title: string; paragraphs: string[] };
  curriculumSource: string;
  grammarSource: string;
  subs: [Sub, Sub, Sub];
}

const G3 = {
  1: "Grade 3 Lesson 1 (Unit 1 · Back to School)",
  2: "Grade 3 Lesson 2 (Unit 2 · School Subjects)",
  3: "Grade 3 Lesson 3 (Unit 3 · My Lovely School)",
  4: "Grade 3 Lesson 4 (Unit 4 · My Five Senses)",
  5: "Grade 3 Lesson 5 (Unit 5 · Revision 1)",
  6: "Grade 3 Lesson 6 (Unit 6 · My Daily Routine)",
  7: "Grade 3 Lesson 7 (Unit 7 · TV Programmes)",
  8: "Grade 3 Lesson 8 (Unit 8 · Let's Have Fun)",
  9: "Grade 3 Lesson 9 (Unit 9 · Places to Go)",
} as const;

const GR = {
  1: "Grammar Lesson 1 (Sentence Structure: Subject, Verb, Object)",
  2: "Grammar Lesson 2 (Pronouns and Verb to be)",
  3: "Grammar Lesson 3 (Verb to be: negative, questions, short answers)",
  4: "Grammar Lesson 4 (Nouns and Articles: a, an, the)",
  5: "Grammar Lesson 5 (Adjectives and Verb to be)",
  16: "Grammar Lesson 16 (Possessive Adjectives)",
  17: "Grammar Lesson 17 (Possessive Pronouns)",
  18: "Grammar Lesson 18 (Plural Nouns)",
  19: "Grammar Lesson 19 (Possessive Nouns)",
  20: "Grammar Lesson 20 (Demonstratives: this, that, these, those)",
  21: "Grammar Lesson 21 (There is / There are)",
} as const;

const NA_G = "Not applicable (curriculum question)";
const NA_C = "Not applicable (grammar question)";

type L = "a" | "b" | "c";

const mc = (
  id: string,
  label: L,
  prompt: string,
  options: string[],
  answer: string,
  explanation: string,
  source: string,
  extra: Partial<Sub> = {},
): Sub => ({ id, label, kind: "choice", prompt, options, answer, marks: 1, explanation, source, ...extra });

const tf = (id: string, label: L, prompt: string, answer: "True" | "False", explanation: string, source: string): Sub => ({
  id,
  label,
  kind: "tf",
  prompt,
  options: ["True", "False"],
  answer,
  marks: 1,
  explanation,
  source,
});

const txt = (
  id: string,
  label: L,
  prompt: string,
  accepted: string[],
  explanation: string,
  source: string,
): Sub => ({ id, label, kind: "text", prompt, answer: accepted[0], accepted, marks: 1, explanation, source });

const ord = (id: string, label: L, chips: string[], answer: string, explanation: string, source: string): Sub => ({
  id,
  label,
  kind: "order",
  prompt: "Tap the words in the right order.",
  chips,
  answer,
  marks: 2,
  partial: "order",
  explanation,
  source,
});

const voc = (
  id: string,
  label: L,
  ar: string,
  accepted: string[],
  explanation: string,
  source: string,
): Sub => ({
  id,
  label,
  kind: "vocab",
  prompt: "Write the English word.",
  promptAr: ar,
  answer: accepted[0],
  accepted,
  marks: 1,
  partial: "spelling",
  explanation,
  source,
});

export const VOCAB_INSTRUCTION = "Translate these words into English.";

export const EXAM: Main[] = [
  // 1 -------------------------------------------------------------- vocabulary
  {
    n: 1,
    origin: "curriculum",
    focus: "Vocabulary translation (Arabic to English)",
    instruction: VOCAB_INSTRUCTION,
    curriculumSource: `${G3[1]}; ${G3[2]}; ${G3[9]}`,
    grammarSource: NA_G,
    subs: [
      voc("q1a", "a", "عائِلة", ["family"], "The English word is “family”. It is a Unit 1 word.", G3[1]),
      voc("q1b", "b", "الرِّياضيّات", ["maths", "math", "mathematics"], "The English word is “Maths” (also written “math”). It is a school subject from Unit 2.", G3[2]),
      voc("q1c", "c", "شاطِئ", ["beach"], "The English word is “beach”. It is a place to go from Unit 9.", G3[9]),
    ],
  },
  // 2 -------------------------------------------------------------- grammar: pronouns / be
  {
    n: 2,
    origin: "grammar",
    focus: "Pronouns with am / is / are; negative short answer",
    instruction: "Choose the correct word to finish each sentence.",
    curriculumSource: NA_C,
    grammarSource: `${GR[2]}; ${GR[3]}`,
    subs: [
      mc("q2a", "a", "Hana and I ___ best friends.", ["is", "are", "am"], "are", "“Hana and I” means “we”. We use “are” with we: We are best friends.", GR[2]),
      mc("q2b", "b", "The red balloon is big. ___ is on the table.", ["They", "We", "It"], "It", "One thing (a balloon) is “it”. So we say: It is on the table.", GR[2]),
      mc("q2c", "c", "Are your pencils new? No, they ___ new.", ["aren't", "isn't", "am not"], "aren't", "“Pencils” is more than one, so we use “they”. The negative short form is “aren't” (are not).", GR[3]),
    ],
  },
  // 3 -------------------------------------------------------------- curriculum: clocks
  {
    n: 3,
    origin: "curriculum",
    focus: "Telling the time (o'clock, quarter past, half past, quarter to)",
    instruction: "Look at each clock. Choose the correct time.",
    curriculumSource: G3[7],
    grammarSource: NA_G,
    subs: [
      mc("q3a", "a", "What time is it?", ["quarter to four", "half past four", "quarter past four"], "quarter past four", "The short hand is on 4 and the long hand is on 3. That is quarter past four.", G3[7], { clock: { h: 4, m: 15 } }),
      mc("q3b", "b", "What time is it?", ["nine o'clock", "half past nine", "quarter to nine"], "half past nine", "The short hand is between 9 and 10 and the long hand is on 6. That is half past nine.", G3[7], { clock: { h: 9, m: 30 } }),
      mc("q3c", "c", "What time is it?", ["quarter to six", "quarter past six", "quarter to seven"], "quarter to seven", "The long hand is on 9, so it is quarter to the NEXT hour. The next hour after 6 is 7: quarter to seven.", G3[7], { clock: { h: 6, m: 45 } }),
    ],
  },
  // 4 -------------------------------------------------------------- grammar: articles
  {
    n: 4,
    origin: "grammar",
    focus: "Articles a / an / the",
    instruction: "Write a, an or the in each gap.",
    curriculumSource: NA_C,
    grammarSource: GR[4],
    subs: [
      txt("q4a", "a", "I can see ___ elephant at the zoo.", ["an"], "“Elephant” starts with a vowel sound, so we use “an”.", GR[4]),
      txt("q4b", "b", "Max has a kite. ___ kite is red and yellow.", ["the"], "We talk about the same kite again, so we use “the”.", GR[4]),
      txt("q4c", "c", "My mum is ___ doctor.", ["a"], "“Doctor” starts with a consonant sound, so we use “a”.", GR[4]),
    ],
  },
  // 5 -------------------------------------------------------------- reading 1
  {
    n: 5,
    origin: "curriculum",
    focus: "Reading comprehension 1 (school, rooms and lessons) – True / False",
    instruction: "Read the text. Choose True or False.",
    passage: {
      title: "Hana's School",
      paragraphs: [
        "Hana is eight years old. She goes to a lovely school. There are fifteen classrooms and a big playground.",
        "The art room is upstairs, next to the laboratory. On Monday, Hana has got Science and Music. She likes Music because it is fun.",
      ],
    },
    curriculumSource: `${G3[2]}; ${G3[3]}`,
    grammarSource: NA_G,
    subs: [
      tf("q5a", "a", "There is a big playground at Hana's school.", "True", "The text says: “There are fifteen classrooms and a big playground.”", G3[3]),
      tf("q5b", "b", "The art room is downstairs.", "False", "The text says the art room is upstairs, not downstairs.", G3[3]),
      tf("q5c", "c", "Hana likes Music because it is fun.", "True", "The text says: “She likes Music because it is fun.”", G3[2]),
    ],
  },
  // 6 -------------------------------------------------------------- grammar: plurals
  {
    n: 6,
    origin: "grammar",
    focus: "Plural nouns (-es, -ies, irregular)",
    instruction: "Write the word for more than one.",
    curriculumSource: NA_C,
    grammarSource: GR[18],
    subs: [
      txt("q6a", "a", "one box → two ______", ["boxes"], "Words that end in x add -es: box → boxes.", GR[18]),
      txt("q6b", "b", "one baby → three ______", ["babies"], "When a word ends in consonant + y, change y to -ies: baby → babies.", GR[18]),
      txt("q6c", "c", "one foot → two ______", ["feet"], "“Foot” is an irregular plural. We do not add -s. The plural is “feet”.", GR[18]),
    ],
  },
  // 7 -------------------------------------------------------------- vocabulary
  {
    n: 7,
    origin: "curriculum",
    focus: "Vocabulary translation (Arabic to English)",
    instruction: VOCAB_INSTRUCTION,
    curriculumSource: `${G3[4]}; ${G3[2]}; ${G3[3]}`,
    grammarSource: NA_G,
    subs: [
      voc("q7a", "a", "فَراشة", ["butterfly"], "The English word is “butterfly”. It is an animal word from Unit 4.", G3[4]),
      voc("q7b", "b", "غَداً", ["tomorrow"], "The English word is “tomorrow”. It is a Unit 2 time word.", G3[2]),
      voc("q7c", "c", "الصّالَة الرّياضيّة", ["gym", "gymnasium"], "The English word is “gym”. It is a school place from Unit 3.", G3[3]),
    ],
  },
  // 8 -------------------------------------------------------------- grammar: correct sentence
  {
    n: 8,
    origin: "grammar",
    focus: "Adjective sentences; questions and negatives with Verb to be",
    instruction: "Choose the correct sentence.",
    curriculumSource: NA_C,
    grammarSource: `${GR[5]}; ${GR[3]}`,
    subs: [
      mc("q8a", "a", "Which sentence is correct?", ["The sky blue is.", "The sky is a blue.", "The sky is blue."], "The sky is blue.", "The adjective “blue” comes after “is”. We do not put “a” before an adjective on its own.", GR[5]),
      mc("q8b", "b", "Which one is a correct question?", ["Is the cake big?", "The cake is big?", "Is big the cake?"], "Is the cake big?", "To ask a question with “is”, we put “Is” first: Is the cake big?", GR[3]),
      mc("q8c", "c", "Which sentence is correct?", ["The shoes isn't dirty.", "The shoes aren't dirty.", "The shoes not are dirty."], "The shoes aren't dirty.", "“Shoes” is more than one, so we use “aren't” (are not).", GR[3]),
    ],
  },
  // 9 -------------------------------------------------------------- curriculum: mixed choose
  {
    n: 9,
    origin: "curriculum",
    focus: "Dialogue response (would like), frequency words, sound recognition (oa)",
    instruction: "Choose the correct answer.",
    curriculumSource: `${G3[9]}; ${G3[6]}; ${G3[4]}`,
    grammarSource: NA_G,
    subs: [
      mc("q9a", "a", "“Where would you like to go at the weekend?”", ["It starts at six o'clock.", "I'd like to go to the zoo.", "I always wash my hands."], "I'd like to go to the zoo.", "The question asks about a place. The right answer says where: “I'd like to go to the zoo.”", G3[9]),
      mc("q9b", "b", "Nora washes her hands every day. She ___ washes her hands.", ["never", "sometimes", "always"], "always", "“Every day” means all the days. The word for all the days is “always”.", G3[6]),
      mc("q9c", "c", "Which word has the same “oa” sound as coat?", ["goat", "cap", "hen"], "goat", "“Coat” and “goat” both have the long o sound spelled “oa”.", G3[4]),
    ],
  },
  // 10 ------------------------------------------------------------- grammar: demonstratives
  {
    n: 10,
    origin: "grammar",
    focus: "Demonstratives this / that / these / those",
    instruction: "Choose the correct word to finish each sentence.",
    curriculumSource: NA_C,
    grammarSource: GR[20],
    subs: [
      mc("q10a", "a", "(A kite is far away in the sky.) ___ is my kite.", ["This", "That", "These"], "That", "One thing that is far away: “That”.", GR[20]),
      mc("q10b", "b", "(You hold three shells in your hand.) ___ are pretty shells.", ["These", "This", "Those"], "These", "More than one thing that is near you: “These”.", GR[20]),
      mc("q10c", "c", "(Two ducks are far away on the lake.) ___ are white ducks.", ["That", "Those", "These"], "Those", "More than one thing that is far away: “Those”.", GR[20]),
    ],
  },
  // 11 ------------------------------------------------------------- vocabulary
  {
    n: 11,
    origin: "curriculum",
    focus: "Vocabulary translation (Arabic to English)",
    instruction: VOCAB_INSTRUCTION,
    curriculumSource: `${G3[5]}; ${G3[3]}; ${G3[7]}`,
    grammarSource: NA_G,
    subs: [
      voc("q11a", "a", "زَهْرة", ["flower"], "The English word is “flower”. It is a Unit 5 word.", G3[5]),
      voc("q11b", "b", "مَكْتَبة", ["library"], "The English word is “library”. It is a school place from Unit 3.", G3[3]),
      voc("q11c", "c", "رُسوم مُتَحَرِّكة", ["cartoons", "cartoon"], "The English word is “cartoons”. It is a TV programme from Unit 7.", G3[7]),
    ],
  },
  // 12 ------------------------------------------------------------- grammar: word order
  {
    n: 12,
    origin: "grammar",
    focus: "Word order: Subject + Verb + Object; adjective sentence",
    instruction: "Put the words in the correct order to make a sentence.",
    curriculumSource: NA_C,
    grammarSource: `${GR[1]}; ${GR[5]}`,
    subs: [
      ord("q12a", "a", ["a", "Zoe", "sandwich", "eats"], "Zoe eats a sandwich.", "Subject (Zoe) + verb (eats) + object (a sandwich).", GR[1]),
      ord("q12b", "b", ["tall", "the", "is", "giraffe"], "The giraffe is tall.", "Noun first, then “is”, then the adjective: The giraffe is tall.", GR[5]),
      ord("q12c", "c", ["chases", "a", "puppy", "ball", "the"], "The puppy chases a ball.", "Subject (The puppy) + verb (chases) + object (a ball).", GR[1]),
    ],
  },
  // 13 ------------------------------------------------------------- reading 2
  {
    n: 13,
    origin: "curriculum",
    focus: "Reading comprehension 2 (weekend, hobbies, places, time) – True / False",
    instruction: "Read the text. Choose True or False.",
    passage: {
      title: "Finn and Rosa's Weekend",
      paragraphs: [
        "Finn and his sister Rosa have a fun weekend. Finn would like to go to the amusement park. He likes riding the Ferris wheel.",
        "Rosa prefers the swimming pool. She likes swimming. In the evening, they watch a film at home. The film starts at half past six.",
      ],
    },
    curriculumSource: `${G3[9]}; ${G3[8]}; ${G3[7]}`,
    grammarSource: NA_G,
    subs: [
      tf("q13a", "a", "Rosa prefers the amusement park.", "False", "The text says Rosa prefers the swimming pool. Finn would like to go to the amusement park.", G3[9]),
      tf("q13b", "b", "Finn likes riding the Ferris wheel.", "True", "The text says: “He likes riding the Ferris wheel.”", G3[8]),
      tf("q13c", "c", "The film starts at quarter to seven.", "False", "The text says the film starts at half past six, not quarter to seven.", G3[7]),
    ],
  },
  // 14 ------------------------------------------------------------- grammar: possessive pronouns
  {
    n: 14,
    origin: "grammar",
    focus: "Possessive pronouns (mine, hers, theirs)",
    instruction: "Choose the correct word to finish each sentence.",
    curriculumSource: NA_C,
    grammarSource: GR[17],
    subs: [
      mc("q14a", "a", "This is my doll. This doll is ___.", ["my", "me", "mine"], "mine", "“Mine” stands alone, without a noun after it: This doll is mine.", GR[17]),
      mc("q14b", "b", "That bag belongs to Daisy. The bag is ___.", ["her", "hers", "she"], "hers", "“Hers” stands alone for “Daisy's”: The bag is hers.", GR[17]),
      mc("q14c", "c", "The house belongs to them. The house is ___.", ["theirs", "their", "they"], "theirs", "“Theirs” stands alone for “their house”: The house is theirs.", GR[17]),
    ],
  },
  // 15 ------------------------------------------------------------- vocabulary
  {
    n: 15,
    origin: "curriculum",
    focus: "Vocabulary translation (Arabic to English)",
    instruction: VOCAB_INSTRUCTION,
    curriculumSource: `${G3[6]}; ${G3[1]}; ${G3[9]}`,
    grammarSource: NA_G,
    subs: [
      voc("q15a", "a", "جَدّ", ["grandfather", "grandpa", "granddad", "grandad"], "The English word is “grandfather” (also “grandpa”). It is a Unit 6 family word.", G3[6]),
      voc("q15b", "b", "شَقَّة", ["flat", "apartment"], "The English word is “flat” (also “apartment”). It is a Unit 1 word.", G3[1]),
      voc("q15c", "c", "مُتْحَف", ["museum"], "The English word is “museum”. It is a place to go from Unit 9.", G3[9]),
    ],
  },
  // 16 ------------------------------------------------------------- grammar: there is / are mistakes
  {
    n: 16,
    origin: "grammar",
    focus: "There is / There are – correcting mistakes",
    instruction: "Each sentence has a mistake. Choose the correct sentence.",
    curriculumSource: NA_C,
    grammarSource: GR[21],
    subs: [
      mc("q16a", "a", "Mistake: There are a bird in the tree.", ["There are bird in the tree.", "There is a bird in the tree.", "There am a bird in the tree."], "There is a bird in the tree.", "One bird → “There is”.", GR[21]),
      mc("q16b", "b", "Mistake: There is five apples in the basket.", ["There are five apples in the basket.", "There are five apple in the basket.", "There is five apple in the basket."], "There are five apples in the basket.", "Five apples is more than one → “There are”, and the noun is plural: apples.", GR[21]),
      mc("q16c", "c", "Mistake: Are there a clock on the wall?", ["Are there clock on the wall?", "There is a clock on the wall?", "Is there a clock on the wall?"], "Is there a clock on the wall?", "One clock → “Is there …?”", GR[21]),
    ],
  },
  // 17 ------------------------------------------------------------- curriculum: word order
  {
    n: 17,
    origin: "curriculum",
    focus: "Word order: question about time, frequency word, place words",
    instruction: "Put the words in the correct order to make a sentence.",
    curriculumSource: `${G3[7]}; ${G3[6]}; ${G3[3]}`,
    grammarSource: NA_G,
    subs: [
      ord("q17a", "a", ["quiz", "does", "what", "start", "the", "show", "time"], "What time does the quiz show start?", "A question about the time starts with “What time does …”, then the programme, then the base verb “start”.", G3[7]),
      ord("q17b", "b", ["plays", "dad", "my", "chess", "often"], "My dad often plays chess.", "The frequency word “often” goes before the main verb “plays”.", G3[6]),
      ord("q17c", "c", ["to", "art", "is", "next", "the", "room", "playground", "the"], "The art room is next to the playground.", "We use “next to” to say that two places are beside each other.", G3[3]),
    ],
  },
  // 18 ------------------------------------------------------------- grammar: possessive adjectives
  {
    n: 18,
    origin: "grammar",
    focus: "Possessive adjectives (her, our, their)",
    instruction: "Choose the correct word to finish each sentence.",
    curriculumSource: NA_C,
    grammarSource: GR[16],
    subs: [
      mc("q18a", "a", "Mina has a pink kite. ___ kite is pretty.", ["His", "Her", "Their"], "Her", "Mina is a girl, so we use “her”.", GR[16]),
      mc("q18b", "b", "We love ___ school.", ["their", "your", "our"], "our", "We → “our”: We love our school.", GR[16]),
      mc("q18c", "c", "Ben and Leo have a dog. ___ dog is brown.", ["Their", "His", "Our"], "Their", "Two boys together → “their”.", GR[16]),
    ],
  },
  // 19 ------------------------------------------------------------- vocabulary
  {
    n: 19,
    origin: "curriculum",
    focus: "Vocabulary translation (Arabic to English)",
    instruction: VOCAB_INSTRUCTION,
    curriculumSource: `${G3[4]}; ${G3[6]}; ${G3[8]}`,
    grammarSource: NA_G,
    subs: [
      voc("q19a", "a", "أُذُن", ["ear"], "The English word is “ear”. It is a Unit 4 body word (we hear with our ears).", G3[4]),
      voc("q19b", "b", "أَسْنان", ["teeth"], "The English word is “teeth”. It is a Unit 6 word.", G3[6]),
      voc("q19c", "c", "الرَّسْم والتَّلْوين", ["painting", "paint", "drawing", "colouring", "coloring", "drawing and painting"], "The English word is “painting”. It is a hobby from Unit 8.", G3[8]),
    ],
  },
  // 20 ------------------------------------------------------------- grammar: possessive nouns
  {
    n: 20,
    origin: "grammar",
    focus: "Possessive nouns ('s, s', irregular plural 's)",
    instruction: "Choose the correct sentence.",
    curriculumSource: NA_C,
    grammarSource: GR[19],
    subs: [
      mc("q20a", "a", "One cat has a long tail. Which sentence is correct?", ["The cats tail is long.", "The cat tail's is long.", "The cat's tail is long."], "The cat's tail is long.", "One cat → add 's: the cat's tail.", GR[19]),
      mc("q20b", "b", "Two girls share one room. Which sentence is correct?", ["The girl's room is clean.", "The girls' room is clean.", "The girls room' is clean."], "The girls' room is clean.", "More than one girl (plural ending in s) → add only an apostrophe after the s: the girls' room.", GR[19]),
      mc("q20c", "c", "The toys belong to the children. Which sentence is correct?", ["The children's toys are new.", "The childrens' toys are new.", "The childs toys are new."], "The children's toys are new.", "“Children” is an irregular plural that does not end in s, so we add 's: the children's toys.", GR[19]),
    ],
  },
];

// ---------------------------------------------------------------------------
// Convenience helpers
// ---------------------------------------------------------------------------
export const ALL_SUBS: Sub[] = EXAM.flatMap((m) => m.subs);
export const MAX_SCORE: number = ALL_SUBS.reduce((s, x) => s + x.marks, 0);
export const TITLE = "Grade 3 English Exam";
