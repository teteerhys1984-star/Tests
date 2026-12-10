import type { QuestionMeta, SubKey } from "./types";

const CUR_REPO = "Syrian English Curriculum – Grade 5 (github.com/jakm92331-debug/English-Curriculum-SY)";
const GRAM_REPO = "English Grammar Course (github.com/johntaylorjt8870-cell/English-Course)";
const U1 = "Lesson 1 – Unit 1: At School";
const U2 = "Lesson 2 – Unit 2: Family";
const U3 = "Lesson 3 – Unit 3: Daily Routines";
const U4 = "Lesson 4 – Unit 4: The Five Senses";

export const META: Record<string, QuestionMeta> = {
  "rules-places": {
    category: "Curriculum",
    repo: CUR_REPO,
    lessons: [U1],
    skills: "School places and facilities; classroom rules with have to / has to / don't have to.",
    rules: [
      "Use have to with I, we, you and they. Use has to with he, she and it.",
      "In questions and negatives, the helper (do / does / don't / doesn't) carries the tense, so the verb is have to: Do you have to …? She doesn't have to …",
      "After to, the main verb stays in the base form (has to wear, not has to wears).",
      "Don't have to means something is not necessary (for example, when the school provides lunch).",
    ],
    marking: "1 mark for each correct item. No partial marks inside an item.",
  },
  "school-stages": {
    category: "Curriculum",
    repo: CUR_REPO,
    lessons: [U1],
    skills: "Stages of education; reading comprehension; making a simple inference.",
    rules: [
      "Syria: nursery school from age 3, basic school from age 6 (grades 1–9), secondary school from age 15 (grades 10–12).",
      "Britain: nursery at 3, primary school at 5, secondary school at 11.",
      "In both countries, students have to pass special exams to go to university.",
    ],
    marking: "Items a, b, d, e: 1 mark each. Item c is a thinking question worth 2 marks (all or nothing).",
  },
  "dina-family": {
    category: "Curriculum",
    repo: CUR_REPO,
    lessons: [U2],
    skills: "Family members and relationships; reading comprehension; have got; possessive 's.",
    rules: [
      "Family relationships: your uncle's daughter is your cousin; your uncle's wife is your aunt.",
      "Use have got with I / we / you / they and has got with he / she / it.",
      "Possessive 's shows who owns something or who is related: Reem's mother, Uncle Ali's wife.",
      "Cousin can be a boy or a girl; the plural is cousins.",
    ],
    marking: "1 mark for each correct item. Spelling must be correct. Accepted alternatives are listed in the key.",
  },
  "clock-times": {
    category: "Curriculum",
    repo: CUR_REPO,
    lessons: [U3],
    skills: "Telling the time: past, to, quarter, half.",
    rules: [
      "For minutes 1–30 use past the hour: five past nine, quarter past six, half past eight.",
      "For minutes 31–59 count the minutes left to the next hour: twenty to three, quarter to eight, ten to five.",
    ],
    marking: "1 mark for each correct match. “ten to five” is a distractor and is not the answer to any item.",
  },
  "rami-day": {
    category: "Curriculum",
    repo: CUR_REPO,
    lessons: [U3],
    skills: "Daily routines; parts of the day; adverbs of frequency; reading comprehension; word order.",
    rules: [
      "Adverbs of frequency: always (every day), usually (most days), sometimes (some days), never (no days).",
      "An adverb of frequency usually comes before the main verb: Dana always brushes her teeth.",
      "Parts of the day: in the morning, in the afternoon, in the evening.",
      "With he / she / it the Present Simple verb adds -s or -es: wakes, brushes, chats.",
    ],
    marking:
      "1 mark for each correct item. For the two rearranging items, every word order that is correct English is accepted (see the key). A partly correct order earns no marks.",
  },
  "senses-body": {
    category: "Curriculum",
    repo: CUR_REPO,
    lessons: [U4],
    skills: "The five senses and the sense organs.",
    rules: [
      "Sight → eyes. Hearing → ears. Smell → nose. Taste → tongue. Touch → skin (and hands).",
    ],
    marking: "1 mark for each correct match.",
  },
  "describe-it": {
    category: "Curriculum",
    repo: CUR_REPO,
    lessons: [U4],
    skills: "Sense verbs + adjectives; words that describe taste, sound and appearance; Wh-questions with do / does.",
    rules: [
      "After the sense verbs look, smell, taste, sound and feel we use an adjective, not an adverb: The soup tastes delicious.",
      "With he / she / it the sense verb adds -s: it tastes, she smells.",
      "Wh-question pattern: Wh-word + do / does + subject + base verb. Use does with he / she / it: What does Ali smell?",
      "Describing words: bright (sight), quiet / loud (hearing), sweet / sour / bitter (taste), soft / hard (touch).",
    ],
    marking: "1 mark for each correct item.",
  },
  vocabulary: {
    category: "Curriculum",
    repo: CUR_REPO,
    lessons: [U1, U2, U3, U4],
    skills: "Vocabulary translation from Arabic into English (3 words from each of the four units).",
    rules: [
      "The 12 words come from the Vocabulary and Grammar lists of Units 1–4: 5 nouns, 3 verbs, 2 adjectives, 1 adverb and 1 short expression.",
      "Third-person forms are accepted because the Arabic verbs mean “he / she does it” (wakes up, borrows, hears).",
    ],
    marking:
      "1 mark for each accepted English equivalent. Half a mark (0.5) is given for a related answer that is close but not the lesson word (listed in the key). Spelling must be correct. No hints are given to the student.",
  },

  "sentence-detective": {
    category: "Grammar",
    repo: GRAM_REPO,
    lessons: ["Lesson 1 – Sentence Structure (Subject, Verb, Object)"],
    skills: "Identify Subject, Verb and Object; word order; sentences without an object.",
    rules: [
      "An English sentence follows the pattern Subject + Verb + Object.",
      "The Subject is who or what does the action. The Verb is the action. The Object receives the action.",
      "Not every sentence has an object: Birds sing.",
    ],
    marking: "1 mark for each correct item. For the Subject and Object, the full phrase or the main noun is accepted.",
  },
  "park-dialogue": {
    category: "Grammar",
    repo: GRAM_REPO,
    lessons: [
      "Lesson 2 – Personal Pronouns and Verb to Be",
      "Lesson 3 – Verb to Be: Affirmative, Negative, Questions and Short Answers",
    ],
    skills: "Choose pronouns; am / is / are; short answers; questions and negatives with the verb to be.",
    rules: [
      "Pronouns: I, you, he, she, it, we, they. Mia is a girl → she. Kareem and I → we.",
      "am goes with I; is goes with he / she / it; are goes with you / we / they.",
      "Negative: add not after am / is / are: I am not late. He is not (isn't) at school.",
      "Question: put am / is / are before the subject: Are the dogs in the garden?",
      "Short answers repeat the verb to be: Yes, we are. No, he isn't.",
    ],
    marking: "1 mark for each correct item. Contractions are accepted (isn't = is not, I'm not = I am not).",
  },
  "articles-adjectives": {
    category: "Grammar",
    repo: GRAM_REPO,
    lessons: ["Lesson 4 – Nouns and Articles (a / an / the)", "Lesson 5 – Adjectives and Descriptive Sentences"],
    skills: "a / an / the; choosing the correct sentence; adjective position; adjectives do not take -s.",
    rules: [
      "Use a before a consonant sound and an before a vowel sound: a student, an umbrella, an artist.",
      "Use the for a noun that is already mentioned or known: Lina has a rabbit. She feeds the rabbit.",
      "An adjective comes before a noun (a clever student) or after the verb to be (He is tall).",
      "Adjectives never take plural -s: The boys are tall.",
    ],
    marking: "1 mark for each correct item. A rearranged sentence must be fully correct.",
  },
  "verb-forms": {
    category: "Grammar",
    repo: GRAM_REPO,
    lessons: ["Lesson 6 – Present Simple: Affirmative Sentences and Verb Forms"],
    skills: "Present Simple verb forms with he / she / it and with I / we / you / they.",
    rules: [
      "With I, you, we and they, use the base form: We play. Dad and I play.",
      "With he, she and it, add -s: plays. Add -es after ch, sh, s, x, o: watches, fixes.",
      "Consonant + y → ies: study → studies.",
      "Have becomes has with he / she / it.",
    ],
    marking: "1 mark for each correct item. Spelling of the verb must be correct.",
  },
  "transform-it": {
    category: "Grammar",
    repo: GRAM_REPO,
    lessons: ["Lesson 7 – Present Simple: Negatives, Questions, Do / Does and Short Answers"],
    skills: "Negatives and questions with do / does; base form after do / does; short answers.",
    rules: [
      "Negative: subject + do not (don't) / does not (doesn't) + base verb: She doesn't play.",
      "Question: Do / Does + subject + base verb? Use does with he / she / it.",
      "After do / does the verb is always in the base form (no -s).",
      "Short answers: Yes, they do. / No, they don't. Yes, she does. / No, she doesn't.",
    ],
    marking:
      "Items a and b: 2 marks for a fully correct sentence; 1 mark if the sentence is built with a correct question/negative pattern but has one verb-form or helper mistake (listed in the key). Items c and d: 1 mark each.",
  },
  "conversation-errors": {
    category: "Grammar",
    repo: GRAM_REPO,
    lessons: ["Lesson 8 – Comprehensive Present Simple Review"],
    skills: "Find and correct mistakes in a short conversation; identify the incorrect part; adverbs of frequency in negatives.",
    rules: [
      "With he / she / it use doesn't (not don't) and Does (not Do).",
      "After does / doesn't the verb is the base form: Does she drink? She doesn't like.",
      "With he / she / it the affirmative verb adds -s: She always drinks juice.",
      "Never is already negative. Do not use it with doesn't: He never plays (not He doesn't never play).",
    ],
    marking: "1 mark for each correct item. For correction items, the whole corrected sentence must be correct.",
  },
  "mine-or-my": {
    category: "Grammar",
    repo: GRAM_REPO,
    lessons: ["Lesson 16 – Possessive Adjectives", "Lesson 17 – Possessive Pronouns"],
    skills: "Possessive adjectives (my, your, his, her, its, our, their) and possessive pronouns (mine, yours, his, hers, ours, theirs).",
    rules: [
      "A possessive adjective comes before a noun: her bike, its feathers, our house.",
      "A possessive pronoun stands alone and replaces the adjective + noun: The bag is mine. The dog is yours.",
      "its (belonging to it) has no apostrophe. it's means it is.",
      "Pairs: my–mine, your–yours, his–his, her–hers, our–ours, their–theirs.",
    ],
    marking: "1 mark for each correct item. “it's” is not accepted for “its”.",
  },
  "plural-possessive": {
    category: "Grammar",
    repo: GRAM_REPO,
    lessons: ["Lesson 18 – Plural Nouns: Regular and Irregular Plurals", "Lesson 19 – Possessive Nouns: 's, s' and Irregular Plural Possession"],
    skills: "Regular plurals (-s, -es, -ies); irregular plurals; possessive 's and s'; possession with irregular plurals.",
    rules: [
      "Most nouns add -s. Nouns ending in s, x, ch, sh add -es: box → boxes.",
      "Consonant + y → -ies: library → libraries.",
      "Irregular plurals: man → men, woman → women, child → children, person → people, tooth → teeth, foot → feet, mouse → mice.",
      "One owner: add 's (Nour's bag). More than one owner with a plural ending in s: add only an apostrophe (the brothers' dog).",
      "An irregular plural that does not end in s takes 's: the women's bags, the children's toys.",
    ],
    marking: "1 mark for each correct item. Spelling and apostrophes must be correct.",
  },
};

