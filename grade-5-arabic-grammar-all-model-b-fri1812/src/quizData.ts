export type Option = { value: string; label: string };

type BranchBase = {
  id: string;
  prompt: string;
  explanation: string;
  maxPoints: number;
};

export type ChoiceBranch = BranchBase & {
  type: "choice" | "select" | "wordPick";
  options: Option[];
  correct: string;
};

export type StructuredBranch = BranchBase & {
  type: "structured";
  fields: {
    id: string;
    label: string;
    options: Option[];
    correct: string;
    points: number;
  }[];
};

export type MatchingBranch = BranchBase & {
  type: "matching";
  rows: {
    id: string;
    label: string;
    options: Option[];
    correct: string;
    points: number;
  }[];
};

export type ReorderBranch = BranchBase & {
  type: "reorder";
  items: { id: string; label: string }[];
  initialOrder: string[];
  correctOrder: string[];
};

export type QuizBranch =
  | ChoiceBranch
  | StructuredBranch
  | MatchingBranch
  | ReorderBranch;

export type SourceReference = {
  unit: string;
  lesson: string;
  rule: string;
  reference: string;
  url: string;
};

export type QuizQuestion = {
  id: string;
  context?: {
    label: string;
    text: string;
    note?: string;
  };
  branches: [QuizBranch, QuizBranch, QuizBranch];
  sources: SourceReference[];
};

const curriculumUrl =
  "https://github.com/jakm92331-debug/Arabic_Curriculum-Full/blob/main/src/content/curriculum.json";

const source = (
  unit: string,
  lesson: string,
  rule: string
): SourceReference => ({
  unit,
  lesson,
  rule,
  reference: "src/content/curriculum.json",
  url: curriculumUrl,
});

const options = (...labels: string[]): Option[] =>
  labels.map((label) => ({ value: label, label }));

