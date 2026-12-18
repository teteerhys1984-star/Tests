import { PASSAGE_BEWARE, PASSAGE_JOURNEY, type Passage } from "./passages";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export type BookPart = "Student's Book" | "Workbook" | "Vocabulary and Grammar";

export type Source = {
  lesson: 1 | 2 | 3 | 4 | 5 | 6;
  book: BookPart;
  where: string;
  note?: string;
};

type Base = {
  id: string;
  label: "a" | "b" | "c";
  explanation: string;
  criteria: string;
  source: Source;
};

export type TranslateBranch = Base & {
  kind: "translate";
  arabic: string;
  english: string;
  accepted: string[];
  noPartial?: string[];
};
export type TFBranch = Base & { kind: "tf"; statement: string; answer: boolean };
export type McqBranch = Base & { kind: "mcq"; stem: string; options: string[]; answer: number };
export type TextBranch = Base & {
  kind: "text";
  stem: string;
  ask: string;
  accepted: string[];
  /** When the normalised answer contains this clause but is not fully accepted, award half a mark. */
  partialContains?: string;
  display: string;
};
export type MatchBranch = Base & {
  kind: "match";
  stem: string;
  left: string[];
  options: string[];
  answer: number[];
};
export type OrderBranch = Base & {
  kind: "order";
  stem: string;
  words: string[];
  accepted: string[];
  display: string;
};

export type Branch = TranslateBranch | TFBranch | McqBranch | TextBranch | MatchBranch | OrderBranch;

export type Question = {
  id: string;
  number: number;
  /** Teacher-only description. Never shown to the student. */
  family: string;
  /** Short direction shown to the student (not a skill title). */
  direction?: string;
  passage?: Passage;
  passageSource?: Source;
  branches: [Branch, Branch, Branch];
};

/* ------------------------------------------------------------------ */
/*  Marking criteria texts                                             */
/* ------------------------------------------------------------------ */

const C_TRANSLATE =
  "1 mark for a correct English word (all accepted spellings are listed). 0.5 mark if the word is clearly the intended one but has exactly one letter wrong, added, missing or swapped (words of 5+ letters only). Plural forms, different words and blank answers score 0.";
const C_ONE = "1 mark if correct, 0 if wrong or blank. No negative marking.";
const C_TEXT =
  "1 mark for an accepted answer (capital letters, final full stops and extra spaces are ignored). 0 for a wrong or blank answer.";
const C_REPORTED =
  "1 mark for a complete correct sentence (said / told us / told me, with or without 'that'; the name or the pronoun as subject). 0.5 mark if the reported clause itself is correct but the reporting part is missing or wrong. 0 otherwise.";
const C_MATCH =
  "1 mark if all three pairs are correct; 0.5 mark if exactly two pairs are correct; 0 mark if one or none is correct.";
const C_ORDER =
  "1 mark if the words form one of the accepted sentences (capital letters and punctuation are ignored). 0 otherwise.";

const SB = "Student's Book" as const;
const WB = "Workbook" as const;
const VG = "Vocabulary and Grammar" as const;

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const vocab = (
  id: string,
  label: "a" | "b" | "c",
  lesson: Source["lesson"],
  english: string,
  arabic: string,
  accepted: string[],
  noPartial: string[] = [],
): TranslateBranch => ({
  id,
  label,
  kind: "translate",
  arabic,
  english,
  accepted,
  noPartial,
  explanation: `The English word for ${arabic} is “${english}”. It is one of the words in the Lesson ${lesson} Vocabulary list.`,
  criteria: C_TRANSLATE,
  source: {
    lesson,
    book: VG,
    where: `Vocabulary list · entry “${english}” = ${arabic}`,
  },
});

const reportedFull = (subjects: string[], clause: string): string[] => {
  const verbs = ["said", "said that", "told us", "told us that", "told me", "told me that"];
  const out: string[] = [];
  for (const s of subjects) for (const v of verbs) out.push(`${s} ${v} ${clause}`);
  return out;
};

