/* ============================================================
   Grade 5 English Exam — Question Bank
   Part A: Syrian School Curriculum (Lessons 1–4) — 50 marks
   Part B: Foundation English (Lessons 6–8)      — 50 marks
   Total: 10 main questions / 100 marks
   ============================================================ */

export type Section = "A" | "B";

export type PartType =
  | { kind: "mcq"; stem: string; options: string[]; answer: number }
  | { kind: "fill"; items: { before: string; after: string; accept: string[] }[] }
  | {
      kind: "match";
      left: string[];
      rightOptions: string[];
      pairs: number[]; // pairs[i] = index inside rightOptions matched with left[i]
    }
  | {
      kind: "order";
      tokens: string[];
      accept: string[];
      model: string;
      partial?: { require: string[]; points: number }[];
    }
  | {
      kind: "write";
      accept: string[];
      model: string;
      placeholder?: string;
      partial?: { require: string[]; points: number }[];
    }
  | {
      kind: "choiceGroup";
      items: { stem: string; options: string[]; answer: number }[];
      pointsEach: number;
    };

export interface QuestionPart {
  id: string; // a, b, c ...
  type: PartType;
  instruction: string; // English, shown to the student
  points: number;
  /** shown to the student AFTER submission */
  explanation: string;
  /** teacher area only */
  rule: string;
  commonMistake: string;
  marking: string;
  /** partial-credit rules for write / order answers */
  partial?: { require: string[]; points: number }[];
}

export interface Question {
  id: string; // A1 ... B5
  section: Section;
  lesson: string;
  lessonShort: string;
  title: string;
  skill: string;
  passage?: string;
  parts: QuestionPart[];
}

