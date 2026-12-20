/* Source-verified exam data
   Curriculum repo: English-Curriculum-SY – Grade 4 Lessons 1-7 inspected via API
   Grammar repo: English-Course Lessons 1,2,3,4,5,16,17,18,19,20,21,22 inspected via API
   All example sentences below are newly written for a 9-year-old learner.
*/

export type BranchKind = "text" | "choice" | "reorder";

export interface Branch {
  id: string; // e.g. "1a"
  label: string; // a b c
  kind: BranchKind;
  prompt: string; // English instruction / sentence stem
  arabicPrompt?: string; // ONLY for vocab translation items
  options?: string[]; // for choice
  correct: string; // canonical correct answer
  alternatives?: string[]; // accepted variants (lowercase compare)
  reorderWords?: string[]; // shuffled words for reorder kind
  explanation: string; // shown after submission + teacher area
  source: string; // exact source lesson + part
}

export interface ExamQuestion {
  n: number; // 1..20 neutral number only
  category: "curriculum" | "grammar"; // teacher review only, never shown to student
  passageTitle?: string;
  passage?: string[];
  passageSource?: string;
  branches: [Branch, Branch, Branch];
  sourceSummary: string; // exact source reference for teacher area
}

export const TOTAL_QUESTIONS = 20;
export const BRANCHES_PER_QUESTION = 3;
export const TOTAL_BRANCHES = 60;
export const MARKS_PER_BRANCH = 1;
export const TOTAL_MARKS = 60;