/* ------------------------------------------------------------------ */
/*  The 15 main questions                                              */
/* ------------------------------------------------------------------ */

const VOCAB_DIRECTION = "Write the English translation of each Arabic word.";

const Q_VOCAB_1: Question = {
  id: "q-v1",
  number: 0,
  family: "Vocabulary (translation) – set 1",
  direction: VOCAB_DIRECTION,
  branches: [
    vocab("v1a", "a", 1, "kindergarten", "رياض الأطفال", ["kindergarten"]),
    vocab("v1b", "b", 3, "continent", "قارة", ["continent"]),
    vocab("v1c", "c", 6, "lantern", "فانوس", ["lantern"]),
  ],
};

const Q_VOCAB_2: Question = {
  id: "q-v2",
  number: 0,
  family: "Vocabulary (translation) – set 2",
  direction: VOCAB_DIRECTION,
  branches: [
    vocab("v2a", "a", 2, "honest", "صادق", ["honest"], ["honesty"]),
    vocab("v2b", "b", 5, "teenager", "مراهق", ["teenager", "teen-ager"]),
    vocab("v2c", "c", 3, "opportunity", "فرصة", ["opportunity"]),
  ],
};

const Q_VOCAB_3: Question = {
  id: "q-v3",
  number: 0,
  family: "Vocabulary (translation) – set 3",
  direction: VOCAB_DIRECTION,
  branches: [
    vocab("v3a", "a", 4, "waterfall", "شلال", ["waterfall"]),
    vocab("v3b", "b", 1, "independently", "باستقلالية", ["independently"], ["independent"]),
    vocab("v3c", "c", 6, "tent", "خيمة", ["tent"]),
  ],
};

const Q_VOCAB_4: Question = {
  id: "q-v4",
  number: 0,
  family: "Vocabulary (translation) – set 4",
  direction: VOCAB_DIRECTION,
  branches: [
    vocab("v4a", "a", 2, "physics", "الفيزياء", ["physics"]),
    vocab("v4b", "b", 5, "happiness", "السعادة", ["happiness"]),
    vocab("v4c", "c", 4, "deaf", "أصم", ["deaf"]),
  ],
};

const Q_VOCAB_5: Question = {
  id: "q-v5",
  number: 0,
  family: "Vocabulary (translation) – set 5",
  direction: VOCAB_DIRECTION,
  branches: [
    vocab("v5a", "a", 1, "flexible", "مرن", ["flexible"], ["flexibly"]),
    vocab("v5b", "b", 2, "neighbour", "جار", ["neighbour", "neighbor"]),
    vocab("v5c", "c", 3, "exception", "استثناء", ["exception"]),
  ],
};

/* ----- Reading 1: True / False (Lesson 3 Student's Book, My Amazing Journey) ----- */

const journeySource: Source = {
  lesson: 3,
  book: SB,
  where: "Reading · “My Amazing Journey”",
};

const Q_READ_TF: Question = {
  id: "q-r1",
  number: 0,
  family: "Reading comprehension – passage 1 (True / False)",
  direction: "Read the text carefully, then answer.",
  passage: PASSAGE_JOURNEY,
  passageSource: journeySource,
  branches: [
    {
      id: "r1a",
      label: "a",
      kind: "tf",
      statement:
        "The tourist company organized the trip and confirmed the dates and places that the family was going to visit.",
      answer: true,
      explanation:
        "TRUE. Paragraph 2 says the tourist company “organized the trip and confirmed the dates and places that we were going to visit in Spain.”",
      criteria: C_ONE,
      source: { ...journeySource, where: "Reading · “My Amazing Journey” · paragraph 2" },
    },
    {
      id: "r1b",
      label: "b",
      kind: "tf",
      statement: "At the end of the trip, the writer was not happy with the tourism company.",
      answer: false,
      explanation:
        "FALSE. The last sentence of paragraph 4 says: “we thanked the trip supervisor and the tourism company for their great efforts.” The writer was grateful.",
      criteria: C_ONE,
      source: { ...journeySource, where: "Reading · “My Amazing Journey” · paragraph 4" },
    },
    {
      id: "r1c",
      label: "c",
      kind: "tf",
      statement: "During the trip, the family met people from only one country.",
      answer: false,
      explanation:
        "FALSE. Paragraph 4 says: “we met people from different nationalities and we learnt about various traditions and cultures.”",
      criteria: C_ONE,
      source: { ...journeySource, where: "Reading · “My Amazing Journey” · paragraph 4" },
    },
  ],
};

