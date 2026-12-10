import type {
  ChoiceSubQuestion,
  ExamSource,
  MainQuestion,
  OrderSubQuestion,
  SubQuestion,
  TextSubQuestion,
} from "./types";

const CURRICULUM_REPOSITORY = "English-Curriculum-SY";
const CURRICULUM_URL = "https://github.com/jakm92331-debug/English-Curriculum-SY";
const GRAMMAR_REPOSITORY = "English-Course";
const GRAMMAR_URL = "https://github.com/johntaylorjt8870-cell/English-Course";
const CURRICULUM_PATH = "syrian-english-curriculum-platform/src/data/";

function choice(
  id: string,
  prompt: string,
  options: [string, string, string, string],
  answer: number,
  explanation: string,
): ChoiceSubQuestion {
  return { id, kind: "choice", prompt, options, answer, marks: 1, explanation };
}

function text(
  id: string,
  prompt: string,
  accepted: string[],
  explanation: string,
  extra: { arabic?: string; placeholder?: string } = {},
): TextSubQuestion {
  return { id, kind: "text", prompt, accepted, marks: 1, explanation, ...extra };
}

function order(
  id: string,
  prompt: string,
  tokens: string[],
  answer: string[],
  explanation: string,
): OrderSubQuestion {
  return { id, kind: "order", prompt, tokens, answer, marks: 1, explanation };
}

const EXACT_RULE =
  "Each part is worth 1 mark. A complete correct answer earns 1 mark; an incorrect or incomplete answer earns 0. Capital letters and final punctuation are ignored in typed answers.";
const ORDER_RULE =
  "Each part is worth 1 mark. Ordering earns 1 mark only for the exact sequence. An attempted sequence earns 0.5 mark when at least half of its words are in the correct positions; otherwise it earns 0. Other parts follow the exact-answer rule.";
const VOCABULARY_RULE =
  "There are exactly 12 items worth 1 mark each. The required English word or expression must be correct. Capital letters are ignored. Listed accepted variants receive full credit; missing words, extra unrelated words, and spelling errors receive 0.";

function main(
  id: string,
  title: string,
  instruction: string,
  source: ExamSource,
  lesson: string,
  sourceFile: string,
  subQuestions: SubQuestion[],
  extras: Partial<MainQuestion> = {},
): MainQuestion {
  return {
    id,
    title,
    instruction,
    source,
    repository: source === "curriculum" ? CURRICULUM_REPOSITORY : GRAMMAR_REPOSITORY,
    repositoryUrl: source === "curriculum" ? CURRICULUM_URL : GRAMMAR_URL,
    lesson,
    sourceFile,
    markingNote: subQuestions.some((item) => item.kind === "order") ? ORDER_RULE : EXACT_RULE,
    subQuestions,
    ...extras,
  };
}

