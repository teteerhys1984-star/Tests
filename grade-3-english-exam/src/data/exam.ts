import pic1 from "../assets/l8-pic1.jpg";
import pic2 from "../assets/l8-pic2.jpg";
import pic3 from "../assets/l8-pic3.jpg";
import pic4 from "../assets/l8-pic4.jpg";
import places from "../assets/l9-places.jpg";

export type Clock = { h: number; m: number };
export type Source = { lesson: number; where: string };

export type Blank = {
  accept?: string[];
  time?: Clock;
  marks: number;
  distinct?: boolean;
  width?: number;
};
export type Seg = string | Blank;

interface Base {
  id: string;
  q: number;
  part: "A" | "B";
  instruction: string;
  sources: Source[];
  pattern: string;
  criteria: string[];
  partialRule: string;
}

export interface WordBankSub extends Base {
  kind: "wordbank";
  bank: string[];
  stars?: boolean;
  items: { before: string; after: string; stars?: number; answer: string; explain: string; marks: number }[];
}
export interface MatchSub extends Base {
  kind: "match";
  stemsHeading: string;
  optionsHeading: string;
  stems: { text?: string; clock?: Clock; img?: string; alt?: string; answer: number; explain: string; marks: number }[];
  options: string[];
}
export interface FillSub extends Base {
  kind: "fill";
  timetable?: boolean;
  items: { segments: Seg[]; clock?: Clock; explain: string }[];
}
export interface OrderSub extends Base {
  kind: "order";
  items: { tiles: string[]; answer: string; alts?: string[]; explain: string; marks: number }[];
}
export interface McqSub extends Base {
  kind: "mcq";
  items: { prompt: string; options: string[]; answer: number; explain: string; marks: number }[];
}
export interface TfSub extends Base {
  kind: "tf";
  image?: { src: string; alt: string };
  items: { prompt: string; answer: boolean; explain: string; marks: number }[];
}
export interface RewriteSub extends Base {
  kind: "rewrite";
  items: { text: string; answer: string; explain: string; marks: number }[];
}
export type Sub = WordBankSub | MatchSub | FillSub | OrderSub | McqSub | TfSub | RewriteSub;

export interface Question {
  n: number;
  passage?: {
    title: string;
    intro: string;
    lines: { who: string; text: string }[];
    source: string;
  };
  subs: [Sub, Sub];
}

