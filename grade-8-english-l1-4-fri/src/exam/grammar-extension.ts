import type { ExamPart, QuestionDefinition } from "./types";

const choice = (
  id: string,
  prompt: string,
  options: string[],
  correctIndex: number,
  explanation: string,
): ExamPart => ({
  id,
  prompt,
  marks: 1,
  kind: "choice",
  options,
  correctIndex,
  explanation,
  partialRule: "One mark for the keyed option; no partial credit for a different option.",
});

const text = (
  id: string,
  prompt: string,
  accepted: string[],
  explanation: string,
  extras: Partial<Pick<ExamPart, "kind" | "tokens" | "keywordGroups" | "partialRule">> = {},
): ExamPart => ({
  id,
  prompt,
  marks: 1,
  kind: extras.kind ?? "text",
  accepted,
  explanation,
  partialRule: extras.partialRule ?? "One mark for a listed answer or accepted equivalent; otherwise no credit.",
  tokens: extras.tokens,
  keywordGroups: extras.keywordGroups,
});

const source = (lesson: string): QuestionDefinition["source"] => ({
  category: "Grammar",
  repository: "English Grammar Course — English-Course",
  lesson,
});

export const grammarExtensionQuestions: QuestionDefinition[] = [
  {
    id: "present-simple-routine",
    title: "The Routine Editor",
    instruction: "Edit a weekly routine using Present Simple forms, third-person spelling, frequency position, and meaning.",
    source: source("Lesson 6 — Present Simple: Affirmative and Frequency"),
    parts: [
      choice("l6-routine-form", "Mira ___ her favourite programme every Saturday.", ["watch", "watches", "watching", "watchs"], 1, "Every Saturday marks a repeated habit, and the singular subject Mira takes watches in Present Simple."),
      text("l6-study-form", "Complete with the correct form: He ___ (study) English after dinner.", ["studies"], "He is third-person singular. Study ends in consonant + y, so y changes to i before -es: studies."),
      choice("l6-es-rule", "Which sentence uses the correct -es rule?", ["He watchs television.", "He watches television.", "He watchies television.", "They watches television."], 1, "Watch ends in ch, so we add -es for he: watches. The plural subject they would take watch."),
      text("l6-adverb-order", "Reconstruct the sentence: usually / drinks / He / water", ["He usually drinks water", "He usually drinks water."], "A frequency adverb normally comes before the main verb: He usually drinks water.", { kind: "reorder", tokens: ["usually", "drinks", "He", "water"] }),
      choice("l6-usage", "Why is Present Simple used in “The sun rises in the east”?", ["A routine completed yesterday", "A general fact", "An action happening only now", "A future arrangement"], 1, "The sentence states a general fact rather than a personal habit or an action limited to the present moment."),
    ],
  },
  {
    id: "present-simple-questions",
    title: "Do or Does? Conversation Repair",
    instruction: "Repair the conversation by choosing the correct auxiliary, base verb, short answer, or distinction from verb to be.",
    source: source("Lesson 7 — Present Simple: Negatives, Questions and Short Answers"),
    parts: [
      text("l7-negative", "Rewrite as a negative sentence: “She likes black coffee.”", ["She doesn't like black coffee", "She does not like black coffee", "She doesn't like black coffee.", "She does not like black coffee."], "She takes does not or doesn’t, and the main verb returns to its base form: like, not likes."),
      text("l7-question", "Rewrite as a question: “He plays chess on Fridays.”", ["Does he play chess on Fridays", "Does he play chess on Fridays?"], "A third-person singular question begins with Does, followed by the subject and base verb play."),
      choice("l7-short-answer", "Do they visit their cousins often? Choose the correct short answer.", ["Yes, they do.", "Yes, they does.", "Yes, they visit.", "Yes, they are."], 0, "A question beginning with Do takes a short answer with do: Yes, they do."),
      text("l7-error", "Correct the question: “Does she watches documentaries?”", ["Does she watch documentaries", "Does she watch documentaries?"], "Does already carries the third-person marking, so the main verb must be watch rather than watches."),
      choice("l7-be-vs-do", "Complete the question: “___ you ready for the trip?”", ["Do", "Does", "Are", "Is"], 2, "Ready is an adjective used with verb to be, so the question is Are you ready? Do and does are not needed."),
    ],
  },
  {
    id: "present-simple-review",
    title: "Present Simple Case File",
    instruction: "Resolve this mixed review of spelling, frequency, negation, and word choice. Each item uses a different check.",
    source: source("Lesson 8 — Present Simple: Comprehensive Review"),
    parts: [
      text("l8-parents-error", "Correct the single verb error: “My parents goes shopping on Sundays.”", ["My parents go shopping on Sundays", "My parents go shopping on Sundays."], "Parents is plural, equivalent to they, so the base form go is required without -es."),
      choice("l8-fly-rule", "Complete: The bird ___ over the lake every evening.", ["flys", "flies", "flyes", "fly"], 1, "Fly ends in consonant + y, so the third-person singular form is flies."),
      text("l8-frequency-order", "Reconstruct the sentence: visits / usually / the museum / She", ["She usually visits the museum", "She usually visits the museum."], "Usually comes before the main verb visits, while the singular subject She takes the -s form.", { kind: "reorder", tokens: ["visits", "usually", "the museum", "She"] }),
      choice("l8-never-rule", "Which sentence correctly expresses zero frequency?", ["He never doesn't eat breakfast.", "He doesn't never eat breakfast.", "He never eats breakfast.", "He doesn't eats breakfast never."], 2, "Never already carries negative meaning and should not be combined with doesn’t. The correct form is He never eats breakfast."),
      text("l8-every-day", "Choose the correct expression: I study English ___ (every day / everyday).", ["every day"], "Every day is a two-word time expression meaning each day. Everyday is an adjective used before a noun."),
    ],
  },
  {
    id: "present-continuous-scene",
    title: "Inside the Present Moment",
    instruction: "Describe actions in progress. Check verb to be, -ing spelling, negatives, and question order.",
    source: source("Lesson 9 — Present Continuous: Foundations"),
    parts: [
      text("l9-writing", "Complete with am / is / are + verb-ing: I ___ ___ (write) an email now.", ["am writing"], "I takes am, and write drops its final e before -ing: I am writing."),
      choice("l9-running", "Choose the correct -ing form: run → ___.", ["runing", "running", "runeing", "run"], 1, "Run is a short one-syllable verb ending in vowel + consonant, so the final n is doubled: running."),
      text("l9-negative", "Rewrite as a negative sentence: “They are watching television.”", ["They are not watching television", "They aren't watching television", "They are not watching television.", "They aren't watching television."], "Place not after are, or use aren’t, while keeping the -ing form watching."),
      text("l9-question", "Rewrite as a question: “She is cooking lunch.”", ["Is she cooking lunch", "Is she cooking lunch?"], "Present Continuous questions invert verb to be and the subject: Is she cooking lunch?"),
      choice("l9-signal", "Listen! Someone ___ at the door.", ["knocks", "is knocking", "knock", "knocking"], 1, "Listen signals an action happening now, so use is knocking rather than Present Simple."),
    ],
  },
  {
    id: "present-continuous-temporary",
    title: "Temporary Arrangements",
    instruction: "Distinguish permanent situations from current temporary activity, and apply the advanced Present Continuous rules.",
    source: source("Lesson 10 — Present Continuous: Advanced Uses"),
    parts: [
      choice("l10-temporary", "We ___ in a hotel this week because our house is being repaired.", ["stay", "are staying", "stays", "staying"], 1, "This week describes a temporary current arrangement, so are staying is appropriate."),
      choice("l10-stative", "Choose the natural sentence.", ["I am knowing the answer.", "I know the answer.", "I am know the answer.", "I knowing the answer."], 1, "Know is a stative verb in this lesson and is normally used in Present Simple, not Present Continuous."),
      text("l10-wh-question", "Correct the question order: “What you are doing?”", ["What are you doing", "What are you doing?"], "A Wh-question in Present Continuous uses Wh-word + be + subject + verb-ing: What are you doing?"),
      text("l10-living-error", "Correct the sentence: “She is liveing with her aunt this month.”", ["She is living with her aunt this month", "She is living with her aunt this month."], "Live drops the final e before -ing: living. This month supports a temporary Present Continuous meaning."),
      choice("l10-seeing", "Which pair follows the special spelling rule taught for see and agree?", ["see → seing / agree → agreing", "see → seeing / agree → agreeing", "see → seing / agree → agreeing", "see → seeing / agree → agreing"], 1, "See and agree keep their final vowel letters before -ing: seeing and agreeing."),
    ],
  },
  {
    id: "tense-choice-lab",
    title: "Routine or Right Now?",
    instruction: "Read the work diary and each new context. Choose the tense from the meaning, not from one word alone.",
    context: {
      heading: "Daniel’s Changing Work Pattern",
      paragraphs: [
        "Daniel normally works in an office, but this month he is working from home. He usually drives to work, but today he is taking the train. His daughter is studying for her exams this week, so she isn’t watching much television.",
      ],
    },
    source: source("Lesson 11 — Present Simple vs Present Continuous"),
    parts: [
      choice("l11-routine", "Why does the diary use “normally works”?", ["A stable routine", "An action at one exact second only", "A completed past event", "A future prediction"], 0, "Normally marks Daniel’s general working routine, so Present Simple works is used."),
      choice("l11-temporary", "Which phrase describes a temporary current situation?", ["Usually drives", "Is working from home this month", "Normally works", "Works in an office"], 1, "This month presents the home-working arrangement as temporary, so Present Continuous is used."),
      text("l11-preparing", "Complete: They ___ ___ (prepare) for a competition this week.", ["are preparing"], "The plural subject They takes are, and prepare drops e before -ing: are preparing."),
      choice("l11-understand", "I ___ what you mean.", ["understand", "am understanding", "am understand", "understanding"], 0, "Understand is a stative verb in this context, so Present Simple understand is the natural choice."),
      text("l11-question-error", "Correct the question: “Does he working today?”", ["Is he working today", "Is he working today?"], "Working requires verb to be in Present Continuous: Is he working today? Does cannot combine with working."),
    ],
  },
  {
    id: "past-simple-forms",
    title: "The Completed-Event Workshop",
    instruction: "Work with finished past events. Apply regular -ed spelling, irregular forms, and past time expressions.",
    source: source("Lesson 12 — Past Simple: Affirmative Forms"),
    parts: [
      text("l12-studied", "Complete with Past Simple: Sara ___ (study) for the exam yesterday.", ["studied"], "Study ends in consonant + y, so y becomes i before -ed: studied."),
      text("l12-stopped", "Write the Past Simple form of stop.", ["stopped"], "Stop doubles its final consonant before -ed: stopped."),
      choice("l12-went", "He ___ to the mountains last weekend.", ["go", "goes", "went", "goed"], 2, "Last weekend marks a finished past event, and go has the irregular past form went."),
      text("l12-bought", "Complete with the past form of buy: My father ___ a new phone two weeks ago.", ["bought"], "Buy is irregular in Past Simple: bought, not buyed."),
      choice("l12-ago-order", "Which past time expression has the correct word order?", ["Ago two days", "Two days ago", "Two ago days", "Days two ago"], 1, "Ago comes after the length of time: two days ago."),
    ],
  },
  {
    id: "past-simple-did",
    title: "Did Carries the Past",
    instruction: "Transform and repair Past Simple sentences. Remember what happens to the main verb after did or didn’t.",
    source: source("Lesson 13 — Past Simple: Did, Negatives and Questions"),
    parts: [
      text("l13-negative", "Rewrite as a negative sentence: “I visited the science centre.”", ["I didn't visit the science centre", "I did not visit the science centre", "I didn't visit the science centre.", "I did not visit the science centre."], "Use didn’t or did not plus the base verb visit; did carries the past marking."),
      text("l13-go-question", "Rewrite as a question: “She went to the library.”", ["Did she go to the library", "Did she go to the library?"], "Did begins the question and went returns to the base form go."),
      choice("l13-short", "Did he arrive early? Choose the correct short answer.", ["Yes, he did.", "Yes, he arrived.", "Yes, he does.", "Yes, he was."], 0, "A Did question takes a short answer with did: Yes, he did."),
      text("l13-wh", "Complete the question with the base verb: “Where did they ___ (find) the key?”", ["find"], "After did, the main verb uses its base form: find, not found."),
      choice("l13-be-system", "Which question correctly uses verb to be in the past?", ["Did he be tired?", "Did he tired?", "Was he tired?", "Did he was tired?"], 2, "Was forms its own question by inversion: Was he tired? Did is used with ordinary lexical verbs instead."),
    ],
  },
  {
    id: "past-wh-workshop",
    title: "The Past Question Workshop",
    instruction: "Build precise Wh-questions about things, places, time, method, and people. Watch the special subject-who pattern.",
    source: source("Lesson 14 — Past Simple: Wh-Questions and Application"),
    parts: [
      text("l14-what", "Form a What question from “Sara bought a camera.”", ["What did Sara buy", "What did Sara buy?"], "What asks about the object. The structure is What + did + Sara + base verb buy."),
      text("l14-where", "Form a Where question from “Nora went to the library.”", ["Where did Nora go", "Where did Nora go?"], "Where asks about place, and went returns to go after did."),
      text("l14-when", "Form a When question from “They arrived at 7:30.”", ["When did they arrive", "When did they arrive?"], "When asks about time. Did carries the past, so arrived becomes arrive."),
      choice("l14-subject-who", "Which question asks who performed the visit, with who as the subject?", ["Who did visit the science museum?", "Who visited the science museum?", "Who did the science museum visit?", "Who does visited the science museum?"], 1, "When who is the subject performing the action, no did is needed: Who visited the science museum?"),
      text("l14-error", "Correct the question: “How did he solved the problem?”", ["How did he solve the problem", "How did he solve the problem?"], "After did, use the base verb solve rather than the Past Simple form solved."),
    ],
  },
  {
    id: "was-were-lab",
    title: "Past States and Places",
    instruction: "Use was and were for past states, feelings, identities, and places. Keep this system separate from ordinary verbs with did.",
    source: source("Lesson 15 — Past Simple of Verb to Be: Was / Were"),
    parts: [
      choice("l15-agreement", "The students ___ tired after the competition.", ["was", "were", "did", "are"], 1, "The plural subject the students takes were for a past state."),
      text("l15-negative", "Rewrite as a negative sentence: “I was tired.”", ["I was not tired", "I wasn't tired", "I was not tired.", "I wasn't tired."], "Place not after was, or use wasn’t. Did is not used with was in this pattern."),
      text("l15-question", "Rewrite as a question: “You were busy.”", ["Were you busy", "Were you busy?"], "Invert were and the subject to form the question: Were you busy?"),
      choice("l15-short", "Were you nervous before the exam? Choose the correct positive short answer.", ["Yes, I were.", "Yes, I was.", "Yes, I did.", "Yes, you were."], 1, "Were you changes to I in the answer, and I takes was: Yes, I was."),
      choice("l15-did-vs-was", "He was in the laboratory. Which question has the same meaning and correct form?", ["Where did he go?", "Where was he?", "Where did he be?", "Where were he?"], 1, "The original sentence describes his location with verb to be, so the matching question is Where was he?"),
    ],
  },
  {
    id: "past-continuous-scene",
    title: "The Past Camera",
    instruction: "Describe actions already in progress at a past moment, including interruptions, negatives, questions, and simultaneous actions.",
    source: source("Lesson 25 — Past Continuous"),
    parts: [
      text("l25-form", "Complete with was / were + verb-ing: I ___ ___ (study) at 8:00 yesterday.", ["was studying"], "I takes was, and study simply adds -ing: was studying."),
      choice("l25-interruption", "They ___ football when the teacher arrived.", ["played", "were playing", "was playing", "are playing"], 1, "Were playing describes the ongoing background action; arrived is the completed event that occurred during it."),
      text("l25-negative", "Rewrite as a negative sentence: “She was sleeping.”", ["She was not sleeping", "She wasn't sleeping", "She was not sleeping.", "She wasn't sleeping."], "Place not after was, or use wasn’t, while retaining sleeping."),
      text("l25-question", "Rewrite as a question: “You were sleeping.”", ["Were you sleeping", "Were you sleeping?"], "Invert were and you. Did is not used in this Past Continuous question."),
      text("l25-parallel", "Reconstruct the simultaneous-action sentence: While / was reading / my brother / was drawing / I", ["While I was reading my brother was drawing", "While I was reading, my brother was drawing", "While I was reading my brother was drawing.", "While I was reading, my brother was drawing."], "While introduces one ongoing action, and the other ongoing action also uses Past Continuous: While I was reading, my brother was drawing.", { kind: "reorder", tokens: ["While", "was reading", "my brother", "was drawing", "I"] }),
    ],
  },
  {
    id: "past-time-director",
    title: "Background or Main Event?",
    instruction: "Read the short scene, then direct the past events: distinguish background from events, sequences, and interruptions.",
    context: {
      heading: "A Scene at the Old Station",
      paragraphs: [
        "Rain was falling, and people were waiting under the station roof. A boy was reading beside the ticket office when the lights went out. He closed his book, stood up, and walked toward the exit.",
      ],
    },
    source: source("Lesson 26 — Past Simple vs Past Continuous"),
    parts: [
      choice("l26-background", "Which verb phrase belongs to the background scene?", ["Was falling", "Went out", "Closed", "Walked"], 0, "Was falling describes weather already in progress and therefore forms part of the background."),
      choice("l26-event", "Which verb phrase moves the story forward as a completed event?", ["Was waiting", "Was reading", "Was falling", "Closed his book"], 3, "Closed his book is one in a sequence of completed actions that advances the narrative."),
      text("l26-combine", "Complete with Past Continuous + Past Simple: I ___ ___ (walk) home when I ___ (see) my teacher.", ["was walking saw", "was walking, saw"], "Was walking presents the ongoing action, and saw presents the event that happened during it.", {
        keywordGroups: [["was walking"], ["saw"]],
        partialRule: "Half a mark for was walking and half a mark for saw; the complete two-verb response earns one full mark.",
      }),
      choice("l26-sequence", "Which sentence is the clearest sequence of completed events?", ["I woke up, ate breakfast, and left home.", "I was waking up, was eating breakfast, and was leaving home.", "I was waking up when I ate breakfast and was leaving home.", "I am waking up, ate breakfast, and left home."], 0, "A straightforward series of completed actions normally uses Past Simple throughout: woke, ate, and left."),
      text("l26-error", "Correct the sentence: “I was sleeping when the phone was rang.”", ["I was sleeping when the phone rang", "I was sleeping when the phone rang."], "Was sleeping correctly describes the ongoing action, but the telephone event requires Past Simple rang, not was rang."),
    ],
  },
  {
    id: "present-perfect-bridge",
    title: "The Present Bridge",
    instruction: "Connect earlier events with the present. Use have / has + past participle and distinguish Present Perfect from finished-time Past Simple.",
    source: source("Lesson 31 — Present Perfect"),
    parts: [
      text("l31-participle", "Complete with has + past participle: She ___ ___ (eat) her lunch.", ["has eaten"], "She takes has, and the past participle of eat is eaten: has eaten."),
      choice("l31-ever", "Which question asks about a life experience without specifying a finished time?", ["Have you ever flown in a helicopter?", "Did you fly in a helicopter yesterday?", "Were you flying in a helicopter at eight?", "Had you flown in a helicopter before you arrived?"], 0, "Have you ever + past participle asks whether an experience has happened at any time up to now."),
      choice("l31-yet", "Choose the natural negative sentence.", ["I haven't finished my homework yet.", "I haven't finished my homework already yesterday.", "I haven't never finished my homework yet.", "I didn't have finished my homework yet."], 0, "Yet commonly appears at the end of a Present Perfect negative: haven’t finished yet."),
      choice("l31-since", "I have lived here ___ 2021.", ["for", "since", "during", "ago"], 1, "Since introduces the starting point of a period continuing to the present: since 2021. For introduces a duration instead."),
      choice("l31-finished-time", "Which sentence correctly uses a specified finished past time?", ["I have visited London in 2022.", "I visited London in 2022.", "I have visited London yesterday.", "I has visited London in 2022."], 1, "A finished time expression such as in 2022 requires Past Simple: I visited London in 2022."),
    ],
  },
];