export const questions: QuizQuestion[] = [
  {
    id: "q1",
    context: {
      label: "من قصيدة «العلماء الصغار»",
      text: "نبحثُ في أيةِ مشكلةٍ — وسريعاً يأتينا الحلُّ",
      note: "مقتطف شعري وارد في الدرس.",
    },
    branches: [
      {
        id: "q1a",
        type: "wordPick",
        prompt: "اختاري الفعل الذي يبدأ به صدر الشطر الأول.",
        options: options("نبحثُ", "مشكلةٍ", "سريعاً", "الحلُّ"),
        correct: "نبحثُ",
        maxPoints: 2,
        explanation:
          "الكلمة الأولى في الشطر هي «نبحثُ»، وهي فعل مضارع. ورد الشطر بهذا اللفظ في أبيات درس «العلماء الصغار».",
      },
      {
        id: "q1b",
        type: "structured",
        prompt: "أكملي الإعراب المنظّم للكلمة «نبحثُ».",
        maxPoints: 2,
        fields: [
          {
            id: "kind",
            label: "نوع الكلمة",
            options: options("فعل مضارع", "فعل ماضٍ", "اسم"),
            correct: "فعل مضارع",
            points: 0.5,
          },
          {
            id: "state",
            label: "حالته",
            options: options("مرفوع", "منصوب", "مجزوم"),
            correct: "مرفوع",
            points: 0.5,
          },
          {
            id: "sign",
            label: "علامته",
            options: options("الضمة الظاهرة", "الفتحة الظاهرة", "السكون"),
            correct: "الضمة الظاهرة",
            points: 0.5,
          },
          {
            id: "cause",
            label: "السبب",
            options: options(
              "لم يسبقه ناصب ولا جازم",
              "سبقته أداة نصب",
              "سبقته أداة جزم"
            ),
            correct: "لم يسبقه ناصب ولا جازم",
            points: 0.5,
          },
        ],
        explanation:
          "«نبحثُ» فعل مضارع مرفوع، وعلامة رفعه الضمة الظاهرة على آخره؛ لأنه لم يسبقه ناصب ولا جازم.",
      },
      {
        id: "q1c",
        type: "structured",
        prompt:
          "في الجملة التدريبية «يقرأُ العلماءُ عن الفضاءِ»، حددي حالة «يقرأُ» وعلامتها.",
        maxPoints: 2,
        fields: [
          {
            id: "state",
            label: "الحالة",
            options: options("مرفوع", "منصوب", "مجزوم"),
            correct: "مرفوع",
            points: 1,
          },
          {
            id: "sign",
            label: "العلامة",
            options: options("الضمة الظاهرة", "الفتحة الظاهرة", "السكون"),
            correct: "الضمة الظاهرة",
            points: 1,
          },
        ],
        explanation:
          "«يقرأُ» فعل مضارع مرفوع بالضمة الظاهرة؛ لأنه لم يسبقه ناصب ولا جازم، وهو صحيح الآخر.",
      },
    ],
    sources: [
      source(
        "الوحدة الثالثة: العلم سموّ ونجاح",
        "العلماء الصغار",
        "إعراب الفعل المضارع: الرفع"
      ),
    ],
  },
  {
    id: "q2",
    branches: [
      {
        id: "q2a",
        type: "choice",
        prompt: "ما نوع الجملة «الزورقُ يتحرّكُ في الماءِ»؟",
        options: options("جملة اسمية", "جملة فعلية"),
        correct: "جملة اسمية",
        maxPoints: 2,
        explanation:
          "هي جملة اسمية لأنها بدأت بالاسم «الزورقُ»، حتى مع وجود فعل داخل الخبر.",
      },
      {
        id: "q2b",
        type: "structured",
        prompt: "اختاري الوصف الأدق للتركيب «مركبُ السمكةِ الذهبيةِ».",
        maxPoints: 2,
        fields: [
          {
            id: "status",
            label: "هل هو جملة تامة؟",
            options: options("نعم", "لا"),
            correct: "لا",
            points: 1,
          },
          {
            id: "reason",
            label: "السبب",
            options: options(
              "لم يفد حكماً تاماً",
              "بدأ بفعل ماضٍ",
              "احتوى مبتدأً وخبراً"
            ),
            correct: "لم يفد حكماً تاماً",
            points: 1,
          },
        ],
        explanation:
          "«مركبُ السمكةِ الذهبيةِ» تركيب إضافي ناقص، وليس جملة؛ لأنه لم يفد حكماً تاماً يحسن السكوت عليه.",
      },
      {
        id: "q2c",
        type: "matching",
        prompt: "صِلي كل جملة بوصفها المناسب.",
        maxPoints: 2,
        rows: [
          {
            id: "nominal",
            label: "الشباكُ قويةٌ.",
            options: options("جملة اسمية", "جملة فعلية"),
            correct: "جملة اسمية",
            points: 1,
          },
          {
            id: "verbal",
            label: "صنعَ العمّالُ مركباً.",
            options: options("جملة اسمية", "جملة فعلية"),
            correct: "جملة فعلية",
            points: 1,
          },
        ],
        explanation:
          "«الشباكُ قويةٌ» اسمية لأنها بدأت باسم، و«صنعَ العمّالُ مركباً» فعلية لأنها بدأت بفعل.",
      },
    ],
    sources: [
      source(
        "الوحدة الأولى: الطموح والأسماء",
        "السمكة الذهبية",
        "الجملة: معناها وأنواعها"
      ),
    ],
  },
  {
    id: "q3",
    context: {
      label: "من أمثلة درس «الخط العربي»",
      text: "أجرى الباحثُ دراسةً حول الخط العربي. ووضعَ ابنُ مقلةَ أساساً مكتوباً للخط العربي. ابنُ مقلةَ خطاطٌ مشهورٌ بمهارتِه الفائقةِ.",
      note: "جمل نحوية واردة في أمثلة القاعدة، وليست مقتطفاً مطوّلاً من نص القراءة.",
    },
    branches: [
      {
        id: "q3a",
        type: "wordPick",
        prompt: "اختاري الاسم المشتق الذي يدل على ما وقع عليه فعل الكتابة.",
        options: options("ابنُ", "وضعَ", "أساساً", "مكتوباً"),
        correct: "مكتوباً",
        maxPoints: 2,
        explanation:
          "«مكتوباً» اسم مفعول؛ فهو يدل على الشيء الذي وقع عليه فعل الكتابة.",
      },
      {
        id: "q3b",
        type: "structured",
        prompt: "أكملي بيانات «مكتوباً».",
        maxPoints: 2,
        fields: [
          {
            id: "kind",
            label: "نوعه",
            options: options("اسم مفعول", "اسم فاعل", "مصدر"),
            correct: "اسم مفعول",
            points: 1,
          },
          {
            id: "verb",
            label: "الفعل المشتق منه",
            options: options("كتبَ", "بحثَ", "شهرَ"),
            correct: "كتبَ",
            points: 0.5,
          },
          {
            id: "pattern",
            label: "وزنه من الفعل الثلاثي",
            options: options("مفعول", "فاعل", "تفعيل"),
            correct: "مفعول",
            points: 0.5,
          },
        ],
        explanation:
          "«مكتوب» اسم مفعول من الفعل الثلاثي المتعدي «كتبَ»، ويأتي على وزن «مفعول».",
      },
      {
        id: "q3c",
        type: "matching",
        prompt: "ميّزي بين الوصفين في مثالَي الدرس.",
        maxPoints: 2,
        rows: [
          {
            id: "doer",
            label: "الباحثُ",
            options: options("اسم فاعل", "اسم مفعول"),
            correct: "اسم فاعل",
            points: 1,
          },
          {
            id: "affected",
            label: "مشهورٌ",
            options: options("اسم فاعل", "اسم مفعول"),
            correct: "اسم مفعول",
            points: 1,
          },
        ],
        explanation:
          "«الباحث» يدل على من قام بالبحث فهو اسم فاعل من «بحثَ»، و«مشهور» يدل على من وقعت عليه الشهرة فهو اسم مفعول من «شهرَ».",
      },
    ],
    sources: [
      source(
        "الوحدة الثالثة: العلم سموّ ونجاح",
        "الخط العربي",
        "اسم الفاعل واسم المفعول"
      ),
    ],
  },
  {
    id: "q4",
    context: {
      label: "من قصيدة «بالرأي والرأي الآخر»",
      text: "نتشاركُ في رسمِ الفكرةِ     كي نَحْظى بالمَعْنى الأجْمَلْ",
      note: "مقتطف شعري وارد في الدرس.",
    },
    branches: [
      {
        id: "q4a",
        type: "wordPick",
        prompt: "اختاري الاسم الذي يدل على حدث الرسم دون زمن.",
        options: options("نتشاركُ", "رسمِ", "الفكرةِ", "نحظى"),
        correct: "رسمِ",
        maxPoints: 2,
        explanation:
          "«رسمِ» مصدر الفعل «رسمَ»، وقد جاء في البيت مضافاً إليه بعد حرف الجر «في».",
      },
      {
        id: "q4b",
        type: "select",
        prompt: "من أي فعل اشتُقّ المصدر «رسم»؟",
        options: options("رسمَ", "راسمٌ", "مرسومٌ"),
        correct: "رسمَ",
        maxPoints: 2,
        explanation:
          "المصدر «رسم» مشتق من الفعل «رسمَ»، ويدل على حدث الرسم من غير زمن.",
      },
      {
        id: "q4c",
        type: "choice",
        prompt: "أي عبارة تشرح معنى «المصدر»؟",
        options: options(
          "اسم يدل على حدث مجرد من الزمن",
          "فعل يدل على حدث في الماضي فقط",
          "فعل يدل على حدث في الحاضر فقط"
        ),
        correct: "اسم يدل على حدث مجرد من الزمن",
        maxPoints: 2,
        explanation:
          "المصدر اسم يدل على الحدث نفسه مجرداً من الزمن؛ بخلاف الفعل الذي يرتبط بزمن.",
      },
    ],
    sources: [
      source(
        "الوحدة الأولى: الطموح والأسماء",
        "بالرأي والرأي الآخر",
        "المصادر"
      ),
    ],
  },
  {
    id: "q5",
    context: {
      label: "من قصيدة «لغتي»",
      text: "أفما رأيتَ الشمسَ وهيَ بعيدةٌ     تُهدي الشُّعاعَ لأنجُدٍ ووِهادِ؟",
      note: "مقتطف شعري وارد في الدرس.",
    },
    branches: [
      {
        id: "q5a",
        type: "matching",
        prompt: "حددي وظيفة كل جزء في العبارة «رأيتَ الشمسَ».",
        maxPoints: 2,
        rows: [
          {
            id: "verb",
            label: "رأيتَ",
            options: options("فعل", "فاعل", "مفعول به"),
            correct: "فعل",
            points: 1,
          },
          {
            id: "subject",
            label: "التاء في «رأيتَ»",
            options: options("فعل", "فاعل", "مفعول به"),
            correct: "فاعل",
            points: 0.5,
          },
          {
            id: "object",
            label: "الشمسَ",
            options: options("فعل", "فاعل", "مفعول به"),
            correct: "مفعول به",
            points: 0.5,
          },
        ],
        explanation:
          "«رأيتَ» فعل ماضٍ، والتاء المتحركة ضمير متصل في محل رفع فاعل، و«الشمسَ» مفعول به منصوب وقع عليه فعل الرؤية.",
      },
      {
        id: "q5b",
        type: "structured",
        prompt: "أكملي إعراب «الشمسَ» في البيت.",
        maxPoints: 2,
        fields: [
          {
            id: "role",
            label: "موقعها",
            options: options("مفعول به", "فاعل", "مبتدأ"),
            correct: "مفعول به",
            points: 1,
          },
          {
            id: "state",
            label: "حالتها",
            options: options("منصوبة", "مرفوعة", "مجزومة"),
            correct: "منصوبة",
            points: 0.5,
          },
          {
            id: "sign",
            label: "علامتها",
            options: options("الفتحة الظاهرة", "الضمة الظاهرة", "السكون"),
            correct: "الفتحة الظاهرة",
            points: 0.5,
          },
        ],
        explanation:
          "«الشمسَ» مفعول به منصوب، وعلامة نصبه الفتحة الظاهرة على آخره؛ لأنها وقع عليها فعل «رأيتَ».",
      },
      {
        id: "q5c",
        type: "reorder",
        prompt:
          "في الجملة التدريبية «ترسمُ الطالبةُ لوحةً»، رتبي الوظائف بحسب ترتيبها في الجملة.",
        maxPoints: 2,
        items: [
          { id: "verb", label: "الفعل: ترسمُ" },
          { id: "subject", label: "الفاعل: الطالبةُ" },
          { id: "object", label: "المفعول به: لوحةً" },
        ],
        initialOrder: ["object", "verb", "subject"],
        correctOrder: ["verb", "subject", "object"],
        explanation:
          "الترتيب الأصلي لأركان الجملة الفعلية هو: الفعل، ثم الفاعل، ثم المفعول به إن وجد.",
      },
    ],
    sources: [
      source(
        "الوحدة الأولى: الطموح والأسماء",
        "لغتي",
        "أركان الجملة الفعلية: الفعل والفاعل والمفعول به"
      ),
    ],
  },
  {
    id: "q6",
    context: {
      label: "من أمثلة درس «بالعلم نرتقي»",
      text: "عدَّ العلماءُ الكتابَ مصدراً للعلمِ.",
      note: "جملة واردة في أمثلة القاعدة.",
    },
    branches: [
      {
        id: "q6a",
        type: "choice",
        prompt: "ما زمن الفعل «عدَّ»؟",
        options: options("ماضٍ", "مضارع", "أمر"),
        correct: "ماضٍ",
        maxPoints: 2,
        explanation:
          "«عدَّ» فعل ماضٍ يدل على حدث وقع وانتهى قبل زمن التكلم.",
      },
      {
        id: "q6b",
        type: "structured",
        prompt: "أكملي إعراب «عدَّ» في الجملة.",
        maxPoints: 2,
        fields: [
          {
            id: "kind",
            label: "نوعه",
            options: options("فعل ماضٍ", "فعل مضارع", "فعل أمر"),
            correct: "فعل ماضٍ",
            points: 0.5,
          },
          {
            id: "building",
            label: "بناؤه",
            options: options("مبني على الفتح", "مبني على السكون", "مبني على الضم"),
            correct: "مبني على الفتح",
            points: 0.5,
          },
          {
            id: "sign",
            label: "علامة البناء",
            options: options("الفتحة الظاهرة", "السكون", "الضمة"),
            correct: "الفتحة الظاهرة",
            points: 0.5,
          },
          {
            id: "reason",
            label: "السبب",
            options: options(
              "لم يتصل به شيء",
              "اتصلت به تاء الفاعل",
              "اتصلت به واو الجماعة"
            ),
            correct: "لم يتصل به شيء",
            points: 0.5,
          },
        ],
        explanation:
          "«عدَّ» فعل ماضٍ صحيح الآخر مبني على الفتح الظاهر؛ لأنه لم يتصل به شيء.",
      },
      {
        id: "q6c",
        type: "matching",
        prompt: "صِلي كل صورة من الماضي بعلامة بنائها.",
        maxPoints: 2,
        rows: [
          {
            id: "plain",
            label: "كتبَ",
            options: options("الفتح", "السكون", "الضم"),
            correct: "الفتح",
            points: 0.5,
          },
          {
            id: "dual",
            label: "كتبَا",
            options: options("الفتح", "السكون", "الضم"),
            correct: "الفتح",
            points: 0.5,
          },
          {
            id: "ta",
            label: "كتبْتُ",
            options: options("الفتح", "السكون", "الضم"),
            correct: "السكون",
            points: 0.5,
          },
          {
            id: "plural",
            label: "كتبوا",
            options: options("الفتح", "السكون", "الضم"),
            correct: "الضم",
            points: 0.5,
          },
        ],
        explanation:
          "يُبنى الماضي الصحيح على الفتح إذا لم يتصل به شيء أو اتصلت به ألف الاثنين، وعلى السكون مع تاء الفاعل، وعلى الضم مع واو الجماعة.",
      },
    ],
    sources: [
      source(
        "الوحدة الثانية: القيم والقراءة",
        "بالعلم نرتقي",
        "بناء الفعل الماضي الصحيح على الفتح"
      ),
    ],
  },
  {
    id: "q7",
    context: {
      label: "من أمثلة درس «مخترعٌ من بلادي»",
      text: "العلمُ أساسٌ لتحضّرِ المجتمعاتِ. المخترعُ يُجرّبُ اختراعَه مراراً.",
      note: "جملتان واردتان في شرح القاعدة وأمثلتها.",
    },
    branches: [
      {
        id: "q7a",
        type: "matching",
        prompt: "صِلي الكلمتين في «العلمُ أساسٌ» بموقعيهما.",
        maxPoints: 2,
        rows: [
          {
            id: "subject",
            label: "العلمُ",
            options: options("مبتدأ", "خبر"),
            correct: "مبتدأ",
            points: 1,
          },
          {
            id: "predicate",
            label: "أساسٌ",
            options: options("مبتدأ", "خبر"),
            correct: "خبر",
            points: 1,
          },
        ],
        explanation:
          "«العلمُ» مبتدأ نتحدث عنه، و«أساسٌ» خبر أتم معناه؛ والمبتدأ والخبر مرفوعان.",
      },
      {
        id: "q7b",
        type: "structured",
        prompt: "أكملي إعراب «أساسٌ».",
        maxPoints: 2,
        fields: [
          {
            id: "role",
            label: "موقعه",
            options: options("خبر", "فاعل", "مفعول به"),
            correct: "خبر",
            points: 1,
          },
          {
            id: "state",
            label: "حالته وعلامته",
            options: options(
              "مرفوع بالضمة الظاهرة",
              "منصوب بالفتحة الظاهرة",
              "مجزوم بالسكون"
            ),
            correct: "مرفوع بالضمة الظاهرة",
            points: 1,
          },
        ],
        explanation:
          "«أساسٌ» خبر مرفوع، وعلامة رفعه الضمة الظاهرة على آخره.",
      },
      {
        id: "q7c",
        type: "choice",
        prompt: "ما نوع الخبر في «المخترعُ يُجرّبُ اختراعَه مراراً»؟",
        options: options("مفرد", "جملة فعلية", "شبه جملة"),
        correct: "جملة فعلية",
        maxPoints: 2,
        explanation:
          "الجملة «يُجرّبُ اختراعَه مراراً» جملة فعلية في محل رفع خبر للمبتدأ «المخترعُ».",
      },
    ],
    sources: [
      source(
        "الوحدة الثانية: القيم والقراءة",
        "مخترعٌ من بلادي",
        "الجملة الاسمية: المبتدأ والخبر"
      ),
    ],
  },
  {
    id: "q8",
    context: {
      label: "جملتان للتطبيق",
      text: "يجتهدُ الطالبُ كي ينجحَ. ولن يهملَ الطالبُ مراجعتَه.",
      note: "جمل تدريبية مستقلة.",
    },
    branches: [
      {
        id: "q8a",
        type: "wordPick",
        prompt: "اختاري الأداة التي أثّرت في «ينجحَ».",
        options: options("يجتهدُ", "كي", "الطالبُ", "ينجحَ"),
        correct: "كي",
        maxPoints: 2,
        explanation:
          "أداة النصب هي «كي»، وقد سبقت الفعل المضارع «ينجحَ».",
      },
      {
        id: "q8b",
        type: "structured",
        prompt: "أكملي إعراب «ينجحَ».",
        maxPoints: 2,
        fields: [
          {
            id: "state",
            label: "حالته",
            options: options("منصوب", "مرفوع", "مجزوم"),
            correct: "منصوب",
            points: 0.75,
          },
          {
            id: "sign",
            label: "علامته",
            options: options("الفتحة الظاهرة", "الضمة الظاهرة", "السكون"),
            correct: "الفتحة الظاهرة",
            points: 0.75,
          },
          {
            id: "operator",
            label: "العامل",
            options: options("كي", "لم", "لا الناهية"),
            correct: "كي",
            points: 0.5,
          },
        ],
        explanation:
          "«ينجحَ» فعل مضارع منصوب بـ«كي»، وعلامة نصبه الفتحة الظاهرة على آخره.",
      },
      {
        id: "q8c",
        type: "select",
        prompt:
          "اختاري الضبط المناسب للفعل بعد «لن»: «لن ... الطالبُ مراجعتَه».",
        options: options("يهملُ", "يهملَ", "يهملْ"),
        correct: "يهملَ",
        maxPoints: 2,
        explanation:
          "«لن» من أدوات نصب المضارع، لذلك نقول «لن يهملَ» بفتحة ظاهرة على الفعل الصحيح الآخر.",
      },
    ],
    sources: [
      source(
        "الوحدة الثالثة: العلم سموّ ونجاح",
        "العلماء الصغار",
        "إعراب الفعل المضارع: النصب والجزم"
      ),
    ],
  },
  {
    id: "q9",
    context: {
      label: "من قصيدة «بالعلم نرتقي»",
      text: "واتَّخِذْهُ منه صديقاً     تَجْنِ شَهداً مُستطابا",
      note: "مقتطف شعري وارد في الدرس.",
    },
    branches: [
      {
        id: "q9a",
        type: "wordPick",
        prompt: "اختاري الفعل الذي يطلب من المخاطب اتخاذ الكتاب صديقاً.",
        options: options("واتَّخِذْهُ", "منه", "صديقاً", "تَجْنِ"),
        correct: "واتَّخِذْهُ",
        maxPoints: 2,
        explanation:
          "«اتَّخِذْ» فعل أمر موجّه إلى المخاطب، والهاء في «اتخذه» ضمير متصل في محل نصب مفعول به.",
      },
      {
        id: "q9b",
        type: "structured",
        prompt: "أكملي إعراب الفعل «اتَّخِذْ».",
        maxPoints: 2,
        fields: [
          {
            id: "kind",
            label: "نوعه",
            options: options("فعل أمر", "فعل ماضٍ", "فعل مضارع"),
            correct: "فعل أمر",
            points: 0.5,
          },
          {
            id: "building",
            label: "بناؤه",
            options: options("مبني على السكون", "مبني على الضم", "معرب مجزوم"),
            correct: "مبني على السكون",
            points: 0.5,
          },
          {
            id: "reason",
            label: "السبب",
            options: options(
              "صحيح الآخر",
              "اتصلت به واو الجماعة",
              "آخره حرف علة"
            ),
            correct: "صحيح الآخر",
            points: 0.5,
          },
          {
            id: "subject",
            label: "فاعله",
            options: options(
              "ضمير مستتر تقديره أنت",
              "اسم ظاهر هو الكتاب",
              "ضمير متصل هو الهاء"
            ),
            correct: "ضمير مستتر تقديره أنت",
            points: 0.5,
          },
        ],
        explanation:
          "«اتَّخِذْ» فعل أمر صحيح الآخر مبني على السكون، وفاعله ضمير مستتر وجوباً تقديره «أنت». والهاء ضمير متصل في محل نصب مفعول به.",
      },
      {
        id: "q9c",
        type: "choice",
        prompt: "أي فعل أمر صحيح الآخر مبني على السكون؟",
        options: options("اقرأْ", "اكتبوا", "اجتهدي"),
        correct: "اقرأْ",
        maxPoints: 2,
        explanation:
          "«اقرأْ» فعل أمر صحيح الآخر مبني على السكون، أما «اكتبوا» و«اجتهدي» فمبنيان على حذف النون لاتصالهما بواو الجماعة وياء المخاطبة.",
      },
    ],
    sources: [
      source(
        "الوحدة الثانية: القيم والقراءة",
        "بالعلم نرتقي",
        "البيت المقتبس: واتَّخِذْهُ منه صديقاً"
      ),
      source(
        "الوحدة الثالثة: العلم سموّ ونجاح",
        "حلمي حقيقة",
        "بناء فعل الأمر الصحيح الآخر على السكون"
      ),
    ],
  },
  {
    id: "q10",
    context: {
      label: "من أمثلة درس «العلماء الصغار»",
      text: "لم يصلْ أحدٌ إلى التميّزِ من دون جهدٍ.",
      note: "جملة واردة في أمثلة القاعدة.",
    },
    branches: [
      {
        id: "q10a",
        type: "choice",
        prompt: "ما الأداة التي سبقت «يصلْ»؟",
        options: options("لم", "لن", "كي"),
        correct: "لم",
        maxPoints: 2,
        explanation:
          "الأداة التي سبقت الفعل هي «لم»، وهي حرف جزم.",
      },
      {
        id: "q10b",
        type: "structured",
        prompt: "أكملي إعراب «يصلْ».",
        maxPoints: 2,
        fields: [
          {
            id: "state",
            label: "حالته",
            options: options("مجزوم", "مرفوع", "منصوب"),
            correct: "مجزوم",
            points: 1,
          },
          {
            id: "sign",
            label: "علامته",
            options: options("السكون الظاهر", "الفتحة الظاهرة", "الضمة الظاهرة"),
            correct: "السكون الظاهر",
            points: 0.5,
          },
          {
            id: "operator",
            label: "العامل",
            options: options("لم", "لن", "كي"),
            correct: "لم",
            points: 0.5,
          },
        ],
        explanation:
          "«يصلْ» فعل مضارع مجزوم بـ«لم»، وعلامة جزمه السكون الظاهر على آخره لأنه صحيح الآخر.",
      },
      {
        id: "q10c",
        type: "select",
        prompt:
          "اختاري الضبط المناسب بعد «لا» الناهية: «لا ... وقتَك في الكلام».",
        options: options("تُضيّعُ", "تُضيّعَ", "تُضيّعْ"),
        correct: "تُضيّعْ",
        maxPoints: 2,
        explanation:
          "«لا» هنا ناهية، فتجزم الفعل المضارع الصحيح الآخر بالسكون: «لا تُضيّعْ».",
      },
    ],
    sources: [
      source(
        "الوحدة الثالثة: العلم سموّ ونجاح",
        "العلماء الصغار",
        "إعراب الفعل المضارع: النصب والجزم"
      ),
    ],
  },
  {
    id: "q11",
    context: {
      label: "من أمثلة درس «بالرأي والرأي الآخر»",
      text: "التعاونُ أساسُ النجاحِ. التفكيرُ قبل الكلامِ يمنعُ الخصامَ.",
      note: "جمل واردة في أمثلة القاعدة.",
    },
    branches: [
      {
        id: "q11a",
        type: "wordPick",
        prompt: "اختاري في الجملة الثانية مصدر الفعل «فكّرَ».",
        options: options("التفكيرُ", "قبلَ", "يمنعُ", "الخصامَ"),
        correct: "التفكيرُ",
        maxPoints: 2,
        explanation:
          "«التفكير» مصدر الفعل «فكّرَ»، وهو يدل على الحدث من غير زمن.",
      },
      {
        id: "q11b",
        type: "structured",
        prompt: "أكملي بيانات «التفكير».",
        maxPoints: 2,
        fields: [
          {
            id: "verb",
            label: "الفعل الذي اشتق منه",
            options: options("فكّرَ", "فكرَ", "يفكّرُ"),
            correct: "فكّرَ",
            points: 1,
          },
          {
            id: "pattern",
            label: "وزنه",
            options: options("تفعيل", "إفعال", "تفعُّل"),
            correct: "تفعيل",
            points: 1,
          },
        ],
        explanation:
          "«التفكير» مصدر الفعل «فكّرَ» على وزن «تفعيل».",
      },
      {
        id: "q11c",
        type: "matching",
        prompt: "صِلي كل مصدر بالفعل الذي اشتق منه.",
        maxPoints: 2,
        rows: [
          {
            id: "ifal",
            label: "إكرامٌ",
            options: options("أكرمَ", "علّمَ", "تقدّمَ"),
            correct: "أكرمَ",
            points: 1,
          },
          {
            id: "tafil",
            label: "تعليمٌ",
            options: options("أكرمَ", "علّمَ", "تقدّمَ"),
            correct: "علّمَ",
            points: 0.5,
          },
          {
            id: "tafaul",
            label: "تقدُّمٌ",
            options: options("أكرمَ", "علّمَ", "تقدّمَ"),
            correct: "تقدّمَ",
            points: 0.5,
          },
        ],
        explanation:
          "مصدر «أكرمَ» هو «إكرام»، ومصدر «علّمَ» هو «تعليم»، ومصدر «تقدّمَ» هو «تقدُّم».",
      },
    ],
    sources: [
      source(
        "الوحدة الأولى: الطموح والأسماء",
        "بالرأي والرأي الآخر",
        "المصادر وأوزانها"
      ),
    ],
  },
  {
    id: "q12",
    context: {
      label: "مقتطف من تطبيق نحوي في درس «مخترعٌ من بلادي»",
      text: "«التقنياتُ وسائلُ مفيدةٌ للبشريةِ إذا ما أُحسنَ استعمالُها، والاستعمالُ المفيدُ مرتبطٌ بالضوابطِ الذاتيةِ، والإنسانُ قادرٌ بحكمتِهِ على تسخيرِها لنفعِهِ».",
      note: "النص وارد ضمن تطبيقات القاعدة في المستودع، وليس اقتباساً من متن القراءة.",
    },
    branches: [
      {
        id: "q12a",
        type: "wordPick",
        prompt: "اختاري من المقتطف اسماً يدل على حدث الاستعمال دون زمن.",
        options: options("التقنياتُ", "أُحسنَ", "استعمالُها", "الذاتيةِ"),
        correct: "استعمالُها",
        maxPoints: 2,
        explanation:
          "«الاستعمال» مصدر الفعل «استعملَ»، ويدل على الحدث مجرداً من الزمن.",
      },
      {
        id: "q12b",
        type: "select",
        prompt: "ما خبر المبتدأ «الإنسانُ» في المقتطف؟",
        options: options("قادرٌ", "بحكمتِهِ", "لنفعِهِ"),
        correct: "قادرٌ",
        maxPoints: 2,
        explanation:
          "«قادرٌ» خبر مرفوع للمبتدأ «الإنسانُ»، وشبه الجملة «بحكمته» تتمم المعنى.",
      },
      {
        id: "q12c",
        type: "matching",
        prompt: "صِلي كل كلمة من الجملة «الإنسانُ قادرٌ» بموقعها.",
        maxPoints: 2,
        rows: [
          {
            id: "subject",
            label: "الإنسانُ",
            options: options("مبتدأ", "خبر"),
            correct: "مبتدأ",
            points: 1,
          },
          {
            id: "predicate",
            label: "قادرٌ",
            options: options("مبتدأ", "خبر"),
            correct: "خبر",
            points: 1,
          },
        ],
        explanation:
          "«الإنسانُ» مبتدأ مرفوع، و«قادرٌ» خبر مرفوع يتمم معناه.",
      },
    ],
    sources: [
      source(
        "الوحدة الثانية: القيم والقراءة",
        "مخترعٌ من بلادي",
        "تمرين الجملة الاسمية في تطبيقات الدرس"
      ),
      source(
        "الوحدة الأولى: الطموح والأسماء",
        "بالرأي والرأي الآخر",
        "المصدر: اسم يدل على حدث مجرد من الزمن"
      ),
    ],
  },
  {
    id: "q13",
    context: {
      label: "جملة تدريبية مبنية على مثال القاعدة",
      text: "إتقانُ العاملِ عملَه يرفعُ جودةَ العملِ.",
      note: "صياغة تدريبية مستقلة، وليست اقتباساً من نص القراءة.",
    },
    branches: [
      {
        id: "q13a",
        type: "wordPick",
        prompt: "اختاري المصدر في الجملة.",
        options: options("إتقانُ", "العاملِ", "عملَه", "يرفعُ"),
        correct: "إتقانُ",
        maxPoints: 2,
        explanation:
          "«إتقان» مصدر الفعل «أتقنَ» على وزن «إفعال»، وهو أول الجملة الاسمية.",
      },
      {
        id: "q13b",
        type: "matching",
        prompt: "حددي علاقة الكلمتين بالمصدر «إتقان».",
        maxPoints: 2,
        rows: [
          {
            id: "agent",
            label: "العاملِ",
            options: options("فاعل للمصدر", "مفعول به للمصدر"),
            correct: "فاعل للمصدر",
            points: 1,
          },
          {
            id: "object",
            label: "عملَه",
            options: options("فاعل للمصدر", "مفعول به للمصدر"),
            correct: "مفعول به للمصدر",
            points: 1,
          },
        ],
        explanation:
          "يعمل المصدر عمل فعله؛ فـ«العامل» فاعل للمصدر، و«عمله» مفعول به له، كما يشرح درس المصادر.",
      },
      {
        id: "q13c",
        type: "choice",
        prompt: "ما نوع الجملة بحسب كلمتها الأولى؟",
        options: options("جملة اسمية", "جملة فعلية"),
        correct: "جملة اسمية",
        maxPoints: 2,
        explanation:
          "بدأت الجملة باسم هو المصدر «إتقانُ»، لذلك فهي جملة اسمية.",
      },
    ],
    sources: [
      source(
        "الوحدة الأولى: الطموح والأسماء",
        "بالرأي والرأي الآخر",
        "عمل المصدر: يرفع فاعلاً وينصب مفعولاً به"
      ),
    ],
  },
  {
    id: "q14",
    context: {
      label: "جمل تدريبية",
      text: "الطلابُ يكتبونَ ملخصاً عن العلمِ، ولن يهملوا مراجعةَ الأفكارِ، ولم يضيّعوا وقتَهم.",
      note: "جمل مستقلة للتطبيق على الصيغ الواردة في القاعدة.",
    },
    branches: [
      {
        id: "q14a",
        type: "matching",
        prompt: "صِلي كل فعل بحالته.",
        maxPoints: 2,
        rows: [
          {
            id: "indicative",
            label: "يكتبونَ",
            options: options("مرفوع", "منصوب", "مجزوم"),
            correct: "مرفوع",
            points: 1,
          },
          {
            id: "subjunctive",
            label: "يهملوا",
            options: options("مرفوع", "منصوب", "مجزوم"),
            correct: "منصوب",
            points: 0.5,
          },
          {
            id: "jussive",
            label: "يضيّعوا",
            options: options("مرفوع", "منصوب", "مجزوم"),
            correct: "مجزوم",
            points: 0.5,
          },
        ],
        explanation:
          "«يكتبون» مرفوع لأنه لم يسبقه ناصب ولا جازم، و«يهملوا» منصوب بـ«لن»، و«يضيّعوا» مجزوم بـ«لم».",
      },
      {
        id: "q14b",
        type: "structured",
        prompt: "أكملي إعراب «يكتبونَ».",
        maxPoints: 2,
        fields: [
          {
            id: "state",
            label: "حالته",
            options: options("مرفوع", "منصوب", "مجزوم"),
            correct: "مرفوع",
            points: 0.5,
          },
          {
            id: "sign",
            label: "علامته",
            options: options("ثبوت النون", "حذف النون", "السكون"),
            correct: "ثبوت النون",
            points: 1,
          },
          {
            id: "reason",
            label: "السبب",
            options: options(
              "من الأفعال الخمسة",
              "صحيح الآخر مفرد",
              "سبقته أداة نصب"
            ),
            correct: "من الأفعال الخمسة",
            points: 0.5,
          },
        ],
        explanation:
          "«يكتبون» فعل مضارع مرفوع بثبوت النون لأنه من الأفعال الخمسة، والواو ضمير متصل في محل رفع فاعل.",
      },
      {
        id: "q14c",
        type: "structured",
        prompt: "أكملي إعراب «يضيّعوا» في الجملة الأخيرة.",
        maxPoints: 2,
        fields: [
          {
            id: "state",
            label: "حالته",
            options: options("مجزوم", "مرفوع", "منصوب"),
            correct: "مجزوم",
            points: 0.5,
          },
          {
            id: "sign",
            label: "علامته",
            options: options("حذف النون", "ثبوت النون", "الفتحة الظاهرة"),
            correct: "حذف النون",
            points: 1,
          },
          {
            id: "operator",
            label: "العامل",
            options: options("لم", "لن", "كي"),
            correct: "لم",
            points: 0.5,
          },
        ],
        explanation:
          "«يضيّعوا» فعل مضارع مجزوم بـ«لم»، وعلامة جزمه حذف النون لأنه من الأفعال الخمسة.",
      },
    ],
    sources: [
      source(
        "الوحدة الثالثة: العلم سموّ ونجاح",
        "العلماء الصغار",
        "رفع المضارع بثبوت النون ونصبه وجزمه بحذفها في الأفعال الخمسة"
      ),
    ],
  },
  {
    id: "q15",
    context: {
      label: "جملة تدريبية مستقلة",
      text: "كتبَ الطالبُ تقريراً، ثم يراجعُه كي يتقنَ عرضَه.",
      note: "جملة من إعداد الاختبار وليست اقتباساً من الكتاب.",
    },
    branches: [
      {
        id: "q15a",
        type: "choice",
        prompt: "ما نوع الجملة بحسب أول كلمة فيها؟",
        options: options("جملة فعلية", "جملة اسمية"),
        correct: "جملة فعلية",
        maxPoints: 2,
        explanation:
          "بدأت الجملة بالفعل الماضي «كتبَ»، لذلك فهي جملة فعلية.",
      },
      {
        id: "q15b",
        type: "matching",
        prompt: "صِلي أجزاء «كتبَ الطالبُ تقريراً» بوظائفها.",
        maxPoints: 2,
        rows: [
          {
            id: "verb",
            label: "كتبَ",
            options: options("فعل", "فاعل", "مفعول به"),
            correct: "فعل",
            points: 0.5,
          },
          {
            id: "subject",
            label: "الطالبُ",
            options: options("فعل", "فاعل", "مفعول به"),
            correct: "فاعل",
            points: 0.75,
          },
          {
            id: "object",
            label: "تقريراً",
            options: options("فعل", "فاعل", "مفعول به"),
            correct: "مفعول به",
            points: 0.75,
          },
        ],
        explanation:
          "«كتبَ» فعل ماضٍ، و«الطالبُ» فاعل مرفوع، و«تقريراً» مفعول به منصوب.",
      },
      {
        id: "q15c",
        type: "structured",
        prompt: "أكملي إعراب «يتقنَ» في الجملة.",
        maxPoints: 2,
        fields: [
          {
            id: "kind",
            label: "نوعه",
            options: options("فعل مضارع", "فعل ماضٍ", "فعل أمر"),
            correct: "فعل مضارع",
            points: 0.5,
          },
          {
            id: "state",
            label: "حالته",
            options: options("منصوب", "مرفوع", "مجزوم"),
            correct: "منصوب",
            points: 0.5,
          },
          {
            id: "sign",
            label: "علامته",
            options: options("الفتحة الظاهرة", "الضمة الظاهرة", "السكون"),
            correct: "الفتحة الظاهرة",
            points: 0.5,
          },
          {
            id: "operator",
            label: "العامل",
            options: options("كي", "لم", "لا الناهية"),
            correct: "كي",
            points: 0.5,
          },
        ],
        explanation:
          "«يتقنَ» فعل مضارع منصوب بـ«كي»، وعلامة نصبه الفتحة الظاهرة على آخره.",
      },
    ],
    sources: [
      source(
        "الوحدة الأولى: الطموح والأسماء",
        "لغتي",
        "أركان الجملة الفعلية: الفعل والفاعل والمفعول به"
      ),
      source(
        "الوحدة الثالثة: العلم سموّ ونجاح",
        "العلماء الصغار",
        "إعراب الفعل المضارع: النصب"
      ),
    ],
  },
];

