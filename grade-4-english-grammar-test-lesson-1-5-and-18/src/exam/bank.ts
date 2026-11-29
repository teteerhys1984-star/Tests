import type { ChoicePart, LessonNumber, MultiPart, OrderPart, Part, Question, TextPart } from "./types";

export const LESSON_TITLES: Record<LessonNumber, string> = {
  1: "Sentence Structure",
  2: "Pronouns and Verb to Be",
  3: "Verb to Be: Affirmative, Negative and Questions",
  4: "Nouns and Articles",
  5: "Adjectives and Descriptive Sentences",
  18: "Singular and Plural",
};

export const LESSONS: LessonNumber[] = [1, 2, 3, 4, 5, 18];

type Common = { lesson: LessonNumber; skill: string; explanation: string };

const L = "abcdefghij";

function choice(
  q: number,
  i: number,
  p: {
    sentence?: string;
    prompt: string;
    options: string[];
    correct: string;
    marks?: number;
    style?: "choices" | "match";
    badge?: "S" | "V" | "O";
  } & Common,
): ChoicePart {
  return { kind: "choice", id: `q${q}${L[i]}`, label: L[i], marks: 1, ...p };
}

function text(
  q: number,
  i: number,
  p: {
    sentence?: string;
    prompt: string;
    accepted: string[];
    display: string;
    marks?: number;
    placeholder?: string;
  } & Common,
): TextPart {
  return { kind: "text", id: `q${q}${L[i]}`, label: L[i], marks: 1, ...p };
}

function order(
  q: number,
  i: number,
  p: { prompt: string; words: string[]; correct: string[]; end?: "." | "?"; marks?: number } & Common,
): OrderPart {
  return { kind: "order", id: `q${q}${L[i]}`, label: L[i], marks: 1, end: ".", ...p };
}

function multi(
  q: number,
  i: number,
  p: { sentence?: string; prompt: string; options: string[]; correct: string[]; marks?: number } & Common,
): MultiPart {
  return { kind: "multi", id: `q${q}${L[i]}`, label: L[i], marks: 2, ...p };
}

const sum = (parts: Part[]) => parts.reduce((t, p) => t + p.marks, 0);

const ALL_OR_NOTHING = "Each branch is all-or-nothing: full marks for a correct answer, 0 for a wrong answer.";

// ---------------------------------------------------------------------------
// Question 1 — Sentence Structure (Lesson 1) — 10 marks
// ---------------------------------------------------------------------------
const q1: Part[] = [
  choice(1, 0, {
    sentence: "Khalil plays football.",
    prompt: "Which part is the Subject?",
    badge: "S",
    options: ["Khalil", "plays", "football"],
    correct: "Khalil",
    lesson: 1,
    skill: "Identify the Subject",
    explanation: "The Subject is who does the action. Khalil plays, so Khalil is the Subject.",
  }),
  choice(1, 1, {
    sentence: "Sara reads a book.",
    prompt: "Which part is the Verb?",
    badge: "V",
    options: ["Sara", "reads", "a book"],
    correct: "reads",
    lesson: 1,
    skill: "Identify the Verb",
    explanation: "The Verb is the action word. Sara reads, so reads is the Verb.",
  }),
  choice(1, 2, {
    sentence: "They drink water.",
    prompt: "Which part is the Object?",
    badge: "O",
    options: ["They", "drink", "water"],
    correct: "water",
    lesson: 1,
    skill: "Identify the Object",
    explanation: "The Object is what the action happens to. They drink what? They drink water.",
  }),
  choice(1, 3, {
    sentence: "The boy runs.",
    prompt: "Which part is the Subject?",
    badge: "S",
    options: ["The boy", "runs", "The"],
    correct: "The boy",
    lesson: 1,
    skill: "Identify the Subject",
    explanation: "Who runs? The boy runs. The Subject can be more than one word: The boy.",
  }),
  choice(1, 4, {
    sentence: "We study English.",
    prompt: "Which part is the Verb?",
    badge: "V",
    options: ["We", "study", "English"],
    correct: "study",
    lesson: 1,
    skill: "Identify the Verb",
    explanation: "What do we do? We study. Study is the Verb.",
  }),
  choice(1, 5, {
    sentence: "The cat drinks milk.",
    prompt: "Which part is the Object?",
    badge: "O",
    options: ["The cat", "drinks", "milk"],
    correct: "milk",
    lesson: 1,
    skill: "Identify the Object",
    explanation: "The cat drinks what? The cat drinks milk. Milk is the Object.",
  }),
  choice(1, 6, {
    sentence: "I sleep.",
    prompt: "Is there an Object in this sentence?",
    options: ["Yes, there is an Object", "No, there is no Object"],
    correct: "No, there is no Object",
    lesson: 1,
    skill: "Sentences with and without an Object",
    explanation: "I is the Subject and sleep is the Verb. We do not sleep something, so there is no Object.",
  }),
  choice(1, 7, {
    sentence: "She opens the door.",
    prompt: "Is there an Object in this sentence?",
    options: ["Yes, there is an Object", "No, there is no Object"],
    correct: "Yes, there is an Object",
    lesson: 1,
    skill: "Sentences with and without an Object",
    explanation: "She is the Subject, opens is the Verb, and the door is the Object.",
  }),
  choice(1, 8, {
    sentence: "They swim.",
    prompt: "Is there an Object in this sentence?",
    options: ["Yes, there is an Object", "No, there is no Object"],
    correct: "No, there is no Object",
    lesson: 1,
    skill: "Sentences with and without an Object",
    explanation: "They is the Subject and swim is the Verb. Nothing receives the action, so there is no Object.",
  }),
  choice(1, 9, {
    sentence: "Mia eats an apple.",
    prompt: "Is there an Object in this sentence?",
    options: ["Yes, there is an Object", "No, there is no Object"],
    correct: "Yes, there is an Object",
    lesson: 1,
    skill: "Sentences with and without an Object",
    explanation: "Mia eats what? An apple. An apple is the Object.",
  }),
];

