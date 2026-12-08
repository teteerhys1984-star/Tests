import journeyImg from "../assets/journey.jpg";

/* ============================================================================
   EXAMINATION DATA
   ----------------------------------------------------------------------------
   Internal source classification (teacher-only, never rendered to students):
     curriculum    → Grade 8 English Curriculum repository
     english_course→ English Course repository
   ========================================================================== */

export type Source = "curriculum" | "english_course";
export type Difficulty = "Easy" | "Medium" | "Challenging";

export interface SubPart {
  id: string;
  kind: "mc" | "text";
  /** Student-facing stem. English, LTR. */
  prompt: string;
  /** Multiple-choice options (labels A-D are generated). */
  options?: string[];
  /** mc → correct option index. text → canonical accepted answer (first entry). */
  answer: number | string;
  /** Extra accepted spellings/variants for text answers. */
  accepted?: string[];
  /** Arabic prompt label (RTL, isolated) — vocabulary items only. */
  ar?: string;
  placeholder?: string;
  marks: number;
  explanation: string;
}

export interface Coverage {
  repository: "Grade 8 English Curriculum" | "English Course";
  repoUrl: string;
  lessons: string[];
  topics: string[];
}

export interface Question {
  id: string;
  source: Source;
  kind: "standard" | "vocab" | "reading";
  instruction: string;
  difficulty: Difficulty;
  passage?: { title: string; paragraphs: string[]; image?: string };
  subparts: SubPart[];
  marks: number;
  coverage: Coverage;
}

const CURR = "https://github.com/jakm92331-debug/English-Curriculum-SY";
const COURSE = "https://github.com/johntaylorjt8870-cell/English-Course";

/* ------------------------------------------------------------------ */
/*  SOURCE A — Grade 8 English Curriculum (7 questions)               */
/* ------------------------------------------------------------------ */

const C_TENSE: Question = {
  id: "c-tense",
  source: "curriculum",
  kind: "standard",
  instruction: "Choose the correct answer for each sentence.",
  difficulty: "Easy",
  subparts: [
    {
      id: "c-tense-1",
      kind: "mc",
      prompt: "She is very good at English. She ______ English very well.",
      options: ["understand", "is understanding", "will understand", "understands"],
      answer: 3,
      marks: 1,
      explanation:
        "A fact that is always true takes the present simple, and he/she/it takes -s: “She understands English very well.”",
    },
    {
      id: "c-tense-2",
      kind: "mc",
      prompt: "Mom ______ dinner now.",
      options: ["makes", "made", "is making", "will make"],
      answer: 2,
      marks: 1,
      explanation:
        "“Now” marks an action happening at the moment of speaking → present progressive: am/is/are + verb-ing.",
    },
    {
      id: "c-tense-3",
      kind: "mc",
      prompt: "They ______ the National Museum next week.",
      options: ["visit", "will visit", "visited", "visits"],
      answer: 1,
      marks: 1,
      explanation:
        "“Will + base verb” is used for predictions and future facts announced with a future time reference such as next week.",
    },
    {
      id: "c-tense-4",
      kind: "mc",
      prompt: "He ______ his vacation in Lattakia next summer.",
      options: ["is going to spend", "spends", "spent", "was spending"],
      answer: 0,
      marks: 1,
      explanation:
        "A plan decided before the moment of speaking, with a future time (next summer) → be going to: am/is/are + going to + base verb.",
    },
  ],
  marks: 4,
  coverage: {
    repository: "Grade 8 English Curriculum",
    repoUrl: CURR,
    lessons: ["Lesson 1 · Unit 1: Future Plans"],
    topics: ["Present Simple", "Present Progressive", "Future with will", "Future with be going to"],
  },
};