export const EXAM_QUESTIONS: ExamQuestion[] = [
  // Q1 – Curriculum Vocab set 1
  {
    n: 1,
    category: "curriculum",
    sourceSummary: "Grade 4 Lesson 1 Vocabulary (friend), Lesson 2 Vocabulary (family), Lesson 3 Vocabulary (morning) — Pupil's Book vocabulary lists",
    branches: [
      {
        id: "1a",
        label: "a",
        kind: "text",
        prompt: "Write this word in English:",
        arabicPrompt: "صديق",
        correct: "friend",
        alternatives: ["friend"],
        explanation: "The Arabic word صديق means friend in English. Spelling: f-r-i-e-n-d.",
        source: "Grade 4 Lesson 1 – Unit 1 Nice to Meet You – Vocabulary list: friend = صديق",
      },
      {
        id: "1b",
        label: "b",
        kind: "text",
        prompt: "Write this word in English:",
        arabicPrompt: "عائلة",
        correct: "family",
        alternatives: ["family"],
        explanation: "The Arabic word عائلة means family in English.",
        source: "Grade 4 Lesson 2 – Unit 2 My Family – Vocabulary list: family = عائلة",
      },
      {
        id: "1c",
        label: "c",
        kind: "text",
        prompt: "Write this word in English:",
        arabicPrompt: "صباح",
        correct: "morning",
        alternatives: ["morning"],
        explanation: "The Arabic word صباح means morning in English.",
        source: "Grade 4 Lesson 3 – Unit 3 Daily Routine – Vocabulary list: morning = صباح",
      },
    ],
  },
  // Q2 – Grammar Lesson 2 pronouns + be
  // Q2 – Grammar Lesson 2 pronouns + be
  {
    n: 2,
    category: "grammar",
    sourceSummary: "English-Course Lesson 2 – Pronouns and Verb to be (I am / he is / they are)",
    branches: [
      {
        id: "2a",
        label: "a",
        kind: "choice",
        prompt: "Omar is my brother. ___ is nine years old.",
        options: ["He", "She", "It"],
        correct: "He",
        explanation: "Omar is a boy, so we use He. He is nine years old.",
        source: "English-Course Lesson 2 – Pronouns: He for one boy",
      },
      {
        id: "2b",
        label: "b",
        kind: "choice",
        prompt: "I ___ in grade 4.",
        options: ["am", "is", "are"],
        correct: "am",
        explanation: "With I we always use am. I am in grade 4.",
        source: "English-Course Lesson 2 – Verb to be: I + am",
      },
      {
        id: "2c",
        label: "c",
        kind: "choice",
        prompt: "They ___ good friends.",
        options: ["am", "is", "are"],
        correct: "are",
        explanation: "With they we use are. They are good friends.",
        source: "English-Course Lesson 2 – Verb to be: they + are",
      },
    ],
  },
  // Q3 – Curriculum Reading Sanaa family (authentic L2 passage)
  // Q3 – Grammar Lesson 18 plurals
  {
    n: 3,
    category: "grammar",
    sourceSummary: "English-Course Lesson 18 – Plural Nouns: regular -s / -es, consonant+y to -ies, irregular children",
    branches: [
      {
        id: "3a",
        label: "a",
        kind: "choice",
        prompt: "One box, two ___.",
        options: ["boxes", "boxs", "boxies"],
        correct: "boxes",
        explanation: "Nouns ending in x add -es. One box, two boxes.",
        source: "English-Course Lesson 18 – Plural Nouns – add -es (box to boxes)",
      },
      {
        id: "3b",
        label: "b",
        kind: "choice",
        prompt: "One baby, two ___.",
        options: ["babys", "babies", "babyes"],
        correct: "babies",
        explanation: "Consonant + y changes to -ies. One baby, two babies.",
        source: "English-Course Lesson 18 – Plural Nouns – consonant + y to -ies",
      },
      {
        id: "3c",
        label: "c",
        kind: "choice",
        prompt: "One child, two ___.",
        options: ["childs", "children", "childes"],
        correct: "children",
        explanation: "Child is irregular. One child, two children.",
        source: "English-Course Lesson 18 – Plural Nouns – irregular plurals",
      },
    ],
  },
  // Q5 – Curriculum Extra L4 There is/are
  // Q4 – Curriculum Reading Sanaa family (authentic L2 passage)
  {
    n: 4,
    category: "curriculum",
    passageTitle: "Read and answer:",
    passage: [
      "Hi, I am Sanaa from Lattakia. I'm thirty-five years old. I've got two children, a son and a daughter. My son Dani is ten years old. He's got brown hair and green eyes. My daughter Tina is eight years old. She's got blond hair and big blue eyes. We usually read stories together. We are a happy family.",
    ],
    passageSource: "Grade 4 Lesson 2 – Pupil's Book – Reading: Sanaa's family (authentic text)",
    sourceSummary: "Grade 4 Lesson 2 – Pupil's Book – Reading passage: Sanaa's family",
    branches: [
      {
        id: "4a",
        label: "a",
        kind: "choice",
        prompt: "Sanaa is from Lattakia.",
        options: ["True", "False"],
        correct: "True",
        explanation: "True. The text says: I am Sanaa from Lattakia.",
        source: "Grade 4 Lesson 2 – Reading: Sanaa's family – sentence 1",
      },
      {
        id: "4b",
        label: "b",
        kind: "choice",
        prompt: "Dani is eight years old.",
        options: ["True", "False"],
        correct: "False",
        explanation: "False. Dani is ten years old. Tina is eight years old.",
        source: "Grade 4 Lesson 2 – Reading: Sanaa's family – My son Dani is ten",
      },
      {
        id: "4c",
        label: "c",
        kind: "choice",
        prompt: "Tina has got blond hair and blue eyes.",
        options: ["True", "False"],
        correct: "True",
        explanation: "True. The text says Tina has got blond hair and big blue eyes.",
        source: "Grade 4 Lesson 2 – Reading: Sanaa's family – Tina description",
      },
    ],
  },
  // Q4 – Grammar Lesson 18 plurals
  // Q5 – Curriculum Extra L4 There is/are
  {
    n: 5,
    category: "curriculum",
    sourceSummary: "Grade 4 Lesson 4 – Unit 4 My House – Grammar: There is / There are (Pupil's Book Let's learn board)",
    branches: [
      {
        id: "5a",
        label: "a",
        kind: "choice",
        prompt: "___ a kitchen in my house.",
        options: ["There is", "There are"],
        correct: "There is",
        explanation: "Kitchen is singular, so we use There is. There is a kitchen in my house.",
        source: "Grade 4 Lesson 4 – Grammar: There is + singular noun",
      },
      {
        id: "5b",
        label: "b",
        kind: "choice",
        prompt: "___ three bedrooms in my house.",
        options: ["There is", "There are"],
        correct: "There are",
        explanation: "Three bedrooms is plural, so we use There are.",
        source: "Grade 4 Lesson 4 – Grammar: There are + plural noun",
      },
      {
        id: "5c",
        label: "c",
        kind: "choice",
        prompt: "___ a garden? Yes, there is.",
        options: ["Is there", "Are there"],
        correct: "Is there",
        explanation: "For a singular question we ask Is there. Is there a garden? Yes, there is.",
        source: "Grade 4 Lesson 4 – Grammar: Is there ... ? Yes, there is.",
      },
    ],
  },
  // Q6 – Grammar Lesson 4 a/an/the
  // Q6 – Grammar Lesson 4 a/an/the
  {
    n: 6,
    category: "grammar",
    sourceSummary: "English-Course Lesson 4 – Nouns + a / an / the",
    branches: [
      {
        id: "6a",
        label: "a",
        kind: "choice",
        prompt: "Choose the indefinite article: I have ___ apple in my bag.",
        options: ["a", "an", "the"],
        correct: "an",
        explanation: "Apple starts with a vowel sound, so we use an. An apple.",
        source: "English-Course Lesson 4 – an before vowel sounds",
      },
      {
        id: "6b",
        label: "b",
        kind: "choice",
        prompt: "Choose the indefinite article: I have ___ red ball in my bag.",
        options: ["a", "an", "the"],
        correct: "a",
        explanation: "Ball starts with a consonant sound and is mentioned first, so we use a.",
        source: "English-Course Lesson 4 – a before consonant sounds",
      },
      {
        id: "6c",
        label: "c",
        kind: "choice",
        prompt: "___ moon is bright tonight.",
        options: ["A", "An", "The"],
        correct: "The",
        explanation: "There is only one moon, so we use The.",
        source: "English-Course Lesson 4 – the for unique things",
      },
    ],
  },
  // Q7 – Curriculum Vocab set 2
  // Q7 – Grammar L21 + L22
  {
    n: 7,
    category: "grammar",
    sourceSummary: "English-Course Lesson 21 – There is / There are + Lesson 22 – Prepositions of Place (under)",
    branches: [
      {
        id: "7a",
        label: "a",
        kind: "choice",
        prompt: "There ___ a red pen on the desk.",
        options: ["is", "are"],
        correct: "is",
        explanation: "A red pen is singular, so we use There is.",
        source: "English-Course Lesson 21 – There is + singular noun",
      },
      {
        id: "7b",
        label: "b",
        kind: "choice",
        prompt: "There ___ three pencils in the bag.",
        options: ["is", "are"],
        correct: "are",
        explanation: "Three pencils is plural, so we use There are.",
        source: "English-Course Lesson 21 – There are + plural noun",
      },
      {
        id: "7c",
        label: "c",
        kind: "choice",
        prompt: "The ball is below the chair. The ball is ___ the chair.",
        options: ["under", "on", "in"],
        correct: "under",
        explanation: "The ball is below the chair, so we use under.",
        source: "English-Course Lesson 22 – Prepositions of Place: under = below something",
      },
    ],
  },
  // Q9 – Curriculum Vocab set 3
  // Q8 – Curriculum Vocab set 2
  {
    n: 8,
    category: "curriculum",
    sourceSummary: "Grade 4 Lesson 4 Vocabulary (kitchen), Lesson 5 Vocabulary (science), Lesson 6 Vocabulary (village)",
    branches: [
      {
        id: "8a",
        label: "a",
        kind: "text",
        prompt: "Write this word in English:",
        arabicPrompt: "مطبخ",
        correct: "kitchen",
        alternatives: ["kitchen"],
        explanation: "The Arabic word مطبخ means kitchen in English.",
        source: "Grade 4 Lesson 4 – Vocabulary list: kitchen = مطبخ",
      },
      {
        id: "8b",
        label: "b",
        kind: "text",
        prompt: "Write this word in English:",
        arabicPrompt: "العلوم",
        correct: "science",
        alternatives: ["science"],
        explanation: "The Arabic word العلوم means science in English.",
        source: "Grade 4 Lesson 5 – Vocabulary list: science = العلوم",
      },
      {
        id: "8c",
        label: "c",
        kind: "text",
        prompt: "Write this word in English:",
        arabicPrompt: "قرية",
        correct: "village",
        alternatives: ["village"],
        explanation: "The Arabic word قرية means village in English.",
        source: "Grade 4 Lesson 6 – Vocabulary list: village = قرية",
      },
    ],
  },
  // Q8 – Grammar L21 + L22
  // Q9 – Grammar L3 be negative / questions / short answers
  {
    n: 9,
    category: "grammar",
    sourceSummary: "English-Course Lesson 3 – Verb to be: negative, questions and short answers",
    branches: [
      {
        id: "9a",
        label: "a",
        kind: "choice",
        prompt: "I ___ not tired today.",
        options: ["am", "is", "are"],
        correct: "am",
        explanation: "Negative with I uses am not. I am not tired.",
        source: "English-Course Lesson 3 – Verb to be negative: I am not",
      },
      {
        id: "9b",
        label: "b",
        kind: "choice",
        prompt: "___ Lina your best friend?",
        options: ["Is", "Are", "Am"],
        correct: "Is",
        explanation: "Lina is singular, so the question starts with Is.",
        source: "English-Course Lesson 3 – Verb to be questions: Is + he/she/singular",
      },
      {
        id: "9c",
        label: "c",
        kind: "choice",
        prompt: "Are the boys ready? Yes, ___.",
        options: ["they are", "they is", "he is"],
        correct: "they are",
        explanation: "Short answer repeats the same verb. Yes, they are.",
        source: "English-Course Lesson 3 – Short answers: Yes, they are",
      },
    ],
  },
  // Q11 – Curriculum Extra L6 homes
  // Q10 – Curriculum Vocab set 3
  {
    n: 10,
    category: "curriculum",
    sourceSummary: "Grade 4 Lesson 7 Vocabulary (hobby), Lesson 1 Vocabulary (twins), Lesson 2 Vocabulary (glasses)",
    branches: [
      {
        id: "10a",
        label: "a",
        kind: "text",
        prompt: "Write this word in English:",
        arabicPrompt: "هواية",
        correct: "hobby",
        alternatives: ["hobby"],
        explanation: "The Arabic word هواية means hobby in English.",
        source: "Grade 4 Lesson 7 – Vocabulary list: hobby = هواية",
      },
      {
        id: "10b",
        label: "b",
        kind: "text",
        prompt: "Write this word in English:",
        arabicPrompt: "توأمان",
        correct: "twins",
        alternatives: ["twins"],
        explanation: "The Arabic word توأمان means twins in English.",
        source: "Grade 4 Lesson 1 – Vocabulary list: twins = توأمان",
      },
      {
        id: "10c",
        label: "c",
        kind: "text",
        prompt: "Write this word in English:",
        arabicPrompt: "نظارات",
        correct: "glasses",
        alternatives: ["glasses", "spectacles"],
        explanation: "The Arabic word نظارات means glasses in English.",
        source: "Grade 4 Lesson 2 – Vocabulary list: glasses = نظارات",
      },
    ],
  },
  // Q10 – Grammar L3 be negative / questions / short answers
  // Q11 – Curriculum Extra L6 homes
  {
    n: 11,
    category: "curriculum",
    sourceSummary: "Grade 4 Lesson 6 – Unit 6 Where I Live – Reading: Four children, four homes",
    passageTitle: "Read and answer:",
    passage: ["Sami: My house is in the country. It is on a hill.", "Louma: Hi, I'm Louma. My house is in Damascus. It's small.", "Samer and Reem: We live in a village. Our house is by the river.", "Jad: Hello, I am Jad. I live on a farm."],
    branches: [
      {
        id: "11a",
        label: "a",
        kind: "choice",
        prompt: "Sami says his house is on a ___.",
        options: ["hill", "sea", "school"],
        correct: "hill",
        explanation: "Sami says: My house is in the country. It is on a hill.",
        source: "Grade 4 Lesson 6 – Reading: Four children, four homes – Sami on a hill",
      },
      {
        id: "11b",
        label: "b",
        kind: "choice",
        prompt: "Samer and Reem live by the ___.",
        options: ["river", "farm", "town"],
        correct: "river",
        explanation: "Samer and Reem say: Our house is by the river.",
        source: "Grade 4 Lesson 6 – Reading: Four children, four homes – by the river",
      },
      {
        id: "11c",
        label: "c",
        kind: "choice",
        prompt: "Jad lives on a ___.",
        options: ["farm", "hill", "city"],
        correct: "farm",
        explanation: "Jad says: I live on a farm.",
        source: "Grade 4 Lesson 6 – Reading: Four children, four homes – Jad on a farm",
      },
    ],
  },
  // Q12 – Grammar L16 + L17 possessives
  // Q12 – Grammar L16 + L17 possessives
  {
    n: 12,
    category: "grammar",
    sourceSummary: "English-Course Lesson 16 – Possessive Adjectives + Lesson 17 – Possessive Pronouns",
    branches: [
      {
        id: "12a",
        label: "a",
        kind: "choice",
        prompt: "This is Omar. This is ___ bike.",
        options: ["his", "her", "my"],
        correct: "his",
        explanation: "Omar is a boy, so his bike. His shows the bike belongs to Omar.",
        source: "English-Course Lesson 16 – Possessive Adjectives: he to his",
      },
      {
        id: "12b",
        label: "b",
        kind: "choice",
        prompt: "A: Is this your bag, Lina? B: Yes, it is ___.",
        options: ["mine", "yours", "hers"],
        correct: "mine",
        explanation: "When I speak about my own thing without the noun, I say mine. Yes, it is mine.",
        source: "English-Course Lesson 17 – Possessive Pronouns: my to mine",
      },
      {
        id: "12c",
        label: "c",
        kind: "choice",
        prompt: "The boys lost ___ football.",
        options: ["their", "our", "his"],
        correct: "their",
        explanation: "The football belongs to the boys, so their football.",
        source: "English-Course Lesson 16 – Possessive Adjectives: they to their",
      },
    ],
  },
  // Q13 – Curriculum Reading Ali (authentic L5)
  // Q13 – Grammar L1 sentence structure
  {
    n: 13,
    category: "grammar",
    sourceSummary: "English-Course Lesson 1 – Sentence Structure: Subject + Verb + Object order",
    branches: [
      {
        id: "13a",
        label: "a",
        kind: "reorder",
        prompt: "Put the words in the correct order:",
        reorderWords: ["a picture", "draws", "Omar"],
        correct: "Omar draws a picture",
        alternatives: ["Omar draws a picture.", "omar draws a picture"],
        explanation: "English order is who + action + thing. Omar draws a picture.",
        source: "English-Course Lesson 1 – Sentence Structure S + V + O",
      },
      {
        id: "13b",
        label: "b",
        kind: "reorder",
        prompt: "Put the words in the correct order:",
        reorderWords: ["the cat", "feeds", "Lina"],
        correct: "Lina feeds the cat",
        alternatives: ["Lina feeds the cat.", "lina feeds the cat", "The cat feeds Lina"],
        explanation: "Who first, then action, then thing. Lina feeds the cat.",
        source: "English-Course Lesson 1 – Sentence Structure S + V + O",
      },
      {
        id: "13c",
        label: "c",
        kind: "reorder",
        prompt: "Put the words in the correct order:",
        reorderWords: ["a song", "sings", "The bird"],
        correct: "The bird sings a song",
        alternatives: ["The bird sings a song.", "the bird sings a song"],
        explanation: "Subject first. The bird sings a song.",
        source: "English-Course Lesson 1 – Sentence Structure S + V + O",
      },
    ],
  },
  // Q15 – Curriculum Vocab set 4
  // Q14 – Curriculum Reading Ali (authentic L5)
  {
    n: 14,
    category: "curriculum",
    passageTitle: "Read and answer:",
    passage: [
      "Hello, I'm Ali. I'm going to tell you about my school subjects. I like English and Arabic very much; they are very easy. But my favourite subject is geography; it is quite useful. Science is very interesting for me. I also love history; it's great and important. Maths isn't difficult and I like it. Music class and sports are fun, but I am not good at art.",
    ],
    passageSource: "Grade 4 Lesson 5 – Pupil's Book – Reading: Ali's school subjects (authentic text)",
    sourceSummary: "Grade 4 Lesson 5 – Pupil's Book – Reading passage: Ali's school subjects",
    branches: [
      {
        id: "14a",
        label: "a",
        kind: "choice",
        prompt: "Ali's favourite subject is geography.",
        options: ["True", "False"],
        correct: "True",
        explanation: "True. Ali says his favourite subject is geography.",
        source: "Grade 4 Lesson 5 – Reading: Ali's school subjects – favourite is geography",
      },
      {
        id: "14b",
        label: "b",
        kind: "choice",
        prompt: "Ali is not good at art.",
        options: ["True", "False"],
        correct: "True",
        explanation: "True. Ali says: I am not good at art.",
        source: "Grade 4 Lesson 5 – Reading: Ali's school subjects – not good at art",
      },
      {
        id: "14c",
        label: "c",
        kind: "choice",
        prompt: "Science is boring for Ali.",
        options: ["True", "False"],
        correct: "False",
        explanation: "False. Science is very interesting for Ali.",
        source: "Grade 4 Lesson 5 – Reading: Ali's school subjects – science is interesting",
      },
    ],
  },
  // Q14 – Grammar L1 sentence structure
  // Q15 – Grammar L20 demonstratives
  {
    n: 15,
    category: "grammar",
    sourceSummary: "English-Course Lesson 20 – Demonstratives: this / that / these / those",
    branches: [
      {
        id: "15a",
        label: "a",
        kind: "choice",
        prompt: "___ is my bag. (The bag is in my hand.)",
        options: ["This", "That"],
        correct: "This",
        explanation: "We use This for one near thing. This is my bag.",
        source: "English-Course Lesson 20 – Demonstratives: this for near singular",
      },
      {
        id: "15b",
        label: "b",
        kind: "choice",
        prompt: "___ are birds in the sky. (The birds are far.)",
        options: ["Those", "These"],
        correct: "Those",
        explanation: "We use Those for far plural things. Those are birds in the sky.",
        source: "English-Course Lesson 20 – Demonstratives: those for far plural",
      },
      {
        id: "15c",
        label: "c",
        kind: "choice",
        prompt: "___ books on my desk are new. (The books are near me.)",
        options: ["These", "Those"],
        correct: "These",
        explanation: "We use These for near plural things. These books are new.",
        source: "English-Course Lesson 20 – Demonstratives: these for near plural",
      },
    ],
  },
  // Q17 – Curriculum Extra L3 routine
  // Q16 – Curriculum Vocab set 4
  {
    n: 16,
    category: "curriculum",
    sourceSummary: "Grade 4 Lesson 3 Vocabulary (evening), Lesson 4 Vocabulary (garden), Lesson 5 Vocabulary (music)",
    branches: [
      {
        id: "16a",
        label: "a",
        kind: "text",
        prompt: "Write this word in English:",
        arabicPrompt: "مساء",
        correct: "evening",
        alternatives: ["evening"],
        explanation: "The Arabic word مساء means evening in English.",
        source: "Grade 4 Lesson 3 – Vocabulary list: evening = مساء",
      },
      {
        id: "16b",
        label: "b",
        kind: "text",
        prompt: "Write this word in English:",
        arabicPrompt: "حديقة",
        correct: "garden",
        alternatives: ["garden", "park"],
        explanation: "The Arabic word حديقة means garden in English.",
        source: "Grade 4 Lesson 4 – Vocabulary list: garden = حديقة",
      },
      {
        id: "16c",
        label: "c",
        kind: "text",
        prompt: "Write this word in English:",
        arabicPrompt: "الموسيقى",
        correct: "music",
        alternatives: ["music"],
        explanation: "The Arabic word الموسيقى means music in English.",
        source: "Grade 4 Lesson 5 – Vocabulary list: music = الموسيقى",
      },
    ],
  },
  // Q16 – Grammar L20 demonstratives
  // Q17 – Grammar L5 adjectives
  {
    n: 17,
    category: "grammar",
    sourceSummary: "English-Course Lesson 5 – Adjectives and descriptive sentences with Verb to be",
    branches: [
      {
        id: "17a",
        label: "a",
        kind: "choice",
        prompt: "The elephant is very ___.",
        options: ["big", "bigs", "biggering"],
        correct: "big",
        explanation: "Adjectives do not add -s. The elephant is very big.",
        source: "English-Course Lesson 5 – Adjectives do not change with singular",
      },
      {
        id: "17b",
        label: "b",
        kind: "choice",
        prompt: "They are ___ pupils.",
        options: ["happy", "happys", "happies"],
        correct: "happy",
        explanation: "Adjectives stay the same with plural. They are happy pupils.",
        source: "English-Course Lesson 5 – Adjectives do not change with plural",
      },
      {
        id: "17c",
        label: "c",
        kind: "choice",
        prompt: "A: Is the milk cold? B: Yes, it ___.",
        options: ["is", "are", "am"],
        correct: "is",
        explanation: "Milk is singular (it), so Yes, it is.",
        source: "English-Course Lesson 5 – Descriptive sentences: It is + adjective",
      },
    ],
  },
  // Q19 – Curriculum Vocab set 5
  // Q18 – Curriculum Extra L3 routine
  {
    n: 18,
    category: "curriculum",
    sourceSummary: "Grade 4 Lesson 3 – Unit 3 Daily Routine – Present simple + daily routine phrases",
    branches: [
      {
        id: "18a",
        label: "a",
        kind: "reorder",
        prompt: "Put the words in the correct order:",
        reorderWords: ["up", "I", "six", "get", "at"],
        correct: "I get up at six",
        alternatives: ["I get up at six.", "i get up at six", "At six I get up"],
        explanation: "Correct routine sentence: I get up at six.",
        source: "Grade 4 Lesson 3 – Vocabulary + Grammar: I get up at six",
      },
      {
        id: "18b",
        label: "b",
        kind: "reorder",
        prompt: "Put the words in the correct order:",
        reorderWords: ["TV", "watches", "Omar", "evening", "the", "in"],
        correct: "Omar watches TV in the evening",
        alternatives: ["Omar watches TV in the evening.", "omar watches tv in the evening", "In the evening Omar watches TV"],
        explanation: "Omar watches TV in the evening. He + verb + s.",
        source: "Grade 4 Lesson 3 – Grammar: He watches TV (present simple -s)",
      },
      {
        id: "18c",
        label: "c",
        kind: "choice",
        prompt: "She ___ her teeth every morning.",
        options: ["brush", "brushes", "brushing"],
        correct: "brushes",
        explanation: "With she we add -es. She brushes her teeth.",
        source: "Grade 4 Lesson 3 – Grammar: She brushes (present simple 3rd person)",
      },
    ],
  },
  // Q18 – Grammar L5 adjectives
  // Q19 – Grammar L19 possessive nouns
  {
    n: 19,
    category: "grammar",
    sourceSummary: "English-Course Lesson 19 – Possessive Nouns: 's / s' / irregular plurals",
    branches: [
      {
        id: "19a",
        label: "a",
        kind: "choice",
        prompt: "This is ___ school bag.",
        options: ["Omar", "Omar's", "Omars"],
        correct: "Omar's",
        explanation: "For one person add 's. Omar's school bag.",
        source: "English-Course Lesson 19 – Possessive Nouns: singular + 's",
      },
      {
        id: "19b",
        label: "b",
        kind: "choice",
        prompt: "These are the ___ football boots. (The boots belong to two boys.)",
        options: ["boy's", "boys'", "boys's"],
        correct: "boys'",
        explanation: "Plural ending in s adds only '. Boys' boots.",
        source: "English-Course Lesson 19 – Possessive Nouns: plural ending in s + '",
      },
      {
        id: "19c",
        label: "c",
        kind: "choice",
        prompt: "The ___ toys are colourful. (The toys belong to the children.)",
        options: ["childrens'", "children's", "childs'"],
        correct: "children's",
        explanation: "Irregular plural adds 's. Children's toys.",
        source: "English-Course Lesson 19 – Possessive Nouns: irregular plural + 's",
      },
    ],
  },
  // Q20 – Curriculum Vocab set 5
  {
    n: 20,
    category: "curriculum",
    sourceSummary: "Grade 4 Lesson 6 Vocabulary (river), Lesson 7 Vocabulary (painting), Lesson 1 Vocabulary (doctor)",
    branches: [
      {
        id: "20a",
        label: "a",
        kind: "text",
        prompt: "Write this word in English:",
        arabicPrompt: "نهر",
        correct: "river",
        alternatives: ["river"],
        explanation: "The Arabic word نهر means river in English.",
        source: "Grade 4 Lesson 6 – Vocabulary list: river = نهر",
      },
      {
        id: "20b",
        label: "b",
        kind: "text",
        prompt: "Write this word in English:",
        arabicPrompt: "الرسم بالألوان",
        correct: "painting",
        alternatives: ["painting"],
        explanation: "The Arabic phrase الرسم بالألوان means painting in English.",
        source: "Grade 4 Lesson 7 – Vocabulary list: painting = الرسم بالألوان",
      },
      {
        id: "20c",
        label: "c",
        kind: "text",
        prompt: "Write this word in English:",
        arabicPrompt: "طبيب",
        correct: "doctor",
        alternatives: ["doctor"],
        explanation: "The Arabic word طبيب means doctor in English.",
        source: "Grade 4 Lesson 1 – Vocabulary list: doctor = طبيب",
      },
    ],
  },
  // Q20 – Grammar L19 possessive nouns
];