// ---------------------------------------------------------------------------
// Question 2 — Build a Sentence (Lesson 1) — 8 marks
// ---------------------------------------------------------------------------
const q2: Part[] = [
  order(2, 0, {
    prompt: "Put the words in the correct order.",
    words: ["football", "play", "They"],
    correct: ["They", "play", "football"],
    marks: 2,
    lesson: 1,
    skill: "Build a Subject + Verb + Object sentence",
    explanation: "Start with the Subject (They), then the Verb (play), then the Object (football).",
  }),
  order(2, 1, {
    prompt: "Put the words in the correct order.",
    words: ["reads", "Sara", "books"],
    correct: ["Sara", "reads", "books"],
    marks: 2,
    lesson: 1,
    skill: "Build a Subject + Verb + Object sentence",
    explanation: "Subject (Sara) + Verb (reads) + Object (books).",
  }),
  order(2, 2, {
    prompt: "Put the words in the correct order.",
    words: ["TV", "watches", "Khalil"],
    correct: ["Khalil", "watches", "TV"],
    marks: 2,
    lesson: 1,
    skill: "Build a Subject + Verb + Object sentence",
    explanation: "Subject (Khalil) + Verb (watches) + Object (TV).",
  }),
  order(2, 3, {
    prompt: "Put the words in the correct order.",
    words: ["runs", "boy", "The"],
    correct: ["The", "boy", "runs"],
    marks: 2,
    lesson: 1,
    skill: "Build a Subject + Verb sentence (no Object)",
    explanation: "Some sentences have only a Subject and a Verb. The boy (Subject) + runs (Verb).",
  }),
];

// ---------------------------------------------------------------------------
// Question 3 — Pronouns (Lesson 2) — 8 marks
// ---------------------------------------------------------------------------
const ALL_PRONOUNS = ["I", "You", "He", "She", "It", "We", "They"];
const q3: Part[] = [
  choice(3, 0, {
    sentence: "Khalil is a student.",
    prompt: "___ is a student.",
    options: ["He", "She", "It", "They"],
    correct: "He",
    lesson: 2,
    skill: "Replace a boy's name with a pronoun",
    explanation: "Khalil is one boy, so we use He: He is a student.",
  }),
  choice(3, 1, {
    sentence: "Sara is happy.",
    prompt: "___ is happy.",
    options: ["He", "She", "It", "We"],
    correct: "She",
    lesson: 2,
    skill: "Replace a girl's name with a pronoun",
    explanation: "Sara is one girl, so we use She: She is happy.",
  }),
  choice(3, 2, {
    sentence: "The cat is small.",
    prompt: "___ is small.",
    options: ["He", "She", "It", "They"],
    correct: "It",
    lesson: 2,
    skill: "Replace an animal with a pronoun",
    explanation: "A cat is an animal, so we use It: It is small.",
  }),
  choice(3, 3, {
    sentence: "Khalil and Adam are friends.",
    prompt: "___ are friends.",
    options: ["We", "They", "He", "You"],
    correct: "They",
    lesson: 2,
    skill: "Replace a group of people with a pronoun",
    explanation: "Khalil and Adam are two people (not me), so we use They: They are friends.",
  }),
  choice(3, 4, {
    sentence: "Sara and I are students.",
    prompt: "___ are students.",
    options: ALL_PRONOUNS,
    correct: "We",
    style: "match",
    lesson: 2,
    skill: "Use We for a group that includes me",
    explanation: "Sara and I means a group with me in it, so we use We: We are students.",
  }),
  choice(3, 5, {
    sentence: "Mira talks about herself.",
    prompt: "“___ am tired,” says Mira.",
    options: ALL_PRONOUNS,
    correct: "I",
    style: "match",
    lesson: 2,
    skill: "Use I for myself",
    explanation: "When a person talks about herself, she says I: I am tired.",
  }),
  choice(3, 6, {
    sentence: "The teacher talks to Adam.",
    prompt: "“___ are ready,” says the teacher.",
    options: ALL_PRONOUNS,
    correct: "You",
    style: "match",
    lesson: 2,
    skill: "Use You for the person I talk to",
    explanation: "The teacher is talking to Adam, so the teacher says You: You are ready.",
  }),
  choice(3, 7, {
    sentence: "The books are new.",
    prompt: "___ are new.",
    options: ALL_PRONOUNS,
    correct: "They",
    style: "match",
    lesson: 2,
    skill: "Replace plural things with a pronoun",
    explanation: "More than one thing (the books) is They: They are new.",
  }),
];