export const QUESTIONS: Question[] = [
  /* ================= PART A — SCHOOL CURRICULUM ================= */
  {
    id: "A1",
    section: "A",
    lesson: "Lesson 1 – Unit 1: At School",
    lessonShort: "Unit 1 · At School",
    title: "School Places & Rules",
    skill: "Vocabulary + have to / has to",
    parts: [
      {
        id: "a",
        type: {
          kind: "mcq",
          stem: "Students borrow storybooks from the ___ .",
          options: ["canteen", "library", "playground", "bathroom"],
          answer: 1,
        },
        instruction: "Choose the correct answer (A, B, C or D).",
        points: 2,
        explanation:
          "We borrow and read books in the library. The canteen is for food, the playground is for games, and the bathroom is for washing hands.",
        rule: "مفردات أماكن المدرسة (Lesson 1): classroom, library, science lab, computer lab, playground, canteen, bathroom. يربط الطالب كل مكان بوظيفته.",
        commonMistake: "الخلط بين library (كتب) وcanteen (طعام)، أو بين playground وscience lab.",
        marking: "إجابة واحدة صحيحة (B). علامتان كاملتان أو صفر.",
      },
      {
        id: "b",
        type: {
          kind: "fill",
          items: [
            { before: "Sami ", after: " wear a uniform at school.", accept: ["has to"] },
            { before: "We ", after: " be quiet in the library.", accept: ["have to"] },
            { before: "The teachers ", after: " arrive early every day.", accept: ["have to"] },
            { before: "Lina ", after: " clean the board after the lesson.", accept: ["has to"] },
          ],
        },
        instruction: "Complete each sentence with (have to) or (has to).",
        points: 4,
        explanation:
          "Use has to with he, she, it or a singular name (Sami, Lina). Use have to with I, you, we, they and plural nouns (the teachers).",
        rule: "القاعدة: has to مع الغائب المفرد، وhave to مع باقي الفاعلين. تعبير عن الواجبات والقواعد المدرسية (Classroom rules).",
        commonMistake: "كتابة have to مع مفرد غائب (Sami have to) أو has to مع جمع (The teachers has to).",
        marking: "4 فراغات × 1 علامة. لا يُقبل حذف to أو تغيير الترتيب.",
      },
      {
        id: "c",
        type: {
          kind: "match",
          left: ["playground", "science lab", "canteen", "computer lab"],
          rightOptions: ["do experiments", "eat lunch", "play games", "use the internet"],
          pairs: [2, 0, 1, 3],
        },
        instruction: "Match each school place with what students do there.",
        points: 4,
        explanation:
          "playground → play games · science lab → do experiments · canteen → eat lunch · computer lab → use the internet.",
        rule: "التحدث عن أماكن الأنشطة في المدرسة: ربط المكان بالنشاط الذي يجري فيه (Lesson 1 – talking about school places).",
        commonMistake: "إسناد do experiments إلى computer lab بدل science lab.",
        marking: "4 أزواج × 1 علامة لكل زوج صحيح.",
      },
    ],
  },
  {
    id: "A2",
    section: "A",
    lesson: "Lesson 2 – Unit 2: Family",
    lessonShort: "Unit 2 · Family",
    title: "Family, Possessive 's & Irregular Plurals",
    skill: "Vocabulary + Possessive 's + Plurals",
    parts: [
      {
        id: "a",
        type: {
          kind: "mcq",
          stem: "My father's brother is my ___ .",
          options: ["cousin", "nephew", "uncle", "grandfather"],
          answer: 2,
        },
        instruction: "Choose the correct answer (A, B, C or D).",
        points: 2,
        explanation:
          "Your father's (or mother's) brother is your uncle. A cousin is your aunt's or uncle's child, and a nephew is your brother's or sister's son.",
        rule: "مفردات أفراد العائلة وعلاقات القرابة (Lesson 2): father, mother, uncle, aunt, cousin, nephew, grandchildren…",
        commonMistake: "اختيار cousin لأن الطالب يخلط بين ابن العم/الخال وأخ الأب.",
        marking: "إجابة واحدة صحيحة (C). علامتان أو صفر.",
      },
      {
        id: "b",
        type: {
          kind: "fill",
          items: [
            { before: "This is my sister ", after: " bike.", accept: ["sister's", "'s"] },
            { before: "The family has three ", after: " .", accept: ["children"] },
            { before: "Two ", after: " work in the school office.", accept: ["women"] },
            { before: "These are my grandpa ", after: " glasses.", accept: ["grandpa's", "'s"] },
          ],
        },
        instruction: "Complete with the correct form of the underlined word: possessive 's or irregular plural (sister / child / woman / grandpa).",
        points: 4,
        explanation:
          "sister → sister's (possession) · child → children · woman → women · grandpa → grandpa's (possession). Irregular plurals do not take -s.",
        rule: "Possessive 's لإظهار الملكية (sister's bike)، والجموع الشاذة child→children وman→men وwoman→women (Lesson 2).",
        commonMistake: "كتابة childs أو womans، أو نسيان الفاصلة العليا في sister's وgrandpa's.",
        marking: "4 فراغات × 1 علامة. تُقبل الفاصلة العليا المستقيمة أو المنحنية.",
      },
      {
        id: "c",
        type: {
          kind: "write",
          accept: ["my mother's car is blue"],
          model: "My mother's car is blue.",
          placeholder: "Rewrite the sentence correctly…",
          partial: [{ require: ["mother's"], points: 1 }],
        },
        instruction: "Correct the mistake and rewrite the sentence: “My mothers car is blue.”",
        points: 2,
        explanation:
          "The car belongs to one mother, so we add 's: mother's. (mothers = more than one mother, with no possession.)",
        rule: "خطوات التصحيح: تحديد المالك (mother) → إضافة 's → إعادة كتابة الجملة كاملة. ملكية مفرد: name + 's.",
        commonMistake: "إبقاء mothers بدون فاصلة عليا، أو كتابة mothers' (ملكية جمع) رغم أن السياق لمفردة واحدة.",
        marking: "إجابة كاملة = 2. إضافة 's فقط مع بقاء بقية الجملة سليمة = 1 (علامة جزئية).",
      },
      {
        id: "d",
        type: {
          kind: "write",
          accept: ["there are five children in our family"],
          model: "There are five children in our family.",
          placeholder: "Rewrite the sentence correctly…",
          partial: [{ require: ["children"], points: 1 }],
        },
        instruction: "Correct the mistake and rewrite the sentence: “There are five childs in our family.”",
        points: 2,
        explanation:
          "child has an irregular plural: children (not childs). After a number greater than one we use the plural.",
        rule: "الجمع الشاذ child → children. خطوات التصحيح: تحديد الكلمة الشاذة → استبدالها بجمعها الصحيح → إعادة الكتابة.",
        commonMistake: "إضافة -s لكلمة شاذة: childs / childs' — لا وجود لهذه الصيغة.",
        marking: "إجابة كاملة = 2. استخدام children مع أخطاء بسيطة في بقية الجملة = 1 (علامة جزئية).",
      },
    ],
  },
  {
    id: "A3",
    section: "A",
    lesson: "Lesson 3 – Unit 3: Daily Routines",
    lessonShort: "Unit 3 · Daily Routines",
    title: "Routines, Time & Frequency",
    skill: "Present Simple + Telling the time + Adverbs",
    parts: [
      {
        id: "a",
        type: {
          kind: "mcq",
          stem: "Choose the correct sentence.",
          options: [
            "I get up always at six.",
            "Always I get up at six.",
            "I always get up at six.",
            "I get always up at six.",
          ],
          answer: 2,
        },
        instruction: "Choose the correct answer (A, B, C or D).",
        points: 2,
        explanation:
          "Adverbs of frequency (always, usually, sometimes, never) come before the main verb: I always get up at six.",
        rule: "مكان ظرف التكرار (Lesson 3): قبل الفعل الرئيسي (I always get up) — ويُدرَّس لاحقاً أنه بعد فعل be.",
        commonMistake: "وضع الظرف في بداية الجملة أو فصله بين جزأي الفعل (get always up).",
        marking: "إجابة واحدة صحيحة (C). علامتان أو صفر.",
      },
      {
        id: "b",
        type: {
          kind: "match",
          left: ["7:30", "9:15", "8:00", "5:45"],
          rightOptions: ["quarter past nine", "eight o'clock", "half past seven", "quarter to six"],
          pairs: [2, 0, 1, 3],
        },
        instruction: "Match each clock time with the correct words (Telling the time).",
        points: 4,
        explanation:
          "7:30 → half past seven · 9:15 → quarter past nine · 8:00 → eight o'clock · 5:45 → quarter to six.",
        rule: "قراءة الوقت (Lesson 3): o'clock للساعة التامة، half past للنصف، quarter past للربع بعد، quarter to للربع قبل.",
        commonMistake: "الخلط بين past (بعد) وto (قبل)، وقراءة 5:45 كأنها quarter past five.",
        marking: "4 أزواج × 1 علامة.",
      },
      {
        id: "c",
        type: {
          kind: "fill",
          items: [
            { before: "Maya ", after: " (go) to school at seven o'clock.", accept: ["goes"] },
            { before: "I ", after: " (brush) my teeth twice a day.", accept: ["brush"] },
            { before: "My father ", after: " (have) breakfast at half past six.", accept: ["has"] },
            { before: "They ", after: " (do) their homework after lunch.", accept: ["do"] },
          ],
        },
        instruction: "Complete each sentence with the correct Present Simple form of the verb between brackets.",
        points: 4,
        explanation:
          "He / she / it → verb + s (go → goes, have → has). I / you / we / they → base form (brush, do).",
        rule: "Present Simple مع أفعال الروتين اليومي (Lesson 3): تصريف الفعل بحسب الفاعل، بما فيها الصيغ الشاذة has / goes / does.",
        commonMistake: "إبقاء have مع الغائب (My father have) أو نسيان -s في goes.",
        marking: "4 فراغات × 1 علامة. تُقبل الصيغة دون نقطة نهاية الجملة.",
      },
    ],
  },
  {
    id: "A4",
    section: "A",
    lesson: "Lesson 4 – Unit 4: The Five Senses",
    lessonShort: "Unit 4 · The Five Senses",
    title: "Senses, Organs & Sensory Adjectives",
    skill: "Sense verbs + Adjectives + Body organs",
    parts: [
      {
        id: "a",
        type: {
          kind: "match",
          left: ["sight", "hearing", "smell", "taste"],
          rightOptions: ["nose", "eyes", "tongue", "ears"],
          pairs: [1, 3, 0, 2],
        },
        instruction: "Match each sense with the body organ we use it with.",
        points: 4,
        explanation:
          "sight → eyes · hearing → ears · smell → nose · taste → tongue. (We use our skin / hands for touch.)",
        rule: "الربط بين الحواس الخمس وأعضاء الجسم (Lesson 4): eyes–sight, ears–hearing, nose–smell, tongue–taste, skin–touch.",
        commonMistake: "نسبة حاسة smell إلى tongue لأن الطالب يربطها بالطعام.",
        marking: "4 أزواج × 1 علامة.",
      },
      {
        id: "b",
        type: {
          kind: "mcq",
          stem: "The rose in the garden ___ very sweet.",
          options: ["sounds", "tastes", "smells", "feels"],
          answer: 2,
        },
        instruction: "Choose the correct sense verb (A, B, C or D).",
        points: 2,
        explanation:
          "We use our nose with flowers, so the rose smells sweet. Sense verb + adjective: smells sweet.",
        rule: "أفعال الحواس smells / tastes / feels / sounds / looks + صفة (Lesson 4). اختيار الفعل بحسب الحاسة المناسبة للسياق.",
        commonMistake: "اختيار tastes لأن sweet صفة مذاق، متجاهلاً أن الورد يُشمّ لا يُذاق.",
        marking: "إجابة واحدة صحيحة (C). علامتان أو صفر.",
      },
      {
        id: "c",
        type: {
          kind: "choiceGroup",
          items: [
            {
              stem: "A drum is very ___ .",
              options: ["bright", "loud", "sweet", "salty"],
              answer: 1,
            },
            {
              stem: "This pillow is very ___ .",
              options: ["soft", "sour", "loud", "bitter"],
              answer: 0,
            },
          ],
          pointsEach: 2,
        },
        instruction: "Choose the correct sensory adjective for each sentence.",
        points: 4,
        explanation:
          "A drum makes a loud sound (hearing). A pillow feels soft (touch). Adjectives must match the sense used.",
        rule: "الصفات الحسية (Lesson 4): loud/quiet للصوت، soft/hard للملمس، sweet/sour/bitter/salty للمذاق، bright للضوء والمظهر.",
        commonMistake: "اختيار صفة مذاق (sweet) لوصف صوت، أو صفة صوت (loud) لوصف ملمس.",
        marking: "جملتان × 2 علامة لكل جملة.",
      },
    ],
  },
  {
    id: "A5",
    section: "A",
    lesson: "Lessons 1–4 · Integrative",
    lessonShort: "Lessons 1–4 · Integrative",
    title: "Reading Across the Four Lessons",
    skill: "Reading comprehension + Grammar in context",
    passage:
      "My name is Tima. I am in grade five. I usually get up at half past six, and I always have breakfast with my family. My brother Kareem is a student too. He has to wear a uniform, and he has to be at school at eight o'clock. Our mother works in the school library. At break time, we play in the playground. In the science lab, we sometimes look at flowers and leaves. Roses smell sweet, and the leaves feel soft. I love my school!",
    parts: [
      {
        id: "a",
        type: {
          kind: "mcq",
          stem: "Where does Tima's mother work?",
          options: ["In the canteen", "In the library", "In the science lab", "In the playground"],
          answer: 1,
        },
        instruction: "Read the text, then choose the correct answer (A, B, C or D).",
        points: 2,
        explanation: "The text says: “Our mother works in the school library.”",
        rule: "فهم نص قرائي يدمج مفردات الدروس الأربعة: أماكن المدرسة (L1)، العائلة (L2)، الروتين (L3)، الحواس (L4).",
        commonMistake: "اختيار science lab لأنه مذكور في النص، دون الانتباه إلى أن العمل في المكتبة.",
        marking: "إجابة واحدة صحيحة (B). علامتان أو صفر.",
      },
      {
        id: "b",
        type: {
          kind: "mcq",
          stem: "What time does Tima usually get up?",
          options: ["At six o'clock", "At half past six", "At seven o'clock", "At eight o'clock"],
          answer: 1,
        },
        instruction: "Choose the correct answer (A, B, C or D).",
        points: 2,
        explanation: "The text says: “I usually get up at half past six.”",
        rule: "استخراج معلومة الوقت من النص (Telling the time – Lesson 3) وفهم عادة يومية.",
        commonMistake: "اختيار eight o'clock لأنه وقت حضور كريم إلى المدرسة وليس استيقاظ تيما.",
        marking: "إجابة واحدة صحيحة (B). علامتان أو صفر.",
      },
      {
        id: "c",
        type: {
          kind: "fill",
          items: [
            { before: "Kareem ", after: " wear a uniform.", accept: ["has to"] },
            { before: "Tima ", after: " gets up at half past six.", accept: ["usually"] },
            { before: "At break time, they ", after: " in the playground.", accept: ["play"] },
          ],
        },
        instruction: "Complete the sentences with words from the text (have to / has to, an adverb of frequency, or a verb).",
        points: 3,
        explanation:
          "Kareem (he) → has to. The text says “I usually get up”, so Tima usually gets up. “We play in the playground” → they play.",
        rule: "سؤال تكاملي: تطبيق have to مع الغائب (L1) + ظرف التكرار (L3) + تصريف الفعل مع they، كلها من سياق واحد.",
        commonMistake: "كتابة have to لأن الطالب لا يربط الاسم Kareem بضمير الغائب he.",
        marking: "3 فراغات × 1 علامة.",
      },
      {
        id: "d",
        type: {
          kind: "fill",
          items: [
            { before: "Roses ", after: " sweet.", accept: ["smell"] },
            { before: "The leaves ", after: " soft.", accept: ["feel"] },
            { before: "We smell with our ", after: " .", accept: ["nose", "noses"] },
          ],
        },
        instruction: "Complete with the correct sense verb or body organ.",
        points: 3,
        explanation:
          "Roses smell sweet (nose). The leaves feel soft (touch). We smell with our nose — sense verbs are followed by adjectives.",
        rule: "تكامل الحواس (L4) مع فهم النص: فعل الحاسة المناسب + الصفة، ثم ربط الحاسة بعضو الجسم.",
        commonMistake: "تصريف الفعل مع roses فيكتب smells... وهنا roses جمع فالصحيح smell دون s.",
        marking: "3 فراغات × 1 علامة. تُقبل noses في الفراغ الثالث.",
      },
    ],
  },

  /* ================= PART B — FOUNDATION ENGLISH ================= */
  {
    id: "B1",
    section: "B",
    lesson: "Lesson 6: Present Simple",
    lessonShort: "Lesson 6 · Present Simple",
    title: "Present Simple: Uses & Structure",
    skill: "Uses + Subject–verb agreement + Word order",
    parts: [
      {
        id: "a",
        type: {
          kind: "mcq",
          stem: "Which sentence expresses a general fact?",
          options: [
            "I am eating an apple now.",
            "The sun rises in the east.",
            "We played football yesterday.",
            "She is going to the park.",
          ],
          answer: 1,
        },
        instruction: "Choose the correct answer (A, B, C or D).",
        points: 2,
        explanation:
          "“The sun rises in the east” is always true — a general fact. We use the Present Simple for facts, habits and routines.",
        rule: "استخدامات Present Simple (Lesson 6): العادات، الروتين، الحقائق العامة، الأفعال المتكررة. تمييزها عن المضارع المستمر والماضي.",
        commonMistake: "اختيار جملة am eating لأنها مألوفة، وهي في الحقيقة مضارع مستمر (الآن).",
        marking: "إجابة واحدة صحيحة (B). علامتان أو صفر.",
      },
      {
        id: "b",
        type: {
          kind: "mcq",
          stem: "My friends ___ football every Friday.",
          options: ["plays", "play", "playing", "is playing"],
          answer: 1,
        },
        instruction: "Choose the correct answer (A, B, C or D).",
        points: 2,
        explanation:
          "My friends = they → base form: play. We add -s only with he / she / it.",
        rule: "بنية الجملة (Lesson 6): Subject + Verb (+ Object). التمييز بين I/you/we/they (بدون s) وhe/she/it (مع s).",
        commonMistake: "إضافة -s لأن الفاعل ينتهي بـ -s ظاهرياً (friends)، وهو جمع = they.",
        marking: "إجابة واحدة صحيحة (B). علامتان أو صفر.",
      },
      {
        id: "c",
        type: {
          kind: "fill",
          items: [
            { before: "We ", after: " in Homs.  (live / lives)", accept: ["live"] },
            { before: "It ", after: " a lot in winter.  (rain / rains)", accept: ["rains"] },
            { before: "You ", after: " English very well.  (speak / speaks)", accept: ["speak"] },
          ],
        },
        instruction: "Complete each sentence with the correct form between brackets.",
        points: 3,
        explanation:
          "We / you → base form (live, speak). It (third person singular) → verb + s (rains).",
        rule: "إضافة s للفعل مع الغائب المفرد (Lesson 6): he/she/it + verb-s، وباقي الفاعلين فعل مجرد.",
        commonMistake: "إضافة s مع you أو we تشبهاً بالغائب.",
        marking: "3 فراغات × 1 علامة.",
      },
      {
        id: "d",
        type: {
          kind: "order",
          tokens: ["morning", "drinks", "tea", "She", "every"],
          accept: ["she drinks tea every morning", "every morning she drinks tea"],
          model: "She drinks tea every morning.",
          partial: [{ require: ["she", "drinks"], points: 1 }],
        },
        instruction: "Put the words in the correct order to make a sentence.",
        points: 3,
        explanation:
          "Subject (She) + verb (drinks) + object (tea) + time expression (every morning).",
        rule: "ترتيب الكلمات (Lesson 6): فاعل + فعل + مفعول + ظرف زمان. العبارات الزمنية مثل every morning تأتي عادة في النهاية.",
        commonMistake: "وضع every morning في البداية مع نسيان بقاء الترتيب S+V+O بعدها.",
        marking: "جملة كاملة صحيحة = 3. فاعل وفعل صحيحان متجاوران = 1 (علامة جزئية). تُقبل الصيغتان المذكورتان.",
      },
    ],
  },
  {
    id: "B2",
    section: "B",
    lesson: "Lesson 6: Present Simple",
    lessonShort: "Lesson 6 · s / es / ies + Frequency",
    title: "Verb Forms (s / es / ies) & Frequency Adverbs",
    skill: "Spelling rules + Adverbs of frequency",
    parts: [
      {
        id: "a",
        type: {
          kind: "fill",
          items: [
            { before: "He ", after: " (watch) TV after dinner.", accept: ["watches"] },
            { before: "Sara ", after: " (study) English on Saturdays.", accept: ["studies"] },
            { before: "My cat ", after: " (sleep) on the sofa.", accept: ["sleeps"] },
            { before: "The baby ", after: " (cry) at night.", accept: ["cries"] },
          ],
        },
        instruction: "Write the correct third-person form of the verb between brackets (s / es / ies).",
        points: 4,
        explanation:
          "watch → watches (verbs ending in -ch take -es) · study → studies (consonant + y → -ies) · sleep → sleeps · cry → cries.",
        rule: "قواعد الإملاء (Lesson 6): +s لمعظم الأفعال، +es بعد ch/sh/s/x/o، وتحويل y إلى ies بعد ساكن.",
        commonMistake: "كتابة studys أو crys، وwatchs بدل watches.",
        marking: "4 فراغات × 1 علامة.",
      },
      {
        id: "b",
        type: {
          kind: "mcq",
          stem: "My brother ___ his teeth twice a day.",
          options: ["brushs", "brushies", "brushes", "brushing"],
          answer: 2,
        },
        instruction: "Choose the correct answer (A, B, C or D).",
        points: 2,
        explanation:
          "brush ends in -sh, so we add -es: brushes. My brother = he → third person form.",
        rule: "الأفعال المنتهية بـ -sh تأخذ -es (Lesson 6): brush → brushes, wash → washes.",
        commonMistake: "اختيار brushs بإضافة s فقط بعد sh.",
        marking: "إجابة واحدة صحيحة (C). علامتان أو صفر.",
      },
      {
        id: "c",
        type: {
          kind: "mcq",
          stem: "Choose the correct sentence.",
          options: [
            "He always is happy.",
            "He is always happy.",
            "Always he is happy.",
            "He is happy always.",
          ],
          answer: 1,
        },
        instruction: "Choose the correct answer (A, B, C or D).",
        points: 2,
        explanation:
          "With the verb be, the adverb of frequency comes after be: He is always happy. (With other verbs it comes before the verb: He always smiles.)",
        rule: "مكان ظرف التكرار مع فعل be (Lesson 6): بعد am/is/are مباشرة، بخلاف الأفعال العادية.",
        commonMistake: "تطبيق قاعدة الأفعال العادية على be فيكتب He always is happy.",
        marking: "إجابة واحدة صحيحة (B). علامتان أو صفر.",
      },
      {
        id: "d",
        type: {
          kind: "choiceGroup",
          items: [
            {
              stem: "Nour hates fish. She ___ eats it.",
              options: ["always", "never"],
              answer: 1,
            },
            {
              stem: "Omar loves reading. He ___ reads a story before bed. He does it every night.",
              options: ["always", "never"],
              answer: 0,
            },
          ],
          pointsEach: 1,
        },
        instruction: "Choose the correct adverb of frequency (always / never).",
        points: 2,
        explanation:
          "If she hates fish, she never eats it (0%). If he reads every night, he always reads (100%).",
        rule: "دلالة ظروف التكرار (Lesson 6): always 100%، never 0%. اختيار الظرف من سياق المعنى.",
        commonMistake: "قلب المعنى: اختيار always مع الكراهية.",
        marking: "جملتان × 1 علامة.",
      },
    ],
  },
  {
    id: "B3",
    section: "B",
    lesson: "Lesson 7: Present Simple — Negatives & Questions",
    lessonShort: "Lesson 7 · do / does",
    title: "do / does & don't / doesn't",
    skill: "Auxiliaries + Short answers + Base form",
    parts: [
      {
        id: "a",
        type: {
          kind: "fill",
          items: [
            { before: " ", after: " you like milk?  (Do / Does)", accept: ["do"] },
            { before: " ", after: " Rami live near the school?  (Do / Does)", accept: ["does"] },
            { before: "Where ", after: " they play after school?  (do / does)", accept: ["do"] },
          ],
        },
        instruction: "Complete each question with (Do) or (Does).",
        points: 3,
        explanation:
          "Do + I / you / we / they. Does + he / she / it (Rami = he). Question words like Where come before the auxiliary.",
        rule: "تكوين الأسئلة (Lesson 7): Do/Does + فاعل + فعل أساسي. does مع الغائب المفرد فقط.",
        commonMistake: "استخدام Does مع you، أو Do مع اسم مفرد مثل Rami.",
        marking: "3 فراغات × 1 علامة. لا فرق بين الكبير والصغير هنا.",
      },
      {
        id: "b",
        type: {
          kind: "fill",
          items: [
            { before: "He ", after: " eat meat.  (don't / doesn't)", accept: ["doesn't", "does not"] },
            { before: "We ", after: " watch TV at night.  (don't / doesn't)", accept: ["don't", "do not"] },
            { before: "It ", after: " snow here in summer.  (don't / doesn't)", accept: ["doesn't", "does not"] },
          ],
        },
        instruction: "Complete each sentence with (don't) or (doesn't).",
        points: 3,
        explanation:
          "He / it → doesn't. We → don't. Notice the main verb stays in the base form after don't / doesn't.",
        rule: "النفي (Lesson 7): don't مع I/you/we/they وdoesn't مع he/she/it، والفعل بعدها مجرد من s.",
        commonMistake: "إبقاء s على الفعل: He doesn't eats.",
        marking: "3 فراغات × 1 علامة. تُقبل الصيغة الكاملة does not / do not.",
      },
      {
        id: "c",
        type: {
          kind: "mcq",
          stem: "“Does Salma swim?” — “___”",
          options: ["Yes, she do.", "Yes, she does.", "Yes, she is.", "Yes, does she."],
          answer: 1,
        },
        instruction: "Choose the correct short answer (A, B, C or D).",
        points: 2,
        explanation:
          "The question starts with Does, so the short answer repeats Does: Yes, she does. / No, she doesn't.",
        rule: "الإجابات القصيرة (Lesson 7): نعيد المساعد نفسه الوارد في السؤال (do→do، does→does).",
        commonMistake: "الرد بـ Yes, she do أو الخلط مع Yes, she is (فعل be).",
        marking: "إجابة واحدة صحيحة (B). علامتان أو صفر.",
      },
      {
        id: "d",
        type: {
          kind: "mcq",
          stem: "She doesn't ___ coffee.",
          options: ["likes", "like", "to like", "liking"],
          answer: 1,
        },
        instruction: "Choose the correct answer (A, B, C or D).",
        points: 2,
        explanation:
          "After doesn't, the main verb returns to its base form without -s: She doesn't like coffee. (Affirmative: She likes coffee.)",
        rule: "القاعدة الذهبية (Lesson 7): بعد does / doesn't يعود الفعل إلى صورته الأساسية دون s/es/ies.",
        commonMistake: "إبقاء s فيكتب She doesn't likes — الخلط بين الفعل المساعد والفعل الرئيسي.",
        marking: "إجابة واحدة صحيحة (B). علامتان أو صفر.",
      },
    ],
  },
  {
    id: "B4",
    section: "B",
    lesson: "Lesson 7: Present Simple — Negatives & Questions",
    lessonShort: "Lesson 7 · Transformations",
    title: "Sentence Transformation & Error Correction",
    skill: "Affirmative ↔ Negative ↔ Question",
    parts: [
      {
        id: "a",
        type: {
          kind: "write",
          accept: ["he doesn't play tennis on fridays", "he does not play tennis on fridays"],
          model: "He doesn't play tennis on Fridays.",
          placeholder: "Write the negative sentence…",
          partial: [
            { require: ["doesn't", "play"], points: 2 },
            { require: ["doesn't"], points: 1 },
          ],
        },
        instruction: "Rewrite the sentence in the negative: “He plays tennis on Fridays.”",
        points: 3,
        explanation:
          "Step 1: add doesn't (he → doesn't). Step 2: remove -s from plays → play. Result: He doesn't play tennis on Fridays.",
        rule: "خطوات التحويل للنفي: تحديد الفاعل → اختيار doesn't → حذف s من الفعل الرئيسي → إعادة البناء.",
        commonMistake: "نسيان حذف s: He doesn't plays… — الخطأ الأشهر في الدرس السابع.",
        marking: "جملة صحيحة كاملة = 3. مساعد صحيح + فعل مجرد مع خطأ ثانوي = 2. استخدام doesn't مع بقاء plays = 1 (جزئية).",
      },
      {
        id: "b",
        type: {
          kind: "write",
          accept: ["do they like apples"],
          model: "Do they like apples?",
          placeholder: "Write the question…",
          partial: [
            { require: ["do", "they"], points: 2 },
            { require: ["do"], points: 1 },
          ],
        },
        instruction: "Make a question: “They like apples.”",
        points: 3,
        explanation:
          "They → Do. Put Do before the subject, keep the base verb: Do they like apples?",
        rule: "خطوات التحويل للسؤال: اختيار المساعد Do/Does → وضعه قبل الفاعل → إبقاء الفعل مجرداً → إضافة علامة الاستفهام (لا تُخصم إن نُسيت).",
        commonMistake: "استخدام Does مع they، أو إضافة s للفعل في السؤال.",
        marking: "سؤال صحيح كامل = 3. مساعد + فاعل + فعل مع خطأ ثانوي = 2. بدء السؤال بـ Do فقط = 1 (جزئية).",
      },
      {
        id: "c",
        type: {
          kind: "write",
          accept: ["do you speak english"],
          model: "Do you speak English?",
          placeholder: "Rewrite the sentence correctly…",
          partial: [{ require: ["do", "you", "speak"], points: 1 }],
        },
        instruction: "Correct the mistake and rewrite: “Does you speak English?”",
        points: 2,
        explanation:
          "you takes Do, not Does: Do you speak English?",
        rule: "اكتشاف الخطأ وتصحيحه: مطابقة المساعد مع الفاعل (you → Do). خطوات: تحديد الفاعل → فحص المساعد → التصحيح.",
        commonMistake: "معالجة الفعل speak بدل المساعد، لأن الفعل يبدو غريباً للطالب.",
        marking: "جملة صحيحة = 2. تصحيح المساعد مع أخطاء ثانوية = 1 (جزئية).",
      },
      {
        id: "d",
        type: {
          kind: "write",
          accept: ["she doesn't like tea", "she does not like tea"],
          model: "She doesn't like tea.",
          placeholder: "Rewrite the sentence correctly…",
          partial: [{ require: ["doesn't", "like"], points: 1 }],
        },
        instruction: "Correct the mistake and rewrite: “She doesn't likes tea.”",
        points: 2,
        explanation:
          "After doesn't the verb has no -s: She doesn't like tea. The -s already “moved into” doesn't.",
        rule: "تطبيق القاعدة الذهبية: بعد doesn't يعود الفعل إلى أساسه. خطوات: شطب s من likes → الإبقاء على doesn't → إعادة الكتابة.",
        commonMistake: "حذف doesn't بدلاً من s فيكتب She likes tea — فيتغير المعنى من نفي إلى إثبات.",
        marking: "جملة صحيحة = 2. حذف s مع خطأ ثانوي = 1 (جزئية).",
      },
    ],
  },
  {
    id: "B5",
    section: "B",
    lesson: "Lesson 8: Comprehensive Present Simple Review",
    lessonShort: "Lesson 8 · Review",
    title: "Comprehensive Present Simple Review",
    skill: "Uses + Negatives + Questions + every day",
    passage:
      "Nader is ten years old. He lives in Latakia. Every day, he walks to school with his sister. He doesn't take the bus. Nader likes science. He always does his homework after lunch. Does he like Mondays? Yes, he does!",
    parts: [
      {
        id: "a",
        type: {
          kind: "mcq",
          stem: "Nader ___ in Latakia.",
          options: ["live", "lives", "living", "is live"],
          answer: 1,
        },
        instruction: "Read the text, then choose the correct answer (A, B, C or D).",
        points: 2,
        explanation:
          "Nader = he → third person singular → lives. “is live” mixes be with a base verb, which is never correct.",
        rule: "مراجعة شاملة (Lesson 8): تطبيق s/es/ies مع الغائب المفرد داخل سياق قرائي.",
        commonMistake: "اختيار is live لأن الطالب يترجم حرفياً من العربية (هو يسكن).",
        marking: "إجابة واحدة صحيحة (B). علامتان أو صفر.",
      },
      {
        id: "b",
        type: {
          kind: "mcq",
          stem: "“Every day, he walks to school.” — Walking to school is a ___ .",
          options: ["general fact", "daily habit", "one-time action", "question"],
          answer: 1,
        },
        instruction: "Choose the correct answer (A, B, C or D).",
        points: 2,
        explanation:
          "It happens every day, so it is a daily habit / routine. Present Simple is the tense of habits and routines.",
        rule: "تمييز الاستخدامات (Lesson 8): Habit / Routine / General Fact / Repeated Action. كلمة Every day دليل العادة.",
        commonMistake: "اختيار general fact — الحقيقة العامة لا ترتبط بشخص محدد (مثل The sun rises…).",
        marking: "إجابة واحدة صحيحة (B). علامتان أو صفر.",
      },
      {
        id: "c",
        type: {
          kind: "mcq",
          stem: "Choose the correct negative of: “He takes the bus.”",
          options: [
            "He don't take the bus.",
            "He doesn't takes the bus.",
            "He doesn't take the bus.",
            "He doesn't taking the bus.",
          ],
          answer: 2,
        },
        instruction: "Choose the correct answer (A, B, C or D).",
        points: 2,
        explanation:
          "He → doesn't + base form (take). Option A uses the wrong auxiliary, and B and D keep -s / -ing on the main verb.",
        rule: "التحويل بين الإثبات والنفي (Lesson 8): he/she/it + doesn't + فعل مجرد.",
        commonMistake: "الخيار B هو الخطأ الكلاسيكي: doesn't + takes.",
        marking: "إجابة واحدة صحيحة (C). علامتان أو صفر.",
      },
      {
        id: "d",
        type: {
          kind: "order",
          tokens: ["Mondays", "he", "Does", "like", "?"],
          accept: ["does he like mondays"],
          model: "Does he like Mondays?",
          partial: [{ require: ["does", "he"], points: 1 }],
        },
        instruction: "Put the words in the correct order to make a question.",
        points: 2,
        explanation: "Does + subject (he) + base verb (like) + the rest: Does he like Mondays?",
        rule: "ترتيب السؤال (Lesson 8): Does + فاعل + فعل أساسي + …؟ مع إبقاء علامة الاستفهام في النهاية.",
        commonMistake: "بدء السؤال بـ he Does أو وضع like قبل الفاعل.",
        marking: "سؤال صحيح كامل = 2. Does + he في البداية مع خطأ في البقية = 1 (جزئية).",
      },
      {
        id: "e",
        type: {
          kind: "mcq",
          stem: "Nader reads a story ___ .",
          options: ["everyday", "every day", "every days", "each days"],
          answer: 1,
        },
        instruction: "Choose the correct answer (A, B, C or D).",
        points: 2,
        explanation:
          "“every day” (two words) means each day. “everyday” (one word) is an adjective: everyday clothes.",
        rule: "الفرق بين every day وeveryday (Lesson 8): ظرف الزمن كلمتان، والصفة كلمة واحدة.",
        commonMistake: "كتابة everyday كلمة واحدة عند التعبير عن التكرار اليومي.",
        marking: "إجابة واحدة صحيحة (B). علامتان أو صفر.",
      },
    ],
  },
];

