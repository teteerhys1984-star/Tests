export type BranchType = "vocab" | "mcq" | "tf" | "short" | "matching" | "ordering";

export interface Branch {
  id: string;
  type: BranchType;
  prompt: string;
  promptAr?: string;
  options?: string[];
  answer: string;
  accepted: string[];
  keywords?: string[];
  shuffled?: string[];
  correctOrder?: string[];
  leftTerm?: string;
  explanation: string;
  source: string;
  marks: number;
}

export interface MainQuestion {
  n: number;
  kind: "vocab" | "reading-tf" | "reading-comp" | "mixed";
  passageTitle?: string;
  passageIntro?: string;
  passageParagraphs?: string[];
  passageBullets?: string[];
  branches: [Branch, Branch, Branch];
}

export const TOTAL_MARKS = 90;
export const MARKS_PER_BRANCH = 2;

export const EXAM_QUESTIONS: MainQuestion[] = [
  {
    n: 1,
    kind: "mixed",
    branches: [
      {
        id: "1a",
        type: "mcq",
        prompt: "Choose the correct form: She ___ English very well.",
        options: ["understands", "understand", "is understanding"],
        answer: "understands",
        accepted: ["understands"],
        explanation:
          "Present Simple with he/she/it adds -s. “She understands English very well” describes a fact.",
        source: "Grade 8 Lesson 1 — Grammar: Revision of tenses (Present Simple), exercise “She is very good at English. She (understands – understand) English very well.”",
        marks: 2,
      },
      {
        id: "1b",
        type: "mcq",
        prompt: "Choose the correct form: Mom ___ dinner now.",
        options: ["makes", "is making", "make"],
        answer: "is making",
        accepted: ["is making"],
        explanation:
          "Present Progressive for an action happening now. The clue word “now” needs am/is/are + verb-ing.",
        source: "Grade 8 Lesson 1 — Grammar: Revision of tenses (Present Progressive), exercise “Mom (makes – is making) dinner now.”",
        marks: 2,
      },
      {
        id: "1c",
        type: "mcq",
        prompt: "Choose the correct form: We usually ___ on time.",
        options: ["arrive", "are arriving", "arrives"],
        answer: "arrive",
        accepted: ["arrive"],
        explanation:
          "Present Simple for habits. The clue word “usually” needs the base verb with we/you/they.",
        source: "Grade 8 Lesson 1 — Grammar: Revision of tenses (Present Simple), exercise “We usually (arrive – are arriving) on time.”",
        marks: 2,
      },
    ],
  },
  {
    n: 2,
    kind: "vocab",
    branches: [
      {
        id: "2a",
        type: "vocab",
        prompt: "Write the English word for this Arabic word:",
        promptAr: "تذكار",
        answer: "souvenir",
        accepted: ["souvenir", "souvenirs", "a souvenir"],
        explanation:
          "“souvenir” means something you buy to remind yourself of a place. In the Spain journey, they bought nice souvenirs for friends.",
        source: "Grade 8 Lesson 3 — Student's Book Reading “My Amazing Journey” glossary + Vocabulary and Grammar list: souvenir – تذكار",
        marks: 2,
      },
      {
        id: "2b",
        type: "vocab",
        prompt: "Write the English word for this Arabic word:",
        promptAr: "فرصة",
        answer: "opportunity",
        accepted: ["opportunity", "an opportunity"],
        explanation:
          "“opportunity” means a chance to do something. The workbook text uses it: the family had the opportunity to travel to Australia.",
        source: "Grade 8 Lesson 3 — Workbook Reading “My Favourite Country” glossary + Vocabulary and Grammar list: opportunity – فرصة",
        marks: 2,
      },
      {
        id: "2c",
        type: "vocab",
        prompt: "Write the English word for this Arabic word:",
        promptAr: "قارة",
        answer: "continent",
        accepted: ["continent", "a continent"],
        explanation:
          "“continent” means a large mass of land. Australia is described as one of the richest continents.",
        source: "Grade 8 Lesson 3 — Workbook Reading “My Favourite Country” glossary + Vocabulary and Grammar list: continent – قارة",
        marks: 2,
      },
    ],
  },
  {
    n: 3,
    kind: "mixed",
    branches: [
      {
        id: "3a",
        type: "short",
        prompt: "Complete with the correct past form of “read”: She ___ a book when the phone rang.",
        answer: "was reading",
        accepted: ["was reading"],
        explanation:
          "Past Progressive for the long background action. Use “was/were + verb-ing” when another short action (rang) interrupts it.",
        source: "Grade 8 Lesson 2 — Grammar: Past Simple and Past Progressive, exercise A1 “She (read – was reading) a book when the phone rang.”",
        marks: 2,
      },
      {
        id: "3b",
        type: "short",
        prompt: "Complete with the correct past form of “walk”: He found a coin while he ___ .",
        answer: "was walking",
        accepted: ["was walking"],
        explanation:
          "After “while” we use Past Progressive for the action in progress. He was walking when he found the coin.",
        source: "Grade 8 Lesson 2 — Grammar: Past Simple and Past Progressive, exercise B2 “He found a coin while he (walk) …”",
        marks: 2,
      },
      {
        id: "3c",
        type: "short",
        prompt: "Complete with the correct past form of “break”: I ___ my arm while we were playing football.",
        answer: "broke",
        accepted: ["broke"],
        explanation:
          "Past Simple for the short completed action. “While” introduces the long progressive action (were playing); the interrupting action uses Past Simple (broke).",
        source: "Grade 8 Lesson 2 — Grammar: Past Simple and Past Progressive, exercise A5 “I (break – broke) my arm while we were playing football.”",
        marks: 2,
      },
    ],
  },
  {
    n: 4,
    kind: "reading-tf",
    passageTitle: "Reading Passage — Schools in the Past, Present and Future",
    passageIntro: "Read the passage from your Student's Book, then answer True or False.",
    passageParagraphs: [
      "In the past and about 30 years ago, there were no computers or Internet as we have today. At that period, schools were not provided with technological innovations of our time.",
      "The 21st century schools have changed with the development of modern technology and the needs of students. Nowadays, teachers and students use modern technologies. They are using the Internet, computers, laptops, mobiles and a number of other means which are continually being improved and updated. Modern technologies have played a major role in education so that teachers no longer have to rely on their traditional methods of teaching.",
      "That is why the concept of a future school comes in. A future school combines high-quality education with the possibility of new technologies in order to convey useful and practical knowledge.",
      "Future educators will have to face the fact that students will need to learn in a flexible, personalized format. This may mean having a more technology-focused classroom. In these future schools, students will prefer their learning experience to meet their interests, their academic needs and their future careers.",
    ],
    passageBullets: [
      "flying vehicles instead of school buses",
      "robotic teachers instead of humans",
      "practical work more than books",
    ],
    branches: [
      {
        id: "4a",
        type: "tf",
        prompt: "Schools about 30 years ago were provided with the same technological innovations we have today.",
        options: ["True", "False"],
        answer: "False",
        accepted: ["false"],
        explanation:
          "False. Paragraph 1 says there were no computers or Internet and schools were NOT provided with today's technological innovations.",
        source: "Grade 8 Lesson 1 — Student's Book Reading “Schools in the Past, Present and Future”, paragraph 1",
        marks: 2,
      },
      {
        id: "4b",
        type: "tf",
        prompt: "Modern technologies have played a major role in education.",
        options: ["True", "False"],
        answer: "True",
        accepted: ["true"],
        explanation:
          "True. Paragraph 2 states this almost word for word: modern technologies have played a major role so teachers no longer rely only on traditional methods.",
        source: "Grade 8 Lesson 1 — Student's Book Reading “Schools in the Past, Present and Future”, paragraph 2",
        marks: 2,
      },
      {
        id: "4c",
        type: "tf",
        prompt: "In future schools, students will prefer learning that meets their interests, academic needs and future careers.",
        options: ["True", "False"],
        answer: "True",
        accepted: ["true"],
        explanation:
          "True. Paragraph 4 says students will prefer their learning experience to meet their interests, academic needs and future careers.",
        source: "Grade 8 Lesson 1 — Student's Book Reading “Schools in the Past, Present and Future”, paragraph 4",
        marks: 2,
      },
    ],
  },
  {
    n: 5,
    kind: "mixed",
    branches: [
      {
        id: "5a",
        type: "short",
        prompt: "Complete with the past perfect of “clean”: Before my dad arrived, I ___ my room.",
        answer: "had cleaned",
        accepted: ["had cleaned"],
        explanation:
          "Past Perfect = had + past participle for the earlier of two past actions. Cleaning happened before arriving, so “had cleaned”.",
        source: "Grade 8 Lesson 4 — Grammar: Revision of the past perfect tense, exercise B1 “Before my dad arrived, I … my room. (clean)”",
        marks: 2,
      },
      {
        id: "5b",
        type: "short",
        prompt: "Complete with the past perfect of “leave”: We reached the station after the train ___ .",
        answer: "had left",
        accepted: ["had left"],
        explanation:
          "The train left before we reached, so the earlier action uses Past Perfect “had left”.",
        source: "Grade 8 Lesson 4 — Grammar: Revision of the past perfect tense, exercise B2 “We reached the railway after the train … (leave)”",
        marks: 2,
      },
      {
        id: "5c",
        type: "short",
        prompt: "Complete with the past perfect of “finish”: By the time the bell rang, I had already ___ working.",
        answer: "finished",
        accepted: ["finished", "had finished"],
        explanation:
          "“By the time” + Past Simple needs Past Perfect in the main clause: had + already + past participle → “had already finished”.",
        source: "Grade 8 Lesson 4 — Grammar: Revision of the past perfect tense, exercise B5 “By the time the bell rang, I … already … working. (finish)”",
        marks: 2,
      },
    ],
  },
  {
    n: 6,
    kind: "vocab",
    branches: [
      {
        id: "6a",
        type: "vocab",
        prompt: "Write the English word for this Arabic word:",
        promptAr: "متنمّر",
        answer: "bully",
        accepted: ["bully", "a bully"],
        explanation:
          "“bully” (noun) means someone who uses strength to frighten or hurt a weaker person.",
        source: "Grade 8 Lesson 2 — Student's Book Reading “Bullying” glossary + Vocabulary and Grammar list: bully – متنمّر",
        marks: 2,
      },
      {
        id: "6b",
        type: "vocab",
        prompt: "Write the English word for this Arabic word:",
        promptAr: "تقدير الذات",
        answer: "self-esteem",
        accepted: ["self-esteem", "self esteem", "selfesteem"],
        explanation:
          "“self-esteem” means a feeling of being happy with your character and abilities. School stress can give students low self-esteem.",
        source: "Grade 8 Lesson 2 — Student's Book Reading “A Worrying Time” glossary + Vocabulary and Grammar list: self-esteem – تقدير الذات",
        marks: 2,
      },
      {
        id: "6c",
        type: "vocab",
        prompt: "Write the English word for this Arabic word:",
        promptAr: "متعلقات / أشياء يملكها الشخص",
        answer: "belongings",
        accepted: ["belongings", "belonging"],
        explanation:
          "“belongings” means the things that you own. Bullying can include taking or damaging people's belongings.",
        source: "Grade 8 Lesson 2 — Student's Book Reading “Bullying” + Vocabulary and Grammar list: belongings – متعلقات / أشياء يملكها الشخص",
        marks: 2,
      },
    ],
  },
  {
    n: 7,
    kind: "mixed",
    branches: [
      {
        id: "7a",
        type: "mcq",
        prompt: "Choose the correct form: If there weren't social media, we ___ connect with our friends easily.",
        options: ["wouldn't", "won't", "don't"],
        answer: "wouldn't",
        accepted: ["wouldn't", "wouldnt", "would not"],
        explanation:
          "Second conditional for unreal situations: If + Past Simple, would + base verb. The result clause needs “wouldn't”.",
        source: "Grade 8 Lesson 5 — Grammar: The second conditional sentences, exercise B1 “If there weren't social media, we (wouldn't / won't) connect …”",
        marks: 2,
      },
      {
        id: "7b",
        type: "mcq",
        prompt: "Choose the correct form: Kids would face problems if they ___ personal information.",
        options: ["shared", "share", "will share"],
        answer: "shared",
        accepted: ["shared"],
        explanation:
          "In the if-clause of the second conditional we use Past Simple (shared), even though the meaning is present/future and unreal.",
        source: "Grade 8 Lesson 5 — Grammar: The second conditional sentences, exercise B3 “Kids would face problems if they (share / shared) …”",
        marks: 2,
      },
      {
        id: "7c",
        type: "mcq",
        prompt: "Choose the correct form: If I ___ enough apples, I would bake an apple pie.",
        options: ["had", "have", "has"],
        answer: "had",
        accepted: ["had"],
        explanation:
          "If-clause needs Past Simple “had”. Full pattern: If I had enough apples, I would bake an apple pie.",
        source: "Grade 8 Lesson 5 — Vocabulary and Grammar list: “If I had enough apples, I would bake an apple pie.” + second conditional panels",
        marks: 2,
      },
    ],
  },
  {
    n: 8,
    kind: "reading-comp",
    passageTitle: "Reading Passage — Iguazu Falls",
    passageIntro: "Read the passage from your Student's Book, then answer the questions.",
    passageParagraphs: [
      "Iguazu Falls are located on the Iguazu River and an area shared by Argentina, Brazil and Paraguay, so it is a three-country border zone. You can travel to the city Foz do Iguacu on the Brazilian side, or the town Puerto Iguazu, on the Argentine side. Both cities have airports, bus stations and rental car agencies, so you can choose to go by plane, bus or car.",
      "Iguazu National Park offers many activities to make your adventure unforgettable. You can experience the waterfalls in different ways; go on a trekking tour, take a helicopter ride above the Iguazu Falls, go canoeing in the Iguazu river.",
      "The World Tour Agency said that many people had visited the Iguazu Falls. They told us that the Falls had been so beautiful and could be ranked as one of the ten best places in the world. Tourists said that the Falls they had seen were unique landmarks.",
      "They also said that some tourists had found the Falls wonderful with their sub-tropical climate and rains all year. Others said that fresh fruit had been one of the key delights for travellers besides a variety of dishes such as black beans stew, seafood stew and mixed grilled meats. They added that the food at the open market had been good and cheap that tourists decided to have all their meals there.",
      "Travel experts consider that Iguazu is a magnificent holiday destination for adventure and nature lovers.",
    ],
    branches: [
      {
        id: "8a",
        type: "mcq",
        prompt: "Where are Iguazu Falls located?",
        options: [
          "On the Iguazu River in an area shared by Argentina, Brazil and Paraguay",
          "Only in Brazil, near the capital",
          "On the Argentina River, far from any city",
        ],
        answer: "On the Iguazu River in an area shared by Argentina, Brazil and Paraguay",
        accepted: ["On the Iguazu River in an area shared by Argentina, Brazil and Paraguay"],
        explanation:
          "Paragraph 1: the Falls are on the Iguazu River in a three-country border zone shared by Argentina, Brazil and Paraguay.",
        source: "Grade 8 Lesson 4 — Student's Book Reading “Iguazu Falls”, paragraph 1",
        marks: 2,
      },
      {
        id: "8b",
        type: "mcq",
        prompt: "How can tourists travel to Foz do Iguacu or Puerto Iguazu?",
        options: ["By plane, bus or car", "By bus only", "By helicopter only"],
        answer: "By plane, bus or car",
        accepted: ["By plane, bus or car"],
        explanation:
          "Paragraph 1: both cities have airports, bus stations and rental car agencies, so you can choose plane, bus or car.",
        source: "Grade 8 Lesson 4 — Student's Book Reading “Iguazu Falls”, paragraph 1 + True/False task “You can go by bus only – False”",
        marks: 2,
      },
      {
        id: "8c",
        type: "short",
        prompt: "Complete the sentence from the last paragraph: Travel experts consider Iguazu a ______ holiday destination.",
        answer: "magnificent",
        accepted: ["magnificent", "a magnificent holiday destination", "magnificent holiday destination"],
        keywords: ["magnificent"],
        explanation:
          "The last paragraph says travel experts consider Iguazu a magnificent holiday destination for adventure and nature lovers.",
        source: "Grade 8 Lesson 4 — Student's Book Reading “Iguazu Falls”, paragraph 5 + glossary: magnificent – رائع / فخم",
        marks: 2,
      },
    ],
  },
  {
    n: 9,
    kind: "mixed",
    branches: [
      {
        id: "9a",
        type: "mcq",
        prompt: "Choose the correct form: Firas ___ been to France.",
        options: ["has", "have", "is"],
        answer: "has",
        accepted: ["has"],
        explanation:
          "Present Perfect = have/has + past participle. With he/she/it (Firas) we use “has”. It describes a past experience connected to the present.",
        source: "Grade 8 Lesson 3 — Grammar: Present perfect and reported speech, example “Firas has been to France.”",
        marks: 2,
      },
      {
        id: "9b",
        type: "mcq",
        prompt: "Choose the correct form: We ___ planned our holiday yet.",
        options: ["haven't", "hasn't", "don't"],
        answer: "haven't",
        accepted: ["haven't", "have not", "haven´t"],
        explanation:
          "With we/you/they the negative Present Perfect uses “haven't + past participle”. “Yet” is a typical Present Perfect clue.",
        source: "Grade 8 Lesson 3 — Vocabulary and Grammar list: “We haven't planned our holiday yet.” + Present perfect panel",
        marks: 2,
      },
      {
        id: "9c",
        type: "mcq",
        prompt: "Choose the correct reported form: “I like ice cream.” → She said (that) she ___ ice cream.",
        options: ["liked", "like", "likes"],
        answer: "liked",
        accepted: ["liked"],
        explanation:
          "In reported speech Present Simple moves back to Past Simple: like → liked. Pronoun I → she also changes.",
        source: "Grade 8 Lesson 3 — Grammar: Reported speech, example “‘I like ice cream.’ → She said (that) she liked ice cream.”",
        marks: 2,
      },
    ],
  },
  {
    n: 10,
    kind: "vocab",
    branches: [
      {
        id: "10a",
        type: "vocab",
        prompt: "Write the English word for this Arabic word:",
        promptAr: "ابتكارات",
        answer: "innovations",
        accepted: ["innovations", "innovation"],
        explanation:
          "“innovations” means ideas or ways of doing new things. It appears in the Lesson 1 reading about schools and technology.",
        source: "Grade 8 Lesson 1 — Student's Book Reading “Schools in the Past, Present and Future” (keyWords) + Vocabulary and Grammar list: innovations – ابتكارات",
        marks: 2,
      },
      {
        id: "10b",
        type: "vocab",
        prompt: "Write the English word for this Arabic word:",
        promptAr: "مرن",
        answer: "flexible",
        accepted: ["flexible"],
        explanation:
          "“flexible” means able to change or suit new situations. Future students will need to learn in a flexible, personalized format.",
        source: "Grade 8 Lesson 1 — Student's Book Reading “Schools in the Past, Present and Future” (keyWords) + Vocabulary and Grammar list: flexible – مرن",
        marks: 2,
      },
      {
        id: "10c",
        type: "vocab",
        prompt: "Write the English word for this Arabic word:",
        promptAr: "عملي",
        answer: "practical",
        accepted: ["practical"],
        explanation:
          "“practical” means connected with real situations rather than ideas. A future school conveys useful and practical knowledge.",
        source: "Grade 8 Lesson 1 — Student's Book Reading “Schools in the Past, Present and Future” (keyWords) + Vocabulary and Grammar list: practical – عملي",
        marks: 2,
      },
    ],
  },
  {
    n: 11,
    kind: "mixed",
    branches: [
      {
        id: "11a",
        type: "matching",
        leftTerm: "to oblige",
        prompt: "Match the word “to oblige” with its correct meaning:",
        options: [
          "to force somebody to do something",
          "to frighten or hurt a weaker person",
          "a chance to do something",
          "to send back a mirror image",
        ],
        answer: "to force somebody to do something",
        accepted: ["to force somebody to do something"],
        explanation:
          "“to oblige” means to force somebody to do something. Bullies oblige others to do things they don't want to do.",
        source: "Grade 8 Lesson 2 — Student's Book Reading “Bullying” glossary: to oblige – يُرغم / يُجبر",
        marks: 2,
      },
      {
        id: "11b",
        type: "matching",
        leftTerm: "on purpose",
        prompt: "Match the phrase “on purpose” with its correct meaning:",
        options: [
          "not by accident",
          "very sad and without hope",
          "the things that you own",
          "a large mass of land",
        ],
        answer: "not by accident",
        accepted: ["not by accident"],
        explanation:
          "“on purpose” means not by accident. Bullies keep others apart from activities on purpose to harm them.",
        source: "Grade 8 Lesson 2 — Student's Book Reading “Bullying” glossary: on purpose – عن قصد / عمداً",
        marks: 2,
      },
      {
        id: "11c",
        type: "matching",
        leftTerm: "to evaluate",
        prompt: "Match the word “to evaluate” with its correct meaning:",
        options: [
          "to judge how good something is",
          "to send back a mirror image",
          "to give something to be used",
          "to put two things together",
        ],
        answer: "to judge how good something is",
        accepted: ["to judge how good something is"],
        explanation:
          "“to evaluate” means to judge how good something is. Tip 2 for social media happiness says: evaluate your situation.",
        source: "Grade 8 Lesson 5 — Student's Book Reading “How to Feel as Happy as You Look on Social Media” + glossary: to evaluate – يقيّم",
        marks: 2,
      },
    ],
  },
  {
    n: 12,
    kind: "vocab",
    branches: [
      {
        id: "12a",
        type: "vocab",
        prompt: "Write the English word for this Arabic word:",
        promptAr: "واقع / موجود",
        answer: "located",
        accepted: ["located"],
        explanation:
          "“located” means situated. Iguazu Falls are located on the Iguazu River.",
        source: "Grade 8 Lesson 4 — Student's Book Reading “Iguazu Falls” glossary + Vocabulary and Grammar list: located – واقع / موجود",
        marks: 2,
      },
      {
        id: "12b",
        type: "vocab",
        prompt: "Write the English word for this Arabic word:",
        promptAr: "المشي لمسافات طويلة في الجبال",
        answer: "trekking",
        accepted: ["trekking"],
        explanation:
          "“trekking” means a long hard walk lasting several days, especially in mountains. You can go on a trekking tour in Iguazu National Park.",
        source: "Grade 8 Lesson 4 — Student's Book Reading “Iguazu Falls” glossary + Vocabulary and Grammar list: trekking – المشي لمسافات طويلة في الجبال",
        marks: 2,
      },
      {
        id: "12c",
        type: "vocab",
        prompt: "Write the English word for this Arabic word:",
        promptAr: "ملائم / مناسب",
        answer: "convenient",
        accepted: ["convenient"],
        explanation:
          "“convenient” means suitable. Amazon made online shopping so easy and convenient with “Buy now with one click”.",
        source: "Grade 8 Lesson 6 — Student's Book Reading “Dreams can come true” glossary + Vocabulary and Grammar list: convenient – ملائم / مناسب",
        marks: 2,
      },
    ],
  },
  {
    n: 13,
    kind: "mixed",
    branches: [
      {
        id: "13a",
        type: "ordering",
        prompt: "Put the words in the correct order to make a correct sentence:",
        shuffled: ["100", "degrees.", "Water", "at", "boils"],
        correctOrder: ["Water", "boils", "at", "100", "degrees."],
        answer: "Water boils at 100 degrees.",
        accepted: ["Water boils at 100 degrees."],
        explanation:
          "Present Simple for facts which are always true. Subject + verb-s + complement: Water boils at 100 degrees.",
        source: "Grade 8 Lesson 1 — Grammar: Revision of tenses (Present Simple example) + Vocabulary and Grammar list: “Water boils at 100 degrees.”",
        marks: 2,
      },
      {
        id: "13b",
        type: "ordering",
        prompt: "Put the words in the correct order to make the golden rule from the bullying text:",
        shuffled: ["others", "Treat", "you", "the", "them", "way", "would", "to", "want", "treat", "you."],
        correctOrder: ["Treat", "others", "the", "way", "you", "would", "want", "them", "to", "treat", "you."],
        answer: "Treat others the way you would want them to treat you.",
        accepted: ["Treat others the way you would want them to treat you."],
        explanation:
          "The golden rule closes the bullying text: treat others as you want to be treated.",
        source: "Grade 8 Lesson 2 — Student's Book Reading “Bullying”, closing line: “Treat others the way you would want them to treat you.”",
        marks: 2,
      },
      {
        id: "13c",
        type: "ordering",
        prompt: "Put the words in the correct order to make a second conditional sentence:",
        shuffled: ["were", "If", "you,", "I", "talk", "would", "I", "parent.", "to", "a"],
        correctOrder: ["If", "I", "were", "you,", "I", "would", "talk", "to", "a", "parent."],
        answer: "If I were you, I would talk to a parent.",
        accepted: ["If I were you, I would talk to a parent."],
        explanation:
          "Second conditional advice pattern: If I were you, I would + base verb.",
        source: "Grade 8 Lesson 5 — Vocabulary and Grammar list + Grammar second conditional: “If I were you, I would talk to a parent.”",
        marks: 2,
      },
    ],
  },
  {
    n: 14,
    kind: "vocab",
    branches: [
      {
        id: "14a",
        type: "vocab",
        prompt: "Write the English word for this Arabic word:",
        promptAr: "محبط",
        answer: "frustrated",
        accepted: ["frustrated"],
        explanation:
          "“frustrated” means feeling annoyed because you can't do what you want. If you feel frustrated, take steps to make a change.",
        source: "Grade 8 Lesson 5 — Student's Book Reading “How to Feel as Happy as You Look on Social Media” glossary + Vocabulary and Grammar list: frustrated – محبط",
        marks: 2,
      },
      {
        id: "14b",
        type: "vocab",
        prompt: "Write the English word for this Arabic word:",
        promptAr: "يقيّم",
        answer: "evaluate",
        accepted: ["evaluate", "to evaluate"],
        explanation:
          "“to evaluate” means to judge how good something is. You need to evaluate where you are and what you want.",
        source: "Grade 8 Lesson 5 — Student's Book Reading “How to Feel as Happy as You Look on Social Media” glossary + Vocabulary and Grammar list: to evaluate – يقيّم",
        marks: 2,
      },
      {
        id: "14c",
        type: "vocab",
        prompt: "Write the English word for this Arabic word:",
        promptAr: "فريد",
        answer: "unique",
        accepted: ["unique"],
        explanation:
          "“unique” means very special or unusual. Tourists said the Falls they had seen were unique landmarks.",
        source: "Grade 8 Lesson 6 — Student's Book Reading “Dreams can come true” glossary + Vocabulary and Grammar list: unique – فريد (also Lesson 4 Iguazu “unique landmarks”)",
        marks: 2,
      },
    ],
  },
  {
    n: 15,
    kind: "mixed",
    branches: [
      {
        id: "15a",
        type: "mcq",
        prompt: "The sentence has a mistake: “She understand English very well.” Choose the correct sentence:",
        options: [
          "She understands English very well.",
          "She understanding English very well.",
          "She understanded English very well.",
        ],
        answer: "She understands English very well.",
        accepted: ["She understands English very well."],
        explanation:
          "With she/he/it Present Simple adds -s: understands. “Understanding” needs is, and “understanded” is not a word.",
        source: "Grade 8 Lesson 1 — Grammar: Revision of tenses (Present Simple) + Workbook revision exercise",
        marks: 2,
      },
      {
        id: "15b",
        type: "mcq",
        prompt: "The sentence has a mistake: “Before my dad arrived, I have cleaned my room.” Choose the correct sentence:",
        options: [
          "Before my dad arrived, I had cleaned my room.",
          "Before my dad arrived, I have cleaned my room.",
          "Before my dad arrived, I cleaning my room.",
        ],
        answer: "Before my dad arrived, I had cleaned my room.",
        accepted: ["Before my dad arrived, I had cleaned my room."],
        explanation:
          "For two past actions, the earlier one uses Past Perfect had + past participle: had cleaned before arrived.",
        source: "Grade 8 Lesson 4 — Grammar: Revision of the past perfect tense, exercise B1",
        marks: 2,
      },
      {
        id: "15c",
        type: "mcq",
        prompt: "The question has a mistake: “Where you live?” Choose the correct question about a place:",
        options: ["Where do you live?", "Where you live?", "Where does you live?"],
        answer: "Where do you live?",
        accepted: ["Where do you live?"],
        explanation:
          "Questions about place use “Where + do/does + subject + verb”. With you we use do: Where do you live?",
        source: "Grade 8 Lesson 6 — Grammar: Question Words, exercise “Ask about a place: … do you live? – Where”",
        marks: 2,
      },
    ],
  },
];