// ---------------------------------------------------------------------------
// Question 4 — Am, Is or Are (Lesson 2) — 10 marks
// ---------------------------------------------------------------------------
const BE = ["am", "is", "are"];
const q4: Part[] = [
  choice(4, 0, {
    prompt: "I ___ happy.",
    options: BE,
    correct: "am",
    lesson: 2,
    skill: "I + am",
    explanation: "I always goes with am: I am happy.",
  }),
  choice(4, 1, {
    prompt: "You ___ my friend.",
    options: BE,
    correct: "are",
    lesson: 2,
    skill: "You + are",
    explanation: "You always goes with are: You are my friend.",
  }),
  choice(4, 2, {
    prompt: "He ___ a teacher.",
    options: BE,
    correct: "is",
    lesson: 2,
    skill: "He + is",
    explanation: "He, She and It go with is: He is a teacher.",
  }),
  choice(4, 3, {
    prompt: "She ___ tired.",
    options: BE,
    correct: "is",
    lesson: 2,
    skill: "She + is",
    explanation: "She goes with is: She is tired.",
  }),
  choice(4, 4, {
    prompt: "It ___ small.",
    options: BE,
    correct: "is",
    lesson: 2,
    skill: "It + is",
    explanation: "It goes with is: It is small.",
  }),
  choice(4, 5, {
    prompt: "We ___ students.",
    options: BE,
    correct: "are",
    lesson: 2,
    skill: "We + are",
    explanation: "We goes with are: We are students.",
  }),
  choice(4, 6, {
    prompt: "They ___ ready.",
    options: BE,
    correct: "are",
    lesson: 2,
    skill: "They + are",
    explanation: "They goes with are: They are ready.",
  }),
  choice(4, 7, {
    prompt: "The car ___ fast.",
    options: BE,
    correct: "is",
    lesson: 2,
    skill: "One thing (singular noun) + is",
    explanation: "The car is one thing. We can say It, so we use is: The car is fast.",
  }),
  text(4, 8, {
    prompt: "Type am, is or are: The dogs ___ hungry.",
    accepted: ["are"],
    display: "are",
    placeholder: "am / is / are",
    lesson: 2,
    skill: "Plural noun + are",
    explanation: "The dogs is more than one animal. We can say They, so we use are: The dogs are hungry.",
  }),
  text(4, 9, {
    prompt: "Type am, is or are: Sara and Mia ___ happy.",
    accepted: ["are"],
    display: "are",
    placeholder: "am / is / are",
    lesson: 2,
    skill: "Two people + are",
    explanation: "Sara and Mia is two people. We can say They, so we use are: Sara and Mia are happy.",
  }),
];

