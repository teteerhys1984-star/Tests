import type { ExamPart, QuestionDefinition } from "./types";

const choice = (
  id: string,
  prompt: string,
  marks: number,
  options: string[],
  correctIndex: number,
  explanation: string,
): ExamPart => ({
  id,
  prompt,
  marks,
  kind: "choice",
  options,
  correctIndex,
  explanation,
  partialRule: "Full marks for the selected key; no partial credit for a different option.",
});

const text = (
  id: string,
  prompt: string,
  marks: number,
  accepted: string[],
  explanation: string,
  extras: Partial<Pick<ExamPart, "kind" | "keywordGroups" | "partialRule" | "tokens" | "arabicPrompt">> = {},
): ExamPart => ({
  id,
  prompt,
  marks,
  kind: extras.kind ?? "text",
  accepted,
  explanation,
  partialRule: extras.partialRule ?? "Full marks for a listed answer or a linguistically equivalent accepted form; otherwise no credit.",
  keywordGroups: extras.keywordGroups,
  tokens: extras.tokens,
  arabicPrompt: extras.arabicPrompt,
});

const curriculumSource = (lesson: string, referenceNote?: string): QuestionDefinition["source"] => ({
  category: "Curriculum",
  repository: "English Curriculum Grade 8 — English-Curriculum-SY",
  lesson,
  referenceNote,
});

