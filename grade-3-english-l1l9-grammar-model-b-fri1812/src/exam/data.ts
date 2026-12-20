import type { ExamItem, ExamQuestion } from "./types";

const choice = (
  id: string,
  prompt: string,
  options: string[],
  answer: string,
  explanation: string,
  source: string,
): ExamItem => ({ id, prompt, type: "choice", options, answer, explanation, marks: 1, source });

const text = (
  id: string,
  prompt: string,
  answer: string,
  explanation: string,
  source: string,
  accepted: string[] = [],
): ExamItem => ({ id, prompt, type: "text", answer, accepted, explanation, marks: 1, source });

const vocabulary = (
  id: string,
  arabic: string,
  answer: string,
  accepted: string[],
  source: string,
): ExamItem => ({
  id,
  prompt: "Write the English word.",
  arabic,
  type: "text",
  answer,
  accepted,
  explanation: `The English translation is “${answer}”. The other listed forms are also accepted where shown in the answer key.`,
  marks: 1,
  source,
});

const order = (
  id: string,
  prompt: string,
  tokens: string[],
  solutionTokens: string[],
  explanation: string,
  source: string,
): ExamItem => ({
  id,
  prompt,
  type: "order",
  tokens,
  solutionTokens,
  answer: solutionTokens.join(" "),
  explanation,
  marks: 2,
  partialCredit: "order-pairs",
  source,
});

const tf = (
  id: string,
  prompt: string,
  answer: "True" | "False",
  explanation: string,
  source: string,
): ExamItem => ({
  id,
  prompt,
  type: "truefalse",
  options: ["True", "False"],
  answer,
  explanation,
  marks: 1,
  source,
});

const C1 = "Grade 3 Curriculum · Lesson 1 — Back to School";
const C2 = "Grade 3 Curriculum · Lesson 2 — School Subjects";
const C3 = "Grade 3 Curriculum · Lesson 3 — My Lovely School";
const C4 = "Grade 3 Curriculum · Lesson 4 — My Five Senses";
const C5 = "Grade 3 Curriculum · Lesson 5 — Revision 1";
const C6 = "Grade 3 Curriculum · Lesson 6 — My Daily Routine";
const C7 = "Grade 3 Curriculum · Lesson 7 — TV Programmes";
const C8 = "Grade 3 Curriculum · Lesson 8 — Let's Have Fun";
const C9 = "Grade 3 Curriculum · Lesson 9 — Places to Go";

const G1 = "English Grammar · Lesson 1 — Sentence Structure";
const G2 = "English Grammar · Lesson 2 — Pronouns and Verb to be";
const G3 = "English Grammar · Lesson 3 — Verb to be Forms";
const G4 = "English Grammar · Lesson 4 — Nouns and Articles";
const G5 = "English Grammar · Lesson 5 — Adjectives";
const G16 = "English Grammar · Lesson 16 — Possessive Adjectives";
const G17 = "English Grammar · Lesson 17 — Possessive Pronouns";
const G18 = "English Grammar · Lesson 18 — Plural Nouns";
const G19 = "English Grammar · Lesson 19 — Possessive Nouns";
const G20 = "English Grammar · Lesson 20 — Demonstratives";
const G21 = "English Grammar · Lesson 21 — There is / There are";