const questions: MainQuestion[] = [
  main(
    "c-greetings",
    "A New Friend",
    "Read the short conversation, then complete all eight parts.",
    "curriculum",
    "Nice to Meet You",
    `${CURRICULUM_PATH}grade4Lesson1.ts`,
    [
      choice("c-greetings-1", "What does Sami say after “Nice to meet you.”?", ["Goodbye, Mira.", "Nice to meet you, too.", "I am fine, thanks.", "My name's Mira."], 1, "Sami returns the greeting with “Nice to meet you, too.”"),
      choice("c-greetings-2", "Where is Sami from?", ["Lebanon", "London", "Syria", "Damascus School"], 2, "Sami says, “I'm from Syria.”"),
      text("c-greetings-3", "Complete Mira's first sentence: “Hello! ___ name's Mira.”", ["my"], "We say “My name's Mira” to give our name."),
      order("c-greetings-4", "Make the question that asks for a name.", ["your", "What's", "name?"], ["What's", "your", "name?"], "The question is “What's your name?”"),
      choice("c-greetings-5", "Choose the best reply to “How are you?”", ["I'm from Syria.", "I'm fine, thank you.", "My name's Sami.", "Nice to meet you."], 1, "“I'm fine, thank you” answers a question about how someone is."),
      text("c-greetings-6", "Complete the polite sentence: “Nice to meet ___, Sami.”", ["you"], "The complete expression is “Nice to meet you.”"),
      order("c-greetings-7", "Put the words in order to ask how someone is.", ["are", "How", "you?"], ["How", "are", "you?"], "The correct question is “How are you?”"),
      choice("c-greetings-8", "Which sentence introduces a friend?", ["This is my friend, Paul.", "That is my house.", "He is from Lebanon.", "I am fine, thanks."], 0, "“This is my friend, Paul” introduces Paul as a friend."),
    ],
    {
      passage: {
        title: "At the school gate",
        lines: [
          "Mira: Hello! My name's Mira. What's your name?",
          "Sami: My name's Sami. Nice to meet you.",
          "Mira: Nice to meet you, too. How are you?",
          "Sami: I'm fine, thank you.",
          "Mira: Where are you from?",
          "Sami: I'm from Syria.",
        ],
      },
    },
  ),
  main(
    "c-family",
    "Family Notes",
    "Use the family notes and what you know about describing people.",
    "curriculum",
    "My Family",
    `${CURRICULUM_PATH}grade4Lesson2.ts`,
    [
      choice("c-family-1", "Who is Omar's mother?", ["Lina", "Mona", "Dalia", "Mira"], 1, "The notes say that Mona is Omar's mother."),
      choice("c-family-2", "What is Omar's hair like?", ["Long and brown", "Short and black", "Short and white", "Long and blond"], 1, "Omar has short black hair."),
      choice("c-family-3", "Who is Lina?", ["Omar's sister", "Omar's mother", "Omar's grandmother", "Omar's friend"], 0, "The notes identify Lina as Omar's little sister."),
      text("c-family-4", "Complete the family word: Mona is Omar's ___.", ["mother", "mum", "mom"], "Mona is Omar's mother. “Mum” and “mom” are also natural family words."),
      choice("c-family-5", "What colour are Lina's eyes?", ["Green", "Brown", "Blue", "Black"], 2, "The notes say that Lina has blue eyes."),
      choice("c-family-6", "Who has white hair?", ["Omar", "Lina", "Mona", "Omar's grandfather"], 3, "Omar's grandfather has white hair."),
      order("c-family-7", "Make a sentence about Mona's hair.", ["has", "She", "long brown hair."], ["She", "has", "long brown hair."], "The sentence is “She has long brown hair.”"),
      text("c-family-8", "Complete the description: Omar ___ short black hair.", ["has got", "has"], "Both “Omar has got short black hair” and “Omar has short black hair” describe his hair correctly."),
    ],
    {
      passage: {
        title: "Omar's family",
        lines: [
          "Omar is tall. He has short black hair.",
          "Mona is his mother. She has long brown hair.",
          "Lina is his little sister. She has blue eyes.",
          "His grandfather has white hair.",
        ],
      },
    },
  ),
  main(
    "c-routine",
    "A Morning Plan",
    "Read about Adam's morning, then answer every part.",
    "curriculum",
    "Daily Routine",
    `${CURRICULUM_PATH}grade4Lesson3.ts`,
    [
      choice("c-routine-1", "What time does Adam wake up?", ["Six o'clock", "Half past six", "Quarter past seven", "Seven o'clock"], 0, "The first sentence says that Adam wakes up at six o'clock."),
      text("c-routine-2", "Complete with the correct form: Adam ___ up at six o'clock. (wake)", ["wakes"], "Adam is one person, so the present-simple verb is “wakes”."),
      choice("c-routine-3", "What does Adam do before breakfast?", ["He goes to work.", "He washes his face and brushes his teeth.", "He plays football.", "He watches TV."], 1, "Adam washes his face and brushes his teeth before he has breakfast."),
      choice("c-routine-4", "What time does Adam have breakfast?", ["Six o'clock", "Quarter past six", "Half past six", "Quarter to seven"], 2, "Breakfast is at half past six, or 6:30."),
      order("c-routine-5", "Put the words in order.", ["his face.", "He", "washes"], ["He", "washes", "his face."], "The correct sentence is “He washes his face.”"),
      choice("c-routine-6", "How do we say 7:15 in words?", ["Quarter to seven", "Half past seven", "Quarter past seven", "Seven o'clock"], 2, "7:15 is quarter past seven."),
      text("c-routine-7", "Complete with the correct form: My mum ___ breakfast every morning. (make)", ["makes"], "With “my mum”, we use “makes” in the present simple."),
      order("c-routine-8", "Put the frequency word in the correct place.", ["usually", "I", "brush my teeth."], ["I", "usually", "brush my teeth."], "“Usually” comes before the main verb: “I usually brush my teeth.”"),
    ],
    {
      passage: {
        title: "Adam's morning",
        lines: [
          "Adam wakes up at six o'clock.",
          "He washes his face and brushes his teeth.",
          "He has breakfast at half past six.",
          "He goes to school at quarter past seven.",
        ],
      },
    },
  ),
  main(
    "c-house",
    "At Home",
    "Read about Nora's home and complete the eight tasks.",
    "curriculum",
    "My House",
    `${CURRICULUM_PATH}grade4Lesson4.ts`,
    [
      choice("c-house-1", "Where does Nora live?", ["In a small apartment", "On a farm", "In a big house with a garden", "In a cottage"], 0, "The first sentence says that Nora lives in a small apartment."),
      choice("c-house-2", "How many beds are in the bedroom?", ["One", "Two", "Three", "Four"], 1, "The text says, “There are two beds in the bedroom.”"),
      choice("c-house-3", "Where is the refrigerator?", ["In the bedroom", "In the living room", "In the kitchen", "In the garden"], 2, "The refrigerator and the sink are in the kitchen."),
      text("c-house-4", "Complete: There ___ a sofa in the living room.", ["is"], "We use “there is” with one sofa."),
      text("c-house-5", "Complete: There ___ two beds in the bedroom.", ["are"], "We use “there are” with the plural words “two beds”."),
      choice("c-house-6", "Which sentence matches the information about the garden?", ["There is a big garden.", "There are two gardens.", "There isn't a garden.", "The garden is in the kitchen."], 2, "The text clearly says, “There isn't a garden.”"),
      choice("c-house-7", "Which thing belongs in a bedroom?", ["Refrigerator", "Sink", "Bed", "Dishes"], 2, "A bed is furniture that belongs in a bedroom."),
      order("c-house-8", "Put the words in order to describe the sink.", ["in the kitchen.", "The sink", "is"], ["The sink", "is", "in the kitchen."], "The sentence is “The sink is in the kitchen.”"),
    ],
    {
      passage: {
        title: "Nora's apartment",
        lines: [
          "Nora lives in a small apartment.",
          "There is a sofa and a lamp in the living room.",
          "There are two beds in the bedroom.",
          "The refrigerator and the sink are in the kitchen.",
          "There isn't a garden.",
        ],
      },
    },
  ),
  main(
    "c-subjects",
    "My School Day",
    "Match each classroom activity to a subject, then complete two sentences.",
    "curriculum",
    "School Subjects",
    `${CURRICULUM_PATH}grade4Lesson5.ts`,
    [
      choice("c-subjects-1", "We learn about countries and maps in ___.", ["History", "Geography", "Science", "Maths"], 1, "Countries and maps belong to geography."),
      choice("c-subjects-2", "We study plants and do experiments in ___.", ["Science", "Art", "Music", "Sports"], 0, "Plants and experiments are part of science."),
      choice("c-subjects-3", "We sing and play instruments in ___.", ["English", "History", "Music", "Maths"], 2, "Singing and playing instruments are music activities."),
      choice("c-subjects-4", "We add numbers in ___.", ["Art", "Maths", "Geography", "English"], 1, "Adding numbers is a maths activity."),
      choice("c-subjects-5", "We draw and paint in ___.", ["Science", "Sports", "History", "Art"], 3, "Drawing and painting are art activities."),
      choice("c-subjects-6", "We read stories and learn new words in ___.", ["English", "Maths", "Science", "Sports"], 0, "Stories and new words are part of English lessons."),
      text("c-subjects-7", "Complete the sentence: I am good ___ art.", ["at"], "The expression is “good at”: “I am good at art.”"),
      choice("c-subjects-8", "Which sentence gives a positive opinion about history?", ["History is boring.", "History is difficult.", "History is interesting.", "History isn't great."], 2, "“History is interesting” gives a positive opinion using an adjective from the lesson."),
    ],
    { wordBank: ["art", "English", "geography", "history", "maths", "music", "science", "sports"] },
  ),
  main(
    "c-places",
    "Different Places",
    "Read where the children live, then choose or write the correct place words.",
    "curriculum",
    "Where I Live",
    `${CURRICULUM_PATH}grade4Lesson6.ts`,
    [
      choice("c-places-1", "Where does Rana live?", ["In a city", "In a village", "On a farm", "By the sea"], 1, "Rana says that she lives in a village."),
      choice("c-places-2", "What is near Rana's house?", ["A river", "A city", "A farm", "A school"], 0, "Rana's house is by a river."),
      choice("c-places-3", "Where does Tarek live?", ["In Damascus", "In a village house", "On a farm", "By a river"], 2, "The notes say that Tarek lives on a farm."),
      choice("c-places-4", "Where is Hala's house?", ["In the country", "On a hill", "By the sea", "In Damascus"], 3, "Hala lives in a small house in Damascus."),
      text("c-places-5", "Complete with in, on or by: Rana's house is ___ a river.", ["by"], "We use “by” for a home beside a river."),
      text("c-places-6", "Complete with in, on or by: Tarek lives ___ a farm.", ["on"], "The correct expression is “on a farm”."),
      choice("c-places-7", "Hala lives ___ Damascus.", ["on", "by", "in", "at"], 2, "We use “in” with a city: “in Damascus”."),
      order("c-places-8", "Put the words in order.", ["in the country.", "Tarek", "lives"], ["Tarek", "lives", "in the country."], "The complete sentence is “Tarek lives in the country.”"),
    ],
    {
      passage: {
        title: "Three homes",
        lines: [
          "Rana lives in a village. Her house is by a river.",
          "Tarek lives on a farm in the country.",
          "Hala lives in a small house in Damascus. It is comfortable.",
        ],
      },
    },
  ),
  main(
    "c-hobbies",
    "Free-Time Fun",
    "Read about Leen and Omar, then complete all the activity tasks.",
    "curriculum",
    "Hobbies and Interests",
    `${CURRICULUM_PATH}grade4Lesson7.ts`,
    [
      choice("c-hobbies-1", "What does Leen love?", ["Painting", "Playing chess", "Running", "Listening to music"], 0, "The first sentence says that Leen loves painting."),
      choice("c-hobbies-2", "When does Leen usually paint?", ["Every morning", "At the weekend", "Twice a day", "In the evening"], 1, "Leen usually paints at the weekend."),
      choice("c-hobbies-3", "What does Omar like doing?", ["Farming", "Dancing", "Playing chess", "Swimming"], 2, "Omar likes playing chess."),
      choice("c-hobbies-4", "How often does Omar play chess?", ["Every day", "Once a week", "Twice a week", "Never"], 2, "The text says that he plays twice a week."),
      text("c-hobbies-5", "Complete with the correct form: Leen loves ___. (paint)", ["painting"], "After “loves”, the lesson uses the -ing form: “loves painting”."),
      choice("c-hobbies-6", "Choose the correct activity sentence.", ["I like read books.", "I like reading books.", "I like reads books.", "I reading like books."], 1, "The pattern is “like + verb-ing”: “I like reading books.”"),
      order("c-hobbies-7", "Put the frequency word in the correct place.", ["usually", "She", "paints."], ["She", "usually", "paints."], "The sentence is “She usually paints.”"),
      order("c-hobbies-8", "Put the words in order.", ["sometimes", "He", "listens to music."], ["He", "sometimes", "listens to music."], "“Sometimes” comes before the main verb: “He sometimes listens to music.”"),
    ],
    {
      passage: {
        title: "After school",
        lines: [
          "Leen loves painting. She usually paints at the weekend.",
          "Omar likes playing chess. He plays twice a week.",
          "He sometimes listens to music with his sister.",
        ],
      },
    },
  ),
  main(
    "c-vocabulary",
    "Word Power",
    "Write the English word or expression for each prompt. Write one answer in every box.",
    "curriculum",
    "Vocabulary from Nice to Meet You, My Family, Daily Routine, My House, School Subjects, Where I Live, and Hobbies and Interests",
    `${CURRICULUM_PATH}grade4Lesson1.ts; ${CURRICULUM_PATH}grade4Lesson2.ts; ${CURRICULUM_PATH}grade4Lesson3.ts; ${CURRICULUM_PATH}grade4Lesson4.ts; ${CURRICULUM_PATH}grade4Lesson5.ts; ${CURRICULUM_PATH}grade4Lesson6.ts; ${CURRICULUM_PATH}grade4Lesson7.ts`,
    [
      text("c-vocabulary-1", "Vocabulary item 1", ["friend"], "A friend is a person you know and like.", { arabic: "صَدِيق", placeholder: "English word" }),
      text("c-vocabulary-2", "Vocabulary item 2", ["grandfather"], "Your grandfather is the father of your mother or father.", { arabic: "جَدّ", placeholder: "English word" }),
      text("c-vocabulary-3", "Vocabulary item 3", ["brown hair"], "“Brown hair” describes the colour of a person's hair.", { arabic: "شَعْر بُنِّي", placeholder: "English expression" }),
      text("c-vocabulary-4", "Vocabulary item 4", ["wake up"], "“Wake up” means to stop sleeping.", { arabic: "يَسْتَيْقِظ", placeholder: "English expression" }),
      text("c-vocabulary-5", "Vocabulary item 5", ["wash face", "wash my face", "wash your face", "wash his face", "wash her face"], "The expression is “wash face”, also used with a possessive word such as “my”.", { arabic: "غَسْل الوَجْه", placeholder: "English expression" }),
      text("c-vocabulary-6", "Vocabulary item 6", ["sofa"], "A sofa is a long, comfortable seat.", { arabic: "أَرِيكَة", placeholder: "English word" }),
      text("c-vocabulary-7", "Vocabulary item 7", ["refrigerator", "fridge"], "A refrigerator keeps food cold; “fridge” is the common short form.", { arabic: "ثَلَّاجَة", placeholder: "English word" }),
      text("c-vocabulary-8", "Vocabulary item 8", ["geography"], "Geography is the school subject in which we learn about countries and maps.", { arabic: "الجُغْرَافِيَا", placeholder: "English word" }),
      text("c-vocabulary-9", "Vocabulary item 9", ["science"], "Science is the school subject with plants and experiments.", { arabic: "العُلُوم", placeholder: "English word" }),
      text("c-vocabulary-10", "Vocabulary item 10", ["village"], "A village is a small place where people live.", { arabic: "قَرْيَة", placeholder: "English word" }),
      text("c-vocabulary-11", "Vocabulary item 11", ["river"], "A river is a large natural stream of water.", { arabic: "نَهْر", placeholder: "English word" }),
      text("c-vocabulary-12", "Vocabulary item 12", ["painting"], "Painting is the hobby of making pictures with paint.", { arabic: "الرَّسْم بِالأَلْوَان", placeholder: "English word" }),
    ],
    { isVocabulary: true, markingNote: VOCABULARY_RULE },
  ),
  main(
    "g-structure",
    "Build a Sentence",
    "Put sentences in order and identify their parts.",
    "grammar",
    "Sentence Structure (Subject, Verb, Object)",
    "src/lessons/lesson1/data.ts",
    [
      order("g-structure-1", "Make a complete sentence.", ["eat", "I", "apples."], ["I", "eat", "apples."], "English uses Subject + Verb + Object: “I eat apples.”"),
      order("g-structure-2", "Make a complete sentence.", ["books.", "She", "reads"], ["She", "reads", "books."], "“She” is the subject, “reads” is the verb, and “books” is the object."),
      choice("g-structure-3", "What is the subject in “The cat drinks milk.”?", ["drinks", "The cat", "milk", "drinks milk"], 1, "“The cat” tells us who does the action, so it is the subject."),
      choice("g-structure-4", "What is the object in “They play football.”?", ["They", "play", "football", "They play"], 2, "“Football” receives the action of the verb “play”, so it is the object."),
    ],
  ),
  main(
    "g-pronouns",
    "Choose the Right Word",
    "Replace names with pronouns and complete the sentences.",
    "grammar",
    "Personal Pronouns and Verb to Be",
    "src/lessons/lesson2/data.ts",
    [
      choice("g-pronouns-1", "Zaid and Dalia = ___", ["He", "She", "They", "We"], 2, "Zaid and Dalia are two other people, so we use “They”."),
      choice("g-pronouns-2", "Dalia and I = ___", ["They", "We", "She", "You"], 1, "The group includes “I”, so the correct pronoun is “We”."),
      choice("g-pronouns-3", "I ___ happy.", ["is", "am", "are", "be"], 1, "The verb to be with “I” is “am”."),
      choice("g-pronouns-4", "The dog ___ small.", ["am", "are", "is", "be"], 2, "The dog is one animal, like “it”, so we use “is”."),
    ],
  ),
  main(
    "g-be-forms",
    "Change the Sentence",
    "Correct, order and complete sentences with the verb to be.",
    "grammar",
    "Verb to Be: Affirmative, Negative, Questions and Short Answers",
    "src/lessons/lesson3/data.ts",
    [
      text("g-be-forms-1", "Correct the sentence: “She not is happy.”", ["She is not happy", "She isn't happy"], "“Not” comes after “is”: “She is not happy” or “She isn't happy”."),
      order("g-be-forms-2", "Put the words in order to make a question.", ["he", "Is", "ready?"], ["Is", "he", "ready?"], "A verb-to-be question begins with the verb: “Is he ready?”"),
      choice("g-be-forms-3", "Choose the short answer to “Are you tired?”", ["Yes, I am.", "Yes, I is.", "Yes, you are.", "Yes, I do."], 0, "When someone asks “Are you...?”, you answer about yourself: “Yes, I am.”"),
      choice("g-be-forms-4", "Complete the negative sentence: They ___ students.", ["am not", "is not", "are not", "not are"], 2, "With “They”, use “are”; “not” follows it: “They are not students.”"),
    ],
  ),
  main(
    "g-articles",
    "Little Words, Big Meaning",
    "Choose the correct article and identify a noun.",
    "grammar",
    "Nouns and Articles (a/an/the)",
    "src/lessons/lesson4/data.ts",
    [
      choice("g-articles-1", "It is ___ apple.", ["a", "an", "the", "no article"], 1, "“Apple” begins with a vowel sound, so we use “an”."),
      choice("g-articles-2", "He is ___ teacher.", ["an", "a", "the", "no article"], 1, "“Teacher” is a singular noun beginning with a consonant sound, so we use “a”."),
      choice("g-articles-3", "I have a pen. ___ pen is black.", ["A", "An", "The", "No article"], 2, "We use “The” when we talk about the same pen again."),
      choice("g-articles-4", "Which word is a noun?", ["happy", "run", "book", "tall"], 2, "“Book” names a thing. “Happy” and “tall” are adjectives, and “run” is a verb."),
    ],
  ),
  main(
    "g-adjectives",
    "Describe It",
    "Use adjectives in the correct place and form.",
    "grammar",
    "Adjectives and Descriptive Sentences",
    "src/lessons/lesson5/data.ts",
    [
      order("g-adjectives-1", "Put the words in order.", ["a tall boy.", "He", "is"], ["He", "is", "a tall boy."], "The adjective comes before the noun: “a tall boy”."),
      choice("g-adjectives-2", "Choose the correct sentence.", ["He is tall.", "He is a tall.", "He tall is.", "He is talls."], 0, "“Tall” is an adjective without a noun here, so we do not use “a” or add “s”."),
      choice("g-adjectives-3", "What is the opposite of “big”?", ["tall", "short", "small", "young"], 2, "“Big” and “small” are opposite adjectives."),
      text("g-adjectives-4", "Correct the sentence: “They are talls.”", ["They are tall"], "English adjectives do not take a plural “s”: “They are tall.”"),
    ],
  ),
  main(
    "g-possessive-adjectives",
    "Who Owns It?",
    "Look at the owner and choose the correct word before each noun.",
    "grammar",
    "Possessive Adjectives",
    "src/lessons/lesson16/data.ts",
    [
      choice("g-possessive-adjectives-1", "Omar has a bicycle. ___ bicycle is blue.", ["Her", "His", "Their", "Our"], 1, "Omar is one male owner, so we use “his” before “bicycle”."),
      choice("g-possessive-adjectives-2", "Dalia has a bag. ___ bag is new.", ["His", "Her", "Its", "My"], 1, "Dalia is one female owner, so we use “her” before “bag”."),
      choice("g-possessive-adjectives-3", "We love ___ school.", ["their", "your", "our", "my"], 2, "The owner is “We”, so the matching possessive adjective is “our”."),
      choice("g-possessive-adjectives-4", "The cat moved ___ tail.", ["it's", "its", "his", "their"], 1, "“Its” shows possession. “It's” means “it is” and does not fit here."),
    ],
  ),
  main(
    "g-possessive-pronouns",
    "Say It Another Way",
    "Choose between possessive adjectives and possessive pronouns.",
    "grammar",
    "Possessive Pronouns",
    "src/lessons/lesson17/data.ts",
    [
      choice("g-possessive-pronouns-1", "This is my book. This book is ___.", ["my", "mine", "yours", "hers"], 1, "There is no noun after the space, so we use the possessive pronoun “mine”."),
      choice("g-possessive-pronouns-2", "That is her camera. That camera is ___.", ["her", "hers", "she", "our"], 1, "“Her” becomes “hers” when it stands without a following noun."),
      choice("g-possessive-pronouns-3", "This is ___ notebook.", ["my", "mine", "yours", "ours"], 0, "The noun “notebook” follows the space, so we need the possessive adjective “my”."),
      choice("g-possessive-pronouns-4", "Whose bags are these? They are ___.", ["their", "theirs", "they", "them"], 1, "“Theirs” can stand alone to show that the bags belong to them."),
    ],
  ),
  main(
    "g-plurals",
    "One or More?",
    "Write plural forms and choose the word that matches a plural subject.",
    "grammar",
    "Plural Nouns",
    "src/lessons/lesson18/data.ts",
    [
      text("g-plurals-1", "Write the plural of “book”.", ["books"], "Most nouns add “s”: book → books."),
      text("g-plurals-2", "Write the plural of “dish”.", ["dishes"], "Nouns ending in “sh” add “es”: dish → dishes."),
      choice("g-plurals-3", "What is the plural of “child”?", ["childs", "children", "childrens", "childes"], 1, "“Child” has the irregular plural “children”."),
      choice("g-plurals-4", "The children ___ happy.", ["is", "am", "are", "be"], 2, "“Children” is plural, so we use “are”."),
    ],
  ),
];