export type AnswerValue = string | string[] | Record<string, string>;
export type Answers = Record<string, AnswerValue | undefined>;

export type BranchResult = {
  score: number;
  maxPoints: number;
  answered: boolean;
  status: "correct" | "partial" | "wrong" | "unanswered";
};

const rounded = (value: number) => Math.round(value * 100) / 100;

export function evaluateBranch(
  branch: QuizBranch,
  answer: AnswerValue | undefined
): BranchResult {
  if (branch.type === "choice" || branch.type === "select" || branch.type === "wordPick") {
    const answered = typeof answer === "string" && answer.length > 0;
    const score = answered && answer === branch.correct ? branch.maxPoints : 0;
    return {
      score,
      maxPoints: branch.maxPoints,
      answered,
      status: !answered
        ? "unanswered"
        : score === branch.maxPoints
          ? "correct"
          : "wrong",
    };
  }

  if (branch.type === "structured" || branch.type === "matching") {
    const records = branch.type === "structured" ? branch.fields : branch.rows;
    const values = typeof answer === "object" && !Array.isArray(answer) ? answer : {};
    const answered = records.some((record) => Boolean(values[record.id]));
    const score = rounded(
      records.reduce(
        (sum, record) =>
          sum + (values[record.id] === record.correct ? record.points : 0),
        0
      )
    );
    return {
      score,
      maxPoints: branch.maxPoints,
      answered,
      status: !answered
        ? "unanswered"
        : score === branch.maxPoints
          ? "correct"
          : score > 0
            ? "partial"
            : "wrong",
    };
  }

  if (branch.type === "reorder") {
    const order = Array.isArray(answer) ? answer : [];
    const answered = order.length > 0;
    const correctPositions = order.reduce(
      (count, item, index) => count + (item === branch.correctOrder[index] ? 1 : 0),
      0
    );
    const score = answered
      ? rounded((correctPositions / branch.correctOrder.length) * branch.maxPoints)
      : 0;
    return {
      score,
      maxPoints: branch.maxPoints,
      answered,
      status: !answered
        ? "unanswered"
        : score === branch.maxPoints
          ? "correct"
          : score > 0
            ? "partial"
            : "wrong",
    };
  }

  return {
    score: 0,
    maxPoints: branch.maxPoints,
    answered: false,
    status: "unanswered",
  };
}

