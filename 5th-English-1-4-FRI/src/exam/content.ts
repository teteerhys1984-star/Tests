import type { PubQuestion } from "./types";

export const EXAM_TITLE = "English Exam – Grade 5";

const TIMES = [
  "five past nine",
  "half past eight",
  "quarter past six",
  "quarter to eight",
  "ten to five",
  "twenty to three",
];
const ORGANS = ["ears", "eyes", "nose", "skin", "tongue"];
const SENSES = ["sight", "hearing", "smell", "taste", "touch"];

/** All 16 main questions. Internal classification lives only in keys.ts (Teacher Area). */
export const QUESTIONS: Record<string, PubQuestion> = {
  // ───────────── Curriculum questions ─────────────
  "rules-places": {
    id: "rules-places",
    title: "Around the School",
    format: "Matching and Choose the Correct Sentence",
    instruction:
      "Part 1: Choose the school place that matches each description. Part 2: Choose the correct sentence or word group.",
    subs: [
      { id: "rules-places.a", type: "select", marks: 1, prompt: "Pupils mix liquids and watch experiments here.", options: ["canteen", "library", "playground", "science lab"] },
      { id: "rules-places.b", type: "select", marks: 1, prompt: "Pupils choose storybooks and borrow them here.", options: ["canteen", "library", "playground", "science lab"] },
      { id: "rules-places.c", type: "select", marks: 1, prompt: "Pupils skip rope and play catch here at break.", options: ["canteen", "library", "playground", "science lab"] },
      {
        id: "rules-places.d",
        type: "choice",
        marks: 1,
        prompt: "Choose the correct sentence.",
        options: ["My sister have to wear a uniform.", "My sister has to wear a uniform.", "My sister has to wears a uniform.", "My sister haves to wear a uniform."],
      },
      {
        id: "rules-places.e",
        type: "choice",
        marks: 1,
        prompt: "Choose the correct question.",
        options: ["Do you has to bring a lunchbox?", "Does you have to bring a lunchbox?", "Do you have to bring a lunchbox?", "Do you have to brings a lunchbox?"],
      },
      {
        id: "rules-places.f",
        type: "choice",
        marks: 1,
        prompt: "Our school gives a hot lunch every day, so students ______ bring food from home.",
        options: ["don't have to", "doesn't have to", "have to", "has to"],
      },
    ],
  },

  "school-stages": {
    id: "school-stages",
    title: "Leen and Tom Go to School",
    format: "Reading Comprehension",
    instruction: "Read the text. Then answer the questions.",
    passageTitle: "Two Cousins, Two Countries",
    passage: [
      "Leen lives in Syria. She is five years old, so she goes to nursery school. Her brother Yazan is twelve, and he is in basic school.",
      "Their cousin Tom lives in Britain. Tom is twelve too, but he is in secondary school. Tom's sister Amy is seven. She is in primary school.",
      "In both countries, students have to pass special exams to go to university.",
    ],
    subs: [
      { id: "school-stages.a", type: "tf", marks: 1, prompt: "Leen goes to nursery school.", options: ["True", "False"] },
      { id: "school-stages.b", type: "tf", marks: 1, prompt: "Yazan is in secondary school.", options: ["True", "False"] },
      {
        id: "school-stages.c",
        type: "choice",
        marks: 2,
        prompt: "Yazan and Tom are both twelve. Why are they in different school stages?",
        options: [
          "Yazan does not go to school.",
          "Tom lives in Syria.",
          "Tom is a better student.",
          "In Britain secondary school starts at eleven, but in Syria it starts at fifteen.",
        ],
      },
      { id: "school-stages.d", type: "choice", marks: 1, prompt: "Which school stage is Amy in?", options: ["nursery school", "secondary school", "primary school", "university"] },
      {
        id: "school-stages.e",
        type: "choice",
        marks: 1,
        prompt: "What do students in both countries have to do to go to university?",
        options: ["wear a uniform", "pass special exams", "go to nursery school", "read in the library"],
      },
    ],
  },

  "dina-family": {
    id: "dina-family",
    title: "Dina's Family",
    format: "Reading Comprehension and Family Relationships",
    instruction: "Read Dina's text. Then answer the questions. Write one word or a short answer where needed.",
    passageTitle: "Hi! I am Dina",
    passage: [
      "Hi! I am Dina. I am eleven years old and I come from a big family. I have got two brothers and one sister. My brothers' names are Karim and Yousef. My sister's name is Maya. She is only three.",
      "My father is a bus driver and my mother is a nurse. My father has got a brother. His name is Ali. He is my uncle. Uncle Ali's wife is my aunt Salma. They have got one daughter, my cousin Reem.",
      "We have got a pet. It is a white rabbit called Snow.",
    ],
    subs: [
      { id: "dina-family.a", type: "choice", marks: 1, prompt: "How many brothers has Dina got?", options: ["one", "two", "three", "four"] },
      { id: "dina-family.b", type: "tf", marks: 1, prompt: "Dina's mother is a bus driver.", options: ["True", "False"] },
      { id: "dina-family.c", type: "choice", marks: 1, prompt: "Who is Reem?", options: ["Dina's aunt", "Dina's sister", "Dina's niece", "Dina's cousin"] },
      { id: "dina-family.d", type: "text", marks: 1, prompt: "Salma is Reem's ______ . (Write one word.)" },
      { id: "dina-family.e", type: "text", marks: 1, prompt: "Karim and Yousef are Reem's ______ . (Write one word.)" },
      { id: "dina-family.f", type: "text", marks: 1, prompt: "What animal is Snow?" },
    ],
  },

  "clock-times": {
    id: "clock-times",
    title: "What Time Is It?",
    format: "Matching",
    instruction: "Match each digital time with the correct words. One answer in the list is not needed.",
    subs: [
      { id: "clock-times.a", type: "select", marks: 1, prompt: "6:15", options: TIMES },
      { id: "clock-times.b", type: "select", marks: 1, prompt: "8:30", options: TIMES },
      { id: "clock-times.c", type: "select", marks: 1, prompt: "7:45", options: TIMES },
      { id: "clock-times.d", type: "select", marks: 1, prompt: "2:40", options: TIMES },
      { id: "clock-times.e", type: "select", marks: 1, prompt: "9:05", options: TIMES },
    ],
  },

  "rami-day": {
    id: "rami-day",
    title: "Rami's Busy Day",
    format: "Reading Comprehension and Rearrange the Words",
    instruction: "Read the text and answer. Then rearrange the words to make correct sentences.",
    passageTitle: "A Day with Rami",
    passage: [
      "Rami is ten years old. He always wakes up at six o'clock in the morning. He usually has breakfast with his mother and his sister. He goes to school on foot because the school is near his house.",
      "In the afternoon, he does his homework, and he sometimes plays football with his cousin. In the evening, Rami's father watches the news, but Rami never watches it. Rami goes to bed at nine o'clock.",
    ],
    subs: [
      { id: "rami-day.a", type: "choice", marks: 1, prompt: "What time does Rami wake up?", options: ["at five o'clock", "at six o'clock", "at seven o'clock", "at nine o'clock"] },
      { id: "rami-day.b", type: "choice", marks: 1, prompt: "How does Rami go to school?", options: ["by bus", "by car", "on foot", "by bicycle"] },
      { id: "rami-day.c", type: "tf", marks: 1, prompt: "Rami does his homework in the evening.", options: ["True", "False"] },
      {
        id: "rami-day.d",
        type: "choice",
        marks: 1,
        prompt: "Rami plays football on some days, but not on every day. Which word fits? Rami ______ plays football.",
        options: ["always", "never", "usually", "sometimes"],
      },
      { id: "rami-day.e", type: "order", marks: 1, prompt: "Make a sentence.", tokens: ["teeth", "Dana", "after", "her", "brushes", "always", "breakfast"] },
      { id: "rami-day.f", type: "order", marks: 1, prompt: "Make a sentence.", tokens: ["online", "chats", "my", "friends", "his", "with", "sometimes", "brother"] },
    ],
  },

  "senses-body": {
    id: "senses-body",
    title: "Senses and Body Parts",
    format: "Matching",
    instruction: "Choose the body part we use for each sense.",
    subs: [
      { id: "senses-body.a", type: "select", marks: 1, prompt: "We taste a juicy orange with our ______ .", options: ORGANS },
      { id: "senses-body.b", type: "select", marks: 1, prompt: "We smell fresh bread with our ______ .", options: ORGANS },
      { id: "senses-body.c", type: "select", marks: 1, prompt: "Our ______ feel the cold water when we swim.", options: ORGANS },
      { id: "senses-body.d", type: "select", marks: 1, prompt: "We see colourful kites with our ______ .", options: ORGANS },
      { id: "senses-body.e", type: "select", marks: 1, prompt: "We hear birds singing with our ______ .", options: ORGANS },
    ],
  },

  "describe-it": {
    id: "describe-it",
    title: "Describe It!",
    format: "Sense Verbs, Word Meanings and Questions",
    instruction: "Choose or write the correct answer for each item.",
    subs: [
      {
        id: "describe-it.a",
        type: "choice",
        marks: 1,
        prompt: "Choose the correct sentence.",
        options: ["The soup tastes deliciously.", "The soup taste delicious.", "The soup tastes delicious.", "The soup tastes a delicious."],
      },
      { id: "describe-it.b", type: "choice", marks: 1, prompt: "The drums sound ______ .", options: ["loudly", "a loud", "louds", "loud"] },
      { id: "describe-it.c", type: "select", marks: 1, prompt: "Which sense do we use for the word “bright”?", options: SENSES },
      { id: "describe-it.d", type: "select", marks: 1, prompt: "Which sense do we use for the word “quiet”?", options: SENSES },
      { id: "describe-it.e", type: "select", marks: 1, prompt: "Which sense do we use for the word “bitter”?", options: SENSES },
      { id: "describe-it.f", type: "text", marks: 1, prompt: "Complete the question. What ______ Ali smell in the kitchen? — He smells fresh bread." },
    ],
  },

  vocabulary: {
    id: "vocabulary",
    title: "Words in English",
    format: "Vocabulary Translation",
    instruction: "Write the English word or expression for each Arabic prompt.",
    subs: [
      { id: "vocabulary.1", type: "text", marks: 1, arabic: true, prompt: "اللسان" },
      { id: "vocabulary.2", type: "text", marks: 1, arabic: true, prompt: "المقصف" },
      { id: "vocabulary.3", type: "text", marks: 1, arabic: true, prompt: "عمّة / خالة" },
      { id: "vocabulary.4", type: "text", marks: 1, arabic: true, prompt: "يستيقظ" },
      { id: "vocabulary.5", type: "text", marks: 1, arabic: true, prompt: "حامض" },
      { id: "vocabulary.6", type: "text", marks: 1, arabic: true, prompt: "يستعير" },
      { id: "vocabulary.7", type: "text", marks: 1, arabic: true, prompt: "طيّب / لطيف" },
      { id: "vocabulary.8", type: "text", marks: 1, arabic: true, prompt: "عطلة نهاية الأسبوع" },
      { id: "vocabulary.9", type: "text", marks: 1, arabic: true, prompt: "تصل في الوقت المحدد" },
      { id: "vocabulary.10", type: "text", marks: 1, arabic: true, prompt: "حيوان أليف" },
      { id: "vocabulary.11", type: "text", marks: 1, arabic: true, prompt: "يسمع" },
      { id: "vocabulary.12", type: "text", marks: 1, arabic: true, prompt: "دائماً" },
    ],
  },

  // ───────────── Grammar questions ─────────────
  "sentence-detective": {
    id: "sentence-detective",
    title: "Sentence Detective",
    format: "Identify Subject / Verb / Object and Rearrange the Words",
    instruction: "Look at the sentence: “My uncle drives a taxi.” Find each part. Then answer the other items.",
    subs: [
      { id: "sentence-detective.a", type: "text", marks: 1, prompt: "Write the Subject of “My uncle drives a taxi.”" },
      { id: "sentence-detective.b", type: "text", marks: 1, prompt: "Write the Verb of “My uncle drives a taxi.”" },
      { id: "sentence-detective.c", type: "text", marks: 1, prompt: "Write the Object of “My uncle drives a taxi.”" },
      { id: "sentence-detective.d", type: "order", marks: 1, prompt: "Make a sentence.", tokens: ["a", "Mina", "story", "reads"] },
      {
        id: "sentence-detective.e",
        type: "choice",
        marks: 1,
        prompt: "Which sentence has the correct word order?",
        options: ["Reads Sam a book.", "Sam a book reads.", "Sam reads a book.", "A book Sam reads."],
      },
      {
        id: "sentence-detective.f",
        type: "choice",
        marks: 1,
        prompt: "Which sentence has NO object?",
        options: ["Birds sing.", "Birds eat seeds.", "Dogs chase cats.", "Kids kick balls."],
      },
    ],
  },

  "park-dialogue": {
    id: "park-dialogue",
    title: "At the Park",
    format: "Complete the Dialogue",
    instruction: "Zain and Lara are talking in the park. Complete each part of their dialogue.",
    subs: [
      { id: "park-dialogue.a", type: "text", marks: 1, prompt: "Lara: Is your brother at school? — Zain: No, he ______ ." },
      { id: "park-dialogue.b", type: "text", marks: 1, prompt: "Lara: Are you and Kareem tired? — Zain: Yes, ______ ." },
      { id: "park-dialogue.c", type: "choice", marks: 1, prompt: "Zain: Look at my sister, Mia. ______ is eight years old.", options: ["He", "She", "It", "They"] },
      { id: "park-dialogue.d", type: "choice", marks: 1, prompt: "Lara: I ______ very hungry.", options: ["am", "is", "are"] },
      { id: "park-dialogue.e", type: "text", marks: 1, prompt: "Lara: The dogs are in the garden. — Zain: Write it as a question: ______" },
      { id: "park-dialogue.f", type: "text", marks: 1, prompt: "Zain: I am late. — Lara: Write it as a negative sentence: ______" },
    ],
  },

  "articles-adjectives": {
    id: "articles-adjectives",
    title: "Little Words, Big Meaning",
    format: "Articles, Correct Sentence, Rearrange and Correct the Mistake",
    instruction: "Complete each item.",
    subs: [
      { id: "articles-adjectives.a", type: "select", marks: 1, prompt: "Sami has ___ umbrella in his bag.", options: ["a", "an", "the"] },
      { id: "articles-adjectives.b", type: "select", marks: 1, prompt: "Lina has a rabbit. Lina feeds ___ rabbit every morning.", options: ["a", "an", "the"] },
      {
        id: "articles-adjectives.c",
        type: "choice",
        marks: 1,
        prompt: "Choose the correct sentence.",
        options: ["My aunt is a artist.", "My aunt is artist.", "My aunt is an artist.", "My aunt an artist."],
      },
      { id: "articles-adjectives.d", type: "order", marks: 1, prompt: "Make a sentence.", tokens: ["clever", "a", "is", "Mona", "student"] },
      { id: "articles-adjectives.e", type: "order", marks: 1, prompt: "Make a sentence.", tokens: ["tall", "has", "a", "Omar", "brother"] },
      { id: "articles-adjectives.f", type: "text", marks: 1, prompt: "Correct the mistake. Write the whole sentence: The boys are talls." },
    ],
  },

  "verb-forms": {
    id: "verb-forms",
    title: "Verb Form Workshop",
    format: "Fill in the Blanks, Choose and Correct the Mistake",
    instruction: "Use the Present Simple. Write the correct form of each verb.",
    subs: [
      { id: "verb-forms.a", type: "text", marks: 1, prompt: "Nada ______ (watch) cartoons every Saturday." },
      { id: "verb-forms.b", type: "text", marks: 1, prompt: "My brother ______ (study) in his room after dinner." },
      { id: "verb-forms.c", type: "text", marks: 1, prompt: "My dad ______ (fix) old bicycles." },
      { id: "verb-forms.d", type: "text", marks: 1, prompt: "The baby ______ (have) a nap at noon." },
      { id: "verb-forms.e", type: "choice", marks: 1, prompt: "Tom and Ali ______ chess on Fridays.", options: ["play", "plays", "playes", "playing"] },
      { id: "verb-forms.f", type: "text", marks: 1, prompt: "Correct the mistake. Write the whole sentence: Dad and I plays tennis every Sunday." },
    ],
  },

  "transform-it": {
    id: "transform-it",
    title: "Transform It!",
    format: "Transform the Sentence and Short Answers",
    instruction: "Change each sentence as shown. Write the whole sentence.",
    subs: [
      { id: "transform-it.a", type: "text", marks: 2, prompt: "Make it negative: Rana plays the piano on Sundays." },
      { id: "transform-it.b", type: "text", marks: 2, prompt: "Make it a question: Faris wakes up at six." },
      {
        id: "transform-it.c",
        type: "choice",
        marks: 1,
        prompt: "Do the boys like pizza? — No, ______ .",
        options: ["they doesn't", "they aren't", "they don't", "he doesn't"],
      },
      { id: "transform-it.d", type: "text", marks: 1, prompt: "Correct the mistake. Write the whole sentence: Does Ali likes ice cream?" },
    ],
  },

  "conversation-errors": {
    id: "conversation-errors",
    title: "Find the Mistakes",
    format: "Correct the Mistake in a Conversation",
    instruction: "Read the conversation between Mum and Karim. Four lines have a mistake. Then answer the items.",
    passageTitle: "In the Kitchen",
    passage: [
      "Karim: My sister don't like cold milk.",
      "Mum: Does she drinks tea?",
      "Karim: No, she doesn't. She always drink juice.",
      "Mum: Do your cousin visit you on Fridays?",
    ],
    subs: [
      { id: "conversation-errors.a", type: "text", marks: 1, prompt: "Write Karim's first line correctly: My sister don't like cold milk." },
      { id: "conversation-errors.b", type: "text", marks: 1, prompt: "Write Mum's first line correctly: Does she drinks tea?" },
      { id: "conversation-errors.c", type: "text", marks: 1, prompt: "Write this sentence correctly: She always drink juice." },
      { id: "conversation-errors.d", type: "text", marks: 1, prompt: "Write Mum's last line correctly: Do your cousin visit you on Fridays?" },
      {
        id: "conversation-errors.e",
        type: "choice",
        marks: 1,
        prompt: "Which part is incorrect? “The boys goes to the park every Sunday.”",
        options: ["The boys", "goes", "to the park", "every Sunday"],
      },
      {
        id: "conversation-errors.f",
        type: "choice",
        marks: 1,
        prompt: "Which sentence is correct?",
        options: ["He doesn't never play chess on Mondays.", "He never doesn't play chess on Mondays.", "He never plays chess on Mondays.", "He not never plays chess on Mondays."],
      },
    ],
  },

  "mine-or-my": {
    id: "mine-or-my",
    title: "Mine or My?",
    format: "Choose, Transform and Spot the Difference",
    instruction: "Choose or write the correct word or sentence.",
    subs: [
      { id: "mine-or-my.a", type: "choice", marks: 1, prompt: "Dana has a new bike. ______ bike is red.", options: ["She", "Hers", "Her", "Mine"] },
      { id: "mine-or-my.b", type: "choice", marks: 1, prompt: "The red bag belongs to me. It is ______ .", options: ["my", "mine", "me", "I"] },
      { id: "mine-or-my.c", type: "text", marks: 1, prompt: "Change the sentence. Use a possessive pronoun: That is their garden. → That garden is ______ ." },
      {
        id: "mine-or-my.d",
        type: "choice",
        marks: 1,
        prompt: "What is the difference between “It is her book.” and “The book is hers.”?",
        options: [
          "“her” comes before a noun, but “hers” stands alone without a noun.",
          "“hers” comes before a noun, but “her” stands alone without a noun.",
          "The two sentences are about different people.",
          "One sentence is singular and the other is plural.",
        ],
      },
      { id: "mine-or-my.e", type: "text", marks: 1, prompt: "The parrot cleans ______ feathers. (Write one word.)" },
      { id: "mine-or-my.f", type: "text", marks: 1, prompt: "You and your brother own the dog. The dog is ______ . (Write one word.)" },
    ],
  },

  "plural-possessive": {
    id: "plural-possessive",
    title: "Plurals and Owners",
    format: "Singular / Plural Transformation and Possessive Forms",
    instruction: "Complete each item.",
    subs: [
      { id: "plural-possessive.a", type: "text", marks: 1, prompt: "Write the plural: one library → two ______" },
      { id: "plural-possessive.b", type: "text", marks: 1, prompt: "Write the plural: one box → two ______" },
      { id: "plural-possessive.c", type: "choice", marks: 1, prompt: "My ______ are clean after I brush them. (tooth)", options: ["tooths", "teeth's", "teeth", "toothes"] },
      { id: "plural-possessive.d", type: "text", marks: 1, prompt: "Rewrite with a possessive noun: the bag of Nour → ______" },
      { id: "plural-possessive.e", type: "text", marks: 1, prompt: "Write the possessive form. The ______ bags are on the table. (women)" },
      {
        id: "plural-possessive.f",
        type: "choice",
        marks: 1,
        prompt: "Two brothers own one dog. Which sentence is correct?",
        options: ["The brother's dog is brown.", "The brothers' dog is brown.", "The brothers dog is brown.", "The brothers's dog is brown."],
      },
    ],
  },
};

/** Mixed order shown to the student (curriculum and grammar are interleaved; not in lesson order). */
export const EXAM_ORDER: string[] = [
  "plural-possessive",
  "clock-times",
  "verb-forms",
  "vocabulary",
  "school-stages",
  "park-dialogue",
  "mine-or-my",
  "senses-body",
  "sentence-detective",
  "dina-family",
  "transform-it",
  "rules-places",
  "articles-adjectives",
  "conversation-errors",
  "rami-day",
  "describe-it",
];

export const EXAM_QUESTIONS: PubQuestion[] = EXAM_ORDER.map((id) => QUESTIONS[id]);

export const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F"];
