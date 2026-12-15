// src/data/exam.ts
var EXAM_TITLE = "\u0627\u062E\u062A\u0628\u0627\u0631 \u0627\u0644\u062C\u0628\u0631 \u2013 \u0627\u0644\u0635\u0641 \u0627\u0644\u062B\u0627\u0645\u0646 \u2013 \u0627\u0644\u0648\u062D\u062F\u0629 \u0627\u0644\u062B\u0627\u0644\u062B\u0629";
var TEACHER_PASSWORD = "somer173";
var SECTIONS = [
  {
    id: 1,
    title: "\u0627\u0644\u0642\u0633\u0645 \u0627\u0644\u0623\u0648\u0644: \u0627\u062E\u062A\u0631 \u0627\u0644\u0625\u062C\u0627\u0628\u0629 \u0627\u0644\u0635\u062D\u064A\u062D\u0629",
    hint: "\u0627\u0636\u063A\u0637 \u0639\u0644\u0649 \u0627\u0644\u062D\u0631\u0641 \u0627\u0644\u0645\u0646\u0627\u0633\u0628."
  },
  {
    id: 2,
    title: "\u0627\u0644\u0642\u0633\u0645 \u0627\u0644\u062B\u0627\u0646\u064A: \u0627\u0645\u0644\u0623 \u0627\u0644\u0641\u0631\u0627\u063A\u0627\u062A \u0627\u0644\u062A\u0627\u0644\u064A\u0629 \u0628\u0645\u0627 \u064A\u0646\u0627\u0633\u0628\u0647\u0627",
    hint: "\u0627\u0643\u062A\u0628 \u0627\u0644\u0625\u062C\u0627\u0628\u0629 \u0641\u064A \u0627\u0644\u0641\u0631\u0627\u063A \u0627\u0644\u0645\u0646\u0627\u0633\u0628\u060C \u0648\u064A\u0645\u0643\u0646 \u0643\u062A\u0627\u0628\u0629 \u0627\u0644\u0623\u0633\u0633 \u0628\u0627\u0644\u0635\u064A\u063A\u0629 7^3."
  },
  {
    id: 3,
    title: "\u0627\u0644\u0642\u0633\u0645 \u0627\u0644\u062B\u0627\u0644\u062B: \u0623\u062C\u0628 \u0639\u0646 \u0627\u0644\u0645\u0633\u0627\u0626\u0644 \u0627\u0644\u062A\u0627\u0644\u064A\u0629 \u0645\u0639 \u062A\u0648\u0636\u064A\u062D \u0627\u0644\u062E\u0637\u0648\u0627\u062A",
    hint: "\u0627\u0643\u062A\u0628 \u062E\u0637\u0648\u0627\u062A \u0627\u0644\u062D\u0644 \u062B\u0645 \u0627\u0644\u0625\u062C\u0627\u0628\u0629 \u0627\u0644\u0646\u0647\u0627\u0626\u064A\u0629."
  }
];
var MCQ = [
  {
    kind: "mcq",
    no: 1,
    section: 1,
    prompt: "\u0645\u0631\u0628\u0639 \u0645\u0633\u0627\u062D\u062A\u0647 $9^{12}\\ \\text{cm}^2$\u060C \u0641\u0625\u0646 \u0637\u0648\u0644 \u0636\u0644\u0639\u0647 \u064A\u0633\u0627\u0648\u064A:",
    options: [
      { letter: "A", tex: "9^6\\ \\text{cm}" },
      { letter: "B", tex: "9^{10}\\ \\text{cm}" },
      { letter: "C", tex: "3^6\\ \\text{cm}" },
      { letter: "D", tex: "9^{24}\\ \\text{cm}" }
    ],
    answer: "A",
    marks: 2,
    solution: [
      "\u0645\u0633\u0627\u062D\u0629 \u0627\u0644\u0645\u0631\u0628\u0639 = \u0645\u0631\u0628\u0639 \u0637\u0648\u0644 \u0627\u0644\u0636\u0644\u0639\u060C \u0625\u0630\u0646 \u0637\u0648\u0644 \u0627\u0644\u0636\u0644\u0639 = $\\sqrt{9^{12}}$.",
      "\u0646\u0635\u0641 \u0627\u0644\u0623\u064F\u0633: $12 \\div 2 = 6$\u060C \u0648\u0628\u0627\u0644\u062A\u0627\u0644\u064A \u0637\u0648\u0644 \u0627\u0644\u0636\u0644\u0639 = $9^6\\ \\text{cm}$."
    ]
  },
  {
    kind: "mcq",
    no: 2,
    section: 1,
    prompt: "\u0645\u0643\u0639\u0628 \u062D\u062C\u0645\u0647 $5^{18}\\ \\text{cm}^3$\u060C \u0641\u0625\u0646 \u0637\u0648\u0644 \u062D\u0631\u0641\u0647 \u064A\u0633\u0627\u0648\u064A:",
    options: [
      { letter: "A", tex: "5^{15}\\ \\text{cm}" },
      { letter: "B", tex: "5^9\\ \\text{cm}" },
      { letter: "C", tex: "5^6\\ \\text{cm}" },
      { letter: "D", tex: "5^3\\ \\text{cm}" }
    ],
    answer: "C",
    marks: 2,
    solution: [
      "\u062D\u062C\u0645 \u0627\u0644\u0645\u0643\u0639\u0628 = \u0645\u0643\u0639\u0628 \u0637\u0648\u0644 \u0627\u0644\u062D\u0631\u0641\u060C \u0625\u0630\u0646 \u0627\u0644\u062D\u0631\u0641 = $\\sqrt[3]{5^{18}}$.",
      "\u0646\u064F\u0642\u0633\u0645 \u0627\u0644\u0623\u064F\u0633 \u0639\u0644\u0649 3: $18 \\div 3 = 6$\u060C \u0625\u0630\u0646 \u0637\u0648\u0644 \u0627\u0644\u062D\u0631\u0641 = $5^6\\ \\text{cm}$."
    ]
  },
  {
    kind: "mcq",
    no: 3,
    section: 1,
    prompt: "\u0625\u0630\u0627 \u0643\u0627\u0646 \u0637\u0648\u0644 \u0636\u0644\u0639 \u0645\u0631\u0628\u0639 \u0647\u0648 $4^3\\ \\text{cm}$\u060C \u0641\u0625\u0646 \u0645\u0633\u0627\u062D\u062A\u0647 \u062A\u0633\u0627\u0648\u064A:",
    options: [
      { letter: "A", tex: "4^5\\ \\text{cm}^2" },
      { letter: "B", tex: "4^6\\ \\text{cm}^2" },
      { letter: "C", tex: "4^9\\ \\text{cm}^2" },
      { letter: "D", tex: "16^6\\ \\text{cm}^2" }
    ],
    answer: "B",
    marks: 2,
    solution: [
      "\u0627\u0644\u0645\u0633\u0627\u062D\u0629 = $(4^3)^2$.",
      "\u0642\u0627\u0639\u062F\u0629 $(a^m)^n = a^{m \\times n}$\u060C \u0625\u0630\u0646 \u0627\u0644\u0645\u0633\u0627\u062D\u0629 = $4^{3 \\times 2} = 4^6\\ \\text{cm}^2$."
    ]
  },
  {
    kind: "mcq",
    no: 4,
    section: 1,
    prompt: "\u0645\u0643\u0639\u0628 \u062D\u062C\u0645\u0647 $8^{12}\\ \\text{cm}^3$\u060C \u0641\u0625\u0646 \u0645\u062C\u0645\u0648\u0639 \u0623\u0637\u0648\u0627\u0644 \u062C\u0645\u064A\u0639 \u0623\u062D\u0631\u0641\u0647 \u064A\u0633\u0627\u0648\u064A:",
    options: [
      { letter: "A", tex: "8^4\\ \\text{cm}" },
      { letter: "B", tex: "12 \\times 8^4\\ \\text{cm}" },
      { letter: "C", tex: "12 \\times 8^9\\ \\text{cm}" },
      { letter: "D", tex: "96^4\\ \\text{cm}" }
    ],
    answer: "B",
    marks: 2,
    solution: [
      "\u0637\u0648\u0644 \u0627\u0644\u062D\u0631\u0641 = $\\sqrt[3]{8^{12}} = 8^{12 \\div 3} = 8^4\\ \\text{cm}$.",
      "\u0644\u0644\u0645\u0643\u0639\u0628 12 \u062D\u0631\u0641\u0627\u064B\u060C \u0625\u0630\u0646 \u0645\u062C\u0645\u0648\u0639 \u0627\u0644\u0623\u0637\u0648\u0627\u0644 = $12 \\times 8^4\\ \\text{cm}$."
    ]
  },
  {
    kind: "mcq",
    no: 5,
    section: 1,
    prompt: "\u0645\u062B\u0644\u062B \u0642\u0627\u0626\u0645 \u0627\u0644\u0632\u0627\u0648\u064A\u0629\u060C \u0637\u0648\u0644\u0627 \u0636\u0644\u0639\u064A\u0647 \u0627\u0644\u0642\u0627\u0626\u0645\u064A\u0646 $x$ \u0648$4x$\u060C \u0641\u062A\u0643\u0648\u0646 \u0645\u0633\u0627\u062D\u062A\u0647 \u0628\u062F\u0644\u0627\u0644\u0629 $x$ \u0647\u064A:",
    options: [
      { letter: "A", tex: "4x^2" },
      { letter: "B", tex: "2x^2" },
      { letter: "C", tex: "5x" },
      { letter: "D", tex: "2x" }
    ],
    answer: "B",
    marks: 2,
    solution: [
      "\u0645\u0633\u0627\u062D\u0629 \u0627\u0644\u0645\u062B\u0644\u062B \u0627\u0644\u0642\u0627\u0626\u0645 = \u0646\u0635\u0641 \u062D\u0627\u0635\u0644 \u0636\u0631\u0628 \u0637\u0648\u0644\u064A \u0627\u0644\u0636\u0644\u0639\u064A\u0646 \u0627\u0644\u0642\u0627\u0626\u0645\u064A\u0646: $\\frac{1}{2} \\times x \\times 4x$.",
      "= $\\frac{1}{2} \\times x \\times 4x = 2x^2$."
    ]
  },
  {
    kind: "mcq",
    no: 6,
    section: 1,
    prompt: "\u0645\u0633\u062A\u0637\u064A\u0644 \u0637\u0648\u0644\u0647 \u064A\u0633\u0627\u0648\u064A \u062B\u0644\u0627\u062B\u0629 \u0623\u0645\u062B\u0627\u0644 \u0639\u0631\u0636\u0647\u060C \u0631\u0645\u0632\u0646\u0627 \u0644\u0639\u0631\u0636\u0647 \u0628\u0627\u0644\u0631\u0645\u0632 $x$\u060C \u0648\u0643\u0627\u0646\u062A \u0645\u0633\u0627\u062D\u062A\u0647 $75\\ \\text{cm}^2$\u060C \u0641\u0625\u0646 \u0642\u064A\u0645\u0629 $x$ \u062A\u0633\u0627\u0648\u064A:",
    options: [
      { letter: "A", tex: "25\\ \\text{cm}" },
      { letter: "B", tex: "5\\ \\text{cm}" },
      { letter: "C", tex: "15\\ \\text{cm}" },
      { letter: "D", tex: "3\\ \\text{cm}" }
    ],
    answer: "B",
    marks: 2,
    solution: [
      "\u0627\u0644\u0637\u0648\u0644 = $3x$\u060C \u0648\u0627\u0644\u0645\u0633\u0627\u062D\u0629 = $x \\times 3x = 3x^2$.",
      "$3x^2 = 75 \\Rightarrow x^2 = 25 \\Rightarrow x = 5\\ \\text{cm}$."
    ]
  }
];
var FILLS = [
  {
    kind: "fill",
    no: 7,
    section: 2,
    prompt: "\u0645\u0643\u0639\u0628 \u0637\u0648\u0644 \u062D\u0631\u0641\u0647 $6^4\\ \\text{cm}$\u060C \u064A\u0643\u0648\u0646 \u062D\u062C\u0645\u0647 \u0645\u0633\u0627\u0648\u064A\u0627\u064B \u0644\u0640 ........ $\\text{cm}^3$.",
    blanks: [{ marks: 2, accepts: ["6^12"], answerTex: "6^{12}" }],
    solution: [
      "\u062D\u062C\u0645 \u0627\u0644\u0645\u0643\u0639\u0628 = \u0645\u0643\u0639\u0628 \u0637\u0648\u0644 \u0627\u0644\u062D\u0631\u0641\u060C \u0625\u0630\u0646 \u0627\u0644\u062D\u062C\u0645 = $(6^4)^3$.",
      "\u0642\u0627\u0639\u062F\u0629 $(a^m)^n = a^{m \\times n}$\u060C \u0625\u0630\u0646 \u0627\u0644\u062D\u062C\u0645 = $6^{4 \\times 3} = 6^{12}\\ \\text{cm}^3$."
    ]
  },
  {
    kind: "fill",
    no: 8,
    section: 2,
    prompt: "\u0645\u0631\u0628\u0639 \u0645\u062D\u064A\u0637\u0647 $4 \\times 11^5\\ \\text{cm}$\u060C \u064A\u0643\u0648\u0646 \u0637\u0648\u0644 \u0636\u0644\u0639\u0647 ........ $\\text{cm}$\u060C \u0648\u062A\u0643\u0648\u0646 \u0645\u0633\u0627\u062D\u062A\u0647 ........ $\\text{cm}^2$.",
    blanks: [
      { marks: 1, accepts: ["11^5"], answerTex: "11^5\\ \\text{cm}" },
      { marks: 1, accepts: ["11^10"], answerTex: "11^{10}\\ \\text{cm}^2" }
    ],
    solution: [
      "\u0645\u062D\u064A\u0637 \u0627\u0644\u0645\u0631\u0628\u0639 = 4 \u0623\u0636\u0639\u0627\u0641 \u0637\u0648\u0644 \u0627\u0644\u0636\u0644\u0639\u060C \u0625\u0630\u0646 \u0637\u0648\u0644 \u0627\u0644\u0636\u0644\u0639 = $11^5\\ \\text{cm}$.",
      "\u0627\u0644\u0645\u0633\u0627\u062D\u0629 = $(11^5)^2 = 11^{5 \\times 2} = 11^{10}\\ \\text{cm}^2$."
    ]
  },
  {
    kind: "fill",
    no: 9,
    section: 2,
    prompt: "\u0625\u0630\u0627 \u0643\u0627\u0646 \u0645\u062C\u0645\u0648\u0639 \u0623\u0637\u0648\u0627\u0644 \u0623\u062D\u0631\u0641 \u0645\u0643\u0639\u0628 \u0647\u0648 $10^{10}\\ \\text{cm}$\u060C \u0641\u0625\u0646 \u0637\u0648\u0644 \u0627\u0644\u062D\u0631\u0641 \u0627\u0644\u0648\u0627\u062D\u062F \u064A\u0633\u0627\u0648\u064A:",
    block: "\\frac{10^{10}}{\\text{........}}\\ \\text{cm}",
    blanks: [{ marks: 2, accepts: ["12"], answerTex: "12" }],
    solution: [
      "\u0644\u0644\u0645\u0643\u0639\u0628 12 \u062D\u0631\u0641\u0627\u064B \u0645\u062A\u0633\u0627\u0648\u064A\u0629 \u0627\u0644\u0637\u0648\u0644\u060C \u0625\u0630\u0646 \u0637\u0648\u0644 \u0627\u0644\u062D\u0631\u0641 = $\\frac{10^{10}}{12}\\ \\text{cm}$\u060C \u0625\u0630\u0646 \u0627\u0644\u0641\u0631\u0627\u063A = 12."
    ]
  },
  {
    kind: "fill",
    no: 10,
    section: 2,
    prompt: "\u0645\u062B\u0644\u062B \u0642\u0627\u0626\u0645 \u0627\u0644\u0632\u0627\u0648\u064A\u0629 \u0641\u064A $B$\u060C \u0641\u064A\u0647 $BC = 6AB$. \u0625\u0630\u0627 \u0641\u0631\u0636\u0646\u0627 \u0623\u0646 $AB = x$\u060C \u0641\u0625\u0646 \u0645\u0633\u0627\u062D\u0629 \u0627\u0644\u0645\u062B\u0644\u062B \u0628\u062F\u0644\u0627\u0644\u0629 $x$ \u0647\u064A ........\u060C \u0648\u0625\u0630\u0627 \u0643\u0627\u0646\u062A \u0645\u0633\u0627\u062D\u062A\u0647 $48\\ \\text{cm}^2$\u060C \u0641\u0625\u0646 \u0642\u064A\u0645\u0629 $x$ \u062A\u0633\u0627\u0648\u064A ........ $\\text{cm}$.",
    blanks: [
      { marks: 1, accepts: ["3x^2"], answerTex: "3x^2\\ \\text{cm}^2" },
      { marks: 1, accepts: ["4", "x=4"], answerTex: "x = 4\\ \\text{cm}" }
    ],
    solution: [
      "\u0627\u0644\u0636\u0644\u0639\u0627\u0646 \u0627\u0644\u0642\u0627\u0626\u0645\u0627\u0646: $AB = x$ \u0648 $BC = 6AB = 6x$.",
      "\u0627\u0644\u0645\u0633\u0627\u062D\u0629 = $\\frac{1}{2} \\times x \\times 6x = 3x^2\\ \\text{cm}^2$.",
      "$3x^2 = 48 \\Rightarrow x^2 = 16 \\Rightarrow x = 4\\ \\text{cm}$."
    ]
  },
  {
    kind: "fill",
    no: 11,
    section: 2,
    prompt: "\u0645\u0631\u0628\u0639 \u0645\u0633\u0627\u062D\u062A\u0647 $2^{16}\\ \\text{cm}^2$\u060C \u0641\u0625\u0646 \u0645\u062D\u064A\u0637\u0647 \u064A\u0633\u0627\u0648\u064A:",
    block: "4 \\times \\text{........} = 2^{\\text{........}}\\ \\text{cm}",
    blanks: [
      { marks: 1, accepts: ["2^8"], answerTex: "2^8" },
      { marks: 1, accepts: ["10"], answerTex: "10" }
    ],
    solution: [
      "\u0637\u0648\u0644 \u0627\u0644\u0636\u0644\u0639 = $\\sqrt{2^{16}} = 2^{16 \\div 2} = 2^8\\ \\text{cm}$.",
      "\u0627\u0644\u0645\u062D\u064A\u0637 = $4 \\times 2^8 = 2^2 \\times 2^8 = 2^{10}\\ \\text{cm}$\u060C \u0625\u0630\u0646 \u0627\u0644\u0641\u0631\u0627\u063A \u0627\u0644\u062B\u0627\u0646\u064A = 10."
    ]
  }
];
var PROBLEMS = [
  {
    kind: "problem",
    no: 12,
    section: 3,
    label: "\u0627\u0644\u0645\u0633\u0623\u0644\u0629 \u0627\u0644\u0623\u0648\u0644\u0649 \u2013 \u0645\u0633\u0627\u062D\u0629 \u0648\u062D\u062C\u0645",
    parts: [
      {
        prompt: "\u0643\u0645 \u064A\u0628\u0644\u063A \u0637\u0648\u0644 \u0636\u0644\u0639 \u0645\u0631\u0628\u0639 \u0645\u0633\u0627\u062D\u062A\u0647 $13^{14}\\ \\text{cm}^2$\u061F",
        marks: 6,
        finalMarks: 2,
        final: { accepts: ["13^7"], answerTex: "13^7\\ \\text{cm}" },
        steps: [
          {
            points: 2,
            text: "\u0637\u0648\u0644 \u0627\u0644\u0636\u0644\u0639 = \u0627\u0644\u062C\u0630\u0631 \u0627\u0644\u062A\u0631\u0628\u064A\u0639\u064A \u0644\u0644\u0645\u0633\u0627\u062D\u0629: $\\sqrt{13^{14}}$",
            match: ["\u062C\u0630\u0631", "\u221A", "14/2", "14\xF72", "14:2"]
          },
          {
            points: 2,
            text: "\u0646\u0635\u0641 \u0627\u0644\u0623\u064F\u0633: $14 \\div 2 = 7$\u060C \u0625\u0630\u0646 \u0627\u0644\u0636\u0644\u0639 = $13^7\\ \\text{cm}$",
            match: ["14/2", "14\xF72", "13^7", "(13^7)^2"]
          }
        ]
      },
      {
        prompt: "\u0643\u0645 \u064A\u0628\u0644\u063A \u0637\u0648\u0644 \u062D\u0631\u0641 \u0645\u0643\u0639\u0628 \u062D\u062C\u0645\u0647 $9^{24}\\ \\text{cm}^3$\u061F",
        marks: 6,
        finalMarks: 2,
        final: { accepts: ["9^8"], answerTex: "9^8\\ \\text{cm}" },
        steps: [
          {
            points: 2,
            text: "\u0637\u0648\u0644 \u0627\u0644\u062D\u0631\u0641 = \u0627\u0644\u062C\u0630\u0631 \u0627\u0644\u062A\u0643\u0639\u064A\u0628\u064A \u0644\u0644\u062D\u062C\u0645: $\\sqrt[3]{9^{24}}$",
            match: ["\u062C\u0630\u0631", "\u221A", "\u221B", "1/3", "24/3"]
          },
          {
            points: 2,
            text: "\u0646\u064F\u0642\u0633\u0645 \u0627\u0644\u0623\u064F\u0633 \u0639\u0644\u0649 3: $24 \\div 3 = 8$\u060C \u0625\u0630\u0646 \u0627\u0644\u062D\u0631\u0641 = $9^8\\ \\text{cm}$",
            match: ["24/3", "24\xF73", "24:3", "9^8"]
          }
        ]
      },
      {
        prompt: "\u0643\u0645 \u064A\u0628\u0644\u063A \u0645\u062C\u0645\u0648\u0639 \u0623\u0637\u0648\u0627\u0644 \u0623\u062D\u0631\u0641 \u0645\u0643\u0639\u0628 \u062D\u062C\u0645\u0647 $12^{27}\\ \\text{cm}^3$\u061F",
        marks: 6,
        finalMarks: 2,
        final: { accepts: ["12^10"], answerTex: "12^{10}\\ \\text{cm}" },
        steps: [
          {
            points: 2,
            text: "\u0637\u0648\u0644 \u0627\u0644\u062D\u0631\u0641 = $12^{27 \\div 3} = 12^9\\ \\text{cm}$",
            match: ["27/3", "27\xF73", "27:3", "12^9", "\u062C\u0630\u0631"]
          },
          {
            points: 2,
            text: "\u0644\u0644\u0645\u0643\u0639\u0628 12 \u062D\u0631\u0641\u0627\u064B: $12 \\times 12^9 = 12^{10}\\ \\text{cm}$",
            match: ["12x12^9", "12(12^9)", "12^10", "1212^9"]
          }
        ]
      }
    ],
    solution: [
      "(\u0623) \u0636\u0644\u0639 \u0627\u0644\u0645\u0631\u0628\u0639: $\\sqrt{13^{14}} = 13^{14 \\div 2} = 13^7\\ \\text{cm}$.",
      "(\u0628) \u062D\u0631\u0641 \u0627\u0644\u0645\u0643\u0639\u0628: $\\sqrt[3]{9^{24}} = 9^{24 \\div 3} = 9^8\\ \\text{cm}$.",
      "(\u062C) \u062D\u0631\u0641 \u0627\u0644\u0645\u0643\u0639\u0628: $12^{27 \\div 3} = 12^9\\ \\text{cm}$\u060C \u0648\u0645\u062C\u0645\u0648\u0639 \u0627\u0644\u0623\u0637\u0648\u0627\u0644 = $12 \\times 12^9 = 12^{10}\\ \\text{cm}$."
    ]
  },
  {
    kind: "problem",
    no: 13,
    section: 3,
    label: "\u0627\u0644\u0645\u0633\u0623\u0644\u0629 \u0627\u0644\u062B\u0627\u0646\u064A\u0629 \u2013 \u0645\u0633\u0627\u062D\u0629 \u0648\u0645\u0639\u0627\u062F\u0644\u0629",
    stem: "\u0644\u064A\u0643\u0646 $EFG$ \u0645\u062B\u0644\u062B\u0627\u064B \u0642\u0627\u0626\u0645 \u0627\u0644\u0632\u0627\u0648\u064A\u0629 \u0641\u064A $E$\u060C \u0639\u0644\u0645\u0627\u064B \u0623\u0646: $EG = 4EF$. \u0646\u0631\u0645\u0632 \u0628\u0627\u0644\u0631\u0645\u0632 $x$ \u0625\u0644\u0649 \u0637\u0648\u0644 \u0627\u0644\u0636\u0644\u0639 $EF$ \u0628\u0627\u0644\u0633\u0646\u062A\u064A\u0645\u062A\u0631\u0627\u062A.",
    parts: [
      {
        prompt: "\u0627\u062D\u0633\u0628 \u0645\u0633\u0627\u062D\u0629 \u0627\u0644\u0645\u062B\u0644\u062B $EFG$ \u0628\u062F\u0644\u0627\u0644\u0629 $x$.",
        marks: 10,
        finalMarks: 4,
        final: { accepts: ["2x^2"], answerTex: "2x^2\\ \\text{cm}^2" },
        steps: [
          {
            points: 3,
            text: "\u0645\u0633\u0627\u062D\u0629 \u0627\u0644\u0645\u062B\u0644\u062B \u0627\u0644\u0642\u0627\u0626\u0645 = $\\frac{1}{2} \\times EF \\times EG$",
            match: ["\xBD", "1/2", "0.5", "\u0646\u0635\u0641", "EFxEG", "EF\xB7EG"]
          },
          {
            points: 3,
            text: "\u0628\u0645\u0627 \u0623\u0646 $EG = 4EF = 4x$: \u0627\u0644\u0645\u0633\u0627\u062D\u0629 = $\\frac{1}{2} \\times x \\times 4x$",
            match: ["4x", "EG=4x", "EG=4EF"]
          }
        ]
      },
      {
        prompt: "\u0639\u0646\u062F \u0623\u064A\u0629 \u0642\u064A\u0645\u0629 \u0644\u0644\u0631\u0645\u0632 $x$ \u062A\u0643\u0648\u0646 \u0645\u0633\u0627\u062D\u0629 \u0627\u0644\u0645\u062B\u0644\u062B $72\\ \\text{cm}^2$\u061F",
        marks: 10,
        finalMarks: 4,
        final: { accepts: ["6", "x=6"], answerTex: "x = 6\\ \\text{cm}" },
        steps: [
          {
            points: 3,
            text: "\u0646\u0636\u0639 \u0627\u0644\u0645\u0633\u0627\u062D\u0629 = 72: $2x^2 = 72$",
            match: ["2x^2=72", "2x^2", "=72", "72"]
          },
          {
            points: 3,
            text: "$x^2 = 36$\u060C \u062B\u0645 $x = \\sqrt{36} = 6$",
            match: ["36", "\u221A36", "\u062C\u0630\u0631"]
          }
        ]
      }
    ],
    solution: [
      "\u0627\u0644\u0645\u0633\u0627\u062D\u0629 = $\\frac{1}{2} \\times x \\times 4x = 2x^2\\ \\text{cm}^2$.",
      "$2x^2 = 72 \\Rightarrow x^2 = 36 \\Rightarrow x = 6\\ \\text{cm}$ (\u0646\u0623\u062E\u0630 \u0627\u0644\u0642\u064A\u0645\u0629 \u0627\u0644\u0645\u0648\u062C\u0628\u0629)."
    ]
  },
  {
    kind: "problem",
    no: 14,
    section: 3,
    label: "\u0627\u0644\u0645\u0633\u0623\u0644\u0629 \u0627\u0644\u062B\u0627\u0644\u062B\u0629",
    parts: [
      {
        prompt: "\u0645\u0633\u062A\u0637\u064A\u0644 \u0623\u0628\u0639\u0627\u062F\u0647 $3^7\\ \\text{cm}$ \u0648$3^5\\ \\text{cm}$\u060C \u0648\u0645\u0631\u0628\u0639 \u0644\u0647 \u0646\u0641\u0633 \u0645\u0633\u0627\u062D\u0629 \u0647\u0630\u0627 \u0627\u0644\u0645\u0633\u062A\u0637\u064A\u0644. \u0623\u0648\u062C\u062F \u0637\u0648\u0644 \u0636\u0644\u0639 \u0627\u0644\u0645\u0631\u0628\u0639.",
        marks: 10,
        finalMarks: 6,
        final: { accepts: ["3^6"], answerTex: "3^6\\ \\text{cm}" },
        steps: [
          {
            points: 2,
            text: "\u0645\u0633\u0627\u062D\u0629 \u0627\u0644\u0645\u0633\u062A\u0637\u064A\u0644 = $3^7 \\times 3^5 = 3^{7+5} = 3^{12}\\ \\text{cm}^2$",
            match: ["3^12", "7+5", "12"]
          },
          {
            points: 2,
            text: "\u0636\u0644\u0639 \u0627\u0644\u0645\u0631\u0628\u0639 = $\\sqrt{3^{12}} = 3^{12 \\div 2}$",
            match: ["\u221A", "\u062C\u0630\u0631", "12/2", "12\xF72"]
          }
        ]
      },
      {
        prompt: "\u0645\u062A\u0648\u0627\u0632\u064A \u0645\u0633\u062A\u0637\u064A\u0644\u0627\u062A \u0623\u0628\u0639\u0627\u062F\u0647 $2^4\\ \\text{cm}$ \u0648$2^5\\ \\text{cm}$ \u0648$2^6\\ \\text{cm}$\u060C \u0648\u0645\u0643\u0639\u0628 \u0644\u0647 \u0646\u0641\u0633 \u062D\u062C\u0645 \u0647\u0630\u0627 \u0627\u0644\u0645\u062A\u0648\u0627\u0632\u064A. \u0627\u062D\u0633\u0628 \u0637\u0648\u0644 \u062D\u0631\u0641 \u0627\u0644\u0645\u0643\u0639\u0628.",
        marks: 6,
        finalMarks: 3,
        final: { accepts: ["2^5"], answerTex: "2^5\\ \\text{cm}" },
        steps: [
          {
            points: 3,
            text: "\u0627\u0644\u062D\u062C\u0645 = $2^4 \\times 2^5 \\times 2^6 = 2^{4+5+6} = 2^{15}\\ \\text{cm}^3$",
            match: ["2^15", "4+5+6", "15"]
          }
        ]
      },
      {
        prompt: "\u062B\u0645 \u0623\u0648\u062C\u062F \u0645\u062C\u0645\u0648\u0639 \u0623\u0637\u0648\u0627\u0644 \u0623\u062D\u0631\u0641 \u0647\u0630\u0627 \u0627\u0644\u0645\u0643\u0639\u0628.",
        marks: 6,
        finalMarks: 3,
        final: { accepts: ["384"], answerTex: "12 \\times 2^5 = 384\\ \\text{cm}" },
        steps: [
          {
            points: 3,
            text: "\u0645\u062C\u0645\u0648\u0639 \u0627\u0644\u0623\u0637\u0648\u0627\u0644 = $12 \\times 2^5 = 12 \\times 32 = 384\\ \\text{cm}$",
            match: ["12x2^5", "12(2^5)", "12\xD72^5", "384", "12x32"]
          }
        ]
      }
    ],
    solution: [
      "(\u0623) \u0645\u0633\u0627\u062D\u0629 \u0627\u0644\u0645\u0633\u062A\u0637\u064A\u0644 = $3^7 \\times 3^5 = 3^{12}\\ \\text{cm}^2$\u060C \u0648\u0636\u0644\u0639 \u0627\u0644\u0645\u0631\u0628\u0639 = $\\sqrt{3^{12}} = 3^6\\ \\text{cm}$.",
      "(\u0628) \u062D\u062C\u0645 \u0627\u0644\u0645\u062A\u0648\u0627\u0632\u064A = $2^4 \\times 2^5 \\times 2^6 = 2^{15}\\ \\text{cm}^3$\u060C \u0648\u0637\u0648\u0644 \u062D\u0631\u0641 \u0627\u0644\u0645\u0643\u0639\u0628 = $\\sqrt[3]{2^{15}} = 2^5\\ \\text{cm}$.",
      "(\u062C) \u0645\u062C\u0645\u0648\u0639 \u0623\u0637\u0648\u0627\u0644 \u0623\u062D\u0631\u0641 \u0627\u0644\u0645\u0643\u0639\u0628 = $12 \\times 2^5 = 384\\ \\text{cm}$."
    ]
  },
  {
    kind: "problem",
    no: 15,
    section: 3,
    label: "\u0627\u0644\u0645\u0633\u0623\u0644\u0629 \u0627\u0644\u0631\u0627\u0628\u0639\u0629",
    parts: [
      {
        prompt: "\u0645\u0631\u0628\u0639 \u0637\u0648\u0644 \u0636\u0644\u0639\u0647 $x$\u060C \u0648\u0645\u062B\u0644\u062B \u0642\u0627\u0626\u0645 \u0627\u0644\u0632\u0627\u0648\u064A\u0629 \u0637\u0648\u0644\u0627 \u0636\u0644\u0639\u064A\u0647 \u0627\u0644\u0642\u0627\u0626\u0645\u064A\u0646 $2x$ \u0648$9\\ \\text{cm}$. \u0623\u0648\u062C\u062F \u0642\u064A\u0645\u0629 $x$ \u0627\u0644\u0645\u0648\u062C\u0628\u0629 \u0627\u0644\u062A\u064A \u062A\u062C\u0639\u0644 \u0645\u0633\u0627\u062D\u0629 \u0627\u0644\u0645\u0631\u0628\u0639 \u0645\u0633\u0627\u0648\u064A\u0629 \u0644\u0645\u0633\u0627\u062D\u0629 \u0627\u0644\u0645\u062B\u0644\u062B \u0627\u0644\u0642\u0627\u0626\u0645.",
        marks: 18,
        finalMarks: 5,
        final: { accepts: ["9", "x=9"], answerTex: "x = 9\\ \\text{cm}" },
        steps: [
          {
            points: 4,
            text: "\u0645\u0633\u0627\u062D\u0629 \u0627\u0644\u0645\u0631\u0628\u0639 = $x^2$",
            match: ["x^2"]
          },
          {
            points: 5,
            text: "\u0645\u0633\u0627\u062D\u0629 \u0627\u0644\u0645\u062B\u0644\u062B = $\\frac{1}{2} \\times 2x \\times 9 = 9x$",
            match: ["9x", "\xBD", "1/2", "0.5"]
          },
          {
            points: 4,
            text: "$x^2 = 9x \\Rightarrow x(x - 9) = 0$\u060C \u0648\u0628\u0645\u0627 \u0623\u0646 $x$ \u0645\u0648\u062C\u0628\u0629 \u0641\u0625\u0646 $x = 9$",
            match: ["x^2=9x", "x(x-9)", "x-9", "9x"]
          }
        ]
      }
    ],
    solution: [
      "\u0645\u0633\u0627\u062D\u0629 \u0627\u0644\u0645\u0631\u0628\u0639 = $x^2$\u060C \u0648\u0645\u0633\u0627\u062D\u0629 \u0627\u0644\u0645\u062B\u0644\u062B = $\\frac{1}{2} \\times 2x \\times 9 = 9x$.",
      "$x^2 = 9x \\Rightarrow x^2 - 9x = 0 \\Rightarrow x(x - 9) = 0$.",
      "\u0648\u0628\u0645\u0627 \u0623\u0646 $x$ \u0642\u064A\u0645\u0629 \u0645\u0648\u062C\u0628\u0629\u060C \u0625\u0630\u0646 $x = 9\\ \\text{cm}$."
    ]
  }
];
var DISPLAY_ORDER = [
  1,
  2,
  3,
  4,
  5,
  6,
  7,
  8,
  9,
  10,
  11,
  12,
  13,
  14,
  15
];
var ALL = [...MCQ, ...FILLS, ...PROBLEMS];
var BY_NO = new Map(ALL.map((q) => [q.no, q]));
var QUESTIONS = DISPLAY_ORDER.map((n) => {
  const q = BY_NO.get(n);
  if (!q) throw new Error(`missing question ${n}`);
  return q;
});
function marksOf(q) {
  if (q.kind === "mcq") return q.marks;
  if (q.kind === "fill") return q.blanks.reduce((s, b) => s + b.marks, 0);
  return q.parts.reduce((s, p) => s + p.marks, 0);
}
var TOTAL_MARKS = QUESTIONS.reduce((s, q) => s + marksOf(q), 0);
var COUNTS = {
  questions: QUESTIONS.length,
  mcq: MCQ.length,
  fills: FILLS.length,
  fillBlanks: FILLS.reduce((s, f) => s + f.blanks.length, 0),
  problems: PROBLEMS.length,
  problemParts: PROBLEMS.reduce((s, p) => s + p.parts.length, 0)
};
var SECTION_OF = (id) => QUESTIONS.filter((q) => q.section === id);
var ALL_QUESTIONS = [...ALL].sort((a, b) => a.no - b.no);