// ---------------------------------------------------------------------------
// Question 5 — Affirmative, Negative and Questions (Lesson 3) — 10 marks
// ---------------------------------------------------------------------------
const q5: Part[] = [
  text(5, 0, {
    sentence: "She is happy.",
    prompt: "Write the negative sentence.",
    accepted: ["She is not happy", "She isn't happy", "She's not happy"],
    display: "She is not happy.",
    lesson: 3,
    skill: "Make a negative sentence with is",
    explanation: "Put not after is: She is not happy.",
  }),
  text(5, 1, {
    sentence: "We are late.",
    prompt: "Write the negative sentence.",
    accepted: ["We are not late", "We aren't late", "We're not late"],
    display: "We are not late.",
    lesson: 3,
    skill: "Make a negative sentence with are",
    explanation: "Put not after are: We are not late.",
  }),
  text(5, 2, {
    sentence: "I am ready.",
    prompt: "Write the negative sentence.",
    accepted: ["I am not ready", "I'm not ready"],
    display: "I am not ready.",
    lesson: 3,
    skill: "Make a negative sentence with am",
    explanation: "Put not after am: I am not ready.",
  }),
  text(5, 3, {
    sentence: "They are friends.",
    prompt: "Change it into a question.",
    accepted: ["Are they friends"],
    display: "Are they friends?",
    lesson: 3,
    skill: "Make a question with Verb to Be",
    explanation: "Put are first, then the Subject: Are they friends?",
  }),
  order(5, 4, {
    prompt: "Put the words in order to make a question.",
    words: ["tired", "Is", "she"],
    correct: ["Is", "she", "tired"],
    end: "?",
    lesson: 3,
    skill: "Word order in questions",
    explanation: "A question starts with the Verb to Be, then the Subject: Is she tired?",
  }),
  choice(5, 5, {
    prompt: "___ you ready?",
    options: BE.map((w) => w[0].toUpperCase() + w.slice(1)),
    correct: "Are",
    lesson: 3,
    skill: "Choose Am, Is or Are in a question",
    explanation: "You goes with are, and a question starts with the verb: Are you ready?",
  }),
  choice(5, 6, {
    sentence: "Is he a student?",
    prompt: "Yes, he ___.",
    options: BE,
    correct: "is",
    lesson: 3,
    skill: "Complete a short answer",
    explanation: "Use the same verb as the question. The question has is, so the short answer is: Yes, he is.",
  }),
  text(5, 7, {
    sentence: "Are they happy?",
    prompt: "Write a short answer. Say no.",
    accepted: ["No they are not", "No they aren't", "No they're not"],
    display: "No, they are not.",
    placeholder: "No, they ...",
    lesson: 3,
    skill: "Write a negative short answer",
    explanation: "A short answer uses the same verb: No, they are not.",
  }),
  text(5, 8, {
    sentence: "Are you ready?",
    prompt: "Write a short answer. Say yes. Start with Yes, I ...",
    accepted: ["Yes I am"],
    display: "Yes, I am.",
    placeholder: "Yes, I ...",
    lesson: 3,
    skill: "Write a positive short answer",
    explanation: "The question says you, so you answer with I. I goes with am: Yes, I am.",
  }),
  text(5, 9, {
    sentence: "Are he ready?",
    prompt: "This question has a mistake. Write it correctly.",
    accepted: ["Is he ready"],
    display: "Is he ready?",
    lesson: 3,
    skill: "Correct Is / Are in a question",
    explanation: "He goes with is, so the question is: Is he ready?",
  }),
];

// ---------------------------------------------------------------------------
// Question 6 — Nouns (Lesson 4) — 8 marks
// ---------------------------------------------------------------------------
const KINDS = ["Person", "Place", "Animal", "Thing"];
const q6: Part[] = [
  multi(6, 0, {
    prompt: "Tap all the nouns.",
    options: ["teacher", "happy", "run", "school", "dog", "tall"],
    correct: ["teacher", "school", "dog"],
    lesson: 4,
    skill: "Identify nouns",
    explanation:
      "Nouns are names of people, places, animals and things: teacher, school and dog. Happy and tall describe things. Run is an action.",
  }),
  choice(6, 1, {
    sentence: "teacher",
    prompt: "What kind of noun is it?",
    options: KINDS,
    correct: "Person",
    style: "match",
    lesson: 4,
    skill: "Classify nouns: people",
    explanation: "A teacher is a person.",
  }),
  choice(6, 2, {
    sentence: "city",
    prompt: "What kind of noun is it?",
    options: KINDS,
    correct: "Place",
    style: "match",
    lesson: 4,
    skill: "Classify nouns: places",
    explanation: "A city is a place.",
  }),
  choice(6, 3, {
    sentence: "bird",
    prompt: "What kind of noun is it?",
    options: KINDS,
    correct: "Animal",
    style: "match",
    lesson: 4,
    skill: "Classify nouns: animals",
    explanation: "A bird is an animal.",
  }),
  choice(6, 4, {
    sentence: "pen",
    prompt: "What kind of noun is it?",
    options: KINDS,
    correct: "Thing",
    style: "match",
    lesson: 4,
    skill: "Classify nouns: things",
    explanation: "A pen is a thing.",
  }),
  choice(6, 5, {
    prompt: "Which word is a noun?",
    options: ["run", "tall", "book", "read"],
    correct: "book",
    lesson: 4,
    skill: "Tell nouns from verbs and adjectives",
    explanation: "Book is a thing, so it is a noun. Run and read are verbs. Tall is an adjective.",
  }),
  choice(6, 6, {
    prompt: "Which word is a verb (an action word)?",
    options: ["tall", "eat", "cat", "school"],
    correct: "eat",
    lesson: 4,
    skill: "Tell nouns from verbs and adjectives",
    explanation: "Eat is an action, so it is a verb. Cat and school are nouns. Tall is an adjective.",
  }),
];

