/* ---------- Exam content (Grade 5 · Unit 1 · Lessons 1 and 2) ----------
 * Preserved verbatim from `5th-Eng-L1-2/standalone/exam-data.js`.
 */

export const SRC = {
  l1: "grade5-unit1-lesson1.html",
  l1v: "grade5-unit1-lesson1-vocabulary.html",
  l1p: "grade5-unit1-lesson1-pupil-book.html",
  l1w: "grade5-unit1-lesson1-workbook.html",
  l2: "grade5-unit1-lesson2.html",
  l2v: "grade5-unit1-lesson2-vocabulary.html",
  l2p: "grade5-unit1-lesson2-pupil-book.html",
  l2w: "grade5-unit1-lesson2-workbook.html",
} as const;

export type LessonKey = "L1" | "L2" | "L1+L2";

export const LESSON_LABEL: Record<LessonKey, string> = {
  L1: "Lesson 1 – At School",
  L2: "Lesson 2 – Family",
  "L1+L2": "Lessons 1 and 2",
};

export interface StimList {
  kind: "list";
  heading: string;
  items: string[];
}

export interface StimTable {
  heading: string;
  head: string[];
  rows: string[][];
}

export interface StimTables {
  kind: "tables";
  tables: StimTable[];
}

export interface StimPassage {
  kind: "passage";
  title: string;
  paras: string[];
}

export type Stimulus = StimList | StimTables | StimPassage;

export interface BasePart {
  id: string;
  label: string;
  lessons: LessonKey;
  marks: number;
  expl: string;
  src: string;
}

export interface McqPart extends BasePart {
  type: "mcq";
  text: string;
  options: string[];
  answer: number;
}

export interface SelectPart extends BasePart {
  type: "select";
  text: string;
  options: string[];
  answer: number;
}

export interface MultiPart extends BasePart {
  type: "multi";
  text: string;
  options: string[];
  answer: number[];
}

export interface OrderPart extends BasePart {
  type: "order";
  text: string;
  tokens: string[];
  perm: number[];
  accept: string[];
}

export interface TextPart extends BasePart {
  type: "text";
  arabic: string;
  accept: string[];
  show: string;
}

export type ExamPart = McqPart | SelectPart | MultiPart | OrderPart | TextPart;

export interface ExamQuestion {
  id: number;
  title: string;
  instruction: string;
  stim?: Stimulus;
  vocab?: boolean;
  crit: string;
  partial: string;
  parts: ExamPart[];
}

const mc = (
  id: string,
  label: string,
  lessons: LessonKey,
  text: string,
  options: string[],
  answer: number,
  expl: string,
  src: string
): McqPart => ({
  id,
  label,
  lessons,
  marks: 1,
  type: "mcq",
  text,
  options,
  answer,
  expl,
  src,
});

export const FUNCS = [
  "Nora has to do an experiment with her teacher.",
  "Sami has to use a computer for his lesson.",
  "Dana wants to buy a sandwich at break.",
  "Hana needs to wash her hands.",
];

