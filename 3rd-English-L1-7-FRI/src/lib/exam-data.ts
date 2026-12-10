export type ExamCategory = "curriculum" | "grammar";
export type ItemKind = "choice" | "select" | "text" | "order";

export interface ExamItem {
  id: string;
  prompt: string;
  kind: ItemKind;
  options?: string[];
  tokens?: string[];
  answer: string;
  acceptedAnswers: string[];
  marks: number;
  explanation: string;
  reportPrompt?: string;
  sourceLesson?: string;
}

export interface SourceReference {
  category: ExamCategory;
  repository: string;
  lesson: string;
  files: string[];
  urls: string[];
}

export interface ExamQuestion {
  id: string;
  title: string;
  instruction: string;
  items: ExamItem[];
  passageTitle?: string;
  passage?: string[];
  schedule?: { day: string; lessons: string }[];
  diagram?: "school-map";
  reference: SourceReference;
  markingNote: string;
}

const curriculumRepository = "English-Curriculum-SY";
const curriculumBase = "syrian-english-curriculum-platform/src/data/";
const curriculumUrlBase = "https://github.com/jakm92331-debug/English-Curriculum-SY/blob/main/syrian-english-curriculum-platform/src/data/";
const grammarRepository = "English-Course";
const grammarUrlBase = "https://github.com/johntaylorjt8870-cell/English-Course/blob/main/src/lessons/";

function curriculumSource(lesson: string, lessonNumber: number): SourceReference {
  const file = `grade3Lesson${lessonNumber}.ts`;
  return {
    category: "curriculum",
    repository: curriculumRepository,
    lesson,
    files: [`${curriculumBase}${file}`],
    urls: [`${curriculumUrlBase}${file}`],
  };
}

function grammarSource(lesson: string, lessonNumber: number): SourceReference {
  const file = `lesson${lessonNumber}/data.ts`;
  return {
    category: "grammar",
    repository: grammarRepository,
    lesson,
    files: [`src/lessons/${file}`],
    urls: [`${grammarUrlBase}${file}`],
  };
}