const V = (u: string) => u;

export const KEYS: Record<string, SubKey> = {
  // rules-places
  "rules-places.a": { correct: "science lab", explanation: "Mixing liquids and watching experiments happens in the science lab." },
  "rules-places.b": { correct: "library", explanation: "We borrow storybooks from the library." },
  "rules-places.c": { correct: "playground", explanation: "Pupils play outside in the playground at break." },
  "rules-places.d": { correct: 1, explanation: "My sister is “she”, so we use has to. After to, the verb stays in the base form: has to wear." },
  "rules-places.e": { correct: 2, explanation: "In a question with you we use Do …? and the verb is have to: Do you have to …?" },
  "rules-places.f": { correct: 0, explanation: "The school gives lunch, so it is not necessary to bring food. “Students” is plural, so we use don't have to." },

  // school-stages
  "school-stages.a": { correct: "True", explanation: "Leen is five, so she goes to nursery school." },
  "school-stages.b": { correct: "False", explanation: "Yazan is in basic school, not secondary school. In Syria secondary school starts at fifteen." },
  "school-stages.c": { correct: 3, explanation: "In Britain secondary school starts at eleven, so twelve-year-old Tom is in secondary school. In Syria basic school continues until fifteen, so Yazan is still in basic school." },
  "school-stages.d": { correct: 2, explanation: "Amy is seven and lives in Britain, where children go to primary school from the age of five." },
  "school-stages.e": { correct: 1, explanation: "The text says students in both countries have to pass special exams to go to university." },

  // dina-family
  "dina-family.a": { correct: 1, explanation: "Dina has two brothers: Karim and Yousef." },
  "dina-family.b": { correct: "False", explanation: "Her father is a bus driver. Her mother is a nurse." },
  "dina-family.c": { correct: 3, explanation: "Reem is the daughter of Dina's uncle and aunt, so she is Dina's cousin." },
  "dina-family.d": { accept: ["mother", "mum", "mom", "a mother", "the mother"], model: "mother (also accepted: mum, mom)", explanation: "Salma is Uncle Ali's wife and they have one daughter, Reem. So Salma is Reem's mother." },
  "dina-family.e": { accept: ["cousins", "the cousins"], model: "cousins", explanation: "Karim and Yousef are the sons of Reem's uncle (Dina's father). Children of an uncle are cousins, so we need the plural: cousins." },
  "dina-family.f": { accept: ["rabbit", "a rabbit", "the rabbit", "white rabbit", "a white rabbit", "it is a rabbit", "it is a white rabbit", "snow is a rabbit", "snow is a white rabbit"], model: "A (white) rabbit.", explanation: "The text says: “It is a white rabbit called Snow.”" },

  // clock-times
  "clock-times.a": { correct: "quarter past six", explanation: "6:15 – 15 minutes after six is a quarter past six." },
  "clock-times.b": { correct: "half past eight", explanation: "8:30 – 30 minutes after eight is half past eight." },
  "clock-times.c": { correct: "quarter to eight", explanation: "7:45 – 15 minutes are left to eight o'clock, so it is a quarter to eight." },
  "clock-times.d": { correct: "twenty to three", explanation: "2:40 – 20 minutes are left to three o'clock, so it is twenty to three." },
  "clock-times.e": { correct: "five past nine", explanation: "9:05 – 5 minutes after nine is five past nine." },

  // rami-day
  "rami-day.a": { correct: 1, explanation: "The text says Rami always wakes up at six o'clock in the morning." },
  "rami-day.b": { correct: 2, explanation: "The text says he goes to school on foot because the school is near his house." },
  "rami-day.c": { correct: "False", explanation: "Rami does his homework in the afternoon, not in the evening." },
  "rami-day.d": { correct: 3, explanation: "Sometimes means on some days. Always means every day and never means on no day." },
  "rami-day.e": {
    accept: ["Dana always brushes her teeth after breakfast", "After breakfast Dana always brushes her teeth"],
    model: "Dana always brushes her teeth after breakfast.",
    explanation: "Subject + adverb + verb + object. Always comes before the verb. The verb adds -es with Dana (she): brushes.",
  },
  "rami-day.f": {
    accept: [
      "My brother sometimes chats with his friends online",
      "Sometimes my brother chats with his friends online",
      "My brother chats with his friends online sometimes",
    ],
    model: "My brother sometimes chats with his friends online.",
    explanation: "Sometimes goes before the main verb (chats). Sometimes at the start or at the end of the sentence is also correct English and is accepted.",
  },

  // senses-body
  "senses-body.a": { correct: "tongue", explanation: "We taste with the tongue." },
  "senses-body.b": { correct: "nose", explanation: "We smell with the nose." },
  "senses-body.c": { correct: "skin", explanation: "We feel cold and touch with our skin." },
  "senses-body.d": { correct: "eyes", explanation: "We see with our eyes." },
  "senses-body.e": { correct: "ears", explanation: "We hear with our ears." },

  // describe-it
  "describe-it.a": { correct: 2, explanation: "After the sense verb taste we use an adjective (delicious), not an adverb. With “the soup” (it) the verb adds -s: tastes." },
  "describe-it.b": { correct: 3, explanation: "After the sense verb sound we use an adjective: The drums sound loud." },
  "describe-it.c": { correct: "sight", explanation: "Bright describes what we see (appearance), so it belongs to the sense of sight." },
  "describe-it.d": { correct: "hearing", explanation: "Quiet describes a sound, so it belongs to the sense of hearing." },
  "describe-it.e": { correct: "taste", explanation: "Bitter is a taste, like sweet, sour and salty." },
  "describe-it.f": { accept: ["does", "does ali smell"], model: "does", explanation: "Wh-question pattern: What + does + Ali + base verb (smell)? Ali is “he”, so we use does." },

  // vocabulary
  "vocabulary.1": { accept: ["tongue", "the tongue", "a tongue"], model: "tongue", source: V(U4), explanation: "اللسان = tongue (we taste with the tongue)." },
  "vocabulary.2": { accept: ["canteen", "the canteen", "a canteen", "school canteen", "the school canteen", "cafeteria", "the cafeteria", "school cafeteria"], model: "canteen (also accepted: school canteen, cafeteria)", source: V(U1), explanation: "المقصف = canteen." },
  "vocabulary.3": { accept: ["aunt", "an aunt", "the aunt", "auntie", "aunty"], model: "aunt", source: V(U2), explanation: "عمّة / خالة = aunt (father's or mother's sister)." },
  "vocabulary.4": {
    accept: ["wake up", "to wake up", "wakes up", "wake", "wakes"],
    partial: [{ accept: ["get up", "to get up", "gets up"], marks: 0.5, note: "Related routine verb from the same unit, but “to get up” is a different lesson word (it means leaving the bed)." }],
    model: "wake up (to wake up)",
    source: V(U3),
    explanation: "يستيقظ = wake up.",
  },
  "vocabulary.5": { accept: ["sour"], model: "sour", source: V(U4), explanation: "حامض = sour (a lemon tastes sour)." },
  "vocabulary.6": { accept: ["borrow", "to borrow", "borrows"], model: "borrow (to borrow)", source: V(U1), explanation: "يستعير = borrow (we borrow books from the library)." },
  "vocabulary.7": { accept: ["kind", "a kind", "nice", "kind person"], model: "kind (also accepted: nice)", source: V(U2), explanation: "طيّب / لطيف = kind." },
  "vocabulary.8": { accept: ["weekend", "the weekend", "a weekend", "weekends", "week end", "the week end"], model: "weekend", source: V(U3), explanation: "عطلة نهاية الأسبوع = weekend." },
  "vocabulary.9": {
    accept: ["arrive on time", "to arrive on time", "arrives on time", "be on time", "to be on time", "come on time", "to come on time", "come to school on time", "arrive at school on time", "be in time", "arrive in time"],
    partial: [{ accept: ["on time", "arrive", "to arrive", "arrives"], marks: 0.5, note: "Only one part of the expression is correct." }],
    model: "arrive on time (to arrive on time)",
    source: V(U1),
    explanation: "تصل في الوقت المحدد = arrive on time.",
  },
  "vocabulary.10": { accept: ["pet", "a pet", "pets", "the pet"], model: "pet", source: V(U2), explanation: "حيوان أليف = pet." },
  "vocabulary.11": { accept: ["hear", "to hear", "hears"], model: "hear (to hear)", source: V(U4), explanation: "يسمع = hear (we hear with our ears)." },
  "vocabulary.12": { accept: ["always"], model: "always", source: V(U3), explanation: "دائماً = always (adverb of frequency, 100%)." },

  // sentence-detective
  "sentence-detective.a": { accept: ["my uncle", "uncle"], model: "My uncle", explanation: "The Subject is who does the action: My uncle." },
  "sentence-detective.b": { accept: ["drives", "drive"], model: "drives", explanation: "The Verb is the action word: drives." },
  "sentence-detective.c": { accept: ["a taxi", "taxi", "the taxi"], model: "a taxi", explanation: "The Object receives the action: what does he drive? A taxi." },
  "sentence-detective.d": { accept: ["Mina reads a story"], model: "Mina reads a story.", explanation: "Subject (Mina) + Verb (reads) + Object (a story)." },
  "sentence-detective.e": { correct: 2, explanation: "English word order is Subject + Verb + Object: Sam (S) reads (V) a book (O)." },
  "sentence-detective.f": { correct: 0, explanation: "“Birds sing.” has only a Subject and a Verb. In the other sentences, seeds, cats and balls are objects." },

  // park-dialogue
  "park-dialogue.a": { accept: ["isn't", "is not", "he isn't", "he is not", "no he isn't", "no he is not"], model: "isn't (is not)", explanation: "Short negative answer with the verb to be: No, he isn't. (he + is not)." },
  "park-dialogue.b": { accept: ["we are", "yes we are"], model: "we are", explanation: "You and Kareem → the answer is “we”. Short answer: Yes, we are." },
  "park-dialogue.c": { correct: 1, explanation: "Mia is a girl, so we use the pronoun she." },
  "park-dialogue.d": { correct: 0, explanation: "I goes with am: I am very hungry." },
  "park-dialogue.e": { accept: ["Are the dogs in the garden"], model: "Are the dogs in the garden?", explanation: "For a question with the verb to be, put are before the subject." },
  "park-dialogue.f": { accept: ["I am not late"], model: "I am not late. (I'm not late.)", explanation: "Add not after am: I am not late. “I amn't” does not exist." },

  // articles-adjectives
  "articles-adjectives.a": { correct: "an", explanation: "Umbrella begins with a vowel sound, so we use an." },
  "articles-adjectives.b": { correct: "the", explanation: "The rabbit was already mentioned (a rabbit), so we use the." },
  "articles-adjectives.c": { correct: 2, explanation: "Artist begins with a vowel sound, so we use an. We need the verb is and an article." },
  "articles-adjectives.d": { accept: ["Mona is a clever student"], model: "Mona is a clever student.", explanation: "Subject + is + a + adjective + noun. The adjective (clever) comes before the noun." },
  "articles-adjectives.e": { accept: ["Omar has a tall brother"], model: "Omar has a tall brother.", explanation: "The adjective (tall) comes between a and the noun brother." },
  "articles-adjectives.f": { accept: ["The boys are tall"], model: "The boys are tall.", explanation: "Adjectives do not change for plural nouns: tall, not talls." },

  // verb-forms
  "verb-forms.a": { accept: ["watches"], model: "watches", explanation: "Nada = she. Verbs ending in ch add -es: watches." },
  "verb-forms.b": { accept: ["studies"], model: "studies", explanation: "Consonant + y: change y to ies: studies." },
  "verb-forms.c": { accept: ["fixes"], model: "fixes", explanation: "Verbs ending in x add -es: fixes." },
  "verb-forms.d": { accept: ["has"], model: "has", explanation: "Have becomes has with he / she / it." },
  "verb-forms.e": { correct: 0, explanation: "Tom and Ali = they, so the verb stays in the base form: play." },
  "verb-forms.f": { accept: ["Dad and I play tennis every Sunday"], model: "Dad and I play tennis every Sunday.", explanation: "Dad and I = we, so the verb takes no -s: play." },

  // transform-it
  "transform-it.a": {
    accept: ["Rana doesn't play the piano on Sundays"],
    partial: [
      { accept: ["Rana doesn't plays the piano on Sundays"], marks: 1, note: "Correct helper (doesn't) but the verb still has -s." },
      { accept: ["Rana don't play the piano on Sundays"], marks: 1, note: "Correct base verb but wrong helper (don't with she)." },
    ],
    model: "Rana doesn't play the piano on Sundays.",
    explanation: "Rana = she, so use doesn't + base verb: doesn't play (not doesn't plays).",
  },
  "transform-it.b": {
    accept: ["Does Faris wake up at six"],
    partial: [
      { accept: ["Does Faris wakes up at six"], marks: 1, note: "Correct helper (Does) but the verb still has -s." },
      { accept: ["Do Faris wake up at six"], marks: 1, note: "Correct base verb but wrong helper (Do with he)." },
    ],
    model: "Does Faris wake up at six?",
    explanation: "Faris = he, so the question starts with Does and the verb is in the base form: Does Faris wake up …?",
  },
  "transform-it.c": { correct: 2, explanation: "The boys = they. Short negative answer: No, they don't." },
  "transform-it.d": { accept: ["Does Ali like ice cream"], model: "Does Ali like ice cream?", explanation: "After Does the verb is the base form: like, not likes." },

  // conversation-errors
  "conversation-errors.a": { accept: ["My sister doesn't like cold milk"], model: "My sister doesn't like cold milk.", explanation: "My sister = she, so we use doesn't, not don't." },
  "conversation-errors.b": { accept: ["Does she drink tea"], model: "Does she drink tea?", explanation: "After Does the verb is the base form: drink." },
  "conversation-errors.c": { accept: ["She always drinks juice"], model: "She always drinks juice.", explanation: "With she the affirmative verb adds -s: drinks." },
  "conversation-errors.d": { accept: ["Does your cousin visit you on Fridays"], model: "Does your cousin visit you on Fridays?", explanation: "One cousin = he or she, so we use Does, not Do." },
  "conversation-errors.e": { correct: 1, explanation: "The boys = they, so the verb must be go (not goes)." },
  "conversation-errors.f": { correct: 2, explanation: "Never is already negative. Do not use it with doesn't or not. He never plays chess is correct." },

  // mine-or-my
  "mine-or-my.a": { correct: 2, explanation: "Her is a possessive adjective. It comes before the noun bike." },
  "mine-or-my.b": { correct: 1, explanation: "The sentence has no noun after the blank, so we need the possessive pronoun mine." },
  "mine-or-my.c": { accept: ["theirs"], model: "theirs", explanation: "Their garden → that garden is theirs. The possessive pronoun replaces their + garden." },
  "mine-or-my.d": { correct: 0, explanation: "Her is a possessive adjective and needs a noun after it. Hers is a possessive pronoun and stands alone." },
  "mine-or-my.e": { accept: ["its"], model: "its", explanation: "The parrot = it, so the possessive adjective is its (no apostrophe)." },
  "mine-or-my.f": { accept: ["yours"], model: "yours", explanation: "You and your brother → the possessive pronoun is yours." },

  // plural-possessive
  "plural-possessive.a": { accept: ["libraries"], model: "libraries", explanation: "Consonant + y: change y to ies: libraries." },
  "plural-possessive.b": { accept: ["boxes"], model: "boxes", explanation: "Nouns ending in x add -es: boxes." },
  "plural-possessive.c": { correct: 2, explanation: "Tooth is an irregular noun. The plural is teeth." },
  "plural-possessive.d": { accept: ["Nour's bag"], model: "Nour's bag", explanation: "One owner: add 's to the owner's name: Nour's bag." },
  "plural-possessive.e": { accept: ["women's"], model: "women's", explanation: "Women is an irregular plural that does not end in s, so we add 's: women's bags." },
  "plural-possessive.f": { correct: 1, explanation: "Two owners with a plural ending in s: add only an apostrophe after the s: the brothers' dog." },
};