export const QUESTIONS: Question[] = [
  /* ------------------------------------------------------------------ Q1 */
  {
    n: 1,
    subs: [
      {
        id: "1A",
        q: 1,
        part: "A",
        kind: "wordbank",
        stars: true,
        instruction:
          "Look at the stars. Choose the right word from the word bank for each sentence. Use each word once.",
        bank: ["often", "never", "always", "sometimes", "usually"],
        items: [
          { before: "Tamer", after: "brushes his teeth.", stars: 5, answer: "always", marks: 1, explain: "Five stars means always: Tamer always brushes his teeth." },
          { before: "We", after: "use our computer in the lesson.", stars: 2, answer: "sometimes", marks: 1, explain: "Two stars means sometimes." },
          { before: "My sister", after: "tidies her bedroom.", stars: 4, answer: "usually", marks: 1, explain: "Four stars means usually." },
          { before: "The pupils", after: "run in the classroom.", stars: 0, answer: "never", marks: 1, explain: "A cross means never." },
          { before: "Mona", after: "reads a story with her grandfather.", stars: 3, answer: "often", marks: 1, explain: "Three stars means often." },
        ],
        sources: [{ lesson: 6, where: "Workbook · Reading · Look, read and write (word bank with stars)" }],
        pattern: "Word bank completion with a star-rating key: always, usually, often, sometimes, never.",
        criteria: ["1 mark for each correct word (5 items, 5 marks).", "Each word of the bank is used exactly once, so the key is one-to-one.", "Words are chosen from the bank, so spelling is not an issue."],
        partialRule: "Marks are given item by item. No half marks inside an item.",
      },
      {
        id: "1B",
        q: 1,
        part: "B",
        kind: "match",
        stemsHeading: "Pictures",
        optionsHeading: "Sentences",
        instruction: "Look at the four pictures. Match each picture with the right sentence. Every sentence is used once.",
        stems: [
          { img: pic1, alt: "A girl in a sports hall with a tennis racket and a ball", text: "Picture 1", answer: 2, marks: 2, explain: "Picture 1 shows a girl in the sports hall with a tennis racket: She likes playing tennis." },
          { img: pic2, alt: "A girl sitting at a piano", text: "Picture 2", answer: 3, marks: 2, explain: "Picture 2 shows a girl at the piano: She likes playing the piano." },
          { img: pic3, alt: "A child at the sea with a swim ring", text: "Picture 3", answer: 1, marks: 2, explain: "Picture 3 shows a child at the sea: I like swimming in the sea." },
          { img: pic4, alt: "A boy in front of a television", text: "Picture 4", answer: 0, marks: 2, explain: "Picture 4 shows a boy in front of the TV: He likes watching TV." },
        ],
        options: ["He likes watching TV.", "I like swimming in the sea.", "She likes playing tennis.", "She likes playing the piano."],
        sources: [{ lesson: 8, where: "Workbook · Reading · Read and match the pictures (uses the Lesson 8 Workbook picture strip)" }],
        pattern: "Read and match: sentences with like + verb-ing matched to the supplied pictures.",
        criteria: ["2 marks for each correct match (4 pictures, 8 marks).", "Each sentence can be used for one picture only. Choosing a sentence that is already used moves it to the new picture."],
        partialRule: "Marks are given picture by picture, so a student who matches 3 of 4 correctly earns 6 of 8.",
      },
    ],
  },
  /* ------------------------------------------------------------------ Q2 */
  {
    n: 2,
    subs: [
      {
        id: "2A",
        q: 2,
        part: "A",
        kind: "fill",
        instruction: "Look at each clock and write the time in the space. You can write words (for example: half past two) or numbers (2:30).",
        items: [
          { clock: { h: 4, m: 15 }, segments: ["Mona rides her bike at ", { time: { h: 4, m: 15 }, marks: 3, width: 14 }, "."], explain: "The long hand points to 3 and the short hand is just after 4: it is quarter past four (4:15)." },
          { clock: { h: 9, m: 30 }, segments: ["The cartoons start at ", { time: { h: 9, m: 30 }, marks: 3, width: 14 }, "."], explain: "The long hand points to 6: it is half past nine (9:30)." },
          { clock: { h: 5, m: 45 }, segments: ["We watch the football match at ", { time: { h: 5, m: 45 }, marks: 3, width: 14 }, "."], explain: "The long hand points to 9: it is quarter to six (5:45)." },
        ],
        sources: [
          { lesson: 7, where: "Workbook · Reading · Look, read and write (clock pictures; write the time)" },
          { lesson: 10, where: "Workbook · Reading · Read then match the clocks (o'clock, half past, quarter past, quarter to)" },
        ],
        pattern: "Look at clock pictures and write the time inside a sentence.",
        criteria: [
          "3 marks for each correct time (3 items, 9 marks).",
          "Accepted: quarter past four / a quarter past four / 4:15 / 4.15 / four fifteen. Half past nine / 9:30 / nine thirty. Quarter to six / 5:45 / five forty-five.",
          "Capital letters, extra spaces, a leading 'It's' or 'at', and a final full stop are ignored.",
        ],
        partialRule: "1 of 3 marks if the answer is a readable time with the right hour OR the right minutes but not both (for example 'quarter past five' for 4:15). 0 otherwise.",
      },
      {
        id: "2B",
        q: 2,
        part: "B",
        kind: "rewrite",
        instruction: "Rewrite each sentence with capital letters and a full stop. Write the whole sentence in the box.",
        items: [
          { text: "mona often rides her bike on friday", answer: "Mona often rides her bike on Friday.", marks: 2, explain: "Names and days start with a capital letter (Mona, Friday) and the sentence ends with a full stop." },
          { text: "i like listening to music", answer: "I like listening to music.", marks: 2, explain: "The word I is always a capital letter, and the sentence ends with a full stop." },
          { text: "tom doesn't like playing chess on monday", answer: "Tom doesn't like playing chess on Monday.", marks: 2, explain: "Capital letters for Tom and Monday, and a full stop at the end." },
        ],
        sources: [
          { lesson: 10, where: "Workbook · Writing · Rewrite with a capital letter and a full stop" },
          { lesson: 7, where: "Workbook · Grammar · Capital letters and full stops" },
        ],
        pattern: "Rewrite a lower-case sentence with capital letters and a full stop.",
        criteria: [
          "2 marks per sentence (3 sentences, 6 marks).",
          "The words must be exactly the same as the given sentence (no missing or changed words).",
          "Checks: every required capital letter + the final full stop. Extra spaces are ignored.",
        ],
        partialRule: "2 marks if every check is right; 1 mark if the words are right and at least one check is right but one or more checks are missing; 0 marks if the words are changed or no check is right.",
      },
    ],
  },
  /* ------------------------------------------------------------------ Q3 */
  {
    n: 3,
    subs: [
      {
        id: "3A",
        q: 3,
        part: "A",
        kind: "match",
        stemsHeading: "Sentence beginnings",
        optionsHeading: "Sentence endings",
        instruction: "Match the beginning of each sentence with its ending. Every ending is used once.",
        stems: [
          { text: "My brother always brushes", answer: 2, marks: 2, explain: "brush ... his teeth: My brother always brushes his teeth." },
          { text: "We always go to bed", answer: 3, marks: 2, explain: "go to bed ... at nine o'clock: We always go to bed at nine o'clock." },
          { text: "Mona often helps", answer: 1, marks: 2, explain: "help ... her mother: Mona often helps her mother." },
          { text: "The pupils sometimes play", answer: 0, marks: 2, explain: "play ... football in the playground: The pupils sometimes play football in the playground." },
        ],
        options: ["football in the playground.", "her mother.", "his teeth.", "at nine o'clock."],
        sources: [{ lesson: 6, where: "Workbook · Reading · Read and match (sentence beginnings and endings)" }],
        pattern: "Match sentence beginnings with endings (daily routine and frequency words).",
        criteria: ["2 marks for each correct ending (4 items, 8 marks).", "Each ending can be used once."],
        partialRule: "Marks are given item by item (3 of 4 correct = 6 of 8).",
      },
      {
        id: "3B",
        q: 3,
        part: "B",
        kind: "order",
        instruction: "Put the words in the right order to make a sentence. Tap a word to place it; tap it again to take it back.",
        items: [
          { tiles: ["watching", "doesn't", "He", "like", "cartoons."], answer: "He doesn't like watching cartoons.", marks: 3, explain: "A negative sentence with like: He doesn't like + verb-ing." },
          { tiles: ["go", "I'd", "the", "to", "zoo.", "like", "to"], answer: "I'd like to go to the zoo.", marks: 3, explain: "A sentence with would like: I'd like to go to ... The words to and to are the same, so either one can be placed first." },
          { tiles: ["often", "bike.", "My", "rides", "his", "brother"], answer: "My brother often rides his bike.", marks: 3, explain: "The frequency word often goes before the main verb: My brother often rides his bike." },
        ],
        sources: [
          { lesson: 6, where: "Workbook · Reading · Put the words in order (frequency word before the verb)" },
          { lesson: 8, where: "Workbook · Reading · Reorder (doesn't like + -ing)" },
          { lesson: 9, where: "Workbook · Reading · Read and reorder (I'd like to go to ...)" },
        ],
        pattern: "Put the words in the correct order to write a full sentence.",
        criteria: ["3 marks per sentence (3 sentences, 9 marks).", "All tiles must be used. Capital letters and punctuation are already on the word tiles.", "Each sentence has only one correct order (the two words 'to' are identical, so either can be used first)."],
        partialRule: "3 marks for a correct sentence. 1 mark if all the words are placed and only one pair of words is in the wrong place. 0 marks otherwise.",
      },
    ],
  },
  /* ------------------------------------------------------------------ Q4 */
  {
    n: 4,
    subs: [
      {
        id: "4A",
        q: 4,
        part: "A",
        kind: "mcq",
        instruction: "Read the four words in each line. Choose the word that is different.",
        items: [
          { prompt: "brother, sister, grandfather, Science", options: ["brother", "sister", "grandfather", "Science"], answer: 3, marks: 1, explain: "Brother, sister and grandfather are family words. Science is a school subject." },
          { prompt: "ear, hand, nose, flower", options: ["ear", "hand", "nose", "flower"], answer: 3, marks: 1, explain: "Ear, hand and nose are parts of the body. A flower is not." },
          { prompt: "thirty, forty-five, Music, twenty-six", options: ["thirty", "forty-five", "Music", "twenty-six"], answer: 2, marks: 1, explain: "Thirty, forty-five and twenty-six are numbers. Music is a school subject." },
          { prompt: "library, laboratory, playground, swim", options: ["library", "laboratory", "playground", "swim"], answer: 3, marks: 1, explain: "Library, laboratory and playground are places at school. Swim is an action word." },
        ],
        sources: [{ lesson: 5, where: "Workbook · Reading · Odd one out (family, body, numbers, school places)" }],
        pattern: "Odd one out: choose the word that does not belong to the group.",
        criteria: ["1 mark for each correct choice (4 items, 4 marks).", "Only one option is different in every line."],
        partialRule: "Marks are given item by item.",
      },
      {
        id: "4B",
        q: 4,
        part: "B",
        kind: "mcq",
        instruction: "Choose the correct word or words to complete each sentence.",
        items: [
          { prompt: "He likes ___ shells.", options: ["collecting", "collect", "collects"], answer: 0, marks: 2, explain: "After like we use the -ing form: He likes collecting shells." },
          { prompt: "My mother always ___ delicious food.", options: ["cook", "cooks"], answer: 1, marks: 2, explain: "With my mother (he / she / it) the verb takes -s: She always cooks." },
          { prompt: "Do you like ___ chess?", options: ["play", "playing", "plays"], answer: 1, marks: 2, explain: "After like we use verb + -ing: Do you like playing chess?" },
          { prompt: "The film starts ___ quarter past six.", options: ["at", "in", "on"], answer: 0, marks: 2, explain: "We use at with clock times: at quarter past six." },
        ],
        sources: [
          { lesson: 10, where: "Workbook · Grammar · Choose the correct word (like + -ing, he + verb-s, at + time)" },
          { lesson: 8, where: "Grammar box · like + verb-ing" },
        ],
        pattern: "Choose the correct word or grammatical form in a sentence.",
        criteria: ["2 marks for each correct choice (4 items, 8 marks)."],
        partialRule: "Marks are given item by item.",
      },
    ],
  },
  /* ------------------------------------------------------------------ Q5 */
  {
    n: 5,
    subs: [
      {
        id: "5A",
        q: 5,
        part: "A",
        kind: "fill",
        timetable: true,
        instruction: "Look at the picture timetable. Write the school subjects in the spaces. The heart shows the favourite subject.",
        items: [
          { segments: ["On Sunday, I've got ", { accept: ["science", "music"], marks: 1, distinct: true, width: 9 }, " and ", { accept: ["science", "music"], marks: 1, distinct: true, width: 9 }, "."], explain: "The flask is Science and the music notes are Music. Either order is correct." },
          { segments: ["On Monday, we've got English and ", { accept: ["maths", "math"], marks: 1, width: 9 }, "."], explain: "The maths symbols (+ − × ÷) show Maths." },
          { segments: ["My favourite subject is ", { accept: ["art"], marks: 1, width: 9 }, "."], explain: "The palette with the heart shows Art." },
        ],
        sources: [{ lesson: 5, where: "Workbook · Writing · Write about your week (subject icons; I've got ... and ... on Sunday)" }],
        pattern: "Complete sentences with the subject shown by each picture icon.",
        criteria: ["1 mark for each blank (4 blanks, 4 marks).", "Accepted: Science and Music in either order in sentence 1 (they must be two different subjects); Maths (or Math); Art.", "Capital letters and a final full stop are ignored."],
        partialRule: "Marks are given blank by blank. A repeated subject in sentence 1 earns only one mark.",
      },
      {
        id: "5B",
        q: 5,
        part: "B",
        kind: "tf",
        image: { src: places, alt: "Four pictures: 1 a swimming pool, 2 an amusement park, 3 animal enclosures, 4 a beach" },
        instruction: "Look at the pictures and read the sentences. Choose True if the sentence matches the picture. Choose False if it does not.",
        items: [
          { prompt: "Picture 1: I'd like to go to the swimming pool.", answer: true, marks: 2, explain: "Picture 1 shows a swimming pool, so the sentence is true." },
          { prompt: "Picture 2: I'd like to go to the beach.", answer: false, marks: 2, explain: "Picture 2 shows an amusement park (rides), not a beach, so the sentence is false." },
          { prompt: "Picture 4: I'd like to go to the beach.", answer: true, marks: 2, explain: "Picture 4 shows the sea and the beach, so the sentence is true." },
        ],
        sources: [{ lesson: 9, where: "Workbook · Reading · Look, read then tick or cross (uses the Lesson 9 Workbook places picture)" }],
        pattern: "Look at the pictures, read the sentences and tick (True) or cross (False).",
        criteria: ["2 marks for each correct choice (3 items, 6 marks)."],
        partialRule: "Marks are given item by item.",
      },
    ],
  },
  /* ------------------------------------------------------------------ Q6 */
  {
    n: 6,
    subs: [
      {
        id: "6A",
        q: 6,
        part: "A",
        kind: "match",
        stemsHeading: "Clocks",
        optionsHeading: "Times",
        instruction: "Look at the four clocks. Match each clock with the correct time. Every time is used once.",
        stems: [
          { clock: { h: 11, m: 30 }, text: "Clock 1", answer: 2, marks: 2, explain: "The long hand points to 6 and the short hand is between 11 and 12: half past eleven." },
          { clock: { h: 2, m: 45 }, text: "Clock 2", answer: 0, marks: 2, explain: "The long hand points to 9 and the short hand is near 3: quarter to three." },
          { clock: { h: 6, m: 0 }, text: "Clock 3", answer: 3, marks: 2, explain: "The long hand points to 12 and the short hand to 6: six o'clock." },
          { clock: { h: 8, m: 15 }, text: "Clock 4", answer: 1, marks: 2, explain: "The long hand points to 3 and the short hand is just after 8: quarter past eight." },
        ],
        options: ["It's quarter to three.", "It's quarter past eight.", "It's half past eleven.", "It's six o'clock."],
        sources: [{ lesson: 10, where: "Workbook · Reading · Read then match the clocks" }],
        pattern: "Read the clock pictures and match each with the correct time.",
        criteria: ["2 marks for each correct match (4 clocks, 8 marks).", "Each time is used once."],
        partialRule: "Marks are given clock by clock.",
      },
      {
        id: "6B",
        q: 6,
        part: "B",
        kind: "wordbank",
        instruction: "Use the word bank to complete the sentences. Each word is used once.",
        bank: ["show", "at", "starts", "match"],
        items: [
          { before: "What time does the quiz", after: "start?", answer: "show", marks: 2, explain: "A quiz show is a TV programme: What time does the quiz show start?" },
          { before: "Cartoons start", after: "half past four.", answer: "at", marks: 2, explain: "We use at with clock times: at half past four." },
          { before: "The cooking programme", after: "at ten o'clock.", answer: "starts", marks: 2, explain: "One programme (it) takes the -s verb: The cooking programme starts." },
          { before: "We watch the football", after: "on Friday.", answer: "match", marks: 2, explain: "A football match is a game: We watch the football match." },
        ],
        sources: [{ lesson: 7, where: "Workbook · Grammar · Fill in the spaces (word bank: starts, to, match, show)" }],
        pattern: "Complete sentences using a word bank (TV programmes and times).",
        criteria: ["2 marks for each correct word (4 items, 8 marks)."],
        partialRule: "Marks are given item by item.",
      },
    ],
  },
  /* ------------------------------------------------------------------ Q7 */
  {
    n: 7,
    passage: {
      title: "TV time",
      intro: "The family is looking at today's TV programmes.",
      lines: [
        { who: "Dad", text: "What time does the football match start?" },
        { who: "Sam", text: "It starts at half past two. Let's watch it together." },
        { who: "Sara", text: "I don't like football. I prefer cartoons. They start at quarter to four." },
        { who: "Grandpa", text: "Does the quiz show start at three o'clock?" },
        { who: "Sam", text: "No, it doesn't. It starts at five o'clock." },
        { who: "Mona", text: "I love films. There is a good film tonight. It starts at quarter past six." },
        { who: "Mum", text: "The cooking programme starts at ten o'clock in the morning." },
      ],
      source: "Grade 3 · Lesson 7 · Pupil's Book · Reading · Listen and read: TV time",
    },
    subs: [
      {
        id: "7A",
        q: 7,
        part: "A",
        kind: "tf",
        instruction: "Read the passage. Choose True or False for each sentence.",
        items: [
          { prompt: "Sara likes football.", answer: false, marks: 2, explain: "Sara says: \"I don't like football. I prefer cartoons.\"" },
          { prompt: "The cartoons start at quarter to four.", answer: true, marks: 2, explain: "Sara says the cartoons start at quarter to four." },
          { prompt: "Mona loves films.", answer: true, marks: 2, explain: "Mona says: \"I love films.\"" },
          { prompt: "The quiz show starts at three o'clock.", answer: false, marks: 2, explain: "Sam says: \"No, it doesn't. It starts at five o'clock.\"" },
        ],
        sources: [
          { lesson: 7, where: "Pupil's Book · Reading passage \"TV time\" (the only passage in the exam)" },
          { lesson: 7, where: "Workbook · Listening · Listen and tick or cross (True / False format)" },
        ],
        pattern: "True or False comprehension about a reading passage.",
        criteria: ["2 marks for each correct answer (4 sentences, 8 marks)."],
        partialRule: "Marks are given sentence by sentence.",
      },
      {
        id: "7B",
        q: 7,
        part: "B",
        kind: "fill",
        instruction: "Read the passage again. Complete the sentences. Write the time in words or numbers.",
        items: [
          { segments: ["The football match starts at ", { time: { h: 2, m: 30 }, marks: 3, width: 12 }, "."], explain: "Sam says the football match starts at half past two (2:30)." },
          { segments: ["Sara prefers ", { accept: ["cartoons", "the cartoons", "cartoon"], marks: 3, width: 12 }, "."], explain: "Sara says: \"I prefer cartoons.\"" },
          { segments: ["The quiz show starts at ", { time: { h: 5, m: 0 }, marks: 3, width: 12 }, "."], explain: "Sam says the quiz show starts at five o'clock (5:00)." },
        ],
        sources: [{ lesson: 7, where: "Pupil's Book · Reading passage \"TV time\" · comprehension questions (read and answer / complete the sentence)" }],
        pattern: "Read and answer: complete sentences with information from the passage.",
        criteria: [
          "3 marks for each correct answer (3 sentences, 9 marks).",
          "Sentence 1 accepted: half past two / 2:30 / 2.30 / two thirty. Sentence 3 accepted: five o'clock / 5 o'clock / 5:00 / five.",
          "Sentence 2 accepted: cartoons / the cartoons / cartoon.",
        ],
        partialRule: "For the two time answers: 1 of 3 marks for a readable time with the right hour OR the right minutes but not both (for example 'quarter past two'). Sentence 2 has no partial mark.",
      },
    ],
  },
];

export const ALL_SUBS: Sub[] = QUESTIONS.flatMap((q) => q.subs);

export function subMarks(sub: Sub): number {
  switch (sub.kind) {
    case "fill":
      return sub.items.reduce(
        (t, it) => t + it.segments.reduce((u, s) => u + (typeof s === "string" ? 0 : s.marks), 0),
        0,
      );
    case "match":
      return sub.stems.reduce((t, s) => t + s.marks, 0);
    default:
      return (sub.items as { marks: number }[]).reduce((t, it) => t + it.marks, 0);
  }
}

export const TOTAL_MARKS = ALL_SUBS.reduce((t, s) => t + subMarks(s), 0);
export const LETTERS = ["A", "B", "C", "D", "E"];