/* ----- Reading 2: conventional comprehension (Lesson 5 Student's Book, Beware!) ----- */

const bewareSource: Source = {
  lesson: 5,
  book: SB,
  where: "Reading · “Beware!”",
  note: "Paragraph numbers do not count the two question headings in the text.",
};

const Q_READ_QA: Question = {
  id: "q-r2",
  number: 0,
  family: "Reading comprehension – passage 2 (multiple choice, short answer, matching)",
  direction: "Read the text carefully, then answer.",
  passage: PASSAGE_BEWARE,
  passageSource: bewareSource,
  branches: [
    {
      id: "r2a",
      label: "a",
      kind: "mcq",
      stem: "According to the text, why can cyber bullying make a person feel unsafe even at home?",
      options: [
        "Because cyber bullies always visit the victim's house.",
        "Because it only happens at school and in restaurants.",
        "Because it can reach you anywhere, even at home, through phones, emails, texts and social media, 24 hours a day.",
      ],
      answer: 2,
      explanation:
        "Paragraph 2 explains that cyber bullying “can occur anywhere. It happens even at home, via smart phones, emails, texts, and social media, 24 hours a day.” Option A is not mentioned in the text, and option B describes traditional bullying (“streets, school yards or restaurants”), not cyber bullying.",
      criteria: C_ONE,
      source: { ...bewareSource, where: "Reading · “Beware!” · paragraph 2" },
    },
    {
      id: "r2b",
      label: "b",
      kind: "text",
      stem: "According to the writer, who is the person with the problem?",
      ask: "Write your answer in one or two words.",
      accepted: ["the bully", "bully", "a bully", "bullies", "the bullies"],
      display: "the bully",
      explanation:
        "Paragraph 3 says: “The bully is the person with the problem, not you.” The victim should not blame himself.",
      criteria: C_TEXT + " Accepted: the bully / bully / a bully / bullies / the bullies.",
      source: { ...bewareSource, where: "Reading · “Beware!” · paragraph 3" },
    },
    {
      id: "r2c",
      label: "c",
      kind: "match",
      stem: "Complete each sentence with the correct ending.",
      left: [
        "Cyber bullies use digital technology to",
        "Traditional bullying used to occur in",
        "Talking to a parent, teacher, counselor or other trusted adults",
      ],
      options: [
        "streets, school yards or restaurants.",
        "annoy, threaten, or humiliate others.",
        "doesn't mean that you're weak.",
        "share the same values and interests.",
      ],
      answer: [1, 0, 2],
      explanation:
        "1) Paragraph 2: “Cyber bullies use digital technology to annoy, threaten, or humiliate others.” 2) Paragraph 2: traditional bullying “used to occur in streets, school yards or restaurants.” 3) Paragraph 3: talking to a parent, teacher, counselor, or other trusted adults “doesn't mean that you're weak.” The fourth ending is a distractor.",
      criteria: C_MATCH,
      source: { ...bewareSource, where: "Reading · “Beware!” · paragraphs 2 and 3" },
    },
  ],
};

/* ----- Additional mixed questions ----- */