/** Documentation used in the Teacher Area. */
export const PARTIAL_MARK_RULES: string[] = [
  "Every sub-question has a fixed number of marks (shown in the Mark Distribution table). The 16 main questions add up to exactly 100 marks.",
  "Multiple choice, True / False and matching items are marked all or nothing.",
  "Written answers are compared with the accepted answers after ignoring capital letters, extra spaces and final punctuation. Contractions are treated as equal to the full form (isn't = is not, I'm = I am).",
  "Vocabulary (12 items, 1 mark each): full mark for any accepted English equivalent. Half a mark (0.5) for a related answer listed as partially correct (for example “get up” for “wake up”, or “on time” for “arrive on time”). Anything else gets 0.",
  "Transformation items worth 2 marks (negative and question forms with do / does): 2 marks for a completely correct sentence. 1 mark if the helper verb or the verb form is wrong but the pattern is attempted correctly (for example “Does Faris wakes up at six?”). 0 for anything else.",
  "Rearranging items: the word order must be fully correct. Alternative correct orders (for example adverbs at the start or end) are listed in the key and accepted.",
  "An answer that only looks similar to the model answer, but has a wrong word, wrong verb form or wrong spelling, receives no marks unless it is listed as a partial answer.",
  "Main-question scores are the sum of their sub-question scores. The final score is the sum of the 16 main-question scores.",
  "In the results, a sub-question counts as correct when it earns full marks, as incorrect when it earns less than full marks (including partial marks), and as unanswered when it was left empty.",
];