/* ================= references (teacher area) ================= */
export const REFERENCES = [
  {
    repo: "https://github.com/jakm92331-debug/English-Curriculum-SY",
    label: "English-Curriculum-SY (المنهاج السوري)",
    files: [
      "syrian-english-curriculum-platform/src/data/grade5Lesson1.ts",
      "syrian-english-curriculum-platform/src/data/grade5Lesson2.ts",
      "syrian-english-curriculum-platform/src/data/grade5Lesson3.ts",
      "syrian-english-curriculum-platform/src/data/grade5Lesson4.ts",
    ],
    lessons: [
      "Lesson 1 – Unit 1: At School",
      "Lesson 2 – Unit 2: Family",
      "Lesson 3 – Unit 3: Daily Routines",
      "Lesson 4 – Unit 4: The Five Senses",
    ],
  },
  {
    repo: "https://github.com/johntaylorjt8870-cell/English-Course",
    label: "English-Course (التأسيسي)",
    files: ["src/lessons/lesson6/data.ts", "src/lessons/lesson7/data.ts", "src/lessons/lesson8/data.ts"],
    lessons: [
      "Lesson 6 – Present Simple",
      "Lesson 7 – Present Simple: Negatives & Questions",
      "Lesson 8 – Comprehensive Present Simple Review",
    ],
  },
];