// ---------------------------------------------------------------------------
// Question 7 — A, An or The (Lesson 4) — 10 marks
// ---------------------------------------------------------------------------
const ART = ["a", "an", "the"];
const q7: Part[] = [
  choice(7, 0, {
    prompt: "___ egg",
    options: ART,
    correct: "an",
    lesson: 4,
    skill: "A / An: vowel sound",
    explanation: "Egg starts with the vowel sound e, so we use an: an egg.",
  }),
  choice(7, 1, {
    prompt: "___ house",
    options: ART,
    correct: "a",
    lesson: 4,
    skill: "A / An: consonant sound",
    explanation: "House starts with the sound h, not a vowel sound, so we use a: a house.",
  }),
  choice(7, 2, {
    prompt: "She is ___ engineer.",
    options: ART,
    correct: "an",
    lesson: 4,
    skill: "A / An: vowel sound",
    explanation: "Engineer starts with the vowel sound e, so we use an: She is an engineer.",
  }),
  choice(7, 3, {
    prompt: "He is ___ teacher.",
    options: ART,
    correct: "a",
    lesson: 4,
    skill: "A / An: consonant sound",
    explanation: "Teacher starts with the sound t, so we use a: He is a teacher.",
  }),
  choice(7, 4, {
    prompt: "I have a pen. ___ pen is black.",
    options: ART,
    correct: "the",
    lesson: 4,
    skill: "Use The for something we already know",
    explanation: "We already talked about the pen (a pen). Now we say which pen, so we use the: The pen is black.",
  }),
  choice(7, 5, {
    prompt: "___ sun is hot.",
    options: ART,
    correct: "the",
    lesson: 4,
    skill: "Use The for one special thing",
    explanation: "There is only one sun, so we use the: The sun is hot.",
  }),
  choice(7, 6, {
    prompt: "Which sentence is correct?",
    options: ["He is an teacher.", "He is a teacher.", "He is teacher."],
    correct: "He is a teacher.",
    lesson: 4,
    skill: "Understand when an article is needed",
    explanation: "One teacher needs an article. Teacher starts with a consonant sound, so we use a: He is a teacher.",
  }),
  choice(7, 7, {
    prompt: "They are ___ doctors.",
    options: ["a", "an", "No article"],
    correct: "No article",
    lesson: 4,
    skill: "No a / an with plural nouns",
    explanation: "Doctors is plural (more than one). We do not use a or an with plural nouns: They are doctors.",
  }),
  choice(7, 8, {
    prompt: "Which one is correct?",
    options: ["a car", "an car"],
    correct: "a car",
    lesson: 4,
    skill: "A / An: consonant sound",
    explanation: "Car starts with the sound c, not a vowel sound, so we use a: a car.",
  }),
  text(7, 9, {
    prompt: "Type a or an: ___ old friend",
    accepted: ["an"],
    display: "an",
    placeholder: "a / an",
    lesson: 4,
    skill: "A / An: vowel sound",
    explanation: "Old starts with the vowel sound o, so we use an: an old friend.",
  }),
];

// ---------------------------------------------------------------------------
// Question 8 — Adjectives (Lesson 5) — 8 marks
// ---------------------------------------------------------------------------
const q8: Part[] = [
  multi(8, 0, {
    prompt: "Tap all the adjectives (describing words).",
    options: ["tall", "book", "happy", "car", "strong"],
    correct: ["tall", "happy", "strong"],
    lesson: 5,
    skill: "Identify adjectives",
    explanation: "Adjectives describe nouns: tall, happy and strong. Book and car are nouns.",
  }),
  choice(8, 1, {
    sentence: "The car is fast.",
    prompt: "Which word is the adjective?",
    options: ["The", "car", "is", "fast"],
    correct: "fast",
    lesson: 5,
    skill: "Identify an adjective in a sentence",
    explanation: "Fast describes the car, so it is the adjective. Car is a noun and is is the Verb to Be.",
  }),
  choice(8, 2, {
    prompt: "Which word is a noun?",
    options: ["beautiful", "girl", "kind", "ugly"],
    correct: "girl",
    lesson: 5,
    skill: "Tell nouns from adjectives",
    explanation: "A girl is a person, so girl is a noun. Beautiful, kind and ugly are adjectives.",
  }),
  choice(8, 3, {
    sentence: "big",
    prompt: "Choose the opposite.",
    options: ["small", "short", "slow", "sad"],
    correct: "small",
    style: "match",
    lesson: 5,
    skill: "Opposite adjectives",
    explanation: "The opposite of big is small.",
  }),
  choice(8, 4, {
    sentence: "hot",
    prompt: "Choose the opposite.",
    options: ["cold", "sad", "slow", "bad"],
    correct: "cold",
    style: "match",
    lesson: 5,
    skill: "Opposite adjectives",
    explanation: "The opposite of hot is cold.",
  }),
  choice(8, 5, {
    sentence: "easy",
    prompt: "Choose the opposite.",
    options: ["difficult", "weak", "ugly", "short"],
    correct: "difficult",
    style: "match",
    lesson: 5,
    skill: "Opposite adjectives",
    explanation: "The opposite of easy is difficult.",
  }),
  text(8, 6, {
    sentence: "weak",
    prompt: "Write the opposite.",
    accepted: ["strong"],
    display: "strong",
    placeholder: "Type the opposite",
    lesson: 5,
    skill: "Opposite adjectives",
    explanation: "The opposite of weak is strong.",
  }),
];