export const EXAM_ORDER = [
  "c-family",
  "g-pronouns",
  "c-subjects",
  "g-structure",
  "c-vocabulary",
  "g-articles",
  "c-greetings",
  "g-adjectives",
  "c-routine",
  "g-possessive-adjectives",
  "c-places",
  "g-be-forms",
  "c-hobbies",
  "g-plurals",
  "c-house",
  "g-possessive-pronouns",
] as const;

export const examQuestions: MainQuestion[] = EXAM_ORDER.map((id) => {
  const question = questions.find((item) => item.id === id);
  if (!question) throw new Error(`Missing exam question: ${id}`);
  return question;
});

export const TOTAL_MARKS = examQuestions.reduce(
  (total, question) => total + question.subQuestions.reduce((sum, item) => sum + item.marks, 0),
  0,
);

export function getQuestion(questionId: string): MainQuestion {
  const question = examQuestions.find((item) => item.id === questionId);
  if (!question) throw new Error(`Unknown question: ${questionId}`);
  return question;
}

export function auditExamBank(): string[] {
  const issues: string[] = [];
  if (examQuestions.length !== 16) issues.push("The exam must contain exactly 16 main questions.");
  if (examQuestions.filter((q) => q.source === "curriculum").length !== 8) issues.push("The exam must contain exactly 8 curriculum questions.");
  if (examQuestions.filter((q) => q.source === "grammar").length !== 8) issues.push("The exam must contain exactly 8 grammar questions.");
  const vocabulary = examQuestions.filter((q) => q.isVocabulary);
  if (vocabulary.length !== 1) issues.push("The exam must contain exactly one vocabulary question.");
  if (vocabulary[0]?.subQuestions.length !== 12) issues.push("The vocabulary question must contain exactly 12 items.");
  if (vocabulary[0]?.subQuestions.some((item) => item.kind !== "text" || !item.arabic)) issues.push("Every vocabulary item must have one Arabic prompt and a typed answer.");
  if (examQuestions.some((q) => q.subQuestions.length < 4)) issues.push("Every main question must have at least four meaningful parts.");
  if (TOTAL_MARKS !== 100) issues.push("The total must be exactly 100 marks.");
  const ids = examQuestions.flatMap((q) => q.subQuestions.map((item) => item.id));
  if (new Set(ids).size !== ids.length) issues.push("Every part must have a unique ID.");
  return issues;
}

const bankIssues = auditExamBank();
if (bankIssues.length > 0) throw new Error(bankIssues.join(" "));