const Q_TENSES: Question = {
  id: "q-m1",
  number: 0,
  family: "Mixed – choose the correct tense (Lesson 1 grammar)",
  direction: "Choose the correct answer.",
  branches: [
    {
      id: "m1a",
      label: "a",
      kind: "mcq",
      stem: "She is very good at English. She ______ English very well.",
      options: ["understands", "understand"],
      answer: 0,
      explanation:
        "“She” is third person singular and the sentence states a fact about her ability, so the present simple takes -s: understands.",
      criteria: C_ONE,
      source: {
        lesson: 1,
        book: SB,
        where: "Grammar · Revision of tenses · Grammar practice · “She (understands - understand) English very well.”",
      },
    },
    {
      id: "m1b",
      label: "b",
      kind: "mcq",
      stem: "Mom ______ dinner now.",
      options: ["makes", "is making"],
      answer: 1,
      explanation:
        "“Now” is a clue for the present progressive (an action happening at the moment of speaking): is making.",
      criteria: C_ONE,
      source: {
        lesson: 1,
        book: SB,
        where: "Grammar · Revision of tenses · Grammar practice · “Mom (makes - is making) dinner now.”",
      },
    },
    {
      id: "m1c",
      label: "c",
      kind: "mcq",
      stem: "He ______ his vacation in Lattakia next summer.",
      options: ["spends", "is going to spend"],
      answer: 1,
      explanation:
        "“Next summer” refers to the future, and be going to is used for a planned future event: is going to spend.",
      criteria: C_ONE,
      source: {
        lesson: 1,
        book: SB,
        where:
          "Grammar · Revision of tenses · Grammar practice · “He (spends - is going to spend) his vacation in Lattakia next summer.”",
      },
    },
  ],
};

const Q_PAST_PERFECT: Question = {
  id: "q-m2",
  number: 0,
  family: "Mixed – past perfect and reported speech (Lesson 4 grammar): choose, order, complete",
  direction: "Answer each part.",
  branches: [
    {
      id: "m2a",
      label: "a",
      kind: "mcq",
      stem: "Tom said: “I was tired.”  →  Tom said that he ______ tired.",
      options: ["had been", "has been", "will be"],
      answer: 0,
      explanation:
        "In reported speech the past simple (was) moves back to the past perfect: “I was tired” → he had been tired.",
      criteria: C_ONE,
      source: {
        lesson: 4,
        book: SB,
        where: "Grammar · Select the correct form (reported speech) · item 1",
        note: "The third option (will be) was added by the exam writer as a distractor.",
      },
    },
    {
      id: "m2b",
      label: "b",
      kind: "order",
      stem: "Put the words in the correct order to make a sentence.",
      words: ["before", "our", "had", "they", "team", "the", "played", "match", "practised"],
      accepted: [
        "our team had practised before they played the match",
        "before they played the match our team had practised",
      ],
      display: "Our team had practised before they played the match.",
      explanation:
        "The past perfect (had practised) shows the action that happened first. Order: Our team had practised before they played the match.",
      criteria: C_ORDER,
      source: {
        lesson: 4,
        book: SB,
        where: "Grammar · Revision of the past perfect tense · affirmative example sentence",
      },
    },
    {
      id: "m2c",
      label: "c",
      kind: "text",
      stem: "We reached the railway after the train ______. (leave)",
      ask: "Write the correct form of the verb in brackets.",
      accepted: ["had left"],
      display: "had left",
      explanation:
        "The train left first and we reached the railway later, so the earlier action uses the past perfect: had left.",
      criteria: C_TEXT,
      source: { lesson: 4, book: WB, where: "Grammar · Reported speech and the past perfect · B · item 2" },
    },
  ],
};

const Q_QUESTION_WORDS: Question = {
  id: "q-m3",
  number: 0,
  family: "Mixed – question words (Lesson 6 grammar)",
  direction: "Complete each question.",
  branches: [
    {
      id: "m3a",
      label: "a",
      kind: "mcq",
      stem: "______ won the golden prize?  — Sami did.",
      options: ["How many", "What", "Why", "Who", "When"],
      answer: 3,
      explanation: "The answer is a person (Sami), and the question asks about the doer of the action: Who.",
      criteria: C_ONE,
      source: { lesson: 6, book: SB, where: "Grammar B · Choose the correct question word · item 2" },
    },
    {
      id: "m3b",
      label: "b",
      kind: "text",
      stem: "______ players are there in the hotel?  — There are 30 players.",
      ask: "Write the missing question word(s).",
      accepted: ["how many"],
      display: "How many",
      explanation: "The answer is a number of countable things (30 players), so we ask: How many.",
      criteria: C_TEXT,
      source: { lesson: 6, book: SB, where: "Grammar B · Choose the correct question word · item 3" },
    },
    {
      id: "m3c",
      label: "c",
      kind: "mcq",
      stem: "______ do they plant trees?  — To make their garden more beautiful.",
      options: ["How many", "What", "Why", "Who", "When"],
      answer: 2,
      explanation: "The answer gives a reason (to make their garden more beautiful), so the question word is Why.",
      criteria: C_ONE,
      source: { lesson: 6, book: SB, where: "Grammar B · Choose the correct question word · item 4" },
    },
  ],
};