// ---------------------------------------------------------------------------
// Question 9 — Descriptive Sentences (Lesson 5) — 8 marks
// ---------------------------------------------------------------------------
const q9: Part[] = [
  choice(9, 0, {
    prompt: "The car is ___.",
    options: ["fast", "a fast", "fasts", "fast is"],
    correct: "fast",
    lesson: 5,
    skill: "Complete a descriptive sentence",
    explanation: "After is, we put the adjective: The car is fast. We do not add a or s.",
  }),
  choice(9, 1, {
    prompt: "The girls ___ tall.",
    options: ["am", "is", "are"],
    correct: "are",
    lesson: 5,
    skill: "Verb to Be agreement in a descriptive sentence",
    explanation: "The girls means They (more than one), so we use are: The girls are tall.",
  }),
  order(9, 2, {
    prompt: "Put the words in the correct order.",
    words: ["happy", "is", "She"],
    correct: ["She", "is", "happy"],
    marks: 2,
    lesson: 5,
    skill: "Word order in a descriptive sentence",
    explanation: "Subject + Verb to Be + adjective: She is happy.",
  }),
  order(9, 3, {
    prompt: "Put the words in the correct order.",
    words: ["boy", "tall", "a", "He", "is"],
    correct: ["He", "is", "a", "tall", "boy"],
    marks: 2,
    lesson: 5,
    skill: "Adjective placement before a noun",
    explanation: "The adjective goes before the noun: a tall boy. So the sentence is: He is a tall boy.",
  }),
  choice(9, 4, {
    prompt: "Which phrase has the adjective in the right place?",
    options: ["a big house", "a house big", "big a house"],
    correct: "a big house",
    lesson: 5,
    skill: "Adjective placement",
    explanation: "The adjective goes between a and the noun: a big house.",
  }),
  choice(9, 5, {
    prompt: "Which question is correct?",
    options: ["Is she happy?", "Is happy she?", "She is happy?"],
    correct: "Is she happy?",
    lesson: 5,
    skill: "Word order in a descriptive question",
    explanation: "Put the Verb to Be first, then the Subject, then the adjective: Is she happy?",
  }),
];

// ---------------------------------------------------------------------------
// Question 10 — Regular Plurals (Lesson 18) — 8 marks
// ---------------------------------------------------------------------------
function plural(i: number, single: string, pl: string, skill: string, why: string): TextPart {
  return text(10, i, {
    sentence: `one ${single}  →  two ___`,
    prompt: "Write the plural word.",
    accepted: [pl],
    display: pl,
    placeholder: "Type the plural",
    lesson: 18,
    skill,
    explanation: why,
  });
}
const q10: Part[] = [
  plural(0, "book", "books", "Regular plural: add S", "Most nouns just add s: book → books."),
  plural(1, "watch", "watches", "Plural: add ES (ch)", "Words that end in ch add es: watch → watches."),
  plural(2, "tomato", "tomatoes", "Plural: add ES (o)", "Tomato ends in o, so we add es: tomato → tomatoes."),
  plural(3, "city", "cities", "Plural: consonant + Y", "A consonant (t) comes before y, so change y to ies: city → cities."),
  plural(4, "toy", "toys", "Plural: vowel + Y", "A vowel (o) comes before y, so just add s: toy → toys."),
  plural(5, "knife", "knives", "Plural: FE → VES", "Some words ending in fe change to ves: knife → knives."),
  plural(6, "leaf", "leaves", "Plural: F → VES", "Some words ending in f change to ves: leaf → leaves."),
  plural(7, "roof", "roofs", "Plural: F exception", "Roof is an exception. It just adds s: roof → roofs."),
];