export const curriculumQuestions: QuestionDefinition[] = [
  {
    id: "future-school-field-notes",
    title: "Field Notes from a Future School",
    instruction: "Read the design notes. Answer the questions using evidence and precise references from the text.",
    context: {
      heading: "Northgate School: Design Notes for 2035",
      paragraphs: [
        "An old photograph in the school office shows rows of wooden desks and one chalkboard. Today, the same room contains laptops and an interactive screen. Modern technology has played a major role in this change. The next design will go further: Northgate School is going to combine high-quality teaching with new technological innovations.",
        "The purpose of this combination is to convey useful, practical knowledge rather than to fill the room with devices. Each learner will follow a flexible, personalized format connected to individual interests and future careers. Teachers will guide the learning teams because they understand when technology helps and when a discussion works better.",
        "The plan does not remove human teachers. Instead, it asks them to rely less on one traditional method and to provide different ways for students to investigate, practise, and create.",
      ],
    },
    source: curriculumSource("Lesson 1 — Unit 1: Future Plans"),
    parts: [
      choice("future-main-change", "What is the main purpose of the next school design?", 1, ["To replace lessons with entertainment", "To combine strong teaching with useful technology", "To return to one traditional teaching method", "To remove practical work from classrooms"], 1, "The first paragraph explicitly says the school will combine high-quality teaching with technological innovations."),
      text("future-purpose", "Why will the school combine high-quality teaching with new technologies? Give the two key ideas.", 2, ["To convey useful practical knowledge", "To convey useful and practical knowledge", "To communicate useful practical knowledge"], "The notes state that the combination will convey knowledge that is both useful and practical.", {
        kind: "textarea",
        keywordGroups: [["convey", "communicate", "give", "share"], ["useful practical", "practical useful", "useful and practical", "practical and useful"]],
        partialRule: "1 mark for expressing the communication of knowledge; 1 mark for including both useful and practical in a clear phrase.",
      }),
      choice("future-reference", "In “Teachers will guide the learning teams because they understand…”, what does “they” refer to?", 1, ["Learning teams", "Technological innovations", "Teachers", "Future careers"], 2, "The nearest plural noun performing the action of understanding is “Teachers”."),
      choice("future-claim", "True or False: The plan intends to remove all human teachers.", 1, ["True", "False"], 1, "The third paragraph directly rejects this claim: the plan does not remove human teachers."),
      text("future-evidence", "Write one short phrase or sentence from the notes that supports your True / False choice.", 2, ["The plan does not remove human teachers", "It does not remove human teachers", "Teachers will guide the learning teams"], "Either the direct statement about keeping teachers or the statement that teachers will guide teams is valid evidence.", {
        keywordGroups: [["teacher"], ["not remove", "will guide", "guide the learning"]],
        partialRule: "1 mark for relevant evidence about teachers; the second mark requires evidence that teachers remain or continue to guide learning.",
      }),
    ],
  },
  {
    id: "classroom-tense-lab",
    title: "Three Moments in a Classroom",
    instruction: "Complete, correct, or rewrite each item. Use the time clue in every sentence to select the appropriate present or future form.",
    source: curriculumSource("Lesson 1 — Unit 1: Future Plans"),
    parts: [
      choice("tense-routine", "Every Friday, our class ___ a different digital tool.", 1, ["tests", "is testing", "will test", "test"], 0, "“Every Friday” marks a routine, so the Present Simple form “tests” is required."),
      text("tense-now", "Look! The students ___ (install) a touch screen right now.", 1, ["are installing", "'re installing"], "“Look” and “right now” describe an action in progress, so use the Present Progressive: are installing."),
      choice("tense-plan", "The school has already bought the tablets. It ___ them in the library next week.", 1, ["will perhaps install", "is going to install", "installs every day", "install"], 1, "A decision supported by an existing plan is expressed with “be going to”: is going to install."),
      text("tense-prediction", "Complete the prediction: I think future schools ___ (offer) more personalized learning.", 1, ["will offer", "'ll offer"], "A prediction introduced by “I think” naturally uses “will” + the base verb: will offer."),
      text("tense-rewrite", "Rewrite without changing the meaning: “The school plans to provide flexible courses.” Begin with “The school is going to”.", 1, ["The school is going to provide flexible courses", "The school is going to provide flexible courses."], "“Plans to” is rewritten here as “is going to” + the base verb “provide”."),
      text("tense-error", "Correct the single verb-form error: “I am thinking the new format will be practical.”", 1, ["I think the new format will be practical", "I think the new format will be practical."], "A present opinion uses Present Simple “I think”, not the progressive form in this context."),
    ],
  },
  {
    id: "empty-seat-reading",
    title: "The Empty Seat",
    instruction: "Read the account carefully. Answer with details from the text, not with general advice.",
    context: {
      heading: "A Student Counsellor’s Case Note",
      paragraphs: [
        "On Monday, Lena noticed that Marcus had left his usual seat empty and was waiting beside the window. During the previous week, two classmates had laughed at his presentation and hidden his notes. After that, Marcus felt depressed and began to doubt his abilities. He hesitated before entering the classroom because he expected the same humiliation again.",
        "Lena did not try to fight the bullies or keep the problem secret. She listened to Marcus, then told a teacher what she had observed. The teacher and the school social worker met both students separately. They explained that the complicated situation was not Marcus’s fault and agreed on a plan to protect him and rebuild his self-esteem.",
        "By Friday, Marcus was sitting with the group again. The account shows that recognizing a problem and asking for help early can be more effective than facing bullying alone.",
      ],
    },
    source: curriculumSource("Lesson 2 — Unit 2: A Challenge"),
    parts: [
      choice("seat-reason", "Why did Marcus hesitate to enter the classroom?", 1, ["He had lost his school books", "He expected to be humiliated again", "He disliked his usual seat", "He wanted to meet the social worker"], 1, "The first paragraph links his hesitation directly to his expectation of repeated humiliation."),
      choice("seat-claim", "True or False: Lena tried to deal with the bullies by fighting them.", 1, ["True", "False"], 1, "The text states that Lena did not try to fight the bullies."),
      text("seat-action", "What did Lena do instead? Include both her response to Marcus and the adult she contacted.", 2, ["She listened to Marcus and told a teacher", "Lena listened to Marcus then told a teacher what she had observed", "She listened to him and told a teacher"], "Lena first listened to Marcus and then reported her observations to a teacher.", {
        kind: "textarea",
        keywordGroups: [["listen"], ["teacher", "told a teacher", "asked a teacher"]],
        partialRule: "1 mark for saying that Lena listened to Marcus; 1 mark for saying that she told or contacted a teacher.",
      }),
      choice("seat-vocabulary", "Which explanation best matches “hesitated” in the account?", 1, ["Acted immediately with confidence", "Paused because he felt uncertain", "Spoke loudly to the class", "Refused to listen to anyone"], 1, "To hesitate is to be slow to act because of uncertainty; Marcus paused before entering."),
      text("seat-lesson", "According to the final paragraph, which two steps can be more effective than facing bullying alone?", 2, ["Recognizing the problem and asking for help early", "Recognize the problem and ask for help early", "Recognizing a problem and asking for help"], "The conclusion identifies recognition of the problem and early help-seeking as the two important steps.", {
        keywordGroups: [["recognizing", "recognising", "recognize", "recognise", "identify", "identifying", "acknowledge", "acknowledging"], ["ask for help", "asking for help", "seek help", "seeking help", "get help", "getting help"]],
        partialRule: "1 mark for recognizing or identifying the problem; 1 mark for asking for or seeking help early.",
      }),
    ],
  },
  {
    id: "interrupted-presentation",
    title: "An Interrupted Presentation",
    instruction: "Use the Past Simple and Past Progressive to show sequence and interruption. Then investigate the silent-letter items.",
    source: curriculumSource("Lesson 2 — Unit 2: A Challenge"),
    parts: [
      choice("past-while", "While I ___ my presentation, the lights went out.", 1, ["gave", "was giving", "am giving", "have given"], 1, "The longer background action uses Past Progressive: was giving. The interruption uses Past Simple: went out."),
      text("past-background", "The students ___ (work) quietly when the bell suddenly rang.", 1, ["were working"], "“Were working” describes the ongoing action interrupted by “rang”."),
      text("past-sequence", "Complete with the Past Simple: We ___ (finish) the survey and then spoke to the social worker.", 1, ["finished"], "Two completed actions in sequence use the Past Simple; “finish” becomes “finished”."),
      text("past-rewrite", "Rewrite without changing the meaning: “While Maya was reading, her brother called.” Use “when” after “Maya was reading”.", 1, ["Maya was reading when her brother called", "Maya was reading when her brother called."], "The ongoing Past Progressive action remains first, and “when” introduces the shorter Past Simple event."),
      choice("silent-gh", "Which word contains silent “gh”?", 1, ["Night", "Ghost", "Ahead", "Behind"], 0, "In “night”, the letters “gh” are not pronounced."),
      choice("silent-pair", "Which pair contains a silent-letter feature in both words?", 1, ["Hour / light", "Happy / geography", "Home / laugh", "Helmet / bright"], 0, "“Hour” has silent h, and “light” has silent gh. In the other pairs at least one listed target is pronounced or follows a different pattern."),
    ],
  },
  {
    id: "ferry-journal",
    title: "A Ferry Journal",
    instruction: "Read the travel journal. Complete the analysis and the Present Perfect items.",
    context: {
      heading: "Nadia’s Travel Journal",
      paragraphs: [
        "My aunt has just returned from a three-day journey along the coast. She was accompanied by two old friends, and they chose a ferry rather than a plane. Before leaving home, the travel company had confirmed their arrival time and hotel reservation.",
        "Upon arrival, the travellers walked to a small market near the harbour. Their conversations with the stall owners created friendly interaction, and my aunt bought a painted boat as a souvenir. She has never travelled by hovercraft, but she says this ferry journey has given her the opportunity to learn about coastal life.",
        "She has already shown me the little painted boat. It now sits on her desk and reminds her of the amusement they shared during the crossing.",
      ],
    },
    source: curriculumSource("Lesson 3 — Unit 3: Journeys Around the World"),
    parts: [
      choice("ferry-summary", "Which statement best summarizes the journal?", 1, ["A ferry journey created enjoyable memories and new learning", "A missed flight caused a hotel problem", "A hovercraft carried the travellers to a market", "A family cancelled a three-day journey"], 0, "The passage connects the ferry crossing with enjoyment, interaction, souvenirs, and learning about coastal life."),
      text("ferry-arrival", "Where did the travellers go upon arrival?", 1, ["To a small market near the harbour", "A small market near the harbour", "The small market near the harbour", "To the market near the harbour"], "The second paragraph says they walked to a small market near the harbour."),
      choice("ferry-reference", "In “It now sits on her desk”, what does “It” refer to?", 1, ["The hotel", "The harbour", "The painted boat", "The ferry"], 2, "The previous sentence identifies the little painted boat, which is now on the desk."),
      choice("ferry-true-false", "True or False: Nadia’s aunt has travelled by hovercraft many times.", 1, ["True", "False"], 1, "The journal explicitly says she has never travelled by hovercraft."),
      text("ferry-present-perfect", "Complete with have / has + past participle: She ___ already ___ (show) me the souvenir. Write both words.", 2, ["has shown", "has already shown"], "The singular subject “She” takes “has”, and the past participle of “show” is “shown”.", {
        keywordGroups: [["has"], ["shown"]],
        partialRule: "1 mark for the auxiliary “has”; 1 mark for the past participle “shown”. “Has already shown” also earns full credit.",
      }),
      choice("ferry-meaning", "Choose the best explanation of “She has just returned”.", 1, ["Her return is a recent event connected with the present", "She returns at the same time every week", "She was returning when another event interrupted her", "She is certain to return next year"], 0, "Present Perfect with “just” presents a recent past event as relevant now."),
    ],
  },
  {
    id: "journey-messages",
    title: "Messages from the Journey",
    instruction: "Report the travellers’ words accurately, then complete the vocabulary and reference analysis.",
    source: curriculumSource("Lesson 3 — Unit 3: Journeys Around the World"),
    parts: [
      text("report-cable-car", "Rewrite as reported speech: Omar said, “I am fascinated by the cable cars.”", 2, ["Omar said that he was fascinated by the cable cars", "Omar said he was fascinated by the cable cars"], "The first-person pronoun changes to “he”, and Present Simple “am” moves back to Past Simple “was”. “That” is optional.", {
        keywordGroups: [["omar said he", "omar said that he"], ["was fascinated by the cable cars"]],
        partialRule: "1 mark for changing “I” to “he”; 1 mark for backshifting to “was fascinated” while preserving the cable-car idea.",
      }),
      text("report-continents", "Rewrite as reported speech: Lina said, “We have visited two continents.”", 2, ["Lina said that they had visited two continents", "Lina said they had visited two continents"], "“We” becomes “they”, and Present Perfect “have visited” moves back to Past Perfect “had visited”.", {
        keywordGroups: [["lina said they", "lina said that they"], ["had visited two continents"]],
        partialRule: "1 mark for changing “we” to “they”; 1 mark for using “had visited” and retaining “two continents” in the complete sentence.",
      }),
      choice("journey-hemisphere", "The guide showed us a map of the northern ___ before comparing journeys across the world.", 1, ["arrival", "opportunity", "amusement", "hemisphere"], 3, "A hemisphere is one half of the world; the northern hemisphere is the half north of the equator."),
      choice("journey-reference", "Nour told Sami that she had confirmed their arrival. Who confirmed the arrival?", 1, ["Sami", "Nour", "The travel company", "The hotel manager"], 1, "In this reported clause, “she” refers to Nour, the speaker of the original statement."),
    ],
  },
  {
    id: "iguazu-itinerary",
    title: "The Iguazu Itinerary",
    instruction: "Read the itinerary, identify the order of earlier and later events, and complete the language tasks.",
    context: {
      heading: "A Traveller’s Itinerary",
      paragraphs: [
        "Before we reached Puerto Iguazu, we had booked a rental car and reserved a room near the national park. Our expert guide had also prepared a trekking route. By the time we arrived at the waterfalls, she had checked the weather and packed water for the group.",
        "The falls are located on the Iguazu River, and the view was magnificent. After our walk, we ate at an open market where one stall served black bean stew and another offered mixed grilled meats. A travel expert told us, “The falls are magnificent in every season.”",
        "The rental car made it possible to explore beyond the main entrance, but the trekking route gave us our closest view of the water. We had finished the walk before the afternoon rain began.",
      ],
    },
    source: curriculumSource("Lesson 4 — Unit 4: Interesting Destinations"),
    parts: [
      choice("iguazu-car", "Why was the rental car useful?", 1, ["It allowed the travellers to explore beyond the main entrance", "It replaced the trekking route", "It provided accommodation", "It carried the guide across the waterfalls"], 0, "The final paragraph directly connects the car with exploring beyond the main entrance."),
      choice("iguazu-order", "True or False: The travellers booked the rental car after they reached Puerto Iguazu.", 1, ["True", "False"], 1, "They had booked it before they reached the town; Past Perfect marks the earlier action."),
      text("iguazu-evidence", "Write the phrase that shows the car booking happened earlier.", 1, ["Before we reached Puerto Iguazu we had booked a rental car", "We had booked a rental car", "Had booked a rental car", "Before we reached Puerto Iguazu"], "“Had booked” identifies the earlier completed action; the opening phrase makes the sequence explicit."),
      choice("iguazu-past-perfect", "By the time we arrived at the waterfalls, the guide ___ the weather.", 1, ["checked", "had checked", "has checked", "was checking every day"], 1, "Past Perfect “had checked” marks the check as complete before the later past event “arrived”."),
      text("iguazu-reported", "Report the expert’s words beginning with “The travel expert told us that…”", 2, ["The travel expert told us that the falls were magnificent in every season", "The travel expert told us the falls were magnificent in every season"], "In reported speech after a past reporting verb, Present Simple “are” moves back to “were”; the rest of the meaning stays unchanged.", {
        keywordGroups: [["the travel expert told us", "expert told us"], ["falls were magnificent"]],
        partialRule: "1 mark for a complete reporting frame with “told us”; 1 mark for the correct backshift “were magnificent” and the original idea.",
      }),
      choice("iguazu-stew", "Choose the best explanation of “stew”.", 1, ["A cold drink served before a journey", "A hot meal cooked slowly in liquid", "A vehicle hired for a short period", "A long walk through mountains"], 1, "Stew is a hot meal made by cooking ingredients such as beans, meat, or vegetables in liquid."),
    ],
  },
  {
    id: "vocabulary-translation",
    title: "Vocabulary Translation",
    instruction: "Translate each Arabic prompt into English. Write one appropriate English word or expression in each field. Do not translate the English instructions.",
    source: curriculumSource("Lesson 4 — Unit 4: Interesting Destinations", "Lesson 4 allocation for the required two-questions-per-lesson structure. The mandatory vocabulary set is cross-lesson: items 1–3 come from Lesson 1, items 4–6 from Lesson 2, items 7–9 from Lesson 3, and items 10–12 from Lesson 4."),
    parts: [
      text("vocab-rely", "Translate this prompt into English.", 1, ["rely", "rely on", "rely upon", "depend on", "depends on"], "“Rely” or “rely on” is the target lesson expression, meaning to depend on.", { arabicPrompt: "يعتمد على" }),
      text("vocab-concept", "Translate this prompt into English.", 1, ["concept", "idea", "notion"], "“Concept” is the lesson word for an idea or plan; “idea” is an accepted equivalent.", { arabicPrompt: "مفهوم" }),
      text("vocab-practical", "Translate this prompt into English.", 1, ["practical", "hands on", "hands-on"], "“Practical” describes knowledge or work connected with real situations rather than only ideas.", { arabicPrompt: "عملي" }),
      text("vocab-expose", "Translate this prompt into English.", 1, ["expose", "reveal", "uncover"], "“Expose” is the target verb; “reveal” and “uncover” are accepted equivalents in the sense of showing something hidden.", { arabicPrompt: "يكشف" }),
      text("vocab-complicated", "Translate this prompt into English.", 1, ["complicated", "complex", "difficult to understand"], "“Complicated” means difficult to understand or deal with; “complex” is an accepted equivalent.", { arabicPrompt: "معقّد" }),
      text("vocab-depressed", "Translate this prompt into English.", 1, ["depressed", "very sad", "downcast"], "“Depressed” means very sad and without hope; “very sad” is an accepted meaning-based equivalent.", { arabicPrompt: "مكتئب" }),
      text("vocab-amusement", "Translate this prompt into English.", 1, ["amusement", "fun", "entertainment"], "“Amusement” means fun or pleasure, so “fun” and “entertainment” are accepted equivalents.", { arabicPrompt: "تسلية" }),
      text("vocab-interaction", "Translate this prompt into English.", 1, ["interaction", "communication"], "“Interaction” is the act of communicating or engaging with somebody; “communication” is accepted.", { arabicPrompt: "تفاعل" }),
      text("vocab-continent", "Translate this prompt into English.", 1, ["continent"], "“Continent” is the required travel and world-geography vocabulary item from the lesson.", { arabicPrompt: "قارة" }),
      text("vocab-rental-car", "Translate this prompt into English.", 1, ["rental car", "rented car", "hire car"], "“Rental car” is a car paid for and used for a limited period; “rented car” and “hire car” are accepted equivalents.", { arabicPrompt: "سيارة مستأجرة" }),
      text("vocab-grilled", "Translate this prompt into English.", 1, ["grilled", "broiled"], "“Grilled” describes food cooked over strong heat; the US equivalent “broiled” is accepted.", { arabicPrompt: "مشوي" }),
      text("vocab-expert", "Translate this prompt into English.", 1, ["expert", "specialist"], "An “expert” has special skill or knowledge; “specialist” is an accepted equivalent.", { arabicPrompt: "خبير" }),
    ],
  },
];