const Q_PAST_SIMPLE_PROG: Question = {
  id: "q-m4",
  number: 0,
  family: "Mixed – past simple and past progressive (Lesson 2 grammar): complete, error correction, choose",
  direction: "Answer each part.",
  branches: [
    {
      id: "m4a",
      label: "a",
      kind: "text",
      stem: "He found a coin while he ______. (walk)",
      ask: "Write the correct form of the verb in brackets.",
      accepted: ["was walking"],
      display: "was walking",
      explanation:
        "“While” introduces the longer action that was in progress when something else happened, so the past progressive is needed: was walking.",
      criteria: C_TEXT,
      source: { lesson: 2, book: WB, where: "Grammar · Past Simple and Past Progressive · B · item 2" },
    },
    {
      id: "m4b",
      label: "b",
      kind: "text",
      stem: "John was playing tennis when he hurts his leg.",
      ask: "This sentence has one mistake. Write the correct form of the wrong word.",
      accepted: ["hurt"],
      display: "hurt",
      explanation:
        "The leg injury was a short completed action in the past that interrupted the playing, so the past simple is needed: “… when he hurt his leg.”",
      criteria: C_TEXT,
      source: {
        lesson: 2,
        book: SB,
        where: "Grammar in context · Revision of tenses · B · item 4",
        note: "The textbook asks the student to select hurts / hurt; here the wrong form is placed in the sentence.",
      },
    },
    {
      id: "m4c",
      label: "c",
      kind: "mcq",
      stem: "When they ______, we were waiting for the bus.",
      options: ["arrive", "were arriving", "arrived"],
      answer: 2,
      explanation:
        "The short action that happened while we were waiting uses the past simple: arrived. The longer action (were waiting) is the past progressive.",
      criteria: C_ONE,
      source: {
        lesson: 2,
        book: WB,
        where: "Grammar · Past Simple and Past Progressive · A · item 2",
        note: "The third option (arrive) was added by the exam writer as a distractor.",
      },
    },
  ],
};

const Q_COND_MIX: Question = {
  id: "q-m5",
  number: 0,
  family: "Mixed – second conditional (Lesson 5 grammar): matching, choose, complete",
  direction: "Answer each part.",
  branches: [
    {
      id: "m5a",
      label: "a",
      kind: "match",
      stem: "Match each beginning with the correct ending.",
      left: ["If I had a problem,", "Life would be very boring", "It would be safer"],
      options: [
        "if we couldn't contact our friends.",
        "if we knew how to use social media correctly.",
        "I would ask my parents for help.",
      ],
      answer: [2, 0, 1],
      explanation:
        "“If I had a problem, I would ask my parents for help” (if-clause first, with a comma). “Life would be very boring if we couldn't contact our friends” and “It would be safer if we knew how to use social media correctly” both put the result clause first.",
      criteria: C_MATCH,
      source: { lesson: 5, book: SB, where: "Grammar A · Match A with B" },
    },
    {
      id: "m5b",
      label: "b",
      kind: "mcq",
      stem: "Kids would face problems if they ______ personal information.",
      options: ["share", "will share", "shared"],
      answer: 2,
      explanation:
        "In a second conditional sentence the if-clause uses the simple past (shared) and the result clause uses would + base verb (would face).",
      criteria: C_ONE,
      source: {
        lesson: 5,
        book: WB,
        where: "Grammar · The second conditional sentences · B · item 3",
        note: "The third option (will share) was added by the exam writer as a distractor.",
      },
    },
    {
      id: "m5c",
      label: "c",
      kind: "text",
      stem: "I ______ very sad if I left my country. (feel)",
      ask: "Write the correct form of the verb in brackets.",
      accepted: ["would feel", "'d feel"],
      display: "would feel",
      explanation:
        "The if-clause is in the simple past (left), so the result clause uses would + base form of the verb: would feel.",
      criteria: C_TEXT,
      source: { lesson: 5, book: WB, where: "Grammar C · Write the correct form of the verb in brackets · item 3" },
    },
  ],
};