export function evaluateQuiz(answers: Answers) {
  const branches = questions.flatMap((question) => question.branches);
  const results = Object.fromEntries(
    branches.map((branch) => [branch.id, evaluateBranch(branch, answers[branch.id])])
  ) as Record<string, BranchResult>;
  const maxPoints = rounded(branches.reduce((sum, branch) => sum + branch.maxPoints, 0));
  const score = rounded(
    Object.values(results).reduce((sum, result) => sum + result.score, 0)
  );
  const correct = Object.values(results).filter((result) => result.status === "correct").length;
  const partial = Object.values(results).filter((result) => result.status === "partial").length;
  const wrong = Object.values(results).filter((result) => result.status === "wrong").length;
  const unanswered = Object.values(results).filter(
    (result) => result.status === "unanswered"
  ).length;

  return {
    results,
    score,
    maxPoints,
    percentage: maxPoints ? rounded((score / maxPoints) * 100) : 0,
    correct,
    partial,
    wrong,
    unanswered,
    totalBranches: branches.length,
  };
}

export function getAnswerLabel(
  branch: QuizBranch,
  answer: AnswerValue | undefined
): string {
  if (answer === undefined) return "غير مجابة";

  if (branch.type === "choice" || branch.type === "select" || branch.type === "wordPick") {
    return branch.options.find((option) => option.value === answer)?.label ?? "غير مجابة";
  }

  if (branch.type === "structured" || branch.type === "matching") {
    const records = branch.type === "structured" ? branch.fields : branch.rows;
    const values = typeof answer === "object" && !Array.isArray(answer) ? answer : {};
    return records
      .map((record) => {
        const value = values[record.id];
        const label = record.options.find((option) => option.value === value)?.label ?? "—";
        return `${record.label}: ${label}`;
      })
      .join("؛ ");
  }

  if (branch.type === "reorder") {
    const order = Array.isArray(answer) ? answer : [];
    return order
      .map((id) => branch.items.find((item) => item.id === id)?.label ?? "")
      .filter(Boolean)
      .join(" ← ");
  }

  return "غير مجابة";
}