// ---------------------------------------------------------------------------
// Question 11 — Irregular Plurals and Agreement (Lesson 18) — 6 marks
// ---------------------------------------------------------------------------
const q11: Part[] = [
  choice(11, 0, {
    sentence: "child",
    prompt: "What is the plural?",
    options: ["children", "childs", "childes", "childrens"],
    correct: "children",
    style: "match",
    lesson: 18,
    skill: "Irregular plural: child",
    explanation: "Child is an irregular noun. The plural is children, not childs.",
  }),
  choice(11, 1, {
    prompt: "Which plural is regular (it just adds s)?",
    options: ["teeth", "women", "cars", "people"],
    correct: "cars",
    lesson: 18,
    skill: "Regular and irregular plurals",
    explanation: "Car → cars just adds s. Teeth, women and people are irregular plurals.",
  }),
  text(11, 2, {
    sentence: "one tooth  →  two ___",
    prompt: "Write the irregular plural.",
    accepted: ["teeth"],
    display: "teeth",
    placeholder: "Type the plural",
    lesson: 18,
    skill: "Irregular plural: tooth",
    explanation: "Tooth is irregular. The plural is teeth.",
  }),
  text(11, 3, {
    sentence: "one sheep  →  five ___",
    prompt: "Write the plural.",
    accepted: ["sheep"],
    display: "sheep",
    placeholder: "Type the plural",
    lesson: 18,
    skill: "Same form for singular and plural",
    explanation: "Sheep has the same form in singular and plural: one sheep, five sheep.",
  }),
  choice(11, 4, {
    prompt: "The men ___ tall.",
    options: ["is", "are"],
    correct: "are",
    lesson: 18,
    skill: "Is / Are with an irregular plural",
    explanation: "Men is plural (more than one man), so we use are: The men are tall.",
  }),
  choice(11, 5, {
    prompt: "The woman ___ a doctor.",
    options: ["is", "are"],
    correct: "is",
    lesson: 18,
    skill: "Is / Are with a singular noun",
    explanation: "Woman is singular (one woman), so we use is: The woman is a doctor.",
  }),
];

// ---------------------------------------------------------------------------
// Question 12 — Mixed Final Challenge (Lessons 1–5 and 18) — 6 marks
// ---------------------------------------------------------------------------
const q12: Part[] = [
  choice(12, 0, {
    sentence: "Sara is my friend.",
    prompt: "___ is happy.",
    options: ["He", "She", "It", "They"],
    correct: "She",
    lesson: 2,
    skill: "Choose a pronoun",
    explanation: "Sara is one girl, so we use She: She is happy.",
  }),
  choice(12, 1, {
    prompt: "We ___ ready for school.",
    options: BE,
    correct: "are",
    lesson: 2,
    skill: "Choose Am / Is / Are",
    explanation: "We goes with are: We are ready for school.",
  }),
  choice(12, 2, {
    prompt: "Khalil is ___ actor.",
    options: ART,
    correct: "an",
    lesson: 4,
    skill: "Choose an article",
    explanation: "Actor starts with the vowel sound a, so we use an: Khalil is an actor.",
  }),
  choice(12, 3, {
    sentence: "The boy is not tall.",
    prompt: "He is ___.",
    options: ["short", "hot", "fast", "tall"],
    correct: "short",
    lesson: 5,
    skill: "Choose the opposite adjective",
    explanation: "The opposite of tall is short: He is short.",
  }),
  text(12, 4, {
    sentence: "I have two boxs.",
    prompt: "Write the correct plural for “boxs”.",
    accepted: ["boxes"],
    display: "boxes",
    placeholder: "Type the plural",
    lesson: 18,
    skill: "Correct a plural noun",
    explanation: "Words that end in x add es: box → boxes.",
  }),
  text(12, 5, {
    sentence: "Sara a book reads.",
    prompt: "The words are in the wrong order. Write the sentence correctly.",
    accepted: ["Sara reads a book"],
    display: "Sara reads a book.",
    placeholder: "Write the sentence",
    lesson: 1,
    skill: "Correct Subject + Verb + Object order",
    explanation: "Use Subject + Verb + Object: Sara (Subject) reads (Verb) a book (Object).",
  }),
];

