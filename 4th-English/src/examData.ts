/* Grade 4 English Exam — Lessons 5–10 only
   7 questions · 2 subparts each · 14 subparts · 50 items · 100 marks
   Every item = 2 marks (Q4B splits 1+1 across two blanks).
   Reading passage: authentic Workbook text from Lesson 8 (Jenny's town).
*/

export type SubpartKind =
  | "choose-form" // MCQ inline, A/B/C
  | "wordbank"
  | "map-mcq" // MCQ linked to map
  | "ordering"
  | "matching"
  | "fill" // single input per item
  | "fill-double" // two inputs per item (be + verb-ing)
  | "reading-mcq"
  | "truefalse"
  | "mini-mcq"; // MCQ with mini diagrams

export interface MCQOption {
  label: string;
  text: string;
}

export interface ChooseFormItem {
  id: string;
  lead: string; // text before blank
  tail: string; // text after blank
  options: MCQOption[];
  answer: string; // label e.g. "A"
  answerText: string;
  explanation: string;
}

export interface WordBankSentence {
  id: string;
  before: string;
  after: string;
  answer: string;
  explanation: string;
}

export interface MapMCQItem {
  id: string;
  prompt: string;
  options: MCQOption[];
  answer: string;
  explanation: string;
}

export interface OrderingSentence {
  id: string;
  shuffled: string[];
  correct: string[];
  correctSentence: string;
  explanation: string;
}

export interface MatchingPair {
  id: string;
  left: string;
  answer: string; // exact right text
  explanation: string;
}

export interface FillItem {
  id: string;
  before: string;
  after: string;
  hint?: string;
  answer: string;
  alternatives: string[];
  explanation: string;
}

export interface FillDoubleItem {
  id: string;
  before: string;
  middle: string;
  after: string;
  hint: string;
  answerBe: string;
  answerVerb: string;
  explanation: string;
}

export interface ReadingMCQItem {
  id: string;
  prompt: string;
  options: MCQOption[];
  answer: string;
  explanation: string;
}

export interface TFItem {
  id: string;
  prompt: string;
  answer: boolean;
  explanation: string;
}

export interface SubpartBase {
  id: string; // e.g. "1A"
  questionId: number;
  part: "A" | "B";
  kind: SubpartKind;
  instruction: string;
  marks: number;
  lesson: string; // teacher only
  workbookPattern: string; // teacher only
  markingNote: string; // teacher only
}

export interface SubpartChooseForm extends SubpartBase {
  kind: "choose-form";
  items: ChooseFormItem[];
}
export interface SubpartWordBank extends SubpartBase {
  kind: "wordbank";
  bank: string[];
  sentences: WordBankSentence[];
}
export interface SubpartMapMCQ extends SubpartBase {
  kind: "map-mcq";
  mapId: "street9";
  items: MapMCQItem[];
}
export interface SubpartOrdering extends SubpartBase {
  kind: "ordering";
  items: OrderingSentence[];
}
export interface SubpartMatching extends SubpartBase {
  kind: "matching";
  leftIntro: string;
  pairs: MatchingPair[];
  rightPool: string[];
}
export interface SubpartFill extends SubpartBase {
  kind: "fill";
  items: FillItem[];
}
export interface SubpartFillDouble extends SubpartBase {
  kind: "fill-double";
  items: FillDoubleItem[];
}
export interface SubpartReadingMCQ extends SubpartBase {
  kind: "reading-mcq";
  items: ReadingMCQItem[];
}
export interface SubpartTF extends SubpartBase {
  kind: "truefalse";
  items: TFItem[];
}
export interface SubpartMiniMCQ extends SubpartBase {
  kind: "mini-mcq";
  items: MapMCQItem[];
}

export type Subpart =
  | SubpartChooseForm
  | SubpartWordBank
  | SubpartMapMCQ
  | SubpartOrdering
  | SubpartMatching
  | SubpartFill
  | SubpartFillDouble
  | SubpartReadingMCQ
  | SubpartTF
  | SubpartMiniMCQ;