const Q_REPORTED: Question = {
  id: "q-m6",
  number: 0,
  family: "Mixed – reported speech transformation (Lesson 3 grammar)",
  direction: "Write each speaker's words as reported speech.",
  branches: [
    {
      id: "m6a",
      label: "a",
      kind: "text",
      stem: "Sally: “I always forget my things.”",
      ask: "Report Sally's words. Begin with: Sally said …",
      accepted: reportedFull(["sally", "she"], "she always forgot her things"),
      partialContains: "she always forgot her things",
      display: "Sally said (that) she always forgot her things.",
      explanation:
        "In reported speech the present simple moves back to the past simple (forget → forgot) and the pronouns change (I → she, my → her).",
      criteria: C_REPORTED,
      source: { lesson: 3, book: WB, where: "Reported speech · Rewrite the sentences · item 1" },
    },
    {
      id: "m6b",
      label: "b",
      kind: "text",
      stem: "Hani: “I work very hard at school.”",
      ask: "Report Hani's words. Begin with: Hani said …",
      accepted: reportedFull(["hani", "he"], "he worked very hard at school"),
      partialContains: "he worked very hard at school",
      display: "Hani said (that) he worked very hard at school.",
      explanation: "The present simple (work) becomes the past simple (worked) and “I” becomes “he”.",
      criteria: C_REPORTED,
      source: { lesson: 3, book: WB, where: "Reported speech · Rewrite the sentences · item 2" },
    },
    {
      id: "m6c",
      label: "c",
      kind: "text",
      stem: "Ruba and Sana: “We are having lunch at our house on Saturday.”",
      ask: "Report their words. Begin with: Ruba and Sana said …",
      accepted: reportedFull(["ruba and sana", "they"], "they were having lunch at their house on saturday"),
      partialContains: "they were having lunch at their house on saturday",
      display: "Ruba and Sana said (that) they were having lunch at their house on Saturday.",
      explanation:
        "The present progressive (are having) becomes the past progressive (were having); we → they and our → their.",
      criteria: C_REPORTED,
      source: { lesson: 3, book: WB, where: "Reported speech · Rewrite the sentences · item 5" },
    },
  ],
};

const Q_WORDS_MIX: Question = {
  id: "q-m7",
  number: 0,
  family: "Mixed – vocabulary matching, silent letters, word ordering (Lessons 4, 2, 1)",
  direction: "Answer each part.",
  branches: [
    {
      id: "m7a",
      label: "a",
      kind: "match",
      stem: "Match each word with its meaning.",
      left: ["ski", "boutique", "fortress"],
      options: [
        "a place that is protected against attacks",
        "a small shop that sells clothes or other objects",
        "to move on snow or water for sport",
        "a nearby area of a town or city",
      ],
      answer: [2, 1, 0],
      explanation:
        "ski = to move on snow or water for sport; boutique = a small shop that sells clothes or other objects; fortress = a place that is protected against attacks. “A nearby area of a town or city” is the textbook meaning of another word in the same exercise (neighborhood) and is the distractor here.",
      criteria: C_MATCH,
      source: {
        lesson: 4,
        book: WB,
        where: "Vocabulary · Match the words with their definitions",
        note: "Three of the textbook pairs are used, plus one unused textbook definition as a distractor.",
      },
    },
    {
      id: "m7b",
      label: "b",
      kind: "mcq",
      stem: "In which word are the letters “gh” silent?",
      options: ["tough", "bright", "how"],
      answer: 1,
      explanation:
        "In bright the letters gh are silent. In tough, gh is pronounced /f/, and how has no gh at all.",
      criteria: C_ONE,
      source: { lesson: 2, book: SB, where: "Pronunciation · Silent letters (h, gh) · sorting task" },
    },
    {
      id: "m7c",
      label: "c",
      kind: "order",
      stem: "Put the words in the correct order to make a sentence.",
      words: ["spend", "going", "they", "to", "are", "Spain", "vacation", "in", "year", "their", "next"],
      accepted: [
        "they are going to spend their vacation in spain next year",
        "next year they are going to spend their vacation in spain",
      ],
      display: "They are going to spend their vacation in Spain next year.",
      explanation:
        "The future with be going to has the pattern subject + am/is/are + going to + base verb: They are going to spend their vacation in Spain next year. (“Next year” can also come first.)",
      criteria: C_ORDER,
      source: { lesson: 1, book: SB, where: "Grammar · Revision of tenses · Future tense (be going to) example sentence" },
    },
  ],
};