const questionBank: ExamQuestion[] = [
  {
    id: "curriculum-skills-a",
    category: "curriculum",
    source: `${C1}; ${C2}; ${C3}`,
    instruction: "Answer all three parts.",
    items: [
      order(
        "c-sk-a-1",
        "(a) Put the words in the correct order.",
        ["a little sister.", "got", "I", "have"],
        ["I", "have", "got", "a little sister."],
        "Begin with the person, then use have got, and finish with what the person has: I have got a little sister.",
        C1,
      ),
      choice(
        "c-sk-a-2",
        "(b) Choose the correct word: We use crayons in ___.",
        ["Art", "Maths", "Science"],
        "Art",
        "Crayons are used for drawing and colouring in Art.",
        C2,
      ),
      choice(
        "c-sk-a-3",
        "(c) Choose the correct place: We read interesting books in this school room. Where are we?",
        ["The gym", "The library", "The playground"],
        "The library",
        "A library is the school place where we read books.",
        C3,
      ),
    ],
  },
  {
    id: "grammar-structure",
    category: "grammar",
    source: G1,
    instruction: "Answer all three parts.",
    items: [
      choice(
        "g-structure-1",
        "(a) Read: Mia opens the door. What is the object?",
        ["Mia", "opens", "the door"],
        "the door",
        "The object tells us what Mia opens. She opens the door.",
        G1,
      ),
      choice(
        "g-structure-2",
        "(b) Read: Omar reads a book. Who does the action?",
        ["Omar", "reads", "a book"],
        "Omar",
        "Omar is the subject because Omar does the action of reading.",
        G1,
      ),
      order(
        "g-structure-3",
        "(c) Put the words in the correct order.",
        ["water.", "The dog", "drinks"],
        ["The dog", "drinks", "water."],
        "A simple sentence can follow subject + verb + object: The dog + drinks + water.",
        G1,
      ),
    ],
  },
  {
    id: "vocabulary-a",
    category: "curriculum",
    source: `${C2}; ${C3}; ${C4}`,
    instruction: "Translate these words into English.",
    items: [
      vocabulary("v-a-1", "الرياضيات", "Maths", ["Math", "Mathematics"], C2),
      vocabulary("v-a-2", "المختبر", "laboratory", ["lab"], C3),
      vocabulary("v-a-3", "الفراشة", "butterfly", [], C4),
    ],
  },
  {
    id: "grammar-be-forms",
    category: "grammar",
    source: G3,
    instruction: "Answer all three parts.",
    items: [
      text(
        "g-be-forms-1",
        "(a) Complete with one word: She ___ not tall.",
        "is",
        "Use is with she. Put not after is to make the negative: She is not tall.",
        G3,
      ),
      order(
        "g-be-forms-2",
        "(b) Put the words in the correct order to make a question.",
        ["ready?", "you", "Are"],
        ["Are", "you", "ready?"],
        "In a question with verb to be, Are comes before the subject you.",
        G3,
      ),
      choice(
        "g-be-forms-3",
        "(c) Choose the short answer: Is Omar happy? Yes, ___.",
        ["he is", "he am", "he are"],
        "he is",
        "Omar is one boy, so the short answer uses he is.",
        G3,
      ),
    ],
  },
  {
    id: "reading-routine",
    category: "curriculum",
    source: `${C1}; ${C6}`,
    instruction: "Read the story. Then choose True or False.",
    passage:
      "Maya is eight. She lives in a house with her parents and her little brother. She always brushes her teeth in the morning. She usually rides her bike to the park after school. Her brother often reads a story with their grandfather. They never stay late at night.",
    items: [
      tf("read-routine-1", "(a) Maya lives in a flat.", "False", "The story says that Maya lives in a house, not a flat.", C1),
      tf("read-routine-2", "(b) Maya usually rides her bike to the park.", "True", "The story says that she usually rides her bike to the park after school.", C6),
      tf("read-routine-3", "(c) Maya's brother never reads with their grandfather.", "False", "Her brother often reads a story with their grandfather; often is not the same as never.", C6),
    ],
  },
  {
    id: "grammar-pronouns",
    category: "grammar",
    source: G2,
    instruction: "Answer all three parts.",
    items: [
      choice(
        "g-pronouns-1",
        "(a) Choose the correct pronoun: Lina and I = ___",
        ["They", "We", "She"],
        "We",
        "Lina and I includes the speaker, so we use We.",
        G2,
      ),
      choice(
        "g-pronouns-2",
        "(b) Choose the correct pronoun: The new bicycle = ___",
        ["It", "He", "They"],
        "It",
        "A bicycle is one thing, so we can replace it with It.",
        G2,
      ),
      text(
        "g-pronouns-3",
        "(c) Complete with am, is or are: They ___ my friends.",
        "are",
        "Use are with they: They are my friends.",
        G2,
      ),
    ],
  },
  {
    id: "curriculum-skills-b",
    category: "curriculum",
    source: `${C4}; ${C5}; ${C6}`,
    instruction: "Answer all three parts.",
    items: [
      choice(
        "c-sk-b-1",
        "(a) Choose the correct word: I can hear the birds with my ___.",
        ["ears", "nose", "hands"],
        "ears",
        "We hear sounds with our ears.",
        C4,
      ),
      choice(
        "c-sk-b-2",
        "(b) Choose the word with the same sound as coat.",
        ["goat", "meat", "broom"],
        "goat",
        "Coat and goat both contain the oa sound.",
        C5,
      ),
      order(
        "c-sk-b-3",
        "(c) Put the words in the correct order.",
        ["with my grandmother.", "often", "I", "stories", "read"],
        ["I", "often", "read", "stories", "with my grandmother."],
        "The frequency word often comes before the main verb read: I often read stories with my grandmother.",
        C6,
      ),
    ],
  },
  {
    id: "grammar-demonstratives",
    category: "grammar",
    source: G20,
    instruction: "Answer all three parts.",
    items: [
      choice(
        "g-dem-1",
        "(a) Choose the correct word: ___ kite in my hand is yellow.",
        ["This", "These", "Those"],
        "This",
        "There is one kite and it is near, in my hand, so we use This.",
        G20,
      ),
      choice(
        "g-dem-2",
        "(b) Choose the correct word: ___ birds in the tall tree are beautiful.",
        ["That", "These", "Those"],
        "Those",
        "There are many birds and they are far away in the tall tree, so we use Those.",
        G20,
      ),
      order(
        "g-dem-3",
        "(c) Put the words in the correct order.",
        ["new.", "These crayons", "are"],
        ["These crayons", "are", "new."],
        "These crayons is plural, so it is followed by are and then the describing word new.",
        G20,
      ),
    ],
  },
  {
    id: "vocabulary-b",
    category: "curriculum",
    source: `${C2}; ${C3}; ${C4}`,
    instruction: "Translate these words into English.",
    items: [
      vocabulary("v-b-1", "العلوم", "Science", [], C2),
      vocabulary("v-b-2", "غرفة الرسم", "art room", ["art"], C3),
      vocabulary("v-b-3", "العصافير", "birds", [], C4),
    ],
  },
  {
    id: "grammar-articles",
    category: "grammar",
    source: G4,
    instruction: "Answer all three parts.",
    items: [
      text(
        "g-articles-1",
        "(a) Complete with a or an: I can see ___ orange.",
        "an",
        "Orange begins with a vowel sound, so we use an.",
        G4,
      ),
      choice(
        "g-articles-2",
        "(b) Choose the correct word: I have got a kite. ___ kite is yellow.",
        ["A", "An", "The"],
        "The",
        "The kite was already mentioned, so now it is a particular kite and we use The.",
        G4,
      ),
      choice(
        "g-articles-3",
        "(c) Choose the correct sentence.",
        ["My uncle is a actor.", "My uncle is an actor.", "My uncle is actor."],
        "My uncle is an actor.",
        "Actor is a singular noun with a vowel sound at the beginning, so it needs an.",
        G4,
      ),
    ],
  },
  {
    id: "reading-weekend",
    category: "curriculum",
    source: `${C8}; ${C9}`,
    instruction: "Read the story. Then choose True or False.",
    passage:
      "At the weekend, Leen and her cousin Hala go to the amusement park. Leen likes riding the Ferris wheel, but Hala prefers the bumper cars. They often listen to music on the way home. On Sunday, they would like to go to the library because they like reading books.",
    items: [
      tf("read-weekend-1", "(a) Leen and Hala go to the swimming pool.", "False", "The story says that they go to the amusement park.", C9),
      tf("read-weekend-2", "(b) Hala prefers the bumper cars.", "True", "The story clearly says that Hala prefers the bumper cars.", C9),
      tf("read-weekend-3", "(c) The girls would like to go to the library on Sunday.", "True", "The last sentence says that they would like to go to the library on Sunday.", C9),
    ],
  },
  {
    id: "grammar-plurals",
    category: "grammar",
    source: G18,
    instruction: "Answer all three parts.",
    items: [
      text(
        "g-plurals-1",
        "(a) Write the plural of box.",
        "boxes",
        "Box ends in x, so we add es to make boxes.",
        G18,
      ),
      choice(
        "g-plurals-2",
        "(b) Choose the correct word: one child, three ___",
        ["childs", "children", "childes"],
        "children",
        "Child has an irregular plural. One child becomes three children.",
        G18,
      ),
      text(
        "g-plurals-3",
        "(c) Write the plural of city.",
        "cities",
        "City ends in consonant + y. Change y to i and add es: cities.",
        G18,
      ),
    ],
  },
  {
    id: "curriculum-skills-c",
    category: "curriculum",
    source: `${C7}; ${C8}; ${C9}`,
    instruction: "Answer all three parts.",
    items: [
      text(
        "c-sk-c-1",
        "(a) Complete with one word: The film starts at 6:15. It starts at quarter ___ six.",
        "past",
        "At 6:15, fifteen minutes have passed six o'clock, so we say quarter past six.",
        C7,
      ),
      choice(
        "c-sk-c-2",
        "(b) Choose the correct word: Mira likes ___ the guitar.",
        ["playing", "play", "plays"],
        "playing",
        "After likes, use the -ing form: likes playing the guitar.",
        C8,
      ),
      order(
        "c-sk-c-3",
        "(c) Put the words in the correct order.",
        ["to", "We", "the museum.", "would", "like", "go", "to"],
        ["We", "would", "like", "to", "go", "to", "the museum."],
        "Use would like to before the action: We would like to go to the museum.",
        C9,
      ),
    ],
  },
  {
    id: "grammar-possessives",
    category: "grammar",
    source: `${G16}; ${G17}`,
    instruction: "Answer all three parts.",
    items: [
      choice(
        "g-poss-1",
        "(a) Choose the correct word: This is my cat. ___ tail is soft.",
        ["Its", "It's", "It"],
        "Its",
        "Its shows that the tail belongs to the cat. It's means it is and does not fit here.",
        G16,
      ),
      text(
        "g-poss-2",
        "(b) Complete with one word: Lina has a new notebook. ___ notebook is small.",
        "Her",
        "Lina is one girl, so we use Her before the noun notebook.",
        G16,
      ),
      choice(
        "g-poss-3",
        "(c) Choose the correct word: These are our seats. These seats are ___.",
        ["our", "ours", "us"],
        "ours",
        "There is no noun after the blank, so we use the possessive pronoun ours.",
        G17,
      ),
    ],
  },
  {
    id: "vocabulary-c",
    category: "curriculum",
    source: `${C2}; ${C3}; ${C4}`,
    instruction: "Translate these words into English.",
    items: [
      vocabulary("v-c-1", "الموسيقى", "Music", [], C2),
      vocabulary("v-c-2", "غرفة الموسيقى", "music room", [], C3),
      vocabulary("v-c-3", "الكعكات", "cakes", [], C4),
    ],
  },
  {
    id: "grammar-there",
    category: "grammar",
    source: G21,
    instruction: "Answer all three parts.",
    items: [
      text(
        "g-there-1",
        "(a) Complete with There is or There are: ___ a library near my house.",
        "There is",
        "A library is singular, so we begin with There is.",
        G21,
        ["There's", "There is"],
      ),
      choice(
        "g-there-2",
        "(b) Choose the correct words: ___ three children in the playground.",
        ["There is", "There are", "It is"],
        "There are",
        "Three children is plural, so we use There are.",
        G21,
      ),
      order(
        "g-there-3",
        "(c) Put the words in the correct order to make a question.",
        ["a gym downstairs?", "there", "Is"],
        ["Is", "there", "a gym downstairs?"],
        "To ask about one place or thing, put Is before there: Is there a gym downstairs?",
        G21,
      ),
    ],
  },
  {
    id: "grammar-adjectives",
    category: "grammar",
    source: G5,
    instruction: "Answer all three parts.",
    items: [
      choice(
        "g-adj-1",
        "(a) Choose the correct words: The bicycle is ___.",
        ["slow", "a slow", "slows"],
        "slow",
        "Slow describes the bicycle. An adjective after verb to be does not need a and does not take s.",
        G5,
      ),
      order(
        "g-adj-2",
        "(b) Put the words in the correct order.",
        ["kind.", "is", "My grandmother"],
        ["My grandmother", "is", "kind."],
        "Use subject + verb to be + adjective: My grandmother is kind.",
        G5,
      ),
      text(
        "g-adj-3",
        "(c) Fix the mistake. Write the whole sentence: The girls are happys.",
        "The girls are happy.",
        "Adjectives do not become plural in English. Write happy without s, even with The girls.",
        G5,
        ["The girls are happy"],
      ),
    ],
  },
  {
    id: "vocabulary-d",
    category: "curriculum",
    source: `${C2}; ${C9}`,
    instruction: "Translate these words into English.",
    items: [
      vocabulary("v-d-1", "الدراسات الاجتماعية", "Social Studies", ["social science"], C2),
      vocabulary("v-d-2", "المسبح", "swimming pool", ["pool"], C9),
      vocabulary("v-d-3", "المتحف", "museum", [], C9),
    ],
  },
  {
    id: "grammar-possessive-nouns",
    category: "grammar",
    source: G19,
    instruction: "Answer all three parts.",
    items: [
      choice(
        "g-poss-nouns-1",
        "(a) Choose the correct phrase: the bag of one girl",
        ["the girl's bag", "the girls' bag", "the girls bag"],
        "the girl's bag",
        "For one owner, add apostrophe + s to the singular noun girl.",
        G19,
      ),
      text(
        "g-poss-nouns-2",
        "(b) Complete with Omar's or Omars: This is ___ camera.",
        "Omar's",
        "Omar is one owner, so add apostrophe + s: Omar's camera.",
        G19,
        ["Omar’s"],
      ),
      choice(
        "g-poss-nouns-3",
        "(c) Choose the correct phrase: the books of many students",
        ["the student's books", "the students' books", "the students's books"],
        "the students' books",
        "Students is a plural noun ending in s, so add only an apostrophe after s.",
        G19,
      ),
    ],
  },
  {
    id: "vocabulary-e",
    category: "curriculum",
    source: `${C1}; ${C4}; ${C9}`,
    instruction: "Translate these words into English.",
    items: [
      vocabulary("v-e-1", "الشوكولاتة", "chocolate", [], C4),
      vocabulary("v-e-2", "الشاطئ", "beach", [], C9),
      vocabulary("v-e-3", "منزل", "house", ["home"], C1),
    ],
  },
];

// A fixed seed makes the order genuinely shuffled but stable after every refresh.
function seededShuffle<T>(input: T[], seed: number): T[] {
  const result = [...input];
  let state = seed >>> 0;
  const random = () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
  for (let index = result.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1));
    [result[index], result[target]] = [result[target], result[index]];
  }
  return result;
}

export const EXAM_QUESTIONS = seededShuffle(questionBank, 3082026);
export const ALL_ITEMS = EXAM_QUESTIONS.flatMap((question) => question.items);
export const MAXIMUM_SCORE = ALL_ITEMS.reduce((total, item) => total + item.marks, 0);
export const SUB_LABELS = ["a", "b", "c"] as const;