const C_VOCAB: Question = {
  id: "c-vocab",
  source: "curriculum",
  kind: "vocab",
  instruction:
    "Translate each Arabic word or expression into English. Write the English word or phrase only — no full sentence is needed.",
  difficulty: "Medium",
  subparts: [
    {
      id: "c-vocab-1",
      kind: "text",
      ar: "يعتمد على",
      prompt: "Type the English equivalent.",
      answer: "to rely on",
      accepted: ["to rely on", "rely on", "to rely upon", "rely upon"],
      placeholder: "English word / phrase",
      marks: 2,
      explanation: "to rely on = to depend on (يعتمد على).",
    },
    {
      id: "c-vocab-2",
      kind: "text",
      ar: "مرن",
      prompt: "Type the English equivalent.",
      answer: "flexible",
      accepted: ["flexible"],
      placeholder: "English word / phrase",
      marks: 2,
      explanation: "flexible = able to change or suit new situations (مرن).",
    },
    {
      id: "c-vocab-3",
      kind: "text",
      ar: "مفهوم",
      prompt: "Type the English equivalent.",
      answer: "concept",
      accepted: ["concept"],
      placeholder: "English word / phrase",
      marks: 2,
      explanation: "concept = idea or plan (مفهوم / فكرة).",
    },
    {
      id: "c-vocab-4",
      kind: "text",
      ar: "تقدير الذات",
      prompt: "Type the English equivalent.",
      answer: "self-esteem",
      accepted: ["self-esteem", "self esteem", "selfesteem"],
      placeholder: "English word / phrase",
      marks: 2,
      explanation:
        "self-esteem = the feeling of being happy with your own character and abilities (تقدير الذات).",
    },
    {
      id: "c-vocab-5",
      kind: "text",
      ar: "يتغلّب على",
      prompt: "Type the English equivalent.",
      answer: "to overcome",
      accepted: ["to overcome", "overcome"],
      placeholder: "English word / phrase",
      marks: 2,
      explanation: "to overcome a difficulty = to deal with it successfully (يتغلّب على).",
    },
    {
      id: "c-vocab-6",
      kind: "text",
      ar: "تذكار",
      prompt: "Type the English equivalent.",
      answer: "souvenir",
      accepted: ["souvenir", "souvenirs"],
      placeholder: "English word / phrase",
      marks: 2,
      explanation: "souvenir = something you buy to remind yourself of a place (تذكار).",
    },
    {
      id: "c-vocab-7",
      kind: "text",
      ar: "قارة",
      prompt: "Type the English equivalent.",
      answer: "continent",
      accepted: ["continent"],
      placeholder: "English word / phrase",
      marks: 2,
      explanation: "continent = one of the great land masses of the Earth (قارة).",
    },
  ],
  marks: 14,
  coverage: {
    repository: "Grade 8 English Curriculum",
    repoUrl: CURR,
    lessons: ["Lesson 1 · Unit 1: Future Plans", "Lesson 2 · Unit 2: A Challenge", "Lesson 3 · Unit 3: Journeys Around the World"],
    topics: ["Vocabulary and Grammar word lists — Lessons 1, 2 and 3"],
  },
};

const C_READING: Question = {
  id: "c-reading",
  source: "curriculum",
  kind: "reading",
  instruction: "Read the passage carefully, then answer the questions below.",
  difficulty: "Medium",
  passage: {
    title: "My Amazing Journey",
    image: journeyImg,
    paragraphs: [
      "People need to interact and communicate with others. Travel is a means of amusement and enjoyment that allows interaction among people.",
      "I would like to share with you a journey to Spain accompanied by my family. The tourist company had done an amazing job. It organized the trip and confirmed the dates and places that we were going to visit in Spain. Our flight tickets showed that we needed two hours to reach our destination, which is about 800 kilometers.",
      "Upon arrival, a bus was waiting to drive us to the hotel. We enjoyed the beautiful views and lots of amazing things on our way to the hotel. We passed through a mountainous area with many high volcanic mountains. After checking in our rooms, we headed to a small restaurant which served delicious traditional food. The view from the restaurant was great.",
      "During the three-day trip, we visited various ancient sites and old markets and we bought nice souvenirs for our friends. Besides, we met people from different nationalities and we learnt about various traditions and cultures. That amazing trip has increased our knowledge about the world. At the end of the trip, we thanked the trip supervisor and the tourism company for their great efforts.",
    ],
  },
  subparts: [
    {
      id: "c-reading-1",
      kind: "mc",
      prompt: "What is the main idea of the passage?",
      options: [
        "A family journey to Spain and what the writer experienced there.",
        "How to book a cheap flight online.",
        "The history of ancient markets in Spain.",
        "Why travelling by bus can be dangerous.",
      ],
      answer: 0,
      marks: 2,
      explanation:
        "The passage reports one writer's journey to Spain with his family — the organisation, the hotel, the restaurant and the places visited.",
    },
    {
      id: "c-reading-2",
      kind: "mc",
      prompt: "How long did the trip last?",
      options: ["Two hours", "Three days", "Eight hundred kilometres", "Three weeks"],
      answer: 1,
      marks: 2,
      explanation: "Paragraph 4 begins: “During the three-day trip …”, so the journey lasted three days.",
    },
    {
      id: "c-reading-3",
      kind: "mc",
      prompt: "What kind of food did the restaurant serve?",
      options: ["Fast food", "Seafood only", "Delicious traditional food", "Packed lunches"],
      answer: 2,
      marks: 2,
      explanation:
        "Paragraph 3: “… we headed to a small restaurant which served delicious traditional food.”",
    },
    {
      id: "c-reading-4",
      kind: "text",
      prompt: "Complete the sentence with one word from the passage: “The tourist company had done an ______ job.”",
      answer: "amazing",
      accepted: ["amazing"],
      placeholder: "One word from the passage",
      marks: 2,
      explanation:
        "Paragraph 2: “The tourist company had done an amazing job.” The word in context means very good / remarkable.",
    },
    {
      id: "c-reading-5",
      kind: "mc",
      prompt: "In “we headed to a small restaurant”, the word “we” refers to ______.",
      options: [
        "the writer and his family",
        "the tourist company and the guide",
        "the driver and the passengers",
        "the writer and his friends",
      ],
      answer: 0,
      marks: 2,
      explanation:
        "Paragraph 2 says the writer travelled “accompanied by my family”, so every “we” in the passage refers to the writer and his family.",
    },
    {
      id: "c-reading-6",
      kind: "text",
      prompt: "How many kilometres was the destination? Write the number in digits.",
      answer: "800",
      accepted: ["800", "eight hundred", "800 km", "800 kilometres", "800 kilometers"],
      placeholder: "e.g. 500",
      marks: 1,
      explanation:
        "Paragraph 2: “… two hours to reach our destination, which is about 800 kilometers.”",
    },
  ],
  marks: 11,
  coverage: {
    repository: "Grade 8 English Curriculum",
    repoUrl: CURR,
    lessons: ["Lesson 3 · Unit 3: Journeys Around the World"],
    topics: ["Reading comprehension: main idea, detail retrieval, vocabulary in context, reference"],
  },
};