export const QUESTIONS: Question[] = [
  {
    id: 1,
    title: "Sentence Structure",
    icon: "blocks",
    instructions: "Read each sentence. Tap the correct answer.",
    lessons: [1],
    skills: "Subject, Verb and Object; sentences with and without an Object",
    marks: 10,
    criteria: `10 branches, 1 mark each. ${ALL_OR_NOTHING}`,
    partial: "No partial credit.",
    parts: q1,
  },
  {
    id: 2,
    title: "Build a Sentence",
    icon: "shuffle",
    instructions: "Tap the words in the correct order to build each sentence. Tap a word in the sentence to take it back.",
    lessons: [1],
    skills: "Word order: Subject + Verb + Object, and Subject + Verb",
    marks: 8,
    criteria: `4 branches, 2 marks each. The word order must match the answer key exactly. ${ALL_OR_NOTHING}`,
    partial: "No partial credit. Only one word order is correct for each set of words.",
    parts: q2,
  },
  {
    id: 3,
    title: "Pronouns",
    icon: "hand",
    instructions: "Choose the pronoun that can replace the noun or nouns.",
    lessons: [2],
    skills: "I, You, He, She, It, We, They; replacing nouns with pronouns",
    marks: 8,
    criteria: `8 branches, 1 mark each. All seven pronouns are tested (They appears twice). ${ALL_OR_NOTHING}`,
    partial: "No partial credit.",
    parts: q3,
  },
  {
    id: 4,
    title: "Am, Is or Are",
    icon: "key",
    instructions: "Complete each sentence with the correct form of the Verb to Be.",
    lessons: [2],
    skills: "Matching pronouns and nouns with am, is and are",
    marks: 10,
    criteria: `10 branches, 1 mark each. Branches i and j are typed answers (am, is or are, any capital letters). ${ALL_OR_NOTHING}`,
    partial: "No partial credit.",
    parts: q4,
  },
  {
    id: 5,
    title: "Affirmative, Negative and Questions",
    icon: "help",
    instructions: "Change sentences, make questions and write short answers.",
    lessons: [3],
    skills: "Negative sentences, questions, word order in questions, short answers with Verb to Be",
    marks: 10,
    criteria: `10 branches, 1 mark each. Typed answers ignore capital letters and punctuation. Short forms such as “isn't” and “aren't” are also accepted. ${ALL_OR_NOTHING}`,
    partial: "No partial credit. The wording must be a complete correct sentence.",
    parts: q5,
  },
  {
    id: 6,
    title: "Nouns",
    icon: "tag",
    instructions: "Find the nouns and tell what kind they are.",
    lessons: [4],
    skills: "Identify and classify nouns; nouns versus verbs and adjectives",
    marks: 8,
    criteria: "Branch a is worth 2 marks. Branches b to g are worth 1 mark each.",
    partial: "Branch a: start with 2 marks, lose 1 mark for each noun missed or each wrong word tapped (minimum 0). All other branches are all-or-nothing.",
    parts: q6,
  },
  {
    id: 7,
    title: "A, An or The",
    icon: "book",
    instructions: "Choose the correct article. Think about the sound at the start of the word.",
    lessons: [4],
    skills: "A / An (sound rule), The, no article with plural nouns",
    marks: 10,
    criteria: `10 branches, 1 mark each. Branch j is typed (a or an). ${ALL_OR_NOTHING}`,
    partial: "No partial credit.",
    parts: q7,
  },
  {
    id: 8,
    title: "Adjectives",
    icon: "palette",
    instructions: "Find describing words and choose their opposites.",
    lessons: [5],
    skills: "Identify adjectives, nouns versus adjectives, opposite adjectives",
    marks: 8,
    criteria: "Branch a is worth 2 marks. Branches b to g are worth 1 mark each. Branch g is typed.",
    partial: "Branch a: start with 2 marks, lose 1 mark for each adjective missed or each wrong word tapped (minimum 0). All other branches are all-or-nothing.",
    parts: q8,
  },
  {
    id: 9,
    title: "Descriptive Sentences",
    icon: "brush",
    instructions: "Complete and build sentences that describe people and things.",
    lessons: [5],
    skills: "Descriptive sentences with Verb to Be, adjective position, word order",
    marks: 8,
    criteria: `Branches a, b, e and f are worth 1 mark each. Branches c and d are word-order tasks worth 2 marks each. ${ALL_OR_NOTHING}`,
    partial: "No partial credit.",
    parts: q9,
  },
  {
    id: 10,
    title: "Regular Plurals",
    icon: "library",
    instructions: "Write the plural of each noun.",
    lessons: [18],
    skills: "Plurals with S, ES, Y endings, and F / FE endings with exceptions",
    marks: 8,
    criteria: `8 typed branches, 1 mark each. The spelling must be exactly right (capital letters are ignored). ${ALL_OR_NOTHING}`,
    partial: "No partial credit. A misspelled plural gets 0.",
    parts: q10,
  },
  {
    id: 11,
    title: "Irregular Plurals and Agreement",
    icon: "baby",
    instructions: "Choose or write the correct plural, then choose is or are.",
    lessons: [18],
    skills: "Irregular plurals, same-form nouns, is / are with singular and plural nouns",
    marks: 6,
    criteria: `6 branches, 1 mark each. Branches c and d are typed. ${ALL_OR_NOTHING}`,
    partial: "No partial credit.",
    parts: q11,
  },
  {
    id: 12,
    title: "Mixed Final Challenge",
    icon: "trophy",
    instructions: "Use everything you learned. Read each line and answer.",
    lessons: [1, 2, 4, 5, 18],
    skills: "Pronoun, Am / Is / Are, article, adjective, plural noun, sentence order",
    marks: 6,
    criteria: `6 branches, 1 mark each. Branches e and f are typed (capital letters and punctuation are ignored). ${ALL_OR_NOTHING}`,
    partial: "No partial credit.",
    parts: q12,
  },
];

export const ALL_PARTS: Part[] = QUESTIONS.flatMap((q) => q.parts);
export const TOTAL_MARKS = QUESTIONS.reduce((t, q) => t + sum(q.parts), 0);
export const TOTAL_PARTS = ALL_PARTS.length;

export function questionOf(partId: string): Question {
  const q = QUESTIONS.find((x) => x.parts.some((p) => p.id === partId));
  if (!q) throw new Error(`Unknown part ${partId}`);
  return q;
}