// src/lib/grading.ts
var AR_DIGITS = /[\u0660-\u0669]/g;
var FA_DIGITS = /[\u06F0-\u06F9]/g;
var SUPS = {
  "\u2070": "0",
  "\xB9": "1",
  "\xB2": "2",
  "\xB3": "3",
  "\u2074": "4",
  "\u2075": "5",
  "\u2076": "6",
  "\u2077": "7",
  "\u2078": "8",
  "\u2079": "9"
};
function canon(input, star) {
  let s = String(input ?? "").toLowerCase().trim();
  s = s.replace(AR_DIGITS, (d) => String(d.charCodeAt(0) - 1632));
  s = s.replace(FA_DIGITS, (d) => String(d.charCodeAt(0) - 1776));
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (run) => {
    const digits = Array.from(run).map((c) => SUPS[c] ?? "").join("");
    return digits ? `^${digits}` : "";
  });
  s = s.replace(/\*\*/g, "^");
  s = s.replace(/[{}\s]/g, "");
  s = s.replace(/\\text|\\mathrm|\\left|\\right|\\displaystyle/g, "");
  s = s.replace(/[−–]/g, "-");
  s = s.replace(/[×·⋅]/g, "x");
  s = star === "x" ? s.replace(/\*/g, "x") : s.replace(/\*/g, "");
  s = s.replace(/[÷:]/g, "/");
  s = s.replace(/^[=≈]+/, "");
  s = s.replace(/\.+$/, "");
  s = s.replace(/(cm\^?[23]?|سم[²³23]?)$/g, "");
  s = s.replace(/^\(+/, "").replace(/\)+$/, "");
  return s;
}
function forms(input) {
  const a = canon(input, "x");
  const b = canon(input, "");
  return a === b ? [a] : [a, b];
}
function acceptsAnswer(student, accepts) {
  const st = forms(student).filter(Boolean);
  if (!st.length) return false;
  return accepts.some(
    (acc) => forms(acc).filter(Boolean).some((v) => st.includes(v))
  );
}
function matchesStep(student, token) {
  const st = forms(student).filter((x) => x.length > 0);
  if (!st.length) return false;
  const tv = forms(token).filter((x) => x.length > 0);
  return st.some((a) => tv.some((b) => a.includes(b)));
}
var isFilled = (v) => forms(v).some(Boolean);
var emptyAnswers = () => ({
  name: "",
  started: false,
  current: 0,
  mcq: {},
  fill: {},
  parts: {}
});
var stripDash = (s) => s.trim() === "" ? "\u2014" : s.trim();
function grade(q, a) {
  if (q.kind === "mcq") {
    const chosen = a.mcq[q.no];
    const chosenOpt = q.options.find((o) => o.letter === chosen);
    const correctOpt = q.options.find((o) => o.letter === q.answer);
    const answered = Boolean(chosen);
    const correct = chosen === q.answer;
    return {
      no: q.no,
      kind: "mcq",
      prompt: q.prompt,
      solution: q.solution,
      max: q.marks,
      awarded: correct ? q.marks : 0,
      status: !answered ? "unanswered" : correct ? "correct" : "wrong",
      studentLabel: chosenOpt ? `${chosenOpt.letter}) ${chosenOpt.tex}` : "\u0644\u0645 \u062A\u064F\u062C\u0628",
      correctLabel: `${correctOpt.letter}) ${correctOpt.tex}`
    };
  }
  if (q.kind === "fill") {
    const stored2 = a.fill[q.no] ?? [];
    const blanks = q.blanks.map((b, i) => {
      const student = stored2[i] ?? "";
      const answered = isFilled(student);
      const correct = acceptsAnswer(student, b.accepts);
      return {
        max: b.marks,
        awarded: correct ? b.marks : 0,
        student: answered ? student : "\u0644\u0645 \u062A\u064F\u062C\u0628",
        answerTex: b.answerTex,
        correct,
        answered
      };
    });
    const awarded2 = blanks.reduce((s, b) => s + b.awarded, 0);
    const max2 = blanks.reduce((s, b) => s + b.max, 0);
    const any2 = blanks.some((b) => b.answered);
    return {
      no: q.no,
      kind: "fill",
      prompt: q.prompt,
      solution: q.solution,
      max: max2,
      awarded: awarded2,
      status: !any2 ? "unanswered" : awarded2 === max2 ? "correct" : awarded2 === 0 ? "wrong" : "partial",
      studentLabel: blanks.map((b) => b.student).join("  |  "),
      correctLabel: blanks.map((b) => b.answerTex).join("  |  "),
      blanks
    };
  }
  const stored = a.parts[q.no] ?? [];
  const parts = q.parts.map((p, i) => {
    const rec = stored[i] ?? { final: "", steps: "" };
    const finalCorrect = acceptsAnswer(rec.final, p.final.accepts);
    const finalAnswered = isFilled(rec.final);
    const steps = p.steps.map((s) => {
      const matched = s.match.some((m) => matchesStep(rec.steps, m));
      return { max: s.points, awarded: matched ? s.points : 0, text: s.text, matched };
    });
    const stepsAwarded = steps.reduce((x, s) => x + s.awarded, 0);
    const finalAwarded = finalCorrect ? p.finalMarks : 0;
    return {
      prompt: p.prompt,
      max: p.marks,
      awarded: stepsAwarded + finalAwarded,
      finalMax: p.finalMarks,
      finalAwarded,
      studentFinal: finalAnswered ? rec.final : "\u0644\u0645 \u062A\u064F\u062C\u0628",
      answerTex: p.final.answerTex,
      finalCorrect,
      answered: finalAnswered || isFilled(rec.steps),
      steps
    };
  });
  const awarded = parts.reduce((s, p) => s + p.awarded, 0);
  const max = parts.reduce((s, p) => s + p.max, 0);
  const any = parts.some((p) => p.answered);
  return {
    no: q.no,
    kind: "problem",
    label: q.label,
    prompt: q.stem ?? q.parts.map((p) => p.prompt).join(" "),
    solution: q.solution,
    max,
    awarded,
    status: !any ? "unanswered" : awarded === max ? "correct" : awarded === 0 ? "wrong" : "partial",
    studentLabel: parts.map((p) => p.studentFinal).join("  |  "),
    correctLabel: parts.map((p) => p.answerTex).join("  |  "),
    parts
  };
}
function gradeAll(a) {
  const results = QUESTIONS.map((q) => grade(q, a));
  const total = results.reduce((s, r) => s + r.awarded, 0);
  return {
    name: a.name.trim(),
    total,
    max: TOTAL_MARKS,
    percent: Math.round(total / TOTAL_MARKS * 1e3) / 10,
    results,
    correct: results.filter((r) => r.status === "correct").length,
    partial: results.filter((r) => r.status === "partial").length,
    wrong: results.filter((r) => r.status === "wrong").length,
    unanswered: results.filter((r) => r.status === "unanswered").length
  };
}
function plain(s) {
  return String(s).replace(/\\text\{([^}]*)\}/g, "$1").replace(/\\[a-zA-Z]+/g, " ").replace(/[{}$]/g, "").replace(/\s+/g, " ").trim();
}
var statusAr = (s) => s === "correct" ? "\u0635\u062D\u064A\u062D\u0629" : s === "partial" ? "\u062C\u0632\u0626\u064A\u0629" : s === "wrong" ? "\u062E\u0627\u0637\u0626\u0629" : "\u063A\u064A\u0631 \u0645\u064F\u062C\u0627\u0628\u0629";
function buildReport(r) {
  const L = [];
  const line = (s = "") => L.push(s);
  line("=".repeat(64));
  line("\u0627\u062E\u062A\u0628\u0627\u0631 \u0627\u0644\u062C\u0628\u0631 \u2013 \u0627\u0644\u0635\u0641 \u0627\u0644\u062B\u0627\u0645\u0646 \u2013 \u0627\u0644\u0648\u062D\u062F\u0629 \u0627\u0644\u062B\u0627\u0644\u062B\u0629");
  line("\u062A\u0642\u0631\u064A\u0631 \u062A\u0635\u062D\u064A\u062D \u0627\u0644\u0627\u062E\u062A\u0628\u0627\u0631");
  line("=".repeat(64));
  line(`\u0627\u0633\u0645 \u0627\u0644\u0637\u0627\u0644\u0628: ${r.name || "\u2014"}`);
  line(`\u0627\u0644\u0639\u0644\u0627\u0645\u0629 \u0627\u0644\u0646\u0647\u0627\u0626\u064A\u0629: ${r.total} \u0645\u0646 ${r.max}`);
  line(`\u0627\u0644\u0646\u0633\u0628\u0629 \u0627\u0644\u0645\u0626\u0648\u064A\u0629: ${r.percent}%`);
  line(
    `\u0627\u0644\u0625\u062C\u0627\u0628\u0627\u062A: \u0627\u0644\u0635\u062D\u064A\u062D\u0629 ${r.correct} | \u0627\u0644\u062C\u0632\u0626\u064A\u0629 ${r.partial} | \u0627\u0644\u062E\u0627\u0637\u0626\u0629 ${r.wrong} | \u063A\u064A\u0631 \u0627\u0644\u0645\u064F\u062C\u0627\u0628\u0629 ${r.unanswered}`
  );
  line();
  line("-".repeat(64));
  r.results.forEach((q) => {
    line(
      `\u0627\u0644\u0633\u0624\u0627\u0644 ${q.no} \u2014 ${statusAr(q.status)} \u2014 \u0627\u0644\u0639\u0644\u0627\u0645\u0629: ${q.awarded} \u0645\u0646 ${q.max}`
    );
    if (q.label) line(`(${q.label})`);
    if (q.prompt) line(`\u0627\u0644\u0646\u0635: ${plain(q.prompt)}`);
    line(`\u0625\u062C\u0627\u0628\u0629 \u0627\u0644\u0637\u0627\u0644\u0628: ${plain(stripDash(q.studentLabel)) || "\u2014"}`);
    line(`\u0627\u0644\u0625\u062C\u0627\u0628\u0629 \u0627\u0644\u0635\u062D\u064A\u062D\u0629: ${plain(q.correctLabel)}`);
    if (q.blanks) {
      q.blanks.forEach((b, bi) => {
        line(
          `  \u0627\u0644\u0641\u0631\u0627\u063A ${bi + 1}: \u0625\u062C\u0627\u0628\u0629 \u0627\u0644\u0637\u0627\u0644\u0628 [${b.student}] \u2014 \u0627\u0644\u0635\u062D\u064A\u062D\u0629 [${plain(b.answerTex)}] \u2014 ${b.awarded} \u0645\u0646 ${b.max}`
        );
      });
    }
    if (q.parts) {
      q.parts.forEach((p, pi) => {
        line(`  \u0627\u0644\u0641\u0631\u0639 ${pi + 1}: ${plain(p.prompt)}`);
        p.steps.forEach((s) => {
          line(
            `    \u2022 ${plain(s.text)} \u2014 ${s.awarded} \u0645\u0646 ${s.max}${s.matched ? " (\u0645\u064F\u062D\u062A\u0633\u0628\u0629)" : " (\u0644\u0645 \u062A\u064F\u062D\u062A\u0633\u0628)"}`
          );
        });
        line(
          `    \u0627\u0644\u0625\u062C\u0627\u0628\u0629 \u0627\u0644\u0646\u0647\u0627\u0626\u064A\u0629: \u0637\u0627\u0644\u0628 [${p.studentFinal}] \u2014 \u0627\u0644\u0635\u062D\u064A\u062D\u0629 [${plain(p.answerTex)}] \u2014 ${p.finalAwarded} \u0645\u0646 ${p.finalMax}`
        );
        line(`    \u0645\u062C\u0645\u0648\u0639 \u0627\u0644\u0641\u0631\u0639: ${p.awarded} \u0645\u0646 ${p.max}`);
      });
    }
    line(`  \u062E\u0637\u0648\u0627\u062A \u0627\u0644\u062D\u0644 \u0627\u0644\u0646\u0645\u0648\u0630\u062C\u064A\u0629:`);
    q.solution.forEach((s) => line(`    \u2013 ${plain(s)}`));
    line("-".repeat(64));
  });
  line("\u0646\u0647\u0627\u064A\u0629 \u0627\u0644\u062A\u0642\u0631\u064A\u0631.");
  return L.join("\r\n");
}
function reportFileName(name) {
  const clean = (name || "\u0637\u0627\u0644\u0628").replace(/[\\/:*?"<>|]/g, "").replace(/\s+/g, "_").slice(0, 40);
  return `\u062A\u0642\u0631\u064A\u0631-\u0627\u062E\u062A\u0628\u0627\u0631-\u0627\u0644\u062C\u0628\u0631-\u0627\u0644\u0635\u0641-\u0627\u0644\u062B\u0627\u0645\u0646-${clean}.txt`;
}
export {
  ALL_QUESTIONS,
  COUNTS,
  EXAM_TITLE,
  QUESTIONS,
  SECTIONS,
  SECTION_OF,
  TEACHER_PASSWORD,
  TOTAL_MARKS,
  acceptsAnswer,
  buildReport,
  canon,
  emptyAnswers,
  forms,
  grade,
  gradeAll,
  isFilled,
  marksOf,
  matchesStep,
  plain,
  reportFileName
};