const Q_WORD_FORMS: Question = {
  id: "q-m8",
  number: 0,
  family: "Mixed – adjectives and adverbs (Lesson 6 vocabulary)",
  direction: "Answer each part.",
  branches: [
    {
      id: "m8a",
      label: "a",
      kind: "mcq",
      stem: "The goalkeeper played ______.",
      options: ["brilliantly", "brilliant", "brilliance"],
      answer: 0,
      explanation: "The word describes how the goalkeeper played, so an adverb is needed: brilliantly.",
      criteria: C_ONE,
      source: {
        lesson: 6,
        book: SB,
        where: "Vocabulary B · Select the right word in brackets · item 1",
        note: "The third option (brilliance) was added by the exam writer as a distractor.",
      },
    },
    {
      id: "m8b",
      label: "b",
      kind: "text",
      stem: "successful  →  ______",
      ask: "Write the adverb form of the adjective.",
      accepted: ["successfully"],
      display: "successfully",
      explanation: "The adverb is formed by adding -ly to the adjective: successful → successfully.",
      criteria: C_TEXT,
      source: { lesson: 6, book: SB, where: "Vocabulary A · Complete the table (Adjective → Adverb) · item 5" },
    },
    {
      id: "m8c",
      label: "c",
      kind: "mcq",
      stem: "He is a modest and ______ man.",
      options: ["humbly", "humble"],
      answer: 1,
      explanation:
        "A word that describes the noun “man” must be an adjective: humble. “Humbly” is an adverb.",
      criteria: C_ONE,
      source: { lesson: 6, book: SB, where: "Vocabulary B · Select the right word in brackets · item 3" },
    },
  ],
};

/* ------------------------------------------------------------------ */
/*  Final, mixed order                                                 */
/* ------------------------------------------------------------------ */

const ORDERED: Question[] = [
  Q_VOCAB_1, //  1
  Q_TENSES, //  2
  Q_READ_TF, //  3
  Q_PAST_PERFECT, //  4
  Q_VOCAB_2, //  5
  Q_QUESTION_WORDS, //  6
  Q_PAST_SIMPLE_PROG, //  7
  Q_VOCAB_3, //  8
  Q_READ_QA, //  9
  Q_COND_MIX, // 10
  Q_VOCAB_4, // 11
  Q_REPORTED, // 12
  Q_WORDS_MIX, // 13
  Q_VOCAB_5, // 14
  Q_WORD_FORMS, // 15
];

export const QUESTIONS: Question[] = ORDERED.map((q, i) => ({ ...q, number: i + 1 }));

export const ALL_BRANCHES: { q: Question; b: Branch }[] = QUESTIONS.flatMap((q) =>
  q.branches.map((b) => ({ q, b })),
);

export const MARKS_PER_BRANCH = 1;
export const TOTAL_MARKS = ALL_BRANCHES.length * MARKS_PER_BRANCH;
export const EXAM_TITLE = "Grade 8 English-L1L6-Model-A-FRI1812";