const QUESTION_BANK: ExamQuestion[] = [
  {
    id: "q01",
    title: "Word Translations",
    instruction: "Write the English word or expression for each item.",
    reference: {
      category: "curriculum",
      repository: curriculumRepository,
      lesson: "Back to School; School Subjects; My Lovely School; My Five Senses; My Daily Routine; TV Programmes",
      files: [
        `${curriculumBase}grade3Lesson1.ts`,
        `${curriculumBase}grade3Lesson2.ts`,
        `${curriculumBase}grade3Lesson3.ts`,
        `${curriculumBase}grade3Lesson4.ts`,
        `${curriculumBase}grade3Lesson6.ts`,
        `${curriculumBase}grade3Lesson7.ts`,
      ],
      urls: [1, 2, 3, 4, 6, 7].map((number) => `${curriculumUrlBase}grade3Lesson${number}.ts`),
    },
    markingNote: "Award 1 point for each exact English translation. The question is worth 12 points.",
    items: [
      { id: "q01a", prompt: "جاهز", kind: "text", answer: "ready", acceptedAnswers: ["ready"], marks: 1, explanation: "Ready is the English word taught for this prompt.", reportPrompt: "Translation item 1", sourceLesson: "Back to School" },
      { id: "q01b", prompt: "صَدِيق", kind: "text", answer: "friend", acceptedAnswers: ["friend"], marks: 1, explanation: "Friend is the English word taught for this prompt.", reportPrompt: "Translation item 2", sourceLesson: "Back to School" },
      { id: "q01c", prompt: "مادّة دراسية", kind: "text", answer: "subject", acceptedAnswers: ["subject"], marks: 1, explanation: "Subject is the English word taught for this prompt.", reportPrompt: "Translation item 3", sourceLesson: "School Subjects" },
      { id: "q01d", prompt: "أقلام التَّلوين", kind: "text", answer: "crayons", acceptedAnswers: ["crayons"], marks: 1, explanation: "Crayons is the English word taught for this prompt.", reportPrompt: "Translation item 4", sourceLesson: "School Subjects" },
      { id: "q01e", prompt: "مَلْعَب المَدْرَسة", kind: "text", answer: "playground", acceptedAnswers: ["playground"], marks: 1, explanation: "Playground is the English expression taught for this prompt.", reportPrompt: "Translation item 5", sourceLesson: "My Lovely School" },
      { id: "q01f", prompt: "مَكْتَبة", kind: "text", answer: "library", acceptedAnswers: ["library"], marks: 1, explanation: "Library is the English word taught for this prompt.", reportPrompt: "Translation item 6", sourceLesson: "My Lovely School" },
      { id: "q01g", prompt: "عَيْن", kind: "text", answer: "eye", acceptedAnswers: ["eye"], marks: 1, explanation: "Eye is the English word taught for this prompt.", reportPrompt: "Translation item 7", sourceLesson: "My Five Senses" },
      { id: "q01h", prompt: "فَراشة", kind: "text", answer: "butterfly", acceptedAnswers: ["butterfly"], marks: 1, explanation: "Butterfly is the English word taught for this prompt.", reportPrompt: "Translation item 8", sourceLesson: "My Five Senses" },
      { id: "q01i", prompt: "دائِماً", kind: "text", answer: "always", acceptedAnswers: ["always"], marks: 1, explanation: "Always is the English word taught for this prompt.", reportPrompt: "Translation item 9", sourceLesson: "My Daily Routine" },
      { id: "q01j", prompt: "أَرْكَبُ دَرّاجَتي", kind: "text", answer: "ride my bike", acceptedAnswers: ["ride my bike"], marks: 1, explanation: "Ride my bike is the English expression taught for this prompt.", reportPrompt: "Translation item 10", sourceLesson: "My Daily Routine" },
      { id: "q01k", prompt: "رُسوم مُتَحَرِّكة", kind: "text", answer: "cartoons", acceptedAnswers: ["cartoons"], marks: 1, explanation: "Cartoons is the English word taught for this prompt.", reportPrompt: "Translation item 11", sourceLesson: "TV Programmes" },
      { id: "q01l", prompt: "مُباراة كُرة القَدَم", kind: "text", answer: "football match", acceptedAnswers: ["football match"], marks: 1, explanation: "Football match is the English expression taught for this prompt.", reportPrompt: "Translation item 12", sourceLesson: "TV Programmes" },
    ],
  },
  {
    id: "q02",
    title: "Sentence Parts",
    instruction: "Choose the subject, verb, or object named in each sentence.",
    reference: grammarSource("Sentence Structure (Subject, Verb, Object)", 1),
    markingNote: "Award 1 point for each correctly identified sentence part. The question is worth 6 points.",
    items: [
      { id: "q02a", prompt: "In “Mia opens the door,” which words are the subject?", kind: "choice", options: ["Mia", "opens", "the door", "opens the door"], answer: "Mia", acceptedAnswers: ["Mia"], marks: 1, explanation: "The subject tells who does the action. Mia opens the door." },
      { id: "q02b", prompt: "In “The cat drinks milk,” which word is the verb?", kind: "choice", options: ["The cat", "drinks", "milk", "The cat drinks"], answer: "drinks", acceptedAnswers: ["drinks"], marks: 1, explanation: "The verb tells the action. Drinks is the action in this sentence." },
      { id: "q02c", prompt: "In “Sam plays football,” which word is the object?", kind: "choice", options: ["Sam", "plays", "football", "Sam plays"], answer: "football", acceptedAnswers: ["football"], marks: 1, explanation: "The object receives the action. Sam plays football." },
      { id: "q02d", prompt: "In “The boy reads a book,” which words are the subject?", kind: "choice", options: ["The boy", "reads", "a book", "reads a book"], answer: "The boy", acceptedAnswers: ["The boy"], marks: 1, explanation: "The boy is the person doing the reading, so it is the subject." },
      { id: "q02e", prompt: "In “Sara eats an apple,” which word is the verb?", kind: "choice", options: ["Sara", "eats", "an apple", "Sara eats"], answer: "eats", acceptedAnswers: ["eats"], marks: 1, explanation: "Eats names the action, so it is the verb." },
      { id: "q02f", prompt: "In “The pupils open the book,” which words are the object?", kind: "choice", options: ["The pupils", "open", "the book", "open the book"], answer: "the book", acceptedAnswers: ["the book"], marks: 1, explanation: "The book receives the action of opening, so it is the object." },
    ],
  },
  {
    id: "q03",
    title: "A Tour of a School",
    instruction: "Read the whole conversation. Then answer the questions.",
    passageTitle: "Steve and Joe talk about Joe's school",
    passage: [
      "Steve: Hello, Joe! How are you?",
      "Joe: Hello, Steve! I'm fine. What about you?",
      "Joe: I go to a new school. There are twenty classrooms and a playground.",
      "Joe: Let me show you around! This is the gym. We have Sports here. It's on the left of the music room.",
      "Steve: Where's your classroom, Joe?",
      "Joe: It's upstairs, on the right of the art room.",
      "Steve: Is there a laboratory?",
      "Joe: Yes. There are two laboratories downstairs.",
      "Steve: What's your favourite place, Joe?",
      "Joe: I prefer the library. I can read interesting books.",
    ],
    reference: curriculumSource("My Lovely School", 3),
    markingNote: "Award 1 point for each answer found in the printed conversation. The question is worth 5 points.",
    items: [
      { id: "q03a", prompt: "How many classrooms are there?", kind: "choice", options: ["Twenty-one", "Twenty", "Thirty", "Two"], answer: "Twenty", acceptedAnswers: ["Twenty"], marks: 1, explanation: "Joe says there are twenty classrooms." },
      { id: "q03b", prompt: "Where is the gym?", kind: "choice", options: ["On the left of the music room", "On the right of the art room", "Downstairs", "Next to the library"], answer: "On the left of the music room", acceptedAnswers: ["On the left of the music room"], marks: 1, explanation: "Joe says the gym is on the left of the music room." },
      { id: "q03c", prompt: "How many laboratories are there?", kind: "choice", options: ["One", "Two", "Three", "Four"], answer: "Two", acceptedAnswers: ["Two"], marks: 1, explanation: "Joe says there are two laboratories downstairs." },
      { id: "q03d", prompt: "What is Joe's favourite place?", kind: "choice", options: ["The gym", "The library", "The classroom", "The playground"], answer: "The library", acceptedAnswers: ["The library"], marks: 1, explanation: "Joe says he prefers the library because he can read interesting books there." },
      { id: "q03e", prompt: "Where is Joe's classroom?", kind: "choice", options: ["Upstairs, on the right of the art room", "Downstairs, on the left of the gym", "Outside, next to the playground", "Between the laboratory and library"], answer: "Upstairs, on the right of the art room", acceptedAnswers: ["Upstairs, on the right of the art room"], marks: 1, explanation: "Joe says his classroom is upstairs, on the right of the art room." },
    ],
  },
  {
    id: "q04",
    title: "Pronoun Partners",
    instruction: "Choose the pronoun and form of be that match each subject.",
    reference: grammarSource("Personal Pronouns and Verb to Be", 2),
    markingNote: "Award 1 point for each correct pronoun-and-verb pair. The question is worth 4 points.",
    items: [
      { id: "q04a", prompt: "Replace the subject in “I am happy.”", kind: "choice", options: ["I am", "I is", "He are", "They is"], answer: "I am", acceptedAnswers: ["I am"], marks: 1, explanation: "I goes with am in the verb-to-be table." },
      { id: "q04b", prompt: "Replace “Mia” in “Mia is happy.”", kind: "choice", options: ["She is", "She are", "He is", "They are"], answer: "She is", acceptedAnswers: ["She is"], marks: 1, explanation: "Mia is one girl, so the pronoun is she and the verb is is." },
      { id: "q04c", prompt: "Replace “the book” in “The book is new.”", kind: "choice", options: ["It is", "It are", "They is", "He am"], answer: "It is", acceptedAnswers: ["It is"], marks: 1, explanation: "One thing can be replaced by it, and it goes with is." },
      { id: "q04d", prompt: "Replace “Ben and Mia” in “Ben and Mia are ready.”", kind: "choice", options: ["They are", "They is", "She are", "It is"], answer: "They are", acceptedAnswers: ["They are"], marks: 1, explanation: "Two people can be replaced by they, and they goes with are." },
    ],
  },
  {
    id: "q05",
    title: "Read the Weekly Timetable",
    instruction: "Use the timetable to answer each question.",
    schedule: [
      { day: "Monday", lessons: "Science, Maths, Arabic, English" },
      { day: "Tuesday", lessons: "Arabic, Art, Sports" },
      { day: "Wednesday", lessons: "Music, Art, English, Arabic" },
      { day: "Thursday", lessons: "Art, Maths, Social Studies, Science" },
    ],
    reference: curriculumSource("School Subjects", 2),
    markingNote: "Award 1 point for each answer supported by the displayed timetable. The question is worth 6 points.",
    items: [
      { id: "q05a", prompt: "Which of these subjects is listed on both Monday and Thursday?", kind: "select", options: ["Science", "Music", "Sports", "English"], answer: "Science", acceptedAnswers: ["Science"], marks: 1, explanation: "Among the choices, Science appears in both the Monday and Thursday rows." },
      { id: "q05b", prompt: "How many lessons are listed for Wednesday?", kind: "select", options: ["Two", "Three", "Four", "Five"], answer: "Four", acceptedAnswers: ["Four"], marks: 1, explanation: "Wednesday lists Music, Art, English, and Arabic: four lessons." },
      { id: "q05c", prompt: "Which of these lessons is listed on Tuesday?", kind: "select", options: ["Sports", "Music", "Science", "Social Studies"], answer: "Sports", acceptedAnswers: ["Sports"], marks: 1, explanation: "Among the choices, Sports is listed in the Tuesday row." },
      { id: "q05d", prompt: "Which subject is listed on Tuesday and Wednesday?", kind: "select", options: ["Art", "Maths", "Science", "Social Studies"], answer: "Art", acceptedAnswers: ["Art"], marks: 1, explanation: "Art appears in both the Tuesday and Wednesday rows." },
      { id: "q05e", prompt: "On which day is Social Studies listed?", kind: "select", options: ["Monday", "Tuesday", "Wednesday", "Thursday"], answer: "Thursday", acceptedAnswers: ["Thursday"], marks: 1, explanation: "Social Studies appears in the Thursday row." },
      { id: "q05f", prompt: "Which lesson is listed on Monday but not Tuesday?", kind: "select", options: ["Science", "Art", "Sports", "Music"], answer: "Science", acceptedAnswers: ["Science"], marks: 1, explanation: "Science is in Monday's row and does not appear in Tuesday's row." },
    ],
  },
  {
    id: "q06",
    title: "Complete with Be",
    instruction: "Write am, is, or are in each blank.",
    reference: grammarSource("Verb to Be: Affirmative, Negative, Questions and Short Answers", 3),
    markingNote: "Award 1 point for each correct form of be. The question is worth 6 points.",
    items: [
      { id: "q06a", prompt: "I ___ ready.", kind: "text", answer: "am", acceptedAnswers: ["am"], marks: 1, explanation: "Use am with I." },
      { id: "q06b", prompt: "Mia ___ happy.", kind: "text", answer: "is", acceptedAnswers: ["is"], marks: 1, explanation: "Use is with one person, such as Mia or she." },
      { id: "q06c", prompt: "The books ___ new.", kind: "text", answer: "are", acceptedAnswers: ["are"], marks: 1, explanation: "Use are with plural subjects such as books or they." },
      { id: "q06d", prompt: "The classroom ___ big.", kind: "text", answer: "is", acceptedAnswers: ["is"], marks: 1, explanation: "Classroom is one thing, so use is." },
      { id: "q06e", prompt: "We ___ friends.", kind: "text", answer: "are", acceptedAnswers: ["are"], marks: 1, explanation: "Use are with we." },
      { id: "q06f", prompt: "___ they ready?", kind: "text", answer: "Are", acceptedAnswers: ["are"], marks: 1, explanation: "In a yes-or-no question, are comes before they." },
    ],
  },
  {
    id: "q07",
    title: "Match the Sense",
    instruction: "Choose the body part used for each sense.",
    reference: curriculumSource("My Five Senses", 4),
    markingNote: "Award 1 point for each correct sense-to-body match. The question is worth 6 points.",
    items: [
      { id: "q07a", prompt: "We see with our ...", kind: "choice", options: ["eyes", "nose", "ears", "hands"], answer: "eyes", acceptedAnswers: ["eyes"], marks: 1, explanation: "We see with our eyes." },
      { id: "q07b", prompt: "We hear with our ...", kind: "choice", options: ["ears", "eyes", "nose", "mouth"], answer: "ears", acceptedAnswers: ["ears"], marks: 1, explanation: "We hear with our ears." },
      { id: "q07c", prompt: "I smell with my ...", kind: "choice", options: ["nose", "hands", "eyes", "ears"], answer: "nose", acceptedAnswers: ["nose"], marks: 1, explanation: "We smell with the nose." },
      { id: "q07d", prompt: "We taste with our ...", kind: "choice", options: ["mouth", "eyes", "ears", "hands"], answer: "mouth", acceptedAnswers: ["mouth"], marks: 1, explanation: "We taste with our mouth." },
      { id: "q07e", prompt: "We touch with our ...", kind: "choice", options: ["hands", "nose", "mouth", "eyes"], answer: "hands", acceptedAnswers: ["hands"], marks: 1, explanation: "We touch things with our hands." },
      { id: "q07f", prompt: "Which sentence matches a sense and a body part correctly?", kind: "choice", options: ["I can taste with my mouth.", "I can hear with my nose.", "I can see with my ears.", "I can touch with my eyes."], answer: "I can taste with my mouth.", acceptedAnswers: ["I can taste with my mouth."], marks: 1, explanation: "The mouth is used for taste. The other sentences pair a sense with the wrong body part." },
    ],
  },
  {
    id: "q08",
    title: "Choose an Article",
    instruction: "Choose a, an, or the for each blank.",
    reference: grammarSource("Nouns and Articles (a/an/the)", 4),
    markingNote: "Award 1 point for each correct article. The question is worth 6 points.",
    items: [
      { id: "q08a", prompt: "Sara is ___ engineer.", kind: "choice", options: ["a", "an", "the"], answer: "an", acceptedAnswers: ["an"], marks: 1, explanation: "Use an before engineer, which begins with a vowel sound." },
      { id: "q08b", prompt: "Khalil is ___ student.", kind: "choice", options: ["a", "an", "the"], answer: "a", acceptedAnswers: ["a"], marks: 1, explanation: "Use a before the singular noun student, which begins with a consonant sound." },
      { id: "q08c", prompt: "I have a book. ___ book is blue.", kind: "choice", options: ["a", "an", "the"], answer: "the", acceptedAnswers: ["the"], marks: 1, explanation: "The second sentence means the same book already mentioned, so use the." },
      { id: "q08d", prompt: "I can see ___ apple.", kind: "choice", options: ["a", "an", "the"], answer: "an", acceptedAnswers: ["an"], marks: 1, explanation: "Use an before apple, which begins with a vowel sound." },
      { id: "q08e", prompt: "This is ___ car.", kind: "choice", options: ["a", "an", "the"], answer: "a", acceptedAnswers: ["a"], marks: 1, explanation: "Use a before the singular noun car, which begins with a consonant sound." },
      { id: "q08f", prompt: "There is ___ egg on the table.", kind: "choice", options: ["a", "an", "the"], answer: "an", acceptedAnswers: ["an"], marks: 1, explanation: "Use an before egg, which begins with a vowel sound." },
    ],
  },
  {
    id: "q09",
    title: "Everyday Routines",
    instruction: "Put the frequency words in order and answer the routine questions.",
    reference: curriculumSource("My Daily Routine", 6),
    markingNote: "Award 1 point for each correct answer. The order item must have all five words in the correct sequence.",
    items: [
      { id: "q09a", prompt: "Put these words in order from most often to least often.", kind: "order", tokens: ["never", "often", "always", "sometimes", "usually"], answer: "always, usually, often, sometimes, never", acceptedAnswers: ["always, usually, often, sometimes, never"], marks: 1, explanation: "The source lesson orders them from most often to least often: always, usually, often, sometimes, never." },
      { id: "q09b", prompt: "Which word means every day?", kind: "choice", options: ["always", "usually", "sometimes", "never"], answer: "always", acceptedAnswers: ["always"], marks: 1, explanation: "Always means the action happens every day in the lesson's frequency scale." },
      { id: "q09c", prompt: "Complete: I ___ my teeth.", kind: "choice", options: ["brush", "ride", "read", "tidy"], answer: "brush", acceptedAnswers: ["brush"], marks: 1, explanation: "Brush my teeth is a daily-routine expression from the lesson." },
      { id: "q09d", prompt: "Which phrase means putting your bedroom in order?", kind: "choice", options: ["tidy my bedroom", "ride my bike", "read a story", "wash my hands"], answer: "tidy my bedroom", acceptedAnswers: ["tidy my bedroom"], marks: 1, explanation: "Tidy my bedroom is the routine phrase for putting the bedroom in order." },
      { id: "q09e", prompt: "Which word means zero days?", kind: "choice", options: ["never", "always", "often", "sometimes"], answer: "never", acceptedAnswers: ["never"], marks: 1, explanation: "Never is shown as zero days in the source lesson's frequency table." },
      { id: "q09f", prompt: "Which routine phrase tells you to clean your face?", kind: "choice", options: ["wash my face", "ride my bike", "read a story", "play chess"], answer: "wash my face", acceptedAnswers: ["wash my face"], marks: 1, explanation: "Wash my face is the daily-routine expression for cleaning your face." },
    ],
  },
  {
    id: "q10",
    title: "Adjective Detectives",
    instruction: "Find describing words and build a correct sentence.",
    reference: grammarSource("Adjectives and Descriptive Sentences", 5),
    markingNote: "Award 1 point for each correctly identified or ordered adjective sentence. The question is worth 6 points.",
    items: [
      { id: "q10a", prompt: "In “The car is fast,” which word describes the car?", kind: "choice", options: ["The", "car", "is", "fast"], answer: "fast", acceptedAnswers: ["fast"], marks: 1, explanation: "Fast describes the car, so it is the adjective." },
      { id: "q10b", prompt: "In “Sara is happy,” which word is the adjective?", kind: "choice", options: ["Sara", "is", "happy", "are"], answer: "happy", acceptedAnswers: ["happy"], marks: 1, explanation: "Happy describes Sara." },
      { id: "q10c", prompt: "Choose the correct sentence.", kind: "choice", options: ["The book is big.", "The book big is.", "The book is a big.", "The big is book."], answer: "The book is big.", acceptedAnswers: ["The book is big."], marks: 1, explanation: "A descriptive sentence uses the subject, then be, then the adjective: The book is big." },
      { id: "q10d", prompt: "Choose the correct sentence about the cat.", kind: "choice", options: ["The cat is small.", "The cat small is.", "Small the cat is.", "The cat is a small."], answer: "The cat is small.", acceptedAnswers: ["The cat is small."], marks: 1, explanation: "The adjective follows is here, and it does not need a before it." },
      { id: "q10e", prompt: "Choose the correct sentence about more than one car.", kind: "choice", options: ["The cars are fast.", "The cars are fasts.", "The cars is fast.", "The car are fast."], answer: "The cars are fast.", acceptedAnswers: ["The cars are fast."], marks: 1, explanation: "The subject cars takes are, while the adjective fast does not add s." },
      { id: "q10f", prompt: "Put the words in the correct order.", kind: "order", tokens: ["is", "The book", "blue"], answer: "The book is blue", acceptedAnswers: ["The book is blue", "The book is blue."], marks: 1, explanation: "The order is subject + be + adjective: The book is blue." },
    ],
  },
  {
    id: "q11",
    title: "TV Programme Guide",
    instruction: "Read the whole family conversation. Then answer the questions.",
    passageTitle: "Today's programmes",
    passage: [
      "Dad: What time does the football match start?",
      "Sam: It starts at half past two. Let's watch it together.",
      "Sara: I don't like football. I prefer cartoons. They start at quarter to four.",
      "Grandpa: Does the quiz show start at three o'clock?",
      "Sam: No, it doesn't. It starts at five o'clock.",
      "Mona: I love films. There is a good film tonight. It starts at quarter past six.",
      "Mum: The cooking programme starts at ten o'clock in the morning.",
    ],
    reference: curriculumSource("TV Programmes", 7),
    markingNote: "Award 1 point for each detail correctly found in the printed dialogue. The question is worth 6 points.",
    items: [
      { id: "q11a", prompt: "What time does the football match start?", kind: "choice", options: ["At quarter to four", "At half past two", "At five o'clock", "At quarter past six"], answer: "At half past two", acceptedAnswers: ["At half past two"], marks: 1, explanation: "Sam says the football match starts at half past two." },
      { id: "q11b", prompt: "Which programme does Sara prefer?", kind: "choice", options: ["Cartoons", "Films", "The cooking programme", "The football match"], answer: "Cartoons", acceptedAnswers: ["Cartoons"], marks: 1, explanation: "Sara says she prefers cartoons." },
      { id: "q11c", prompt: "What time does the quiz show start?", kind: "choice", options: ["At three o'clock", "At five o'clock", "At ten o'clock", "At quarter to four"], answer: "At five o'clock", acceptedAnswers: ["At five o'clock"], marks: 1, explanation: "Sam corrects the guess and says it starts at five o'clock." },
      { id: "q11d", prompt: "What time does the film start?", kind: "choice", options: ["At half past two", "At quarter past six", "At five o'clock", "At ten o'clock"], answer: "At quarter past six", acceptedAnswers: ["At quarter past six"], marks: 1, explanation: "Mona says the film starts at quarter past six." },
      { id: "q11e", prompt: "When does the cooking programme start?", kind: "choice", options: ["At ten o'clock in the morning", "At quarter to four", "At half past two", "At quarter past six"], answer: "At ten o'clock in the morning", acceptedAnswers: ["At ten o'clock in the morning"], marks: 1, explanation: "Mum says the cooking programme starts at ten o'clock in the morning." },
      { id: "q11f", prompt: "What does Sara say she does not like?", kind: "choice", options: ["Football", "Cartoons", "Films", "Cooking programmes"], answer: "Football", acceptedAnswers: ["Football"], marks: 1, explanation: "Sara says, “I don't like football.”" },
    ],
  },
  {
    id: "q12",
    title: "Whose Things?",
    instruction: "Write the possessive adjective that completes each sentence.",
    reference: grammarSource("Possessive Adjectives", 16),
    markingNote: "Award 1 point for each correct possessive adjective before the noun. The question is worth 7 points.",
    items: [
      { id: "q12a", prompt: "I have a notebook. It is ___ notebook.", kind: "text", answer: "my", acceptedAnswers: ["my"], marks: 1, explanation: "Use my with I. A possessive adjective comes before its noun." },
      { id: "q12b", prompt: "You have a bag. It is ___ bag.", kind: "text", answer: "your", acceptedAnswers: ["your"], marks: 1, explanation: "Use your with you, before the noun bag." },
      { id: "q12c", prompt: "Ben has a bicycle. It is ___ bicycle.", kind: "text", answer: "his", acceptedAnswers: ["his"], marks: 1, explanation: "Use his for one boy or man, before the noun bicycle." },
      { id: "q12d", prompt: "Mia has a book. It is ___ book.", kind: "text", answer: "her", acceptedAnswers: ["her"], marks: 1, explanation: "Use her for one girl or woman, before the noun book." },
      { id: "q12e", prompt: "A robot has a battery. ___ battery is small.", kind: "text", answer: "Its", acceptedAnswers: ["its"], marks: 1, explanation: "Use its for one animal or thing, before the noun battery." },
      { id: "q12f", prompt: "We have a project. It is ___ project.", kind: "text", answer: "our", acceptedAnswers: ["our"], marks: 1, explanation: "Use our with we, before the noun project." },
      { id: "q12g", prompt: "The children have books. They are ___ books.", kind: "text", answer: "their", acceptedAnswers: ["their"], marks: 1, explanation: "Use their with they, before the noun books." },
    ],
  },
  {
    id: "q13",
    title: "Look at the School Map",
    instruction: "Use the picture to answer each question.",
    diagram: "school-map",
    reference: curriculumSource("Revision 1", 5),
    markingNote: "Award 1 point for each answer shown in the school map. The question is worth 6 points.",
    items: [
      { id: "q13a", prompt: "Which rooms are upstairs?", kind: "choice", options: ["Classrooms", "The laboratory and library", "The playground", "The gym and cafeteria"], answer: "Classrooms", acceptedAnswers: ["Classrooms"], marks: 1, explanation: "The source school picture places the classrooms upstairs." },
      { id: "q13b", prompt: "The laboratory is ... of the library.", kind: "choice", options: ["on the left", "on the right", "upstairs", "outside"], answer: "on the left", acceptedAnswers: ["on the left"], marks: 1, explanation: "The laboratory is downstairs on the left of the library." },
      { id: "q13c", prompt: "Where are the pupils playing basketball?", kind: "choice", options: ["In the playground", "In the library", "In the laboratory", "Upstairs"], answer: "In the playground", acceptedAnswers: ["In the playground"], marks: 1, explanation: "The pupils are playing basketball in the playground." },
      { id: "q13d", prompt: "Where is the teacher?", kind: "choice", options: ["Outside", "In the library", "In the laboratory", "Upstairs"], answer: "Outside", acceptedAnswers: ["Outside"], marks: 1, explanation: "The teacher is shown outside the school." },
      { id: "q13e", prompt: "Which room is downstairs to the right of the laboratory?", kind: "choice", options: ["The library", "The classroom", "The playground", "The art room"], answer: "The library", acceptedAnswers: ["The library"], marks: 1, explanation: "The library is downstairs immediately to the right of the laboratory on the map." },
      { id: "q13f", prompt: "What are the pupils playing?", kind: "choice", options: ["Basketball", "Football", "Sports", "Music"], answer: "Basketball", acceptedAnswers: ["Basketball"], marks: 1, explanation: "The revision picture shows pupils playing basketball." },
    ],
  },
  {
    id: "q14",
    title: "Ownership Words",
    instruction: "Choose the possessive pronoun that completes each sentence.",
    reference: grammarSource("Possessive Pronouns", 17),
    markingNote: "Award 1 point for each correct standalone possessive pronoun. The question is worth 6 points.",
    items: [
      { id: "q14a", prompt: "This book belongs to me. It is ___.", kind: "choice", options: ["mine", "my", "I", "me"], answer: "mine", acceptedAnswers: ["mine"], marks: 1, explanation: "Mine stands alone and means the book belongs to me. My must come before a noun." },
      { id: "q14b", prompt: "The blue bag belongs to you. It is ___.", kind: "choice", options: ["yours", "your", "you're", "our"], answer: "yours", acceptedAnswers: ["yours"], marks: 1, explanation: "Yours stands alone and means the bag belongs to you." },
      { id: "q14c", prompt: "The bicycle belongs to Ben. It is ___.", kind: "choice", options: ["his", "he", "him", "her"], answer: "his", acceptedAnswers: ["his"], marks: 1, explanation: "His can stand alone to show that the bicycle belongs to Ben." },
      { id: "q14d", prompt: "The ball belongs to Mia. It is ___.", kind: "choice", options: ["hers", "her", "she", "his"], answer: "hers", acceptedAnswers: ["hers"], marks: 1, explanation: "Hers stands alone and means the ball belongs to Mia." },
      { id: "q14e", prompt: "The house belongs to us. It is ___.", kind: "choice", options: ["ours", "our", "we", "theirs"], answer: "ours", acceptedAnswers: ["ours"], marks: 1, explanation: "Ours stands alone and means the house belongs to us." },
      { id: "q14f", prompt: "The books belong to them. They are ___.", kind: "choice", options: ["theirs", "their", "them", "ours"], answer: "theirs", acceptedAnswers: ["theirs"], marks: 1, explanation: "Theirs stands alone and means the books belong to them." },
    ],
  },
  {
    id: "q15",
    title: "The First Day at School",
    instruction: "Read the whole story conversation. Then complete or choose each answer.",
    passageTitle: "John, Carla, and Zak meet at school",
    passage: [
      "Dad: John! Carla! Are you ready?",
      "John: Yes, Dad. I'm very excited to meet my friends.",
      "Carla: It's my first day at school.",
      "John: Hi, Ted! How are you?",
      "Ted: I'm fine. Thank you.",
      "John: This is my sister, Carla.",
      "John: Look! That is a new pupil.",
      "Ted: Let's talk to him.",
      "John: Good idea!",
      "John: Hello, I'm John.",
      "Zak: Hello, I'm Zak. I'm in grade three.",
      "John: Where do you live, Zak?",
      "Zak: I live in a flat with my parents, and I've got a little brother.",
      "Miss Maria: Good morning. I'm Miss Maria.",
      "Children: Good morning, Miss Maria.",
      "Miss Maria: Welcome back to school.",
    ],
    reference: curriculumSource("Back to School", 1),
    markingNote: "Award 1 point for each fact read correctly from the complete conversation. The question is worth 6 points.",
    items: [
      { id: "q15a", prompt: "Who is Carla's brother?", kind: "text", answer: "John", acceptedAnswers: ["John"], marks: 1, explanation: "John introduces Carla as his sister, so John is Carla's brother." },
      { id: "q15b", prompt: "Zak is in grade ___.", kind: "text", answer: "three", acceptedAnswers: ["three", "3"], marks: 1, explanation: "Zak says he is in grade three." },
      { id: "q15c", prompt: "Zak lives in a ___.", kind: "text", answer: "flat", acceptedAnswers: ["flat", "a flat"], marks: 1, explanation: "Zak says he lives in a flat with his parents." },
      { id: "q15d", prompt: "Zak lives with his ___.", kind: "text", answer: "parents", acceptedAnswers: ["parents", "his parents"], marks: 1, explanation: "Zak says he lives with his parents." },
      { id: "q15e", prompt: "Who says “Good morning” to the children?", kind: "choice", options: ["Miss Maria", "Ted", "John", "Zak"], answer: "Miss Maria", acceptedAnswers: ["Miss Maria"], marks: 1, explanation: "Miss Maria greets the children with “Good morning.”" },
      { id: "q15f", prompt: "Complete the teacher's welcome: “Welcome back to ___.”", kind: "text", answer: "school", acceptedAnswers: ["school"], marks: 1, explanation: "Miss Maria says, “Welcome back to school.”" },
    ],
  },
  {
    id: "q16",
    title: "Ask and Answer with Be",
    instruction: "Write a short answer that matches each question and the yes or no cue.",
    reference: grammarSource("Verb to Be: Affirmative, Negative, Questions and Short Answers", 3),
    markingNote: "Award 1 point for each correct short answer. Accept the listed full and contracted negative forms. The question is worth 6 points.",
    items: [
      { id: "q16a", prompt: "Is the pencil new? (Yes)", kind: "text", answer: "Yes, it is.", acceptedAnswers: ["Yes, it is", "Yes it is"], marks: 1, explanation: "A singular thing is answered with it: Yes, it is." },
      { id: "q16b", prompt: "Are the books ready? (Yes)", kind: "text", answer: "Yes, they are.", acceptedAnswers: ["Yes, they are", "Yes they are"], marks: 1, explanation: "A plural subject is answered with they: Yes, they are." },
      { id: "q16c", prompt: "Is Ben ready? (No)", kind: "text", answer: "No, he isn't.", acceptedAnswers: ["No, he isn't", "No, he is not", "No he isn't", "No he is not"], marks: 1, explanation: "The short negative answer for Ben uses he and is not: No, he isn't." },
      { id: "q16d", prompt: "Are Mia and Lee late? (No)", kind: "text", answer: "No, they aren't.", acceptedAnswers: ["No, they aren't", "No, they are not", "No they aren't", "No they are not"], marks: 1, explanation: "The short negative answer for two people uses they and are not: No, they aren't." },
      { id: "q16e", prompt: "Are you ready? (Yes)", kind: "text", answer: "Yes, I am.", acceptedAnswers: ["Yes, I am", "Yes I am"], marks: 1, explanation: "When the question asks you, the short answer uses I am: Yes, I am." },
      { id: "q16f", prompt: "Am I ready? (Yes)", kind: "text", answer: "Yes, you are.", acceptedAnswers: ["Yes, you are", "Yes you are"], marks: 1, explanation: "When someone asks Am I?, the person answering uses you are: Yes, you are." },
    ],
  },
];

const SHUFFLED_QUESTION_IDS = [
  "q01", "q02", "q04", "q03", "q05", "q08", "q07", "q06",
  "q10", "q09", "q11", "q12", "q13", "q16", "q14", "q15",
] as const;

export const QUESTIONS: ExamQuestion[] = SHUFFLED_QUESTION_IDS.map((id) => {
  const question = QUESTION_BANK.find((candidate) => candidate.id === id);
  if (!question) throw new Error(`Missing exam question ${id}`);
  return question;
});

export const TOTAL_QUESTIONS = QUESTIONS.length;
export const TOTAL_MARKS = QUESTIONS.reduce(
  (total, question) => total + question.items.reduce((sum, item) => sum + item.marks, 0),
  0,
);

export const DEFAULT_TEACHER_PASSWORD = "somer173";