/* ================= programmatic validation ================= */
export interface ValidationReport {
  ok: boolean;
  totalQuestions: number;
  partA: { count: number; marks: number };
  partB: { count: number; marks: number };
  totalMarks: number;
  issues: string[];
}

export function validateQuiz(): ValidationReport {
  const issues: string[] = [];
  let total = 0;
  let aCount = 0, aMarks = 0, bCount = 0, bMarks = 0;

  for (const q of QUESTIONS) {
    let qMarks = 0;
    for (const p of q.parts) {
      qMarks += p.points;
      if (p.type.kind === "mcq") {
        if (p.type.options.length !== 4) issues.push(`${q.id}${p.id}: MCQ options must be exactly 4 (A–D)`);
        if (p.type.answer < 0 || p.type.answer > 3) issues.push(`${q.id}${p.id}: bad answer index`);
      }
      if (p.type.kind === "choiceGroup") {
        for (const it of p.type.items) {
          if (it.options.length < 2 || it.options.length > 4) issues.push(`${q.id}${p.id}: choice item needs 2–4 options`);
          if (it.answer < 0 || it.answer >= it.options.length) issues.push(`${q.id}${p.id}: bad answer index`);
        }
      }
      if (p.type.kind === "match" && p.type.pairs.length !== p.type.left.length)
        issues.push(`${q.id}${p.id}: match pairs mismatch`);
      if (p.type.kind === "choiceGroup" && p.type.items.length * p.type.pointsEach !== p.points)
        issues.push(`${q.id}${p.id}: choiceGroup points mismatch`);
    }
    total += qMarks;
    if (qMarks !== 10) issues.push(`${q.id}: marks = ${qMarks}, expected 10`);
    if (q.section === "A") { aCount++; aMarks += qMarks; } else { bCount++; bMarks += qMarks; }
  }
  if (QUESTIONS.length !== 10) issues.push("Total questions must be exactly 10");
  if (aCount !== 5) issues.push("Part A must contain exactly 5 questions");
  if (bCount !== 5) issues.push("Part B must contain exactly 5 questions");
  if (total !== 100) issues.push(`Total marks = ${total}, expected 100`);

  return {
    ok: issues.length === 0,
    totalQuestions: QUESTIONS.length,
    partA: { count: aCount, marks: aMarks },
    partB: { count: bCount, marks: bMarks },
    totalMarks: total,
    issues,
  };
}