export function normalizeAnswer(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, " ").replace(/[.?!]+$/g, "").trim();
}

export function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

export interface MarkResult {
  score: number; // 0, 0.5, 1
  isCorrect: boolean;
  isPartial: boolean;
  isEmpty: boolean;
}

export function markBranch(branch: Branch, rawAnswer: string): MarkResult {
  const ans = (rawAnswer ?? "").trim();
  if (ans === "") return { score: 0, isCorrect: false, isPartial: false, isEmpty: true };
  const norm = normalizeAnswer(ans);
  const correctNorm = normalizeAnswer(branch.correct);
  const altNorms = (branch.alternatives ?? []).map(normalizeAnswer);
  if (norm === correctNorm || altNorms.includes(norm)) {
    return { score: 1, isCorrect: true, isPartial: false, isEmpty: false };
  }
  if (branch.kind === "choice") {
    // case-insensitive already handled, no partial for choice
    return { score: 0, isCorrect: false, isPartial: false, isEmpty: false };
  }
  // text + reorder: allow small typo = partial 0.5
  const candidates = [correctNorm, ...altNorms];
  for (const c of candidates) {
    const d = levenshtein(norm, c);
    // allow 1 letter error for short words, 2 for longer
    const allow = c.length <= 5 ? 1 : 2;
    if (d >= 1 && d <= allow) {
      return { score: 0.5, isCorrect: false, isPartial: true, isEmpty: false };
    }
  }
  // reorder: if same words but order slightly off -> partial
  if (branch.kind === "reorder") {
    const normWords = norm.split(" ");
    const corrWords = correctNorm.split(" ");
    if (normWords.length === corrWords.length) {
      const setA = [...normWords].sort().join(" ");
      const setB = [...corrWords].sort().join(" ");
      if (setA === setB) {
        // same words, wrong order but close: count correct positions
        let correctPos = 0;
        for (let i = 0; i < normWords.length; i++) if (normWords[i] === corrWords[i]) correctPos++;
        if (correctPos >= corrWords.length - 2) {
          return { score: 0.5, isCorrect: false, isPartial: true, isEmpty: false };
        }
      }
    }
  }
  return { score: 0, isCorrect: false, isPartial: false, isEmpty: false };
}
