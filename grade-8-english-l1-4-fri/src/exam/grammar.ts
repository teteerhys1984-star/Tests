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
  extras: Partial<Pick<ExamPart, "kind" | "keywordGroups" | "partialRule" | "tokens">> = {},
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
});

const grammarSource = (lesson: string): QuestionDefinition["source"] => ({
  category: "Grammar",
  repository: "English Grammar Course — English-Course",
  lesson,
});

export const grammarQuestions: QuestionDefinition[] = [
  {
    id: "descriptive-editor",
    title: "The Description Editor",
    instruction: "Edit and analyze this set of descriptive sentences. Each item tests a different decision about adjectives.",
    source: grammarSource("Lesson 5 — Adjectives and Descriptive Sentences"),
    parts: [
      choice("adjective-classify", "In “The old bridge is strong”, which word is an adjective describing the bridge after the verb?", 1, ["Old", "Bridge", "Is", "Strong"], 3, "“Strong” follows “is” and describes the bridge. “Old” is also an adjective, but it appears before the noun, so it does not match the requested position."),
      text("adjective-plural", "Identify the correct word form: The two guides are ___ (kind).", 1, ["kind"], "English adjectives do not add -s for plural nouns: the two guides are kind."),
      text("adjective-error", "Correct the sentence: “It is a fast.”", 1, ["It is fast", "It is fast."], "“Fast” is used alone as an adjective after “is”, so the article “a” must be removed."),
      text("adjective-rebuild", "Reconstruct the sentence using every part: airport / an / is / old / It", 1, ["It is an old airport", "It is an old airport."], "The descriptive pattern is Subject + be + article + adjective + noun: It is an old airport.", {
        kind: "reorder",
        tokens: ["airport", "an", "is", "old", "It"],
      }),
      text("adjective-conversation", "Complete the conversation with the opposite adjective: A: “Is the soup hot?” B: “No, it is ___.”", 1, ["cold", "not hot"], "The opposite of “hot” is “cold”. “Not hot” is also a logically correct response and is accepted."),
    ],
  },
  {
    id: "sentence-architecture",
    title: "Sentence Architecture",
    instruction: "Classify each basic structure, then identify or reconstruct the missing sentence parts. Use only Subject, Verb, and Object labels.",
    source: grammarSource("Lesson 1 — Sentence Structure (Subject, Verb, Object)"),
    parts: [
      choice("structure-sv", "Choose the structure of “The baby sleeps”.", 1, ["Subject + Verb", "Subject + Verb + Object", "Verb + Subject", "Object + Verb"], 0, "“The baby” is the Subject and “sleeps” is the Verb. There is no Object."),
      choice("structure-svo", "Choose the structure of “The pilot reads a map”.", 1, ["Subject + Verb", "Verb + Object + Subject", "Subject + Verb + Object", "Subject + Object"], 2, "The pilot (Subject) + reads (Verb) + a map (Object)."),
      choice("structure-pronoun", "Choose the structure of “They swim”.", 1, ["Subject + Verb", "Subject + Verb + Object", "Verb + Subject + Object", "Object + Subject"], 0, "“They” is the Subject and “swim” is the Verb; no Object is needed."),
      text("structure-object", "In “Maya opened the window”, write the complete Object.", 1, ["the window", "window"], "“The window” receives the action of the verb “opened”, so it is the Object."),
      text("structure-rebuild", "Reconstruct the sentence using every part: designed / a flexible classroom / The engineer", 1, ["The engineer designed a flexible classroom", "The engineer designed a flexible classroom."], "English basic order is Subject + Verb + Object: The engineer + designed + a flexible classroom.", {
        kind: "reorder",
        tokens: ["designed", "a flexible classroom", "The engineer"],
      }),
      text("structure-error", "Correct the word order: “Reads Lina a map.”", 1, ["Lina reads a map", "Lina reads a map."], "The Subject “Lina” comes before the Verb “reads”, followed by the Object “a map”."),
    ],
  },
  {
    id: "ownership-labels",
    title: "Whose Equipment Is It?",
    instruction: "A travel club is checking its equipment. Complete each ownership statement with a possessive adjective, or correct the possessive form.",
    context: {
      heading: "Equipment labels",
      paragraphs: [
        "I have a camera. Adam has a map. Sara has a passport. The club robot has a battery. Sara and I have two tickets. The twins have backpacks.",
      ],
    },
    source: grammarSource("Lesson 16 — Possessive Adjectives"),
    parts: [
      text("poss-adj-my", "This is ___ camera. (The camera belongs to me.)", 1, ["my"], "The possessive adjective for the owner “I” is “my”, and it comes before the noun “camera”."),
      text("poss-adj-his", "Adam left ___ map beside the tickets.", 1, ["his"], "Adam is one male owner, so use “his” before “map”."),
      text("poss-adj-her", "Sara checked ___ passport before boarding.", 1, ["her"], "Sara is one female owner, so the correct possessive adjective is “her”."),
      choice("poss-adj-its", "The club robot uses ___ battery to scan the labels.", 1, ["it", "its", "it's", "their"], 1, "“Its” without an apostrophe shows possession. “It’s” means “it is”."),
      text("poss-adj-error", "Correct only the incorrect possessive word: “Sara and I packed theirs tickets.”", 1, ["our"], "The owners are Sara and I, or “we”, so the possessive adjective is “our”. “Theirs” is a possessive pronoun and cannot precede “tickets”."),
    ],
  },
  {
    id: "article-trail",
    title: "Notes from the Article Trail",
    instruction: "Read each context before choosing or correcting the article. One item also asks you to identify a noun.",
    source: grammarSource("Lesson 4 — Nouns and Articles (a / an / the)"),
    parts: [
      choice("article-first", "Ravi saw ___ elephant beside the path. He is mentioning it for the first time.", 1, ["a", "an", "the", "no article"], 1, "Use “an” before the vowel sound at the beginning of “elephant” for a first, non-specific mention."),
      choice("article-second", "Later, Ravi showed me a photograph. ___ elephant in the photograph was drinking water.", 1, ["A", "An", "The", "No article"], 2, "The elephant is now specific and known from the earlier context, so use “The”."),
      choice("article-noun", "Which word is a noun?", 1, ["Teacher", "Happy", "Run", "Tall"], 0, "“Teacher” names a person. “Happy” and “tall” are adjectives, and “run” is a verb in this set."),
      text("article-correction", "Correct the sentence: “She is doctor.”", 1, ["She is a doctor", "She is a doctor."], "“Doctor” is a singular countable noun and needs the article “a”."),
      choice("article-explanation", "Why is “They are a students” incorrect?", 1, ["“Students” is plural and cannot follow “a”", "“They” always needs “an”", "“Are” must be removed", "“Students” needs an apostrophe"], 0, "The articles “a” and “an” are used with singular countable nouns, not plural nouns such as “students”."),
    ],
  },
  {
    id: "plural-investigation",
    title: "The Plural Investigation",
    instruction: "A mixed set of nouns has arrived at the language laboratory. Classify the rule, correct the form, or supply the plural.",
    source: grammarSource("Lesson 18 — Plural Nouns"),
    parts: [
      choice("plural-rule", "Which rule explains “bus → buses”?", 1, ["Add -s", "Add -es after a sibilant ending", "Change y to -ies", "The noun is irregular"], 1, "Nouns ending in sounds such as s, sh, ch, or x normally take -es, so bus becomes buses."),
      text("plural-child", "Write the plural of “child”.", 1, ["children"], "“Child” has the irregular plural “children”, not “childs”."),
      text("plural-knife", "Correct the noun in “two knifes”. Write only the corrected plural.", 1, ["knives"], "For this f / fe pattern, “knife” changes to “knives” in the plural."),
      text("plural-women", "Complete with the correct plural: “The ___ (woman) were waiting beside the buses.”", 1, ["women"], "The irregular plural of “woman” is “women”, which agrees with “were”."),
      text("plural-sheep", "Correct the noun in “three sheeps”. Write only the corrected plural.", 1, ["sheep"], "“Sheep” has the same form in the singular and plural; do not add -s."),
    ],
  },
  {
    id: "team-interview",
    title: "Mini-Interview: The Travel Team",
    instruction: "Complete the interview with the missing personal pronouns and forms of verb to be. Write only the missing word in each field.",
    context: {
      heading: "An interview with Nabil",
      paragraphs: [
        "Interviewer: Tell me about yourself, your sister Lina, the team’s red bicycles, and your coach.",
        "Nabil answers each prompt below. Use the owner or subject named in the prompt to choose the missing word.",
      ],
    },
    source: grammarSource("Lesson 2 — Personal Pronouns and Verb to Be"),
    parts: [
      text("interview-i", "Nabil: “___ am Nabil.”", 1, ["I"], "A speaker referring to himself or herself uses “I”, which pairs with “am”."),
      text("interview-she", "Nabil: “This is my sister, Lina. ___ is thirteen.”", 1, ["She"], "Lina is one female person, so the personal pronoun is “She”."),
      text("interview-they", "Nabil: “The red bicycles belong to the team. ___ are new.”", 1, ["They"], "More than one bicycle is replaced by the plural pronoun “They”."),
      text("interview-are", "Nabil: “Lina and I ___ in the travel club.”", 1, ["are"], "“Lina and I” means “we”, and “we” takes “are”."),
      text("interview-is", "Nabil: “Our coach ___ very kind.”", 1, ["is"], "“Our coach” is one person, equivalent to he or she, so use “is”."),
    ],
  },
  {
    id: "possessive-pronoun-exchange",
    title: "The Ownership Exchange",
    instruction: "Rewrite or complete each exchange with a possessive pronoun. Notice whether a noun follows the blank.",
    source: grammarSource("Lesson 17 — Possessive Pronouns"),
    parts: [
      text("poss-pron-mine", "Rewrite without changing the meaning: “This is my compass.” Begin with “This compass”.", 1, ["This compass is mine", "This compass is mine."], "“My compass” becomes “mine” when the noun is not repeated after the possessive word."),
      choice("poss-pron-ours", "A: “Whose tickets are these?” B: “They are ___.”", 1, ["our", "ours", "we", "us"], 1, "No noun follows the blank, so the possessive pronoun “ours” is required."),
      text("poss-pron-hers", "Rewrite without changing the meaning: “That is her rental car.” Begin with “That rental car”.", 1, ["That rental car is hers", "That rental car is hers."], "“Her rental car” becomes “hers” when the possessive word stands alone."),
      text("poss-pron-error", "Correct the sentence: “This map is mine map.”", 1, ["This map is mine", "This map is mine.", "This is my map", "This is my map."], "Either remove the repeated noun after “mine” or use the possessive adjective “my” before “map”."),
      choice("poss-pron-his", "A: “Whose laptop is that?” B: “It is ___.”", 1, ["he", "him", "his", "her"], 2, "“His” has the same form as a possessive adjective and a possessive pronoun; here it stands alone, so it is a pronoun."),
    ],
  },
  {
    id: "be-conversation-repair",
    title: "Conversation Repair Desk",
    instruction: "Transform and repair these verb to be sentences. For short answers, follow the Yes / No instruction exactly.",
    source: grammarSource("Lesson 3 — Verb to Be: Affirmative, Negative, Questions and Short Answers"),
    parts: [
      text("be-negative", "Rewrite as a negative sentence: “They are late.”", 1, ["They are not late", "They are not late.", "They aren't late", "They aren't late."], "Place “not” after “are”: They are not late. The contraction “aren’t” is accepted."),
      text("be-question", "Rewrite as a question: “She is ready.”", 1, ["Is she ready", "Is she ready?"], "Invert the verb and subject: She is → Is she?"),
      text("be-short-yes", "Answer with a short answer: “Are you tired?” (Yes)", 1, ["Yes I am", "Yes, I am", "Yes I am.", "Yes, I am."], "When “you” is asked, the speaker answers with “I”; the matching short answer is “Yes, I am”."),
      text("be-short-no", "Answer with a short answer: “Is Marco at school?” (No)", 1, ["No he is not", "No, he is not", "No he isn't", "No, he isn't", "No he is not.", "No, he is not.", "No he isn't.", "No, he isn't."], "Marco is replaced by “he”; both “No, he is not” and “No, he isn’t” are correct."),
      text("be-diagnose-question", "Diagnose and correct the question: “Do they are ready?”", 1, ["Are they ready", "Are they ready?"], "Verb to be forms questions by inversion, without “do”: Are they ready?"),
      text("be-diagnose-negative", "Diagnose and correct the negative sentence: “I not am busy.”", 1, ["I am not busy", "I am not busy.", "I'm not busy", "I'm not busy."], "“Not” follows “am”, so the correct order is “I am not busy”."),
    ],
  },
];