export interface ExamQuestion {
  id: number; // 1..7 display order (mixed, not lesson order)
  icon: string; // lucide key used by UI
  theme: string; // short neutral theme for decoration (not revealing skill in title; used subtly)
  subparts: [Subpart, Subpart];
}

export const READING_PASSAGE = `Jenny lives in a small town by the sea, in the south of Britain. Her school is next to her house. The town is usually very crowded in the evening, but she likes walking around the city every morning and seeing its old buildings. Her favorite building is the museum in the north; she goes there to see old things from the past. The cinema is between the museum and the post office. The market is in the east, where people buy food and presents. There is a park where people walk and relax, and the library is behind the park. Jenny goes to the library to read about the history of the city. She likes her calm town and its friendly people.`;

export const READING_SOURCE =
  "Lesson 8 · Unit 8 Places in My Town · Workbook Reading: Jenny's town — check your understanding (authentic passage, wording preserved)";

export const EXAM_QUESTIONS: ExamQuestion[] = [
  {
    id: 1,
    icon: "camera",
    theme: "Free-time stories",
    subparts: [
      {
        id: "1A",
        questionId: 1,
        part: "A",
        kind: "choose-form",
        instruction: "Choose the correct answer.",
        marks: 8,
        lesson: "Lesson 7 · Unit 7 Hobbies and Interests",
        workbookPattern:
          "Workbook Grammar · Choose the correct form (present simple agreement + like/love + -ing). Fresh sentences with the same grammar: I + base verb, he/she + verb-s, like/love + -ing.",
        markingNote:
          "4 items × 2 marks = 8. Each item: 2 marks if the correct letter is chosen, else 0. No partial credit within an item.",
        items: [
          {
            id: "1A-1",
            lead: "I usually",
            tail: "books in the library.",
            options: [
              { label: "A", text: "read" },
              { label: "B", text: "reads" },
              { label: "C", text: "reading" },
            ],
            answer: "A",
            answerText: "read",
            explanation:
              "With I, use the base verb: I usually read books. Reads is for he/she, and reading cannot follow usually alone.",
          },
          {
            id: "1A-2",
            lead: "Sami loves",
            tail: "football at the weekend.",
            options: [
              { label: "A", text: "play" },
              { label: "B", text: "playing" },
              { label: "C", text: "plays" },
            ],
            answer: "B",
            answerText: "playing",
            explanation:
              "After loves, use an -ing hobby word: loves playing. Play and plays do not follow loves in this pattern.",
          },
          {
            id: "1A-3",
            lead: "My mother sometimes",
            tail: "dinner for us.",
            options: [
              { label: "A", text: "cook" },
              { label: "B", text: "cooks" },
              { label: "C", text: "cooking" },
            ],
            answer: "B",
            answerText: "cooks",
            explanation:
              "My mother means she, so add -s: sometimes cooks. Cook is for I/you/they, and cooking needs am/is/are.",
          },
          {
            id: "1A-4",
            lead: "Rami often",
            tail: "photos of nature.",
            options: [
              { label: "A", text: "take" },
              { label: "B", text: "takes" },
              { label: "C", text: "taking" },
            ],
            answer: "B",
            answerText: "takes",
            explanation:
              "Rami means he, so add -s: often takes. Take is for I/you/they, and taking needs am/is/are.",
          },
        ],
      },
      {
        id: "1B",
        questionId: 1,
        part: "B",
        kind: "wordbank",
        instruction: "Complete the sentences. Use the words in the box.",
        marks: 6,
        lesson: "Lesson 7 · Unit 7 Hobbies and Interests",
        workbookPattern:
          "Workbook Reading · Complete Rami's sentences (word-bank completion, each word used once). Fresh hobby sentences using camera, reading, piano; chess is the extra word.",
        markingNote:
          "3 sentences × 2 marks = 6. Each sentence: 2 marks for the exact word (case and spaces ignored), else 0. Extra word chess must stay unused.",
        bank: ["piano", "reading", "chess", "camera"],
        sentences: [
          {
            id: "1B-1",
            before: "Sally likes",
            after: "adventure books in the evening.",
            answer: "reading",
            explanation:
              "Sally likes reading adventure books. Only reading fits books; camera, piano and chess do not fit.",
          },
          {
            id: "1B-2",
            before: "Rami has a new",
            after: "to take photos of nature.",
            answer: "camera",
            explanation:
              "Rami has a new camera to take photos. A camera is the tool for taking photos.",
          },
          {
            id: "1B-3",
            before: "My sister loves playing the",
            after: "after school.",
            answer: "piano",
            explanation:
              "We say playing the piano (with the). We say playing chess (no the), so piano is the only word that fits playing the ___.",
          },
        ],
      },
    ],
  },
  {
    id: 2,
    icon: "map",
    theme: "Town explorer",
    subparts: [
      {
        id: "2A",
        questionId: 2,
        part: "A",
        kind: "map-mcq",
        mapId: "street9",
        instruction: "Look at the map. Choose the correct answer.",
        marks: 6,
        lesson: "Lesson 9 · Unit 9 Giving Directions (with Lesson 8 place words)",
        workbookPattern:
          "Workbook Speaking · Read and match the questions + Grammar · Write the names of the buildings (map reading with next to / opposite). Fresh location questions on the Lesson 9 street-map layout.",
        markingNote:
          "3 items × 2 marks = 6. Each item: 2 marks for the correct letter, else 0.",
        items: [
          {
            id: "2A-1",
            prompt: "Where is the bakery?",
            options: [
              { label: "A", text: "Behind the park" },
              { label: "B", text: "Next to the library" },
              { label: "C", text: "Between the school and the cinema" },
              { label: "D", text: "Next to the museum" },
            ],
            answer: "B",
            explanation:
              "On the map the bakery is beside the library in the same block, so it is next to the library.",
          },
          {
            id: "2A-2",
            prompt: "Where is the school?",
            options: [
              { label: "A", text: "Next to the bakery" },
              { label: "B", text: "Behind the cinema" },
              { label: "C", text: "Next to the museum" },
              { label: "D", text: "Between the park and the library" },
            ],
            answer: "C",
            explanation:
              "On the map the school is beside the museum in the top-left block, so it is next to the museum.",
          },
          {
            id: "2A-3",
            prompt: "Where is the cinema?",
            options: [
              { label: "A", text: "Next to the museum" },
              { label: "B", text: "Between the library and the bakery" },
              { label: "C", text: "Behind the school" },
              { label: "D", text: "Opposite the park" },
            ],
            answer: "D",
            explanation:
              "The cinema is across Main Street from the park, so it is opposite the park.",
          },
        ],
      },
      {
        id: "2B",
        questionId: 2,
        part: "B",
        kind: "ordering",
        instruction: "Put the words in the correct order.",
        marks: 8,
        lesson: "Lesson 9 · Unit 9 Giving Directions",
        workbookPattern:
          "Workbook Grammar · Reorder the sentences (imperatives for directions). Fresh direction sentences: Go straight on, Turn left, Go past the park, It is on the right.",
        markingNote:
          "4 sentences × 2 marks = 8. Each sentence: 2 marks for the perfect order, 1 mark if all words are used and the first word is correct but the order is not perfect, else 0.",
        items: [
          {
            id: "2B-1",
            shuffled: ["straight", "Go", "on."],
            correct: ["Go", "straight", "on."],
            correctSentence: "Go straight on.",
            explanation: "The direction order is: Go + straight + on.",
          },
          {
            id: "2B-2",
            shuffled: ["left.", "Turn"],
            correct: ["Turn", "left."],
            correctSentence: "Turn left.",
            explanation: "Start with the verb: Turn + left.",
          },
          {
            id: "2B-3",
            shuffled: ["the", "Go", "park.", "past"],
            correct: ["Go", "past", "the", "park."],
            correctSentence: "Go past the park.",
            explanation: "The order is: Go + past + the + park.",
          },
          {
            id: "2B-4",
            shuffled: ["the", "right.", "It's", "on"],
            correct: ["It's", "on", "the", "right."],
            correctSentence: "It's on the right.",
            explanation: "The place order is: It's + on + the + right.",
          },
        ],
      },
    ],
  },
  {
    id: 3,
    icon: "book",
    theme: "School days",
    subparts: [
      {
        id: "3A",
        questionId: 3,
        part: "A",
        kind: "matching",
        instruction: "Read and match.",
        marks: 8,
        lesson: "Lesson 5 · Unit 5 School Subjects",
        workbookPattern:
          "Workbook Vocabulary · Look and write the subject (identify the subject from a clue) + Pupil's Book Listening · Number the school subjects. Fresh clue-to-subject matching: books/words → English, songs/instruments → music, pictures/paint → art, maps/countries → geography.",
        markingNote:
          "4 pairs × 2 marks = 8. Each pair: 2 marks for the correct subject, else 0. Each subject is used once.",
        leftIntro: "Match each sentence to the correct school subject.",
        pairs: [
          {
            id: "3A-1",
            left: "We read books and learn new words.",
            answer: "English",
            explanation: "Reading books and learning new words happens in English.",
          },
          {
            id: "3A-2",
            left: "We sing songs and play instruments.",
            answer: "music",
            explanation: "Singing songs and playing instruments happens in music.",
          },
          {
            id: "3A-3",
            left: "We draw pictures and paint.",
            answer: "art",
            explanation: "Drawing pictures and painting happens in art.",
          },
          {
            id: "3A-4",
            left: "We learn about maps and countries.",
            answer: "geography",
            explanation: "Learning about maps and countries happens in geography.",
          },
        ],
        rightPool: ["music", "geography", "art", "English"],
      },
      {
        id: "3B",
        questionId: 3,
        part: "B",
        kind: "ordering",
        instruction: "Put the words in the correct order.",
        marks: 6,
        lesson: "Lesson 5 · Unit 5 School Subjects",
        workbookPattern:
          "Workbook Grammar · Reorder the sentences (be + adjective, good at). Fresh subject sentences: Maths isn't difficult, I am good at art, Science is interesting.",
        markingNote:
          "3 sentences × 2 marks = 6. Each sentence: 2 marks for the perfect order, 1 mark if all words are used and the first word is correct but the order is not perfect, else 0.",
        items: [
          {
            id: "3B-1",
            shuffled: ["difficult.", "Maths", "isn't"],
            correct: ["Maths", "isn't", "difficult."],
            correctSentence: "Maths isn't difficult.",
            explanation: "The order is: Maths + isn't + difficult.",
          },
          {
            id: "3B-2",
            shuffled: ["at", "I", "art.", "good", "am"],
            correct: ["I", "am", "good", "at", "art."],
            correctSentence: "I am good at art.",
            explanation: "The frame is: I + am + good + at + art.",
          },
          {
            id: "3B-3",
            shuffled: ["is", "interesting.", "Science"],
            correct: ["Science", "is", "interesting."],
            correctSentence: "Science is interesting.",
            explanation: "The order is: Science + is + interesting.",
          },
        ],
      },
    ],
  },
  {
    id: 4,
    icon: "monitor",
    theme: "At home now",
    subparts: [
      {
        id: "4A",
        questionId: 4,
        part: "A",
        kind: "fill",
        instruction: "Add -ing to each verb. Write the new word.",
        marks: 8,
        lesson: "Lesson 10 · Unit 10 My Computer",
        workbookPattern:
          "Workbook Grammar · Add -ing (spelling rules: add -ing, drop silent e, double the last letter). Fresh verbs from the computer and home texts: surf, cook, write, chat.",
        markingNote:
          "4 verbs × 2 marks = 8. Each verb: 2 marks for the exact -ing form (capitals and spaces ignored), else 0.",
        items: [
          {
            id: "4A-1",
            before: "surf →",
            after: "",
            answer: "surfing",
            alternatives: ["surfing"],
            explanation: "Add -ing: surf → surfing.",
          },
          {
            id: "4A-2",
            before: "cook →",
            after: "",
            answer: "cooking",
            alternatives: ["cooking"],
            explanation: "Add -ing: cook → cooking.",
          },
          {
            id: "4A-3",
            before: "write →",
            after: "",
            answer: "writing",
            alternatives: ["writing"],
            explanation: "Drop the silent e, then add -ing: write → writing.",
          },
          {
            id: "4A-4",
            before: "chat →",
            after: "",
            answer: "chatting",
            alternatives: ["chatting"],
            explanation: "Double the t, then add -ing: chat → chatting.",
          },
        ],
      },
      {
        id: "4B",
        questionId: 4,
        part: "B",
        kind: "fill-double",
        instruction: "Complete the sentences. Use am, is or are and the -ing verb.",
        marks: 6,
        lesson: "Lesson 10 · Unit 10 My Computer",
        workbookPattern:
          "Workbook Grammar · Complete the sentences (present continuous am/is/are + verb-ing) + Speaking · Ask and answer (taking a shower, sitting in the garden, sending an email). Fresh home sentences with verb hints.",
        markingNote:
          "3 sentences × 2 marks = 6. Each sentence: 1 mark for the correct be verb (am/is/are) + 1 mark for the correct -ing verb. Capitals and spaces ignored.",
        items: [
          {
            id: "4B-1",
            before: "They",
            middle: "in the garden now.",
            after: "",
            hint: "sit",
            answerBe: "are",
            answerVerb: "sitting",
            explanation: "They + are + sitting. Sit doubles the t: sitting.",
          },
          {
            id: "4B-2",
            before: "I",
            middle: "an email now.",
            after: "",
            hint: "send",
            answerBe: "am",
            answerVerb: "sending",
            explanation: "I + am + sending. Send + -ing = sending.",
          },
          {
            id: "4B-3",
            before: "He",
            middle: "a shower now.",
            after: "",
            hint: "take",
            answerBe: "is",
            answerVerb: "taking",
            explanation: "He + is + taking. Take drops the e: taking.",
          },
        ],
      },
    ],
  },
  {
    id: 5,
    icon: "compass",
    theme: "Reading island",
    subparts: [
      {
        id: "5A",
        questionId: 5,
        part: "A",
        kind: "reading-mcq",
        instruction: "Read the passage. Choose the correct answer.",
        marks: 8,
        lesson: "Lesson 8 · Unit 8 Places in My Town",
        workbookPattern:
          "Workbook Reading · Jenny's town: check your understanding (Read and choose the correct answer). Fresh questions on the same authentic passage: town place, morning habit, museum reason, cinema place.",
        markingNote:
          "4 questions × 2 marks = 8. Each question: 2 marks for the correct letter, else 0.",
        items: [
          {
            id: "5A-1",
            prompt: "Where is Jenny's town?",
            options: [
              { label: "A", text: "In the north of Britain" },
              { label: "B", text: "In the south of Britain" },
              { label: "C", text: "In the east of Britain" },
              { label: "D", text: "In the west of Britain" },
            ],
            answer: "B",
            explanation:
              "The passage says: Jenny lives in a small town by the sea, in the south of Britain.",
          },
          {
            id: "5A-2",
            prompt: "What does Jenny like doing every morning?",
            options: [
              { label: "A", text: "Swimming in the sea" },
              { label: "B", text: "Cleaning the house" },
              { label: "C", text: "Walking around the city" },
              { label: "D", text: "Reading in the library" },
            ],
            answer: "C",
            explanation:
              "The passage says: she likes walking around the city every morning.",
          },
          {
            id: "5A-3",
            prompt: "Why does Jenny go to the museum?",
            options: [
              { label: "A", text: "To read books" },
              { label: "B", text: "To buy food and presents" },
              { label: "C", text: "To walk and relax" },
              { label: "D", text: "To see old things from the past" },
            ],
            answer: "D",
            explanation:
              "The passage says: she goes there to see old things from the past.",
          },
          {
            id: "5A-4",
            prompt: "Where is the cinema?",
            options: [
              { label: "A", text: "Next to her house" },
              { label: "B", text: "Behind the park" },
              { label: "C", text: "Between the museum and the post office" },
              { label: "D", text: "In the east of the town" },
            ],
            answer: "C",
            explanation:
              "The passage says: The cinema is between the museum and the post office.",
          },
        ],
      },
      {
        id: "5B",
        questionId: 5,
        part: "B",
        kind: "truefalse",
        instruction: "Read the passage again. Choose True or False.",
        marks: 8,
        lesson: "Lesson 8 · Unit 8 Places in My Town",
        workbookPattern:
          "Workbook Reading · Jenny's town: check your understanding (True or False). Fresh statements on the same authentic passage: school place, crowded time, library place, library reason.",
        markingNote:
          "4 statements × 2 marks = 8. Each statement: 2 marks for the correct choice, else 0.",
        items: [
          {
            id: "5B-1",
            prompt: "Jenny's school is next to her house.",
            answer: true,
            explanation: "True. The passage says: Her school is next to her house.",
          },
          {
            id: "5B-2",
            prompt: "The town is usually very crowded in the morning.",
            answer: false,
            explanation:
              "False. The passage says the town is usually very crowded in the evening, not in the morning.",
          },
          {
            id: "5B-3",
            prompt: "The library is behind the park.",
            answer: true,
            explanation: "True. The passage says: the library is behind the park.",
          },
          {
            id: "5B-4",
            prompt: "Jenny goes to the library to buy presents.",
            answer: false,
            explanation:
              "False. Jenny goes to the library to read about the history of the city. People buy presents at the market.",
          },
        ],
      },
    ],
  },
  {
    id: 6,
    icon: "home",
    theme: "Sweet home",
    subparts: [
      {
        id: "6A",
        questionId: 6,
        part: "A",
        kind: "choose-form",
        instruction: "Choose the correct answer.",
        marks: 8,
        lesson: "Lesson 6 · Unit 6 Where I Live",
        workbookPattern:
          "Workbook Grammar · Fill in the place word (in, on, by). Fresh home sentences: in a city, on a farm, by the river, in a village.",
        markingNote:
          "4 items × 2 marks = 8. Each item: 2 marks for the correct word, else 0.",
        items: [
          {
            id: "6A-1",
            lead: "My aunt lives",
            tail: "a big city.",
            options: [
              { label: "A", text: "in" },
              { label: "B", text: "on" },
              { label: "C", text: "by" },
            ],
            answer: "A",
            answerText: "in",
            explanation: "Use in for a city: lives in a big city.",
          },
          {
            id: "6A-2",
            lead: "Jad lives",
            tail: "a farm.",
            options: [
              { label: "A", text: "in" },
              { label: "B", text: "on" },
              { label: "C", text: "by" },
            ],
            answer: "B",
            answerText: "on",
            explanation: "Use on for a farm: lives on a farm.",
          },
          {
            id: "6A-3",
            lead: "Our house is",
            tail: "the river.",
            options: [
              { label: "A", text: "in" },
              { label: "B", text: "on" },
              { label: "C", text: "by" },
            ],
            answer: "C",
            answerText: "by",
            explanation: "Use by to mean near: is by the river.",
          },
          {
            id: "6A-4",
            lead: "They live",
            tail: "a small village.",
            options: [
              { label: "A", text: "in" },
              { label: "B", text: "on" },
              { label: "C", text: "by" },
            ],
            answer: "A",
            answerText: "in",
            explanation: "Use in for a village: live in a small village.",
          },
        ],
      },
      {
        id: "6B",
        questionId: 6,
        part: "B",
        kind: "wordbank",
        instruction: "Complete the sentences. Use the words in the box.",
        marks: 6,
        lesson: "Lesson 6 · Unit 6 Where I Live",
        workbookPattern:
          "Workbook Listening · Listen and write the place word (town, country, city, village). Adapted to reading with meaning clues: big city with streets and shops, small village with few houses, country with farms and fields.",
        markingNote:
          "3 sentences × 2 marks = 6. Each sentence: 2 marks for the exact word (case and spaces ignored), else 0. Each word is used once.",
        bank: ["village", "country", "city"],
        sentences: [
          {
            id: "6B-1",
            before: "I live in a big",
            after: ". There are many streets and shops.",
            answer: "city",
            explanation: "A big place with many streets and shops is a city.",
          },
          {
            id: "6B-2",
            before: "They live in a small",
            after: ". There are only a few houses.",
            answer: "village",
            explanation: "A small place with only a few houses is a village.",
          },
          {
            id: "6B-3",
            before: "My grandparents live in the",
            after: ". There are farms and green fields.",
            answer: "country",
            explanation:
              "A place with farms and green fields is the country. We say in the country.",
          },
        ],
      },
    ],
  },
  {
    id: 7,
    icon: "landmark",
    theme: "Places in town",
    subparts: [
      {
        id: "7A",
        questionId: 7,
        part: "A",
        kind: "matching",
        instruction: "Read and match.",
        marks: 8,
        lesson: "Lesson 8 · Unit 8 Places in My Town",
        workbookPattern:
          "Workbook Vocabulary · Match a place and its purpose (go to a place to do something). Fresh set: library → borrow books, bakery → buy bread, museum → see old things, park → walk and relax.",
        markingNote:
          "4 pairs × 2 marks = 8. Each pair: 2 marks for the correct ending, else 0. Each ending is used once.",
        leftIntro: "Match each beginning to the correct ending.",
        pairs: [
          {
            id: "7A-1",
            left: "We go to the library …",
            answer: "… to borrow books.",
            explanation: "We go to the library to borrow books.",
          },
          {
            id: "7A-2",
            left: "We go to the bakery …",
            answer: "… to buy some bread.",
            explanation: "We go to the bakery to buy some bread.",
          },
          {
            id: "7A-3",
            left: "We visit the museum …",
            answer: "… to see old things.",
            explanation: "We visit the museum to see old things.",
          },
          {
            id: "7A-4",
            left: "We go to the park …",
            answer: "… to walk and relax.",
            explanation: "We go to the park to walk and relax.",
          },
        ],
        rightPool: [
          "… to buy some bread.",
          "… to walk and relax.",
          "… to borrow books.",
          "… to see old things.",
        ],
      },
      {
        id: "7B",
        questionId: 7,
        part: "B",
        kind: "mini-mcq",
        instruction: "Look at the pictures. Choose the correct answer.",
        marks: 6,
        lesson: "Lesson 8 · Unit 8 Places in My Town",
        workbookPattern:
          "Workbook Speaking · Ask about a place on the map (opposite, next to, in front of, behind, between) + Grammar · Describe the town map. Fresh picture sentences: between, behind, next to.",
        markingNote:
          "3 items × 2 marks = 6. Each item: 2 marks for the correct word, else 0.",
        items: [
          {
            id: "7B-1",
            prompt: "The cinema is ___ the museum and the post office.",
            options: [
              { label: "A", text: "between" },
              { label: "B", text: "behind" },
              { label: "C", text: "next to" },
            ],
            answer: "A",
            explanation:
              "The cinema is in the middle, with the museum on one side and the post office on the other, so it is between them.",
          },
          {
            id: "7B-2",
            prompt: "The library is ___ the park.",
            options: [
              { label: "A", text: "between" },
              { label: "B", text: "behind" },
              { label: "C", text: "next to" },
            ],
            answer: "B",
            explanation: "The library is at the back of the park, so it is behind the park.",
          },
          {
            id: "7B-3",
            prompt: "The school is ___ the house.",
            options: [
              { label: "A", text: "opposite" },
              { label: "B", text: "between" },
              { label: "C", text: "next to" },
            ],
            answer: "C",
            explanation: "The school is beside the house, so it is next to the house.",
          },
        ],
      },
    ],
  },
];

export const TOTAL_MARKS = 100;
export const TOTAL_SUBPARTS = 14;
export const TOTAL_QUESTIONS = 7;

export function getSubpart(id: string): Subpart | undefined {
  for (const q of EXAM_QUESTIONS) {
    for (const s of q.subparts) {
      if (s.id === id) return s;
    }
  }
  return undefined;
}

export function allSubparts(): Subpart[] {
  return EXAM_QUESTIONS.flatMap((q) => q.subparts);
}