export const EXAM: ExamQuestion[] = [
  /* 1 ------------------------------------------------------------------ */
  {
    id: 1,
    title: "Match the school place",
    instruction: "Read each situation in the list. Then choose the school place where it happens.",
    stim: { kind: "list", heading: "Situations", items: FUNCS },
    crit: "One mark for each correct match (4 marks).",
    partial: "No half marks inside a match. Each match is marked separately.",
    parts: [
      {
        id: "q1a",
        label: "a",
        lessons: "L1",
        marks: 1,
        type: "select",
        text: "science lab",
        options: FUNCS,
        answer: 0,
        expl: "A science lab is the room for science experiments, so Nora does her experiment there.",
        src: SRC.l1w + " (Exercise 1 word meanings); " + SRC.l1v + " (science lab)",
      },
      {
        id: "q1b",
        label: "b",
        lessons: "L1",
        marks: 1,
        type: "select",
        text: "computer lab",
        options: FUNCS,
        answer: 1,
        expl: "A computer lab is a room with computers, so Sami uses a computer there.",
        src: SRC.l1w + " (Exercise 1 word meanings); " + SRC.l1v + " (computer lab)",
      },
      {
        id: "q1c",
        label: "c",
        lessons: "L1",
        marks: 1,
        type: "select",
        text: "canteen",
        options: FUNCS,
        answer: 2,
        expl: "The canteen is the place in school where pupils buy food and drinks.",
        src: SRC.l1v + " (canteen); " + SRC.l1w + " (Exercise 7 – we don't have to bring a sandwich because there is a canteen)",
      },
      {
        id: "q1d",
        label: "d",
        lessons: "L1",
        marks: 1,
        type: "select",
        text: "bathroom",
        options: FUNCS,
        answer: 3,
        expl: "A bathroom is a room with toilets and sinks, so Hana goes there to wash her hands.",
        src: SRC.l1w + " (Exercise 1 word meanings); " + SRC.l1p + " (Exercise 1 – school places)",
      },
    ],
  },
  /* 2 ------------------------------------------------------------------ */
  {
    id: 2,
    title: "Family relationships",
    instruction: "Choose the best answer for each family sentence.",
    crit: "One mark for each correct option (5 marks).",
    partial: "No partial credit within a part.",
    parts: [
      mc(
        "q2a",
        "a",
        "L2",
        "Your father's brother is your ___.",
        ["nephew", "uncle", "aunt", "grandfather"],
        1,
        "The brother of one of your parents is your uncle.",
        SRC.l2v + " (uncle); " + SRC.l2w + " (page 9, Guess who?)"
      ),
      mc(
        "q2b",
        "b",
        "L2",
        "Your brother's daughter is your ___.",
        ["aunt", "nephew", "niece", "sister"],
        2,
        "A niece is the daughter of your brother or sister. A nephew is a son.",
        SRC.l2v + " (niece, nephew); " + SRC.l2w + " (page 9)"
      ),
      mc(
        "q2c",
        "c",
        "L2",
        "Mr Hall is Mrs Hall's husband. So Mrs Hall is Mr Hall's ___.",
        ["wife", "sister", "daughter", "aunt"],
        0,
        "Husband and wife are a married pair. His wife is Mrs Hall.",
        SRC.l2v + " (husband, wife); " + SRC.l2w + " (page 9)"
      ),
      mc(
        "q2d",
        "d",
        "L2",
        "Mr and Mrs Hall have one son and two daughters. Mr and Mrs Hall have $3$ ___.",
        ["grandchildren", "parents", "nephews", "children"],
        3,
        "Sons and daughters are children. Grandchildren are the children of a person's son or daughter.",
        SRC.l2v + " (children, grandchildren, son, daughter)"
      ),
      mc(
        "q2e",
        "e",
        "L2",
        "Karim's mother has a brother called Fadi. Fadi's wife is Karim's ___.",
        ["niece", "aunt", "sister", "grandchild"],
        1,
        "Fadi is Karim's uncle (his mother's brother). The wife of an uncle is an aunt.",
        SRC.l2v + " (uncle, aunt, wife); " + SRC.l2p + " (Exercise 5, family pairs)"
      ),
    ],
  },
  /* 3 ------------------------------------------------------------------ */
  {
    id: 3,
    title: "School stages",
    instruction: "Use the charts to answer the questions about school stages.",
    stim: {
      kind: "tables",
      tables: [
        {
          heading: "School stages and grades",
          head: ["School stage", "Grades"],
          rows: [
            ["Nursery", "KG $1$–$3$"],
            ["Basic / primary", "Grades $1$–$9$"],
            ["Secondary", "Grades $10$–$12$"],
          ],
        },
        {
          heading: "Starting ages",
          head: ["Country", "Nursery", "Primary / basic", "Secondary"],
          rows: [
            ["Syria", "$3$", "$6$", "$15$"],
            ["Britain", "$3$", "$5$", "$11$"],
          ],
        },
      ],
    },
    crit: "One mark for each correct option (5 marks).",
    partial: "No partial credit within a part.",
    parts: [
      mc(
        "q3a",
        "a",
        "L1",
        "Mina is in KG $2$. Which school stage is she in?",
        ["Secondary school", "Nursery", "Basic / primary school", "University"],
        1,
        "KG $1$–$3$ belongs to nursery in the grade chart.",
        SRC.l1p + " (Exercise 5 chart)"
      ),
      mc(
        "q3b",
        "b",
        "L1",
        "Hadi is in Grade $4$. Which school stage is he in?",
        ["Nursery", "Secondary school", "Basic / primary school", "University"],
        2,
        "Grades $1$–$9$ belong to basic / primary school.",
        SRC.l1p + " (Exercise 5 chart)"
      ),
      mc(
        "q3c",
        "c",
        "L1",
        "Rana is in Grade $11$. Which school stage is she in?",
        ["University", "Nursery", "Basic / primary school", "Secondary school"],
        3,
        "Grades $10$–$12$ belong to secondary school.",
        SRC.l1p + " (Exercise 5 chart)"
      ),
      mc(
        "q3d",
        "d",
        "L1",
        "Ali is $5$ years old. Which sentence is true?",
        [
          "In Britain he can be in primary school, but in Syria he is still in nursery.",
          "In both countries he is in secondary school.",
          "In Syria he is in basic school, but in Britain he is in nursery.",
          "In both countries he is at university.",
        ],
        0,
        "Primary school starts at $5$ in Britain, but basic school starts at $6$ in Syria, so a five-year-old in Syria is still in nursery.",
        SRC.l1p + " (Exercise 6 – school in Britain and Syria; age chart)"
      ),
      mc(
        "q3e",
        "e",
        "L1",
        "What do students in Britain and Syria need to go to university?",
        ["A school uniform", "Special exams", "A new bag", "A longer break"],
        1,
        "The reading in Exercise 6 says that both in Britain and in Syria students have to take special exams to go to university.",
        SRC.l1p + " (Exercise 6b, statement 3)"
      ),
    ],
  },
  /* 4 ------------------------------------------------------------------ */
  {
    id: 4,
    title: "Plural nouns",
    instruction: "Choose the correct plural form.",
    crit: "One mark for each correct option (5 marks).",
    partial: "No partial credit within a part.",
    parts: [
      mc(
        "q4a",
        "a",
        "L2",
        "The two men came to the party with their ___.",
        ["wifes", "wives", "wife", "wivess"],
        1,
        "Wife changes f to ves: wives.",
        SRC.l2v + " (Grammar 3 – plural forms); " + SRC.l2w + " (page 9, exercise 4)"
      ),
      mc(
        "q4b",
        "b",
        "L2",
        "There are $4$ ___ in our building.",
        ["familys", "familyes", "families", "familis"],
        2,
        "A consonant + y changes to ies: family → families.",
        SRC.l2v + " (Grammar 3 – family/families)"
      ),
      mc(
        "q4c",
        "c",
        "L2",
        "Which plural noun is irregular (it does not end in s)?",
        ["uncles", "nieces", "aunts", "women"],
        3,
        "Woman → women is an irregular plural. The other three just add s.",
        SRC.l2v + " (Grammar 3 – irregular plurals); " + SRC.l2w + " (page 8, exercise 1b)"
      ),
      mc(
        "q4d",
        "d",
        "L2",
        "A boy and a girl are playing football. The ___ are happy.",
        ["children", "childs", "childrens", "childes"],
        0,
        "Child has an irregular plural: children.",
        SRC.l2v + " (child/children); " + SRC.l2p + " (page 8, Let's Learn)"
      ),
      mc(
        "q4e",
        "e",
        "L2",
        "Which singular and plural pair is correct?",
        ["man → mans", "woman → womans", "child → childs", "person → people"],
        3,
        "Person → people is a common irregular plural. Man → men, woman → women and child → children are also irregular.",
        SRC.l2v + " (Grammar 3); " + SRC.l2w + " (page 9, exercise 4)"
      ),
    ],
  },
  /* 5 ------------------------------------------------------------------ */
  {
    id: 5,
    title: "Vocabulary translation",
    instruction: "Translate each Arabic word or phrase into English. Type one English word for each.",
    vocab: true,
    crit: "One mark for each correct English translation (4 marks). Spelling must be correct; accepted equivalents are listed per part.",
    partial: 'No half marks. A different word with a different meaning receives 0. Leading "a", "an" or "the" and capital letters are ignored.',
    parts: [
      {
        id: "q5a",
        label: "a",
        lessons: "L1",
        marks: 1,
        type: "text",
        arabic: "المكتبة",
        accept: ["library", "school library"],
        show: "library",
        expl: 'The Lesson 1 Vocabulary page lists "library" = المكتبة (a place where people read or borrow books).',
        src: SRC.l1v + " (Key vocabulary: library – المكتبة)",
      },
      {
        id: "q5b",
        label: "b",
        lessons: "L1",
        marks: 1,
        type: "text",
        arabic: "ساحة اللعب",
        accept: [
          "playground",
          "play ground",
          "school playground",
          "play area",
          "playing area",
          "play yard",
          "playing yard",
          "schoolyard",
          "school yard",
        ],
        show: "playground",
        expl: 'The Lesson 1 Vocabulary page lists "playground" = ساحة اللعب (an outdoor place for pupils to play).',
        src: SRC.l1v + " (Key vocabulary: playground – ساحة اللعب)",
      },
      {
        id: "q5c",
        label: "c",
        lessons: "L2",
        marks: 1,
        type: "text",
        arabic: "الجدّة",
        accept: [
          "grandmother",
          "grandma",
          "granny",
          "grannie",
          "gran",
          "nan",
          "nana",
          "grandmom",
          "grandmum",
          "grandmama",
          "grandmamma",
        ],
        show: "grandmother",
        expl: 'The Lesson 2 Vocabulary page lists "grandmother" = جدة (the mother of a person\'s mother or father).',
        src: SRC.l2v + " (Core family vocabulary: grandmother – جدة)",
      },
      {
        id: "q5d",
        label: "d",
        lessons: "L2",
        marks: 1,
        type: "text",
        arabic: "ابن العم أو الخال",
        accept: ["cousin", "male cousin"],
        show: "cousin",
        expl: 'The Lesson 2 Vocabulary page lists "cousin" = ابن/ابنة العم أو الخال ونحوهم (the child of an uncle or aunt).',
        src: SRC.l2v + " (Core family vocabulary: cousin – ابن/ابنة العم أو الخال)",
      },
    ],
  },
  /* 6 ------------------------------------------------------------------ */
  {
    id: 6,
    title: "Reading the timetable",
    instruction: "Look at Mina's timetable for a school day. Then choose the best answer.",
    stim: {
      kind: "tables",
      tables: [
        {
          heading: "Mina's Thursday timetable",
          head: ["Time", "Activity", "Place"],
          rows: [
            ["$8{:}30$", "English", "Classroom"],
            ["$9{:}15$", "Science", "Science lab"],
            ["$10{:}00$", "Break", "Canteen"],
            ["$10{:}30$", "Computer lesson", "Computer lab"],
            ["$11{:}15$", "Grandparents' reading hour", "Classroom"],
          ],
        },
      ],
    },
    crit: "One mark for each correct option (5 marks).",
    partial: "No partial credit within a part.",
    parts: [
      mc(
        "q6a",
        "a",
        "L1",
        "Where do the pupils have their computer lesson?",
        ["In the classroom", "In the computer lab", "In the canteen", "In the science lab"],
        1,
        "The row for the computer lesson shows the computer lab.",
        SRC.l1v + " (computer lab); " + SRC.l1p + " (Exercise 1 and 3, places and subjects)"
      ),
      mc(
        "q6b",
        "b",
        "L1+L2",
        "At what time is the grandparents' reading hour?",
        ["$8{:}30$", "$10{:}00$", "$10{:}30$", "$11{:}15$"],
        3,
        "The grandparents' reading hour starts at $11{:}15$.",
        SRC.l2v + " (grandparents; plural possessive); " + SRC.l1p + " (Exercise 3 – ask and answer about school)"
      ),
      mc(
        "q6c",
        "c",
        "L1",
        "Which lesson comes immediately before break?",
        ["English", "Science", "Computer lesson", "Reading hour"],
        1,
        "Science is at $9{:}15$ and break is at $10{:}00$, so science is the lesson just before break.",
        SRC.l1p + " (Exercise 3 – subjects and places)"
      ),
      mc(
        "q6d",
        "d",
        "L1+L2",
        "Mina's grandfather is coming to the reading hour. Where will Mina meet him?",
        [
          "In the science lab at $9{:}15$",
          "In the computer lab at $10{:}30$",
          "In the classroom at $11{:}15$",
          "In the canteen at $10{:}00$",
        ],
        2,
        "The grandparents' reading hour is in the classroom at $11{:}15$.",
        SRC.l2v + " (grandfather, grandparents); " + SRC.l1v + " (classroom)"
      ),
      mc(
        "q6e",
        "e",
        "L1",
        "Mina is in the canteen at $10{:}25$. According to the timetable, what does she have to do?",
        [
          "Go to the computer lab for $10{:}30$",
          "Stay in the canteen until $11{:}15$",
          "Go to the science lab",
          "Go to the classroom for English",
        ],
        0,
        "Break ends at $10{:}30$ and the computer lesson starts in the computer lab, so she has to go there now.",
        SRC.l1p + " (Exercise 4 – have to; Exercise 3 – places)"
      ),
    ],
  },
  /* 7 ------------------------------------------------------------------ */
  {
    id: 7,
    title: "Possessive forms",
    instruction: "Choose the correct possessive form to complete each sentence.",
    crit: "One mark for each correct option (4 marks).",
    partial: "No partial credit within a part.",
    parts: [
      mc(
        "q7a",
        "a",
        "L2",
        "There are $3$ children in the garden. These are the ___ toys.",
        ["children's", "childrens'", "child's", "childs'"],
        0,
        "Children is an irregular plural that does not end in s, so we add 's: children's toys.",
        SRC.l2v + " (Grammar 2); " + SRC.l2p + " (page 8, Let's Learn)"
      ),
      mc(
        "q7b",
        "b",
        "L2",
        "There are $20$ boys in Grade $5$. The ___ bags are in the corridor.",
        ["boy's", "boys's", "boys'", "boys"],
        2,
        "Boys is a regular plural ending in s, so the apostrophe goes after the s: boys' bags.",
        SRC.l2v + " (Grammar 2 – students' books); " + SRC.l2w + " (page 10, exercise 7 – pupils')"
      ),
      mc(
        "q7c",
        "c",
        "L2",
        "My uncle Omar has a new laptop. This is ___ new laptop.",
        ["my uncles'", "my uncle's", "my uncles", "my uncle"],
        1,
        "One owner (my uncle) + 's + the thing owned: my uncle's new laptop.",
        SRC.l2v + " (Grammar 1 – my aunt's house; laptop); " + SRC.l2p + " (exercise 7)"
      ),
      mc(
        "q7d",
        "d",
        "L2",
        "$3$ women work in the school office. Which sentence is correct?",
        [
          "The womens' desks are near the window.",
          "The woman's desks are near the window.",
          "The womens's desks are near the window.",
          "The women's desks are near the window.",
        ],
        3,
        "Women is an irregular plural not ending in s, so we add 's: women's desks.",
        SRC.l2v + " (Grammar 2 – women's bags); " + SRC.l2p + " (exercise 7 – Women's bags)"
      ),
    ],
  },
  /* 8 ------------------------------------------------------------------ */
  {
    id: 8,
    title: "School rules and obligation",
    instruction: "Answer each part about school rules.",
    crit: "Part a is worth 2 marks. Parts b, c and d are worth 1 mark each (5 marks).",
    partial:
      "Part a: 1 mark for each correct rule selected, minus 1 mark for each incorrect sentence selected (never below 0). Parts b–d have no partial credit.",
    parts: [
      {
        id: "q8a",
        label: "a",
        lessons: "L1",
        marks: 2,
        type: "multi",
        text: "Select the TWO sentences that give sensible school rules.",
        options: [
          "We have to walk in the corridor.",
          "We don't have to listen to the teacher.",
          "We have to run to the canteen.",
          "We have to follow the teacher's instructions.",
        ],
        answer: [0, 3],
        expl: "Sensible rules are to walk in the corridor and to follow instructions. Running and ignoring the teacher are not appropriate school behaviour.",
        src:
          SRC.l1p +
          " (Exercise 4 – don't run in the corridor, you have to walk; Exercise 8 – follow instructions); " +
          SRC.l1w +
          " (Exercises 7–8 – classroom rules)",
      },
      mc(
        "q8b",
        "b",
        "L1",
        "Our teacher gives us paper, so we ___ bring our own paper.",
        ["has to", "have to", "don't have to", "doesn't have to"],
        2,
        '"Don\'t have to" means something is not necessary. Here it is not necessary because the teacher gives the paper. It does not mean "must not".',
        SRC.l1p + ' (Exercise 4 – "don\'t have to" is not "must not"; Exercise 7)'
      ),
      mc(
        "q8c",
        "c",
        "L1",
        "Does Zaid have to wear a jacket?  Yes, he ___.",
        ["do", "does", "has", "have"],
        1,
        'The short answer to "Does he have to…?" is "Yes, he does."',
        SRC.l1p + " (Exercise 7, item 5 pattern)"
      ),
      mc(
        "q8d",
        "d",
        "L1",
        "Which sentence tells pupils that something is NOT allowed?",
        [
          "Don't run in the corridor.",
          "We don't have to walk fast.",
          "We have to say please.",
          "We have to arrive on time.",
        ],
        0,
        '"Don\'t run" is a prohibition. "We don\'t have to" only says something is not necessary, and "have to" expresses obligation.',
        SRC.l1p + " (Exercise 4 – school rules; obligation and prohibition)"
      ),
    ],
  },
  /* 9 ------------------------------------------------------------------ */
  {
    id: 9,
    title: "Put the words in order",
    instruction:
      "Tap the words in the correct order to build each sentence. Tap a word in your sentence to remove it.",
    crit: "One mark for each sentence built correctly (4 marks).",
    partial: "No partial credit. An unfinished or incorrectly ordered sentence receives 0.",
    parts: [
      {
        id: "q9a",
        label: "a",
        lessons: "L1+L2",
        marks: 1,
        type: "order",
        text: "A rule about the teacher.",
        tokens: ["We", "have", "to", "follow", "the", "teacher's", "instructions."],
        perm: [4, 0, 6, 2, 5, 1, 3],
        accept: ["We have to follow the teacher's instructions."],
        expl: "Subject + have to + base verb + possessive noun phrase.",
        src: SRC.l1p + " (Exercise 8 – word order with have to); " + SRC.l2v + " (Grammar 1 – possessive 's)",
      },
      {
        id: "q9b",
        label: "b",
        lessons: "L1",
        marks: 1,
        type: "order",
        text: "A question about a uniform.",
        tokens: ["Does", "your", "brother", "have", "to", "wear", "a", "school", "uniform?"],
        perm: [5, 2, 8, 0, 6, 3, 1, 7, 4],
        accept: ["Does your brother have to wear a school uniform?"],
        expl: "Question form: Does + subject + have to + base verb.",
        src: SRC.l1p + " (Exercise 7 and 8 – questions with have to; school uniform)",
      },
      {
        id: "q9c",
        label: "c",
        lessons: "L1+L2",
        marks: 1,
        type: "order",
        text: "Something that is not necessary.",
        tokens: ["My", "brothers", "don't", "have", "to", "wear", "a", "uniform."],
        perm: [6, 3, 0, 7, 4, 2, 5, 1],
        accept: ["My brothers don't have to wear a uniform."],
        expl: "Plural subject + don't have to + base verb.",
        src: SRC.l1p + " (Exercise 8 – don't have to); " + SRC.l2v + " (brother, regular plural)",
      },
      {
        id: "q9d",
        label: "d",
        lessons: "L1+L2",
        marks: 1,
        type: "order",
        text: "A rule for one pupil.",
        tokens: ["Sara's", "brother", "has", "to", "follow", "the", "classroom", "rules."],
        perm: [5, 2, 7, 0, 4, 6, 3, 1],
        accept: ["Sara's brother has to follow the classroom rules."],
        expl: "Singular third-person subject + has to + base verb; Sara's shows the family relationship.",
        src: SRC.l1p + " (Exercise 7 – has to); " + SRC.l2v + " (Grammar 1 – possessive 's; brother)",
      },
    ],
  },
  /* 10 ----------------------------------------------------------------- */
  {
    id: 10,
    title: "Reading comprehension",
    instruction: "Read the text. Then choose the best answer for each question.",
    stim: {
      kind: "passage",
      title: "Open Day at Lina's School",
      paras: [
        "Last Thursday was Open Day at Lina's school. Lina is $11$ years old and she is in Grade $5$. Many families visited the school that morning.",
        "Lina's mother, her grandfather and her little brother, Adam, arrived at $9{:}00$. Adam is $4$ years old. Uncle Samir, Lina's mother's brother, came too. \"Lina is my niece and Adam is my nephew,\" he told the teacher with a smile.",
        "First, Lina took her family to the science lab. \"We have to wear a lab coat here,\" she said, \"and we have to follow the teacher's instructions.\" Then they walked along the corridor. \"Please don't run,\" said Lina. Adam wanted to race, but he walked slowly like his sister.",
        "At break, the family went to the canteen. \"We don't have to bring lunch,\" Lina told her grandfather, \"because the canteen sells sandwiches and fruit.\" After lunch they sat outside and watched the pupils' games. Lina's grandfather smiled and said, \"I am proud of all my grandchildren.\"",
      ],
    },
    crit: "One mark for each correct option (9 marks).",
    partial: "No partial credit within a part.",
    parts: [
      mc(
        "q10a",
        "a",
        "L1",
        "Which school stage does Adam go to?",
        ["Secondary school", "Nursery", "Basic school", "University"],
        1,
        "Adam is $4$ years old. Nursery children are about $3$ years old and basic / primary school starts at $5$ or $6$, so Adam is in nursery (inference using the school-stage chart).",
        SRC.l1p + " (Exercises 5–6 – stages and ages)"
      ),
      mc(
        "q10b",
        "b",
        "L2",
        "Who is Adam to Uncle Samir?",
        ["His niece", "His nephew", "His son", "His grandson"],
        1,
        'Samir says, "Adam is my nephew." A nephew is the son of a brother or sister.',
        SRC.l2v + " (nephew, niece); " + SRC.l2p + " (Exercise 5)"
      ),
      mc(
        "q10c",
        "c",
        "L2",
        "Lina's mother is Samir's ___.",
        ["aunt", "wife", "sister", "niece"],
        2,
        "Samir is Lina's mother's brother, so Lina's mother is his sister (relationship inference).",
        SRC.l2v + " (brother, sister, uncle); " + SRC.l2w + " (page 9 – Guess who?)"
      ),
      mc(
        "q10d",
        "d",
        "L1",
        'In the text, the word "instructions" means ___.',
        [
          "things a teacher tells pupils to do",
          "places where pupils eat",
          "clothes pupils wear",
          "games pupils play",
        ],
        0,
        '"Follow the teacher\'s instructions" means to do what the teacher tells you to do.',
        SRC.l1v + " (instructions); " + SRC.l1p + " (Exercise 8 – follow instructions)"
      ),
      mc(
        "q10e",
        "e",
        "L1",
        "What do pupils have to wear in the science lab?",
        ["A school jacket", "A lab coat", "A helmet", "A skirt"],
        1,
        'Lina says, "We have to wear a lab coat here."',
        SRC.l1p + " (Exercises 4 and 7 – have to for obligation)"
      ),
      mc(
        "q10f",
        "f",
        "L1",
        "Why don't pupils have to bring lunch?",
        [
          "Lunch is not allowed",
          "The canteen sells food",
          "They go home at break",
          "Their grandfather brings it",
        ],
        1,
        "Lina explains that the canteen sells sandwiches and fruit, so bringing lunch is not necessary.",
        SRC.l1p + " (Exercise 4 – don't have to); " + SRC.l1v + " (canteen)"
      ),
      mc(
        "q10g",
        "g",
        "L2",
        'In the phrase "the pupils\' games", how many pupils are there?',
        ["One", "More than one", "None", "We cannot tell"],
        1,
        "The apostrophe comes after the s in pupils, which shows a regular plural: more than one pupil.",
        SRC.l2v + " (Grammar 2 – plural possessive apostrophe)"
      ),
      mc(
        "q10h",
        "h",
        "L1",
        'Why did Lina say, "Please don\'t run"?',
        [
          "Running in the corridor is not allowed.",
          "Adam was hungry.",
          "The canteen was closed.",
          "Her grandfather was late.",
        ],
        0,
        "The school rule is to walk in the corridor, so running is not allowed (simple inference).",
        SRC.l1p + ' (Exercise 4 – "Don\'t run in the corridor; you have to walk")'
      ),
      mc(
        "q10i",
        "i",
        "L2",
        "Which sentence is true?",
        [
          "Lina is in secondary school.",
          "Lina's grandfather is proud of his grandchildren.",
          "Adam is Lina's uncle.",
          "The family arrived at $10{:}00$.",
        ],
        1,
        "The grandfather says he is proud of all his grandchildren. Lina is in Grade $5$, Adam is her brother and the family arrived at $9{:}00$.",
        SRC.l2v + " (grandchildren, grandfather, uncle); " + SRC.l1p + " (Exercise 6 – reading)"
      ),
    ],
  },
];

export const TOTAL_Q = EXAM.length;
export const MAX_MARKS = EXAM.reduce(
  (s, q) => s + q.parts.reduce((t, p) => t + p.marks, 0),
  0
);
export const PART_COUNT = EXAM.reduce((s, q) => s + q.parts.length, 0);