export function getCorrectAnswerLabel(branch: QuizBranch): string {
  if (branch.type === "choice" || branch.type === "select" || branch.type === "wordPick") {
    return branch.options.find((option) => option.value === branch.correct)?.label ?? "";
  }

  if (branch.type === "structured" || branch.type === "matching") {
    const records = branch.type === "structured" ? branch.fields : branch.rows;
    return records
      .map((record) => {
        const label = record.options.find((option) => option.value === record.correct)?.label ?? "";
        return `${record.label}: ${label}`;
      })
      .join("؛ ");
  }

  if (branch.type === "reorder") {
    return branch.correctOrder
      .map((id) => branch.items.find((item) => item.id === id)?.label ?? "")
      .join(" ← ");
  }

  return "";
}

export function getRubric(branch: QuizBranch): string[] {
  if (branch.type === "structured" || branch.type === "matching") {
    const records = branch.type === "structured" ? branch.fields : branch.rows;
    return records.map((record) => `${record.label}: ${record.points} من الدرجة`);
  }

  if (branch.type === "reorder") {
    return [
      `الترتيب الكامل يمنح ${branch.maxPoints} من الدرجة، مع تصحيح جزئي بنسبة المواضع المرتبة بشكل صحيح.`,
    ];
  }

  return [`الاختيار الصحيح يمنح الدرجة كاملة (${branch.maxPoints} من الدرجتين).`];
}