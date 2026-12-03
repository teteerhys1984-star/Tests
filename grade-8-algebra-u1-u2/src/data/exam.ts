/**
 * اختبار الجبر – الصف الثامن
 * الوحدة الأولى: الأعداد العادية والعمليات عليها (الدروس 1–4، ص 5–23)
 * الوحدة الثانية: قوى الأعداد العادية (الدروس 1–5، ص 26–37)
 * لا يحتوي الاختبار على أي مادة من الوحدتين الثالثة أو الرابعة.
 */

export interface Ref {
  unit: string;
  lesson: string;
  pages: string;
  skill: string;
}

export type ItemKind = "mc" | "input" | "match" | "order";
export type Layout = "calc" | "compare" | "cards" | "match" | "workspace" | "word";

export interface Option {
  id: string;
  tex?: string;
  text?: string;
}

export interface Item {
  id: string;
  kind: ItemKind;
  points: number;
  /** Arabic instruction for this scored item */
  label?: string;
  /** mathematical prompt (LaTeX) */
  tex?: string;
  options?: Option[];
  correctOption?: string;
  accept?: string[];
  correctTex?: string;
  left?: { id: string; tex: string }[];
  right?: { id: string; tex: string }[];
  pairs?: Record<string, string>;
  sequence?: string[];
  order?: string[];
  placeholder?: string;
  solution: string;
  rule: string;
  common?: string;
}

export interface Subpart {
  id: string;
  letter: string;
  intro?: string;
  items: Item[];
}

export interface Question {
  id: number;
  layout: Layout;
  tag: string;
  stem?: string;
  subparts: Subpart[];
  ref: Ref;
}

export const EXAM_TITLE = "اختبار الجبر – الصف الثامن";

const U1: Ref = {
  unit: "الوحدة الأولى: الأعداد العادية والعمليات عليها",
  lesson: "الدرس الأول — الجمع والطرح",
  pages: "ص 5–7",
  skill: "جمع وطرح الكسور بمقامات مختلفة وبإشارات سالبة",
};

export const QUESTIONS: Question[] = [
  /* ------------------------------------------------------------------ 1 */
  {
    id: 1,
    layout: "compare",
    tag: "جمع وطرح الكسور",
    stem: "أكمل ما يلي بدقة، وانتبه إلى إشارة كل كسر.",
    ref: U1,
    subparts: [
      {
        id: "q1a",
        letter: "أ",
        intro: "اختر الناتج الصحيح للعبارة الآتية:",
        items: [
          {
            id: "q1a",
            kind: "mc",
            points: 2,
            tex: "\\left(-\\frac{1}{2}\\right)-\\left(+\\frac{3}{4}\\right)",
            correctOption: "b",
            options: [
              { id: "a", tex: "-\\frac{1}{4}" },
              { id: "b", tex: "-\\frac{5}{4}" },
              { id: "c", tex: "+\\frac{1}{4}" },
              { id: "d", tex: "\\frac{5}{4}" },
            ],
            solution:
              "نوحّد المقامين: $-\\frac{1}{2}=-\\frac{2}{4}$، ثم $-\\frac{2}{4}-\\frac{3}{4}=-\\frac{5}{4}$.",
            rule: "طرح عدد موجب من عدد سالب يُجري بطرح البسطين بعد توحيد المقامات، ويبقى الناتج سالبًا.",
            common: "تغيير إشارة البسط أو طرح المقامين.",
          },
        ],
      },
      {
        id: "q1b",
        letter: "ب",
        intro: "احسب الناتج:",
        items: [
          {
            id: "q1b",
            kind: "input",
            points: 3,
            tex: "\\frac{5}{6}-\\frac{3}{4}",
            accept: ["1/12"],
            correctTex: "\\frac{1}{12}",
            placeholder: "الناتج",
            solution:
              "$\\frac{5}{6}=\\frac{10}{12}$ و$\\frac{3}{4}=\\frac{9}{12}$، إذن $\\frac{10}{12}-\\frac{9}{12}=\\frac{1}{12}$.",
            rule: "المضاعف المشترك الأصغر للمقامين 6 و4 هو 12، فنحوّل الكسرين إليه ثم نطرح البسطين.",
            common: "طرح البسطين والمقامين مباشرة: $\\frac{5-3}{6-4}$ وهو خطأ.",
          },
        ],
      },
      {
        id: "q1c",
        letter: "ج",
        intro: "احسب الناتج مراعيًا الإشارات:",
        items: [
          {
            id: "q1c",
            kind: "input",
            points: 3,
            tex: "\\left(-\\frac{2}{3}\\right)+\\frac{1}{4}",
            accept: ["-5/12"],
            correctTex: "-\\frac{5}{12}",
            placeholder: "الناتج",
            solution:
              "$-\\frac{2}{3}=-\\frac{8}{12}$ و$\\frac{1}{4}=\\frac{3}{12}$، إذن $-\\frac{8}{12}+\\frac{3}{12}=-\\frac{5}{12}$.",
            rule: "جمع كسر سالب بكسر موجب: نوحّد المقامات ثم نجمع البسطين بمراعاة الإشارات.",
            common: "إهمال الإشارة السالبة فيكون الجواب $\\frac{5}{12}$.",
          },
        ],
      },
      {
        id: "q1d",
        letter: "د",
        intro: "لاحظ الناتج الآتي ثم اختر التعليل الصحيح:",
        items: [
          {
            id: "q1d",
            kind: "mc",
            points: 2,
            tex: "-\\frac{3}{7}-\\left(-\\frac{5}{7}\\right)=\\frac{2}{7}",
            correctOption: "a",
            options: [
              {
                id: "a",
                text: "لأن طرح عدد سالب يكافئ جمع مقلوبه الموجب، والمقامات متسوية فيُجمع البسطان.",
              },
              { id: "b", text: "لأن المضاعف المشترك للمقامين 7 هو 49." },
              { id: "c", text: "لأننا نطرح المقامين: 7 − 7 ثم نطرح البسطين." },
              { id: "d", text: "لأن 5/7 أكبر من 3/7 فيكون الناتج سالبًا." },
            ],
            solution:
              "$-\\frac{3}{7}-\\left(-\\frac{5}{7}\\right)=-\\frac{3}{7}+\\frac{5}{7}=\\frac{-3+5}{7}=\\frac{2}{7}$.",
            rule: "طرح عدد سالب يكافئ جمع مقلوبه الموجب؛ وعند تساوي المقامات يُجمع البسطان ويُترك المقام كما هو.",
            common: "طرح المقامين، أو نسيان تحويل الطرح إلى جمع.",
          },
        ],
      },
    ],
  },

  /* ------------------------------------------------------------------ 2 */
  {
    id: 2,
    layout: "match",
    tag: "الضرب والمقلوب",
    stem: "اضرب الكسور ببساطة، ثم صل كل عدد بمقلوبه.",
    ref: {
      unit: "الوحدة الأولى: الأعداد العادية والعمليات عليها",
      lesson: "الدرس الثاني — الضرب",
      pages: "ص 8–11",
      skill: "ضرب الكسور وتبسيطها، وتحديد مقلوب عدد غير صفري",
    },
    subparts: [
      {
        id: "q2a",
        letter: "أ",
        intro: "احسب الناتج:",
        items: [
          {
            id: "q2a",
            kind: "input",
            points: 2,
            tex: "\\frac{3}{4}\\times\\frac{8}{9}",
            accept: ["2/3"],
            correctTex: "\\frac{2}{3}",
            placeholder: "الناتج",
            solution:
              "$\\frac{3\\times8}{4\\times9}=\\frac{24}{36}=\\frac{2}{3}$ (قسمنا على 12).",
            rule: "في ضرب الكسور يُضرب البسط في البسط والمقام في المقام، ثم يُبسّط الناتج.",
            common: "ضرب البسط في المقام.",
          },
        ],
      },
      {
        id: "q2b",
        letter: "ب",
        intro: "احسب الناتج مراعيًا الإشارات:",
        items: [
          {
            id: "q2b",
            kind: "input",
            points: 2,
            tex: "\\left(-\\frac{5}{6}\\right)\\times\\left(-\\frac{3}{10}\\right)",
            accept: ["1/4"],
            correctTex: "\\frac{1}{4}",
            placeholder: "الناتج",
            solution:
              "$\\frac{(-5)\\times(-3)}{6\\times10}=\\frac{15}{60}=\\frac{1}{4}$.",
            rule: "سالب × سالب = موجب، ثم يُبسّط الكسر بالقاسم المشترك 15.",
            common: "نسيان أن ناتج السالب في السالب موجب فيكتب $-\\frac{1}{4}$.",
          },
        ],
      },
      {
        id: "q2c",
        letter: "ج",
        intro: "صِل كل عدد في العمود الأول بمقلوبه في العمود الثاني (اضغط على العدد ثم على مقلوبه):",
        items: [
          {
            id: "q2c",
            kind: "match",
            points: 4,
            left: [
              { id: "m1", tex: "\\frac{2}{5}" },
              { id: "m2", tex: "3" },
              { id: "m3", tex: "-\\frac{4}{7}" },
              { id: "m4", tex: "\\frac{1}{6}" },
            ],
            right: [
              { id: "r1", tex: "6" },
              { id: "r2", tex: "\\frac{5}{2}" },
              { id: "r3", tex: "\\frac{1}{3}" },
              { id: "r4", tex: "-\\frac{7}{4}" },
            ],
            pairs: { m1: "r2", m2: "r3", m3: "r4", m4: "r1" },
            solution:
              "$\\frac{2}{5}\\times\\frac{5}{2}=1$، $3\\times\\frac{1}{3}=1$، $-\\frac{4}{7}\\times-\\frac{7}{4}=1$، $\\frac{1}{6}\\times6=1$.",
            rule: "مقلوب عدد غير صفري هو العدد الذي حاصل ضربهما فيه 1؛ ومقلوب $\\frac{a}{b}$ هو $\\frac{b}{a}$ مع بقاء الإشارة.",
            common: "قلب المقام فقط، أو تغيير إشارة الكسر.",
          },
        ],
      },
      {
        id: "q2d",
        letter: "د",
        intro: "اختر مقلوب العدد الآتي:",
        items: [
          {
            id: "q2d",
            kind: "mc",
            points: 2,
            tex: "-\\frac{2}{3}",
            correctOption: "b",
            options: [
              { id: "a", tex: "\\frac{3}{2}" },
              { id: "b", tex: "-\\frac{3}{2}" },
              { id: "c", tex: "\\frac{2}{3}" },
              { id: "d", tex: "-\\frac{2}{3}" },
            ],
            solution:
              "$-\\frac{2}{3}\\times-\\frac{3}{2}=\\frac{6}{6}=1$، إذن المقلوب هو $-\\frac{3}{2}$.",
            rule: "المقلوب يقلب البسط والمقام فقط، والإشارة تبقى كما هي لأن $(-a)\\times(-\\frac{1}{a})=1$.",
            common: "قلب الإشارة مع القلب فيكتب $\\frac{3}{2}$.",
          },
        ],
      },
    ],
  },

  /* ------------------------------------------------------------------ 3 */
  {
    id: 3,
    layout: "workspace",
    tag: "القسمة وأولوية العمليات",
    stem: "حوّل القسمة إلى ضرب في المقلوب، ثم أتمم خطوات العبارة المركبة.",
    ref: {
      unit: "الوحدة الأولى: الأعداد العادية والعمليات عليها",
      lesson: "الدرس الثالث — القسمة",
      pages: "ص 12–16",
      skill: "القسمة على كسر كضرب في المقلوب، وأولوية العمليات",
    },
    subparts: [
      {
        id: "q3a",
        letter: "أ",
        intro: "احسب الناتج:",
        items: [
          {
            id: "q3a",
            kind: "input",
            points: 3,
            tex: "\\frac{3}{5}\\div\\frac{9}{10}",
            accept: ["2/3"],
            correctTex: "\\frac{2}{3}",
            placeholder: "الناتج",
            solution:
              "$\\frac{3}{5}\\div\\frac{9}{10}=\\frac{3}{5}\\times\\frac{10}{9}=\\frac{30}{45}=\\frac{2}{3}$.",
            rule: "القسمة على كسر تكافئ الضرب في مقلوبه (مقلوب $\\frac{9}{10}$ هو $\\frac{10}{9}$).",
            common: "قسمة البسطين والمقامين: $\\frac{3}{5}\\times\\frac{9}{10}$ بدل قلب المقلوب.",
          },
        ],
      },
      {
        id: "q3b",
        letter: "ب",
        intro: "احسب الناتج مراعيًا الإشارة:",
        items: [
          {
            id: "q3b",
            kind: "input",
            points: 3,
            tex: "-\\frac{4}{7}\\div\\frac{2}{21}",
            accept: ["-6"],
            correctTex: "-6",
            placeholder: "الناتج",
            solution:
              "$-\\frac{4}{7}\\times\\frac{21}{2}=-\\frac{84}{14}=-6$.",
            rule: "سالب ÷ موجب = سالب، ثم يُبسّط الناتج إلى عدد صحيح.",
            common: "نسيان الإشارة السالبة فيكتب $6$.",
          },
        ],
      },
      {
        id: "q3c",
        letter: "ج",
        intro: "عبّر عن خطوات الحل بالترتيب:",
        items: [
          {
            id: "q3c1",
            kind: "input",
            points: 2,
            label: "الخطوة الأولى: احسب ما بين القوسين",
            tex: "\\frac{2}{3}+\\frac{1}{6}",
            accept: ["5/6"],
            correctTex: "\\frac{5}{6}",
            placeholder: "الناتج",
            solution: "$\\frac{2}{3}+\\frac{1}{6}=\\frac{4}{6}+\\frac{1}{6}=\\frac{5}{6}$.",
            rule: "يُطبَّق ما بين القوسين أولًا، بعد توحيد المقامين.",
            common: "جمع المقامين: $\\frac{3}{9}$.",
          },
          {
            id: "q3c2",
            kind: "input",
            points: 2,
            label: "الخطوة النهائية: أتمم العبارة كاملة",
            tex: "\\frac{3}{4}-\\frac{1}{2}\\times\\left(\\frac{2}{3}+\\frac{1}{6}\\right)",
            accept: ["1/3"],
            correctTex: "\\frac{1}{3}",
            placeholder: "الناتج",
            solution:
              "$\\frac{3}{4}-\\frac{1}{2}\\times\\frac{5}{6}=\\frac{3}{4}-\\frac{5}{12}=\\frac{9}{12}-\\frac{5}{12}=\\frac{4}{12}=\\frac{1}{3}$.",
            rule: "ترتيب العمليات: الأقواس ثم الضرب ثم الجمع/الطرح من اليسار إلى اليمين؛ لذلك يُعدَّل الكسر $\\frac{1}{2}\\times\\frac{5}{6}$ قبل طرحه.",
            common: "الطرح قبل الضرب فيكون الناتج $-\\frac{1}{12}$ تقريبًا حسب خطأ آخر.",
          },
        ],
      },
    ],
  },

  /* ------------------------------------------------------------------ 4 */
  {
    id: 4,
    layout: "word",
    tag: "تطبيق متكامل",
    stem: "قرأت سارة كتابًا فيه 240 صفحة. قرأت $\\frac{2}{5}$ من الكتاب في اليوم الأول، ثم قرأت $\\frac{3}{8}$ من الكتاب في اليوم الثاني.",
    ref: {
      unit: "الوحدة الأولى: الأعداد العادية والعمليات عليها",
      lesson: "الدرس الرابع — تمارين الوحدة",
      pages: "ص 17–23",
      skill: "تطبيق متكامل: جمع وطرح الكسور مع أجزاء من عدد",
    },
    subparts: [
      {
        id: "q4a",
        letter: "أ",
        intro: "ما الجزء المتبقّي من الكتاب بعد اليومين؟",
        items: [
          {
            id: "q4a",
            kind: "input",
            points: 4,
            label: "أكتب الكسر المتبقي",
            accept: ["9/40"],
            correctTex: "\\frac{9}{40}",
            placeholder: "الكسر",
            solution:
              "$1-\\frac{2}{5}-\\frac{3}{8}=\\frac{3}{5}-\\frac{3}{8}=\\frac{24}{40}-\\frac{15}{40}=\\frac{9}{40}$.",
            rule: "مجموع الأجزاء المقرؤة والمتبقية يساوي الوحدة 1، وتوحيد المقامين بمضاعف مشترك 40.",
            common: "طرح الكسرين دون توحيد المقامات.",
          },
        ],
      },
      {
        id: "q4b",
        letter: "ب",
        intro: "كم صفحة بقيت لم تُقرأ؟",
        items: [
          {
            id: "q4b",
            kind: "input",
            points: 3,
            label: "أدخل عدد الصفحات",
            accept: ["54"],
            correctTex: "54",
            placeholder: "عدد الصفحات",
            solution: "$240\\times\\frac{9}{40}=\\frac{240\\times9}{40}=6\\times9=54$ صفحة.",
            rule: "لإيجاد جزء من عدد نضرب الكسر في العدد بعد تبسيط القسمة.",
            common: "طرح $\\frac{9}{40}$ من 240 بالطرح المباشر بدل ضربه في العدد.",
          },
        ],
      },
      {
        id: "q4c",
        letter: "ج",
        intro: "كم صفحة قرأت في اليوم الأول أكثر مما قرأت في اليوم الثاني؟",
        items: [
          {
            id: "q4c",
            kind: "input",
            points: 3,
            label: "أدخل الفرق في عدد الصفحات",
            accept: ["6"],
            correctTex: "6",
            placeholder: "الفرق",
            solution:
              "اليوم الأول: $240\\times\\frac{2}{5}=96$ صفحة، اليوم الثاني: $240\\times\\frac{3}{8}=90$ صفحة، والفرق $96-90=6$ صفحات.",
            rule: "نُحوِّل كل كسر إلى عدد من الصفحات بالضرب في 240 ثم نطرح العددين.",
            common: "طرح الكسرين مباشرة: $\\frac{2}{5}-\\frac{3}{8}=\\frac{1}{40}$ ثم ضرب 240 يعطي 6 — تتطابق النتيجة هنا في هذه الحالة فقط، والطريقة الصحيحة المطلوبة هي تحويل كل كسر إلى عدد ثم طرح العددين.",
          },
        ],
      },
    ],
  },

  /* ------------------------------------------------------------------ 5 */
  {
    id: 5,
    layout: "cards",
    tag: "قوى العشرة",
    stem: "انتقل بين قوى العشرة والكتابة العشرية والشكل القياسي.",
    ref: {
      unit: "الوحدة الثانية: قوى الأعداد العادية",
      lesson: "الدرس الأول — قوى العشرة",
      pages: "ص 26–28",
      skill: "القوة الموجبة والسالبة والصفرية لـ10، والشكل القياسي",
    },
    subparts: [
      {
        id: "q5a",
        letter: "أ",
        intro: "اكتب القوة الآتية كعدد عادي:",
        items: [
          {
            id: "q5a",
            kind: "input",
            points: 2,
            tex: "10^{4}",
            accept: ["10000"],
            correctTex: "10000",
            placeholder: "العدد",
            solution: "$10^{4}=10\\times10\\times10\\times10=10000$.",
            rule: "الأس الموجب للعدد 10 يساوي 1 متبوعة بعدد الأصفار المساوي للأس.",
            common: "كتابة 1000 (عدد الأصفار ناقص واحد).",
          },
        ],
      },
      {
        id: "q5b",
        letter: "ب",
        intro: "اكتب القوة الآتية كعدد عشري:",
        items: [
          {
            id: "q5b",
            kind: "input",
            points: 2,
            tex: "10^{-3}",
            accept: ["0.001", "1/1000"],
            correctTex: "0.001",
            placeholder: "العدد العشري",
            solution: "$10^{-3}=\\frac{1}{10^{3}}=\\frac{1}{1000}=0.001$.",
            rule: "الأس السالب لا يعني عددًا سالبًا بل مقلوب القوة الموجبة.",
            common: "كتابة $-1000$ أو $-0.001$.",
          },
        ],
      },
      {
        id: "q5c",
        letter: "ج",
        intro: "اكتب العدد الآتي بالشكل القياسي $a\\times10^{n}$:",
        items: [
          {
            id: "q5c1",
            kind: "input",
            points: 2,
            tex: "456000",
            label: "العدد الفعلي $a$ (كسر عشري)",
            accept: ["4.56"],
            correctTex: "4.56",
            placeholder: "a",
            solution: "نضع الفاصلة بعد الرقم الأول غير الصفر: $4.56$.",
            rule: "في الشكل القياسي $1\\le a<10$.",
            common: "كتابة $45.6$ أو $0.456$.",
          },
          {
            id: "q5c2",
            kind: "input",
            points: 1,
            tex: "456000",
            label: "الأس $n$ في قوة العشرة",
            accept: ["5"],
            correctTex: "5",
            placeholder: "n",
            solution: "تحركت الفاصلة 5 منزلبات إلى اليسار، إذن $456000=4.56\\times10^{5}$.",
            rule: "عدد الأماكن التي تتحرك الفاصلة يساوي الأس، ويكون موجبًا عند الانتقال من صغير إلى كبير.",
            common: "كتابة $10^{6}$ أو $10^{4}$.",
          },
        ],
      },
      {
        id: "q5d",
        letter: "د",
        intro: "اختر التمثيل الصحيح للعدد بالشكل القياسي:",
        items: [
          {
            id: "q5d",
            kind: "mc",
            points: 3,
            tex: "0.000052",
            correctOption: "b",
            options: [
              { id: "a", tex: "5.2\\times10^{5}" },
              { id: "b", tex: "5.2\\times10^{-5}" },
              { id: "c", tex: "0.52\\times10^{-5}" },
              { id: "d", tex: "5.2\\times10^{-6}" },
            ],
            solution:
              "$0.000052=5.2\\times10^{-5}$ لأن الفاصلة تتحرك 5 منزلبات إلى اليمين.",
            rule: "عند تحويل عدد عشري صغير إلى شكل قياسي يكون الأس سالبًا ويساوي عدد الأماكن التي تتحرك الفاصلة.",
            common: "الخلط بين عدد الأماكن وعدد الأصفار، أو كتابة $0.52\\times10^{-5}$ الذي لا يساوي العدد نفسه.",
          },
        ],
      },
    ],
  },

  /* ------------------------------------------------------------------ 6 */
  {
    id: 6,
    layout: "calc",
    tag: "قوانين قوى العشرة",
    stem: "طبّق قوانين الضرب والقسمة والقوة على قوة، ثم رتّب القيم تصاعديًا.",
    ref: {
      unit: "الوحدة الثانية: قوى الأعداد العادية",
      lesson: "الدرس الثاني — قوانين قوى العشرة",
      pages: "ص 29–31",
      skill: "قانون الضرب والقسمة للأسس المتساوية وقانون القوة على القوة",
    },
    subparts: [
      {
        id: "q6a",
        letter: "أ",
        intro: "احسب الناتج كقوة من 10:",
        items: [
          {
            id: "q6a",
            kind: "input",
            points: 2,
            tex: "10^{3}\\times10^{4}",
            accept: ["10^7", "10000000"],
            correctTex: "10^{7}",
            placeholder: "10^…",
            solution: "$10^{3}\\times10^{4}=10^{3+4}=10^{7}$.",
            rule: "في ضرب قوتين للعدد نفسه نجمع الأسّين: $10^{a}\\times10^{b}=10^{a+b}$.",
            common: "ضرب الأسّين: $10^{12}$.",
          },
        ],
      },
      {
        id: "q6b",
        letter: "ب",
        intro: "احسب الناتج كقوة من 10:",
        items: [
          {
            id: "q6b",
            kind: "input",
            points: 2,
            tex: "10^{8}\\div10^{5}",
            accept: ["10^3", "1000"],
            correctTex: "10^{3}",
            placeholder: "10^…",
            solution: "$10^{8}\\div10^{5}=10^{8-5}=10^{3}$.",
            rule: "في قسمة قوتين للعدد نفسه نطرح الأسّين: $10^{a}\\div10^{b}=10^{a-b}$.",
            common: "قسمة الأسّين: $10^{40/5}$ — وهي قاعدة غير موجودة.",
          },
        ],
      },
      {
        id: "q6c",
        letter: "ج",
        intro: "احسب الناتج كقوة من 10:",
        items: [
          {
            id: "q6c",
            kind: "input",
            points: 2,
            tex: "\\left(10^{2}\\right)^{3}",
            accept: ["10^6", "1000000"],
            correctTex: "10^{6}",
            placeholder: "10^…",
            solution: "$\\left(10^{2}\\right)^3=10^{2\\times3}=10^{6}$.",
            rule: "قوة من قوة: نضرب الأسّين $\\left(10^{a}\\right)^{b}=10^{a\\times b}$.",
            common: "جمع الأسّين فيحصل $10^{5}$.",
          },
        ],
      },
      {
        id: "q6d",
        letter: "د",
        intro: "رتّب القيم الآتية تصاعديًا (اضغط عليها بالترتيب من الأصغر إلى الأكبر):",
        items: [
          {
            id: "q6d",
            kind: "order",
            points: 4,
            order: ["o1", "o2", "o3", "o4"],
            sequence: ["o4", "o2", "o3", "o1"],
            options: [
              { id: "o1", tex: "10^{3}" },
              { id: "o2", tex: "10^{-1}" },
              { id: "o3", tex: "10^{0}" },
              { id: "o4", tex: "10^{-2}" },
            ],
            solution:
              "$10^{-2}=0.01$، $10^{-1}=0.1$، $10^{0}=1$، $10^{3}=1000$، إذن $10^{-2}<10^{-1}<10^{0}<10^{3}$.",
            rule: "الأس السالب يدل على عدد أصغر من 1 لا على عدد سالب؛ وكلما زاد الأس الموجب زادت قيمة القوة.",
            common: "اعتبار $10^{-2}$ عددًا سالبًا فيوضع أولًا في الترتيب التنازلي خطأً.",
          },
        ],
      },
    ],
  },

  /* ------------------------------------------------------------------ 7 */
  {
    id: 7,
    layout: "compare",
    tag: "قوى الأعداد النسبية",
    stem: "ارفع الكسور والأعداد السالبة إلى أس صحيح، وصحّح خطأ الطالب.",
    ref: {
      unit: "الوحدة الثانية: قوى الأعداد العادية",
      lesson: "الدرس الثالث — الأُسس الصحيحة للأعداد النسبية",
      pages: "ص 32–34",
      skill: "قوى القاعدة السالبة والكسرية والأس السالب",
    },
    subparts: [
      {
        id: "q7a",
        letter: "أ",
        intro: "احسب الناتج:",
        items: [
          {
            id: "q7a",
            kind: "input",
            points: 2,
            tex: "\\left(\\frac{2}{3}\\right)^{3}",
            accept: ["8/27"],
            correctTex: "\\frac{8}{27}",
            placeholder: "الناتج",
            solution: "$\\left(\\frac{2}{3}\\right)^{3}=\\frac{2^{3}}{3^{3}}=\\frac{8}{27}$.",
            rule: "قوة كسر: نرفع البسط والمقام إلى الأس نفسه.",
            common: "الضرب في 3: $\\frac{6}{9}$.",
          },
        ],
      },
      {
        id: "q7b",
        letter: "ب",
        intro: "احسب الناتج:",
        items: [
          {
            id: "q7b",
            kind: "input",
            points: 2,
            tex: "\\left(-\\frac{3}{4}\\right)^{2}",
            accept: ["9/16"],
            correctTex: "\\frac{9}{16}",
            placeholder: "الناتج",
            solution: "$\\left(-\\frac{3}{4}\\right)^{2}=\\frac{(-3)^{2}}{4^{2}}=\\frac{9}{16}$.",
            rule: "الأس الزوجي يجعل الناتج موجبًا مهما كانت إشارة القاعدة.",
            common: "كتابة $-\\frac{9}{16}$.",
          },
        ],
      },
      {
        id: "q7c",
        letter: "ج",
        intro: "احسب الناتج:",
        items: [
          {
            id: "q7c",
            kind: "input",
            points: 3,
            tex: "\\left(-\\frac{2}{5}\\right)^{-2}",
            accept: ["25/4"],
            correctTex: "\\frac{25}{4}",
            placeholder: "الناتج",
            solution:
              "$\\left(-\\frac{2}{5}\\right)^{-2}=\\left(-\\frac{5}{2}\\right)^{2}=\\frac{25}{4}$.",
            rule: "الأس السالب يعني مقلوب القاعدة، ثم نرفع المقلوب إلى الأس الموجب: $\\left(\\frac{a}{b}\\right)^{-n}=\\left(\\frac{b}{a}\\right)^{n}$.",
            common: "الخلط بين الأس السالب والنتيجة السالبة فيكتب $-\\frac{25}{4}$ أو $-\\frac{4}{25}$.",
          },
        ],
      },
      {
        id: "q7d",
        letter: "د",
        intro: "كتب طالب العبارة الآتية على اللوح:",
        items: [
          {
            id: "q7d1",
            kind: "input",
            points: 2,
            label: "ما القيمة الصحيحة للعبارة؟",
            tex: "\\left(-\\frac{2}{3}\\right)^{3}",
            accept: ["-8/27"],
            correctTex: "-\\frac{8}{27}",
            placeholder: "الناتج الصحيح",
            solution: "$\\left(-\\frac{2}{3}\\right)^{3}=\\frac{(-2)^{3}}{3^{3}}=-\\frac{8}{27}$.",
            rule: "الأس الفردي يُبقي إشارة القاعدة، والأس الزوجي يجعل الناتج موجبًا.",
            common: "كتابة $\\frac{8}{27}$ بإهمال الإشارة.",
          },
          {
            id: "q7d2",
            kind: "mc",
            points: 1,
            label: "ما الخطأ الذي ارتكبه الطالب (كانت إجابته $\\frac{8}{27}$)؟",
            correctOption: "a",
            options: [
              { id: "a", text: "أهمل إشارة السالب مع أن الأس فردي." },
              { id: "b", text: "استخدم قاعدة الأس السالب مع أس موجب." },
              { id: "c", text: "قسم البسط على المقام." },
              { id: "d", text: "ضرب الناتج في 3 بدل رفعه للأس الثالث." },
            ],
            solution: "الأس 3 فردي، فيبقى الناتج سالبًا: $-\\frac{8}{27}$.",
            rule: "الأس الفردي تحفظ الإشارة، والأس الزوجي يُسقطها.",
            common: "اعتبار أن الأس الفردي لا يغيّر الإشارة.",
          },
        ],
      },
    ],
  },

  /* ------------------------------------------------------------------ 8 */
  {
    id: 8,
    layout: "cards",
    tag: "الجذور التربيعية",
    stem: "احسب الجذور وبسّطها، ثم اختر العبارة الصحيحة.",
    ref: {
      unit: "الوحدة الثانية: قوى الأعداد العادية",
      lesson: "الدرس الرابع — الجذور التربيعية",
      pages: "ص 35–37",
      skill: "الأعداد التامة والغير تامة، وتبسيط الجذر، وصحة العبارات",
    },
    subparts: [
      {
        id: "q8a",
        letter: "أ",
        intro: "احسب الجذر:",
        items: [
          {
            id: "q8a",
            kind: "input",
            points: 2,
            tex: "\\sqrt{144}",
            accept: ["12"],
            correctTex: "12",
            placeholder: "الناتج",
            solution: "$12\\times12=144$ إذن $\\sqrt{144}=12$.",
            rule: "الجذر التربيعي للعدد التام الكامل عدد موجب حاصل ضربه في نفسه يساوي العدد.",
            common: "كتابة $\\pm12$.",
          },
        ],
      },
      {
        id: "q8b",
        letter: "ب",
        intro: "احسب الجذر:",
        items: [
          {
            id: "q8b",
            kind: "input",
            points: 3,
            tex: "\\sqrt{\\frac{49}{64}}",
            accept: ["7/8"],
            correctTex: "\\frac{7}{8}",
            placeholder: "الناتج",
            solution: "$\\sqrt{\\frac{49}{64}}=\\frac{\\sqrt{49}}{\\sqrt{64}}=\\frac{7}{8}$.",
            rule: "جذر الكسر = جذر البسط ÷ جذر المقام.",
            common: "حساب $\\frac{49}{64}=0.765$ ثم الجذر — وهو طريق غير مطلوب.",
          },
        ],
      },
      {
        id: "q8c",
        letter: "ج",
        intro: "بسّط الجذر الآتي إلى الشكل: عدد × جذر:",
        items: [
          {
            id: "q8c1",
            kind: "input",
            points: 2,
            tex: "\\sqrt{72}",
            label: "العدد خارج الجذر $c$",
            accept: ["6"],
            correctTex: "6",
            placeholder: "c",
            solution: "$72=36\\times2$ إذن $\\sqrt{72}=6\\sqrt{2}$.",
            rule: "$\\sqrt{a\\times b}=\\sqrt{a}\\times\\sqrt{b}$ ونُخرج أكبر عدد تام كامل من تحت الجذر.",
            common: "تجزئة $72=9\\times8$ فتبقى $3\\sqrt{8}$ دون تبسيط كامل.",
          },
          {
            id: "q8c2",
            kind: "input",
            points: 1,
            tex: "c\\sqrt{r}",
            label: "العدد $r$ تحت الجذر",
            accept: ["2"],
            correctTex: "2",
            placeholder: "r",
            solution: "بعد إخراج 36 يبقى $r=2$ لأن $\\sqrt{72}=6\\sqrt{2}$.",
            rule: "العدد تحت الجذر يجب أن لا يحتوي على عامل تام كامل.",
            common: "كتابة $r=72$ أو $r=8$.",
          },
        ],
      },
      {
        id: "q8d",
        letter: "د",
        intro: "اختر العبارة الصحيحة:",
        items: [
          {
            id: "q8d",
            kind: "mc",
            points: 2,
            correctOption: "c",
            options: [
              { id: "a", tex: "\\sqrt{25}=\\pm5" },
              { id: "b", tex: "\\sqrt{-9}=3" },
              { id: "c", tex: "\\sqrt{\\frac{16}{9}}=\\frac{4}{3}" },
              { id: "d", tex: "\\sqrt{-4}=2" },
            ],
            solution:
              "$\\sqrt{\\frac{16}{9}}=\\frac{\\sqrt{16}}{\\sqrt{9}}=\\frac{4}{3}$؛ أما $\\sqrt{-9}$ و$\\sqrt{-4}$ فلا وجود لهما في مجموعة الأعداد الحقيقية، و$\\sqrt{25}=5$ فقط.",
            rule: "الجذر التربيعي الموجب للعدد الموجب عدد موجب واحد؛ ولا يوجد جذر تربيعي حقيقي لعدد سالب.",
            common: "كتابة $\\sqrt{25}=\\pm5$ أو إيجاد جذر لعدد سالب.",
          },
        ],
      },
    ],
  },

  /* ------------------------------------------------------------------ 9 */
  {
    id: 9,
    layout: "workspace",
    tag: "تعبير مركب من الوحدة الثانية",
    stem: "أتمم الحل خطوة بخطوة ثم رتّب القيم تصاعديًا.",
    ref: {
      unit: "الوحدة الثانية: قوى الأعداد العادية",
      lesson: "الدروس 1–4 (متكامل)",
      pages: "ص 26–37",
      skill: "تعبير مركب يجمع الأسس والكسور والجذور مع أولوية العمليات",
    },
    subparts: [
      {
        id: "q9a",
        letter: "أ",
        intro: "عبّر عن خطوات حساب العبارة الآتية:",
        items: [
          {
            id: "q9a1",
            kind: "input",
            points: 2,
            label: "الخطوة 1: احسب القوة والجذر ثم اضربهما",
            tex: "2^{4}\\times\\sqrt{9}",
            accept: ["48"],
            correctTex: "48",
            placeholder: "الناتج",
            solution: "$2^{4}=16$ و$\\sqrt{9}=3$ إذن $16\\times3=48$.",
            rule: "تُحسب الأُسس والجذور قبل الضرب.",
            common: "حساب $2^{4}=8$ (الضرب في 2 بدل الرفع للأس).",
          },
          {
            id: "q9a2",
            kind: "input",
            points: 1,
            label: "الخطوة 2: احسب القسمة",
            tex: "10^{2}\\div10",
            accept: ["10"],
            correctTex: "10",
            placeholder: "الناتج",
            solution: "$10^{2}\\div10=100\\div10=10$.",
            rule: "القسمة قبل الطرح.",
            common: "طرح $10^{2}-10=90$ في الخطوة الثانية.",
          },
          {
            id: "q9a3",
            kind: "input",
            points: 1,
            label: "الخطوة 3: أتمم العبارة",
            tex: "2^{4}\\times\\sqrt{9}-10^{2}\\div10",
            accept: ["38"],
            correctTex: "38",
            placeholder: "الناتج",
            solution: "$48-10=38$.",
            rule: "الجمع والطرح أخيرًا من اليسار إلى اليمين.",
            common: "الجمع قبل الطرح أو نسيان خطوة واحدة.",
          },
        ],
      },
      {
        id: "q9b",
        letter: "ب",
        intro: "احسب الناتج:",
        items: [
          {
            id: "q9b",
            kind: "input",
            points: 2,
            tex: "\\left(\\frac{2}{3}\\right)^{-2}\\div\\sqrt{\\frac{16}{25}}",
            accept: ["45/16"],
            correctTex: "\\frac{45}{16}",
            placeholder: "الناتج",
            solution:
              "$\\left(\\frac{2}{3}\\right)^{-2}=\\left(\\frac{3}{2}\\right)^{2}=\\frac{9}{4}$، و$\\sqrt{\\frac{16}{25}}=\\frac{4}{5}$، إذن $\\frac{9}{4}\\div\\frac{4}{5}=\\frac{9}{4}\\times\\frac{5}{4}=\\frac{45}{16}$.",
            rule: "الأس السالب يقلب الكسر أولًا، ثم القسمة تتحول إلى ضرب في المقلوب.",
            common: "تطبيق قلب الكسر على الجذر بدل المقلوب في القسمة.",
          },
        ],
      },
      {
        id: "q9c",
        letter: "ج",
        intro: "رتّب القيم الآتية تصاعديًا (اضغط عليها بالترتيب من الأصغر إلى الأكبر):",
        items: [
          {
            id: "q9c",
            kind: "order",
            points: 4,
            order: ["u1", "u2", "u3", "u4"],
            sequence: ["u2", "u1", "u4", "u3"],
            options: [
              { id: "u1", tex: "10^{0}" },
              { id: "u2", tex: "(-2)^{3}" },
              { id: "u3", tex: "\\sqrt{25}" },
              { id: "u4", tex: "\\left(\\frac{1}{2}\\right)^{-1}" },
            ],
            solution:
              "$(-2)^{3}=-8$، $10^{0}=1$، $\\left(\\frac{1}{2}\\right)^{-1}=2$، $\\sqrt{25}=5$، إذن $-8<1<2<5$.",
            rule: "نحوّل كل قيمة إلى عدد مقارن قبل الترتيب، مع مراعاة أن الأس السالب يعطي مقلوب القاعدة.",
            common: "اعتبار $\\left(\\frac{1}{2}\\right)^{-1}=\\frac{1}{2}$ أو $(-2)^{3}=8$.",
          },
        ],
      },
    ],
  },

  /* ------------------------------------------------------------------ 10 */
  {
    id: 10,
    layout: "word",
    tag: "تحدٍّ شامل بين الوحدتين",
    stem: "في مكتبة المدرسة 1200 كتاب. أُعير في الأسبوع الأول $\\frac{1}{4}$ من الكتب، ثم أُعير في الأسبوع الثاني $\\frac{1}{3}$ من الكتب المتبقية بعد الأسبوع الأول.",
    ref: {
      unit: "الوحدتان 1 و2 (متكامل)",
      lesson: "تمارين الوحدتين: تمارين الوحدة الأولى مع قوى العشرة",
      pages: "ص 17–23 و26–31",
      skill: "أجزاء من عدد + الباقي + الشكل القياسي للعدد 600",
    },
    subparts: [
      {
        id: "q10a",
        letter: "أ",
        intro: "كم كتابًا أُعير في الأسبوع الأول؟",
        items: [
          {
            id: "q10a",
            kind: "input",
            points: 3,
            label: "أدخل عدد الكتب",
            accept: ["300"],
            correctTex: "300",
            placeholder: "عدد الكتب",
            solution: "$1200\\times\\frac{1}{4}=300$ كتاب.",
            rule: "الجزء من العدد = الكسر × العدد.",
            common: "طرح $\\frac{1}{4}$ من 1200 بالقسمة على 4 ثم نسيان المضروب في العدد.",
          },
        ],
      },
      {
        id: "q10b",
        letter: "ب",
        intro: "كم كتابًا بقي بعد الأسبوع الأول؟",
        items: [
          {
            id: "q10b",
            kind: "input",
            points: 2,
            label: "أدخل عدد الكتب المتبقية",
            accept: ["900"],
            correctTex: "900",
            placeholder: "عدد الكتب",
            solution: "$1200-300=900$ كتاب.",
            rule: "الباقي = الكلي − المعطى.",
            common: "استخدام 1200 في حساب الأسبوع الثاني بدل الباقي.",
          },
        ],
      },
      {
        id: "q10c",
        letter: "ج",
        intro: "كم كتابًا أُعير في الأسبوع الثاني؟",
        items: [
          {
            id: "q10c",
            kind: "input",
            points: 3,
            label: "أدخل عدد الكتب",
            accept: ["300"],
            correctTex: "300",
            placeholder: "عدد الكتب",
            solution: "$900\\times\\frac{1}{3}=300$ كتاب.",
            rule: "الكسر هنا من الباقي وليس من الأصل، لذلك المضروب هو 900.",
            common: "حساب $1200\\times\\frac{1}{3}=400$ وهو خطأ شائع.",
          },
        ],
      },
      {
        id: "q10d",
        letter: "د",
        intro: "اكتب عدد الكتب المتبقية بعد الأسبوعين ($600$) بالشكل القياسي $a\\times10^{n}$:",
        items: [
          {
            id: "q10d1",
            kind: "input",
            points: 1,
            label: "العدد الفعلي $a$",
            accept: ["6"],
            correctTex: "6",
            placeholder: "a",
            solution: "$600=6\\times10^{2}$.",
            rule: "في الشكل القياسي $1\\le a<10$.",
            common: "كتابة $a=60$.",
          },
          {
            id: "q10d2",
            kind: "input",
            points: 1,
            label: "الأس $n$",
            accept: ["2"],
            correctTex: "2",
            placeholder: "n",
            solution: "الفاصلة تتحرك منزلبات إلى اليسار: $600=6\\times10^{2}$.",
            rule: "عدد الأماكن التي تتحرك الفاصلة يساوي الأس.",
            common: "كتابة $n=3$ بعدد الأصفار.",
          },
        ],
      },
    ],
  },
];

export const ALL_ITEMS: Item[] = QUESTIONS.flatMap((q) => q.subparts.flatMap((s) => s.items));

export const TOTAL_QUESTIONS = QUESTIONS.length;
export const TOTAL_POINTS = ALL_ITEMS.reduce((sum, it) => sum + it.points, 0);
export const TOTAL_ITEMS = ALL_ITEMS.length;

export const itemById = (id: string): Item | undefined => ALL_ITEMS.find((i) => i.id === id);

export const UNITS = [
  {
    title: "الوحدة الأولى: الأعداد العادية والعمليات عليها",
    lessons: [
      "الدرس الأول: الجمع والطرح (ص 5–7)",
      "الدرس الثاني: الضرب (ص 8–11)",
      "الدرس الثالث: القسمة (ص 12–16)",
      "الدرس الرابع: تمارين الوحدة (ص 17–23)",
    ],
  },
  {
    title: "الوحدة الثانية: قوى الأعداد العادية",
    lessons: [
      "الدرس الأول: قوى العشرة (ص 26–28)",
      "الدرس الثاني: قوانين قوى العشرة (ص 29–31)",
      "الدرس الثالث: الأُسس الصحيحة للأعداد النسبية (ص 32–34)",
      "الدرس الرابع: الجذور التربيعية (ص 35–37)",
      "الدرس الخامس: تمارين الوحدة (ص للمراجعة)",
    ],
  },
];