const C_PAST: Question = {
  id: "c-past",
  source: "curriculum",
  kind: "standard",
  instruction: "Complete each sentence with the correct form of the verb, or choose the correct sentence.",
  difficulty: "Medium",
  subparts: [
    {
      id: "c-past-1",
      kind: "text",
      prompt: "I ______ (walk) down the street when suddenly a man came up to me.",
      answer: "was walking",
      accepted: ["was walking"],
      placeholder: "verb form",
      marks: 2,
      explanation:
        "The longer background action takes the past progressive (was/were + verb-ing); the shorter action “came up” is past simple.",
    },
    {
      id: "c-past-2",
      kind: "text",
      prompt: "While we ______ (eat) the cake, John came.",
      answer: "were eating",
      accepted: ["were eating"],
      placeholder: "verb form",
      marks: 2,
      explanation:
        "“While” introduces the action that was already in progress → we + were eating.",
    },
    {
      id: "c-past-3",
      kind: "text",
      prompt: "My stereo ______ (stop) working last night.",
      answer: "stopped",
      accepted: ["stopped"],
      placeholder: "verb form",
      marks: 2,
      explanation:
        "“Last night” is a finished time in the past → past simple. The verb “stop” doubles its final p and adds -ed: stopped.",
    },
    {
      id: "c-past-4",
      kind: "mc",
      prompt: "Which sentence is correct?",
      options: [
        "He was taking a bath when the lights went out.",
        "He took a bath when the lights were go out.",
        "He was take a bath when the lights went out.",
        "He did taking a bath when the lights went out.",
      ],
      answer: 0,
      marks: 2,
      explanation:
        "Past progressive for the longer action in progress (was taking) + past simple for the shorter interrupting event (went out).",
    },
  ],
  marks: 8,
  coverage: {
    repository: "Grade 8 English Curriculum",
    repoUrl: CURR,
    lessons: ["Lesson 2 · Unit 2: A Challenge"],
    topics: ["Past Simple", "Past Progressive", "Past Progressive with Past Simple"],
  },
};

const C_FUTURE: Question = {
  id: "c-future",
  source: "curriculum",
  kind: "standard",
  instruction: "Complete each sentence with the correct future form.",
  difficulty: "Easy",
  subparts: [
    {
      id: "c-future-1",
      kind: "text",
      prompt: "They have already booked the flights. They ______ (spend) their vacation in Spain.",
      answer: "are going to spend",
      accepted: ["are going to spend"],
      placeholder: "future form",
      marks: 1,
      explanation:
        "A decision made before the moment of speaking → be going to: am/is/are + going to + base verb.",
    },
    {
      id: "c-future-2",
      kind: "text",
      prompt: "Make a quick prediction at the moment of speaking: I think it ______ (rain) later today.",
      answer: "will rain",
      accepted: ["will rain"],
      placeholder: "future form",
      marks: 1,
      explanation:
        "A prediction made at the moment of speaking uses will + base verb: “I think it will rain.”",
    },
    {
      id: "c-future-3",
      kind: "mc",
      prompt: "Which sentence uses “be going to” correctly?",
      options: [
        "He is going to graduate next year.",
        "He going to graduate next year.",
        "He is going graduate next year.",
        "He is go to graduate next year.",
      ],
      answer: 0,
      marks: 1,
      explanation:
        "The full pattern is: subject + am/is/are + going to + base verb → “He is going to graduate next year.”",
    },
  ],
  marks: 3,
  coverage: {
    repository: "Grade 8 English Curriculum",
    repoUrl: CURR,
    lessons: ["Lesson 1 · Unit 1: Future Plans"],
    topics: ["Future with will", "Future with be going to"],
  },
};

const C_REPORT: Question = {
  id: "c-report",
  source: "curriculum",
  kind: "standard",
  instruction: "Choose the correct reported sentence.",
  difficulty: "Challenging",
  subparts: [
    {
      id: "c-report-1",
      kind: "mc",
      prompt: "Direct speech: “I like ice cream,” she said.",
      options: [
        "She said she likes ice cream.",
        "She said she liked ice cream.",
        "She said I liked ice cream.",
        "She said she had liking ice cream.",
      ],
      answer: 1,
      marks: 2,
      explanation:
        "Present simple shifts to past simple when reported, and the pronoun changes to match the new speaker: “She said (that) she liked ice cream.”",
    },
    {
      id: "c-report-2",
      kind: "mc",
      prompt: "Direct speech: “I am working in London,” she said.",
      options: [
        "She said she works in London.",
        "She said she was working in London.",
        "She said she is working in London.",
        "She said she had worked in London.",
      ],
      answer: 1,
      marks: 2,
      explanation:
        "Present continuous shifts back to past continuous: was/were + verb-ing → “She said (that) she was working in London.”",
    },
    {
      id: "c-report-3",
      kind: "mc",
      prompt: "Direct speech: “I haven't seen Julie,” she said.",
      options: [
        "She said she hasn't seen Julie.",
        "She said she didn't see Julie.",
        "She said she hadn't seen Julie.",
        "She said she hadn't saw Julie.",
      ],
      answer: 2,
      marks: 2,
      explanation:
        "Present perfect shifts back to past perfect: had + past participle → “She said (that) she hadn't seen Julie.”",
    },
  ],
  marks: 6,
  coverage: {
    repository: "Grade 8 English Curriculum",
    repoUrl: CURR,
    lessons: ["Lesson 3 · Unit 3: Journeys Around the World"],
    topics: ["Reported Speech — tense backshift and pronoun change"],
  },
};

const C_SEQ: Question = {
  id: "c-seq",
  source: "curriculum",
  kind: "standard",
  instruction: "Choose or type the correct linker or sequencer.",
  difficulty: "Medium",
  subparts: [
    {
      id: "c-seq-1",
      kind: "mc",
      prompt: "Which sequencer shows two actions happening at the same time?",
      options: ["Finally", "First", "While", "Last of all"],
      answer: 2,
      marks: 1,
      explanation:
        "“While” introduces two actions in progress at the same time: “While we were travelling by boat, it started raining.”",
    },
    {
      id: "c-seq-2",
      kind: "mc",
      prompt: "In “The school is modern and well-equipped”, the word “and” is used to ______.",
      options: ["add a similar idea", "show a contrast", "explain a purpose", "show a sequence"],
      answer: 0,
      marks: 1,
      explanation:
        "“And” adds a similar idea, “but” shows a contrast, and “to” + base verb explains a purpose.",
    },
    {
      id: "c-seq-3",
      kind: "text",
      prompt: "Complete: “______, we flew to Greece. Then we visited some islands.”",
      answer: "First",
      accepted: ["first"],
      placeholder: "sequencer",
      marks: 1,
      explanation:
        "“First, Then and Finally / Last of all” order the events of a journey; “First” opens the sequence here.",
    },
  ],
  marks: 3,
  coverage: {
    repository: "Grade 8 English Curriculum",
    repoUrl: CURR,
    lessons: ["Lesson 2 · Unit 2: A Challenge", "Lesson 3 · Unit 3: Journeys Around the World"],
    topics: ["Joining ideas with and, but and to", "Sequencers in a trip email"],
  },
};

/* ------------------------------------------------------------------ */
/*  SOURCE B — English Course (8 questions, lessons 6·7·9·10·11·12·13· */
/*  14·15·17·18·25·31)                                                */
/* ------------------------------------------------------------------ */

const E_SIMPLE: Question = {
  id: "e-simple",
  source: "english_course",
  kind: "standard",
  instruction: "Complete each sentence with the correct form, or choose the correct sentence.",
  difficulty: "Easy",
  subparts: [
    {
      id: "e-simple-1",
      kind: "text",
      prompt: "My brother often ______ (watch) TV.",
      answer: "watches",
      accepted: ["watches"],
      placeholder: "verb form",
      marks: 1,
      explanation:
        "“My brother” = he, so the verb takes -s. After ch we add -es: watch → watches.",
    },
    {
      id: "e-simple-2",
      kind: "text",
      prompt: "She ______ (not like) pizza.",
      answer: "doesn't like",
      accepted: ["doesn't like", "does not like", "doesnt like"],
      placeholder: "negative form",
      marks: 1,
      explanation:
        "With she we use doesn't, and the main verb returns to its base form: “She doesn't like pizza.”",
    },
    {
      id: "e-simple-3",
      kind: "mc",
      prompt: "Choose the correct question.",
      options: [
        "Does he goes to school every day?",
        "Does he go to school every day?",
        "Do he goes to school every day?",
        "Is he go to school every day?",
      ],
      answer: 1,
      marks: 1,
      explanation:
        "The -s lives in “Does”, so the main verb stays in the base form: Does + subject + base verb.",
    },
  ],
  marks: 3,
  coverage: {
    repository: "English Course",
    repoUrl: COURSE,
    lessons: ["Lesson 6 — Present Simple", "Lesson 7 — Present Simple: negation, questions, short answers"],
    topics: ["Third-person -s / -es / -ies", "don't / doesn't + base verb", "Do / Does + subject + base verb"],
  },
};

const E_PASTDID: Question = {
  id: "e-pastdid",
  source: "english_course",
  kind: "standard",
  instruction: "Complete each sentence with the correct past form, or choose the correct sentence.",
  difficulty: "Medium",
  subparts: [
    {
      id: "e-pastdid-1",
      kind: "text",
      prompt: "Yesterday, Mia ______ (wake) up early.",
      answer: "woke",
      accepted: ["woke"],
      placeholder: "past form",
      marks: 2,
      explanation: "wake → woke is an irregular past form (no -ed): V1 wake · V2 woke · V3 woken.",
    },
    {
      id: "e-pastdid-2",
      kind: "text",
      prompt: "Write the past simple form of “study”.",
      answer: "studied",
      accepted: ["studied"],
      placeholder: "past form",
      marks: 2,
      explanation:
        "A consonant + y changes to -ied: study → studied. (A vowel + y just takes -s: play → played.)",
    },
    {
      id: "e-pastdid-3",
      kind: "text",
      prompt: "He didn't ______ (know) the answer.",
      answer: "know",
      accepted: ["know"],
      placeholder: "base verb",
      marks: 2,
      explanation:
        "The past is already carried by “didn't”, so the main verb returns to its base form: didn't know.",
    },
    {
      id: "e-pastdid-4",
      kind: "mc",
      prompt: "Choose the correct sentence.",
      options: [
        "Did Sara write the email?",
        "Did Sara wrote the email?",
        "Did Sara written the email?",
        "Did Sara writing the email?",
      ],
      answer: 0,
      marks: 2,
      explanation:
        "Did + subject + base verb. The -d in “Did” carries the past, so “write” must not change.",
    },
  ],
  marks: 8,
  coverage: {
    repository: "English Course",
    repoUrl: COURSE,
    lessons: ["Lesson 12 — Past Simple", "Lesson 13 — Past Simple: negation, questions, short answers"],
    topics: ["Regular and irregular past forms", "didn't + base verb", "Did + subject + base verb"],
  },
};

const E_PRESENT: Question = {
  id: "e-present",
  source: "english_course",
  kind: "standard",
  instruction: "Complete each sentence, or choose the correct sentence.",
  difficulty: "Easy",
  subparts: [
    {
      id: "e-present-1",
      kind: "text",
      prompt: "They ______ (play) chess now.",
      answer: "are playing",
      accepted: ["are playing"],
      placeholder: "verb form",
      marks: 1,
      explanation: "“They” takes “are”, and “now” needs the progressive: are + verb-ing → are playing.",
    },
    {
      id: "e-present-2",
      kind: "text",
      prompt: "He is ______ (sit) on the chair.",
      answer: "sitting",
      accepted: ["sitting"],
      placeholder: "verb form",
      marks: 1,
      explanation:
        "A short verb ending in a single consonant doubles that consonant before -ing: sit → sitting.",
    },
    {
      id: "e-present-3",
      kind: "mc",
      prompt: "Which sentence is correct?",
      options: [
        "Does he swimming now?",
        "Is he swimming now?",
        "Are he swimming now?",
        "He is swim now.",
      ],
      answer: 1,
      marks: 1,
      explanation:
        "The present continuous never uses does/do: Am/Is/Are + subject + verb-ing → “Is he swimming now?”",
    },
    {
      id: "e-present-4",
      kind: "mc",
      prompt: "David normally works in an office, but this month he ______ from home.",
      options: ["works", "is working", "worked", "has worked"],
      answer: 1,
      marks: 1,
      explanation:
        "“Normally” signals a permanent habit (present simple), while “this month” signals a temporary situation (present continuous).",
    },
  ],
  marks: 4,
  coverage: {
    repository: "English Course",
    repoUrl: COURSE,
    lessons: ["Lesson 9 — Present Continuous", "Lesson 10 — Present Continuous: advanced uses"],
    topics: ["am/is/are + verb-ing", "-ing spelling rules", "Temporary vs. permanent situations"],
  },
};

const E_CHOICE: Question = {
  id: "e-choice",
  source: "english_course",
  kind: "standard",
  instruction: "Choose the sentence that uses the correct tense for the meaning.",
  difficulty: "Challenging",
  subparts: [
    {
      id: "e-choice-1",
      kind: "mc",
      prompt: "The chef ______ a new recipe every week.",
      options: ["creates", "is creating", "created", "has created"],
      answer: 0,
      marks: 2,
      explanation: "“Every week” describes a repeated habit → present simple, not a temporary action.",
    },
    {
      id: "e-choice-2",
      kind: "mc",
      prompt: "My friends ______ football at the moment.",
      options: ["play", "are playing", "plays", "have played"],
      answer: 1,
      marks: 2,
      explanation:
        "“At the moment” means the action is happening now → present continuous: are playing.",
    },
    {
      id: "e-choice-3",
      kind: "mc",
      prompt: "Which sentence is correct?",
      options: [
        "We are usually eat dinner at 8.",
        "We usually eat dinner at 8.",
        "We usually eating dinner at 8.",
        "We are usually eaten dinner at 8.",
      ],
      answer: 1,
      marks: 2,
      explanation:
        "An adverb of frequency (usually) belongs with the present simple; it cannot be combined with “are + eat”.",
    },
    {
      id: "e-choice-4",
      kind: "mc",
      prompt: "Which sentence is correct?",
      options: [
        "Does he working today?",
        "Is he working today?",
        "Is he work today?",
        "Do he working today?",
      ],
      answer: 1,
      marks: 2,
      explanation:
        "Questions in the present continuous are built with Is/Am/Are + subject + verb-ing, never with does/do.",
    },
  ],
  marks: 8,
  coverage: {
    repository: "English Course",
    repoUrl: COURSE,
    lessons: ["Lesson 11 — Present Simple vs Present Continuous"],
    topics: ["Choosing the tense from meaning, not from a signal word", "Adverbs of frequency with the simple tense", "Continuous questions and negatives"],
  },
};

const E_PASTCONT: Question = {
  id: "e-pastcont",
  source: "english_course",
  kind: "standard",
  instruction: "Complete each sentence, or choose the correct sentence.",
  difficulty: "Medium",
  subparts: [
    {
      id: "e-pastcont-1",
      kind: "text",
      prompt: "I ______ (study) English at 7:00 yesterday.",
      answer: "was studying",
      accepted: ["was studying"],
      placeholder: "verb form",
      marks: 2,
      explanation:
        "A specific time in the past (7:00 yesterday) with an action in progress → was/were + verb-ing.",
    },
    {
      id: "e-pastcont-2",
      kind: "mc",
      prompt: "Which sentence is correct?",
      options: [
        "He was playing football when it started raining.",
        "He was played football when it started raining.",
        "He were playing football when it started raining.",
        "He did playing football when it started raining.",
      ],
      answer: 0,
      marks: 2,
      explanation:
        "He → was, and the progressive needs verb-ing: was playing. The interrupting event stays in the past simple (started).",
    },
    {
      id: "e-pastcont-3",
      kind: "text",
      prompt: "Complete: “______ I was studying, my sister was watching TV.”",
      answer: "while",
      accepted: ["while"],
      placeholder: "linker",
      marks: 2,
      explanation:
        "“While” introduces two longer actions happening at the same time — both clauses take was/were + verb-ing.",
    },
  ],
  marks: 6,
  coverage: {
    repository: "English Course",
    repoUrl: COURSE,
    lessons: ["Lesson 25 — Past Continuous"],
    topics: ["was/were + verb-ing", "Interrupted actions", "Simultaneous actions with while"],
  },
};

const E_PERFECT: Question = {
  id: "e-perfect",
  source: "english_course",
  kind: "standard",
  instruction: "Choose the correct answer for each sentence.",
  difficulty: "Medium",
  subparts: [
    {
      id: "e-perfect-1",
      kind: "mc",
      prompt: "I ______ my homework already.",
      options: ["finished", "have finished", "has finished", "have finish"],
      answer: 1,
      marks: 2,
      explanation:
        "“Already” links a finished action to a present result → present perfect: have/has + past participle. With “I” we use have finished.",
    },
    {
      id: "e-perfect-2",
      kind: "mc",
      prompt: "My father has worked at the hospital ______ 2015.",
      options: ["for", "since", "from ago", "during"],
      answer: 1,
      marks: 2,
      explanation:
        "“For” takes a length of time (for ten years); “since” takes a starting point (since 2015).",
    },
    {
      id: "e-perfect-3",
      kind: "mc",
      prompt: "Have you ______ my keys anywhere?",
      options: ["saw", "seen", "see", "sees"],
      answer: 1,
      marks: 2,
      explanation:
        "After have/has we always use the past participle (V3): see → saw → seen, so “Have you seen …”.",
    },
  ],
  marks: 6,
  coverage: {
    repository: "English Course",
    repoUrl: COURSE,
    lessons: ["Lesson 31 — Present Perfect"],
    topics: ["have/has + past participle", "ever / never / already / yet", "for vs. since", "Present Perfect vs Past Simple"],
  },
};

const E_WHBE: Question = {
  id: "e-whbe",
  source: "english_course",
  kind: "standard",
  instruction: "Complete each sentence with the correct word or question form.",
  difficulty: "Medium",
  subparts: [
    {
      id: "e-whbe-1",
      kind: "text",
      prompt: "Where did they ______?  (go / went)",
      answer: "go",
      accepted: ["go"],
      placeholder: "base verb",
      marks: 2,
      explanation: "Wh-word + did + subject + base verb → “Where did they go?”",
    },
    {
      id: "e-whbe-2",
      kind: "mc",
      prompt: "Choose the correct sentence.",
      options: ["Where did he went?", "Where did he go?", "Where did he goes?", "Where he did go?"],
      answer: 1,
      marks: 2,
      explanation:
        "After “did” the verb must be in its base form: Where did he go? (never “went” or “goes”).",
    },
    {
      id: "e-whbe-3",
      kind: "mc",
      prompt: "______ she tired yesterday?",
      options: ["Was", "Did", "Were", "Has"],
      answer: 0,
      marks: 2,
      explanation:
        "“Tired” is an adjective, so the sentence needs the verb to be in the past: Was + subject + adjective.",
    },
    {
      id: "e-whbe-4",
      kind: "mc",
      prompt: "______ they at home last night?",
      options: ["Was", "Did", "Were", "Have"],
      answer: 2,
      marks: 2,
      explanation: "“They” takes “were” in the past: Were they at home last night?",
    },
  ],
  marks: 8,
  coverage: {
    repository: "English Course",
    repoUrl: COURSE,
    lessons: ["Lesson 14 — Past Simple: Wh-questions", "Lesson 15 — Past Simple of the verb to be: was / were"],
    topics: ["Wh-word + did + subject + base verb", "was vs. were", "Verb to be vs. ordinary verbs in questions"],
  },
};

const E_NOUNS: Question = {
  id: "e-nouns",
  source: "english_course",
  kind: "standard",
  instruction: "Choose the correct word for each sentence.",
  difficulty: "Medium",
  subparts: [
    {
      id: "e-nouns-1",
      kind: "mc",
      prompt: "This is ______ book.",
      options: ["my", "mine", "I", "me"],
      answer: 0,
      marks: 2,
      explanation:
        "A possessive adjective always comes before a noun: my book, your car, her bag.",
    },
    {
      id: "e-nouns-2",
      kind: "mc",
      prompt: "This book is ______.",
      options: ["my", "mine", "me", "I"],
      answer: 1,
      marks: 2,
      explanation:
        "A possessive pronoun stands alone with no noun after it: This book is mine. (Never “This is mine book.”)",
    },
    {
      id: "e-nouns-3",
      kind: "mc",
      prompt: "one child / two ______",
      options: ["childs", "children", "childes", "childrens"],
      answer: 1,
      marks: 2,
      explanation: "child → children is an irregular plural with no -s ending.",
    },
    {
      id: "e-nouns-4",
      kind: "mc",
      prompt: "one box / four ______",
      options: ["boxs", "boxes", "boxies", "boxen"],
      answer: 1,
      marks: 2,
      explanation: "A noun ending in -x takes -es in the plural: box → boxes.",
    },
  ],
  marks: 8,
  coverage: {
    repository: "English Course",
    repoUrl: COURSE,
    lessons: ["Lesson 17 — Possessive Pronouns", "Lesson 18 — Plural Nouns (regular & irregular)"],
    topics: [
      "Possessive adjective + noun vs. possessive pronoun alone",
      "Regular plurals: +s, +es, y → ies, f/fe → ves",
      "Irregular plurals: child → children, woman → women",
    ],
  },
};

/* ------------------------------------------------------------------ */
/*  THE 15 MAIN QUESTIONS                                              */
/* ------------------------------------------------------------------ */

export const QUESTIONS: Question[] = [
  C_TENSE,
  C_VOCAB,
  C_READING,
  C_PAST,
  C_FUTURE,
  C_REPORT,
  C_SEQ,
  E_SIMPLE,
  E_PASTDID,
  E_PRESENT,
  E_CHOICE,
  E_PASTCONT,
  E_PERFECT,
  E_WHBE,
  E_NOUNS,
];

export const QUESTION_BY_ID: Record<string, Question> = Object.fromEntries(
  QUESTIONS.map((q) => [q.id, q])
);

/* ------------------------------------------------------------------ */
/*  VERIFIED SHUFFLED SEQUENCE                                         */
/*  Odd positions  = english_course (8)                                */
/*  Even positions = curriculum     (7)                                */
/*  → perfect alternation, no two consecutive questions share a source. */
/*  Vocabulary (index 3) and Reading (index 5) are never neighbours.   */
/*  Not ordered by lesson number or by source-file order.              */
/* ------------------------------------------------------------------ */

export const SEQUENCE: string[] = [
  "e-simple",     // 1  English Course · lessons 6, 7
  "c-tense",      // 2  Curriculum · lesson 1
  "e-pastdid",    // 3  English Course · lessons 12, 13
  "c-vocab",      // 4  Curriculum · lessons 1, 2, 3  (vocabulary)
  "e-present",    // 5  English Course · lessons 9, 10
  "c-reading",    // 6  Curriculum · lesson 3        (reading passage)
  "e-choice",     // 7  English Course · lesson 11
  "c-past",       // 8  Curriculum · lesson 2
  "e-pastcont",   // 9  English Course · lesson 25
  "c-future",     // 10 Curriculum · lesson 1
  "e-perfect",    // 11 English Course · lesson 31
  "c-report",     // 12 Curriculum · lesson 3
  "e-whbe",       // 13 English Course · lessons 14, 15
  "c-seq",        // 14 Curriculum · lessons 2, 3
  "e-nouns",      // 15 English Course · lessons 17, 18
];

export const EXAM_TITLE = "Grade 8 – English Examination";
export const TOTAL_MARKS = 100;

/* Lesson-by-lesson skill map used by the Teacher Area coverage report. */
export const LESSON_TOPICS: Record<Source, Record<string, string[]>> = {
  english_course: {
    "6": ["Third-person -s, -es and -ies in the present simple"],
    "7": ["don't / doesn't + base verb", "Do / Does + subject + base verb"],
    "9": ["am / is / are + verb-ing", "-ing spelling rules", "Present continuous questions"],
    "10": ["Temporary situations vs. permanent habits", "Signal expressions for the continuous"],
    "11": ["Choosing the tense from meaning, not from a signal word", "Adverbs of frequency with the simple tense"],
    "12": ["Regular -ed past forms and -y rules", "Irregular past forms"],
    "13": ["didn't + base verb", "Did + subject + base verb"],
    "14": ["Wh-word + did + subject + base verb"],
    "15": ["was / were with every subject", "Verb to be vs. ordinary verbs in questions"],
    "17": ["Possessive adjective + noun vs. possessive pronoun alone"],
    "18": ["Regular plurals: +s, +es, y → ies, f/fe → ves", "Irregular plurals: child → children"],
    "25": ["was/were + verb-ing", "Interrupted actions", "Simultaneous actions with while"],
    "31": ["have/has + past participle", "ever / never / already / yet", "for vs. since"],
  },
  curriculum: {
    "1": ["Present Simple", "Present Progressive", "Future with will", "Future with be going to", "Lesson vocabulary"],
    "2": ["Past Simple", "Past Progressive", "Past Progressive with Past Simple", "Joining ideas with and, but and to", "Lesson vocabulary"],
    "3": ["Reading comprehension", "Present perfect", "Reported Speech", "Sequencers in a trip email", "Lesson vocabulary"],
  },
};
