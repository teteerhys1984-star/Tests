/**
 * أنواع بيانات الاختبار — نسخة منقولة حرفيًّا عن بنية المصدر
 * (`5th-Arabic-U1U2U3L1/index.html`، الثابت QUESTIONS وبنية SECTIONS).
 *
 * كل نص عربي، وكل خيار، وكل مفتاح إجابة، وكل علامة، وكل شرح هنا منقول كما هو
 * من المصدر دون إعادة صياغة. لم يُضف أي `hints` ولم يُحذف أي شرح أو تغذية راجعة
 * تظهر بعد الإجابة أو التسليم.
 */

/* ---------------- أقسام الاختبار (SECTIONS في المصدر) ---------------- */

export type SectionId = "reading" | "grammar" | "spelling";

export interface Section {
  id: SectionId;
  label: string;
  /** صنف CSS الأصلي: sec-reading / sec-grammar / sec-spelling. */
  cls: string;
  color: string;
}

export const SECTIONS: Record<SectionId, Section> = {
  reading: { id: "reading", label: "الفهم القرائي", cls: "sec-reading", color: "#79AFA5" },
  grammar: { id: "grammar", label: "قواعد اللغة", cls: "sec-grammar", color: "#51447A" },
  spelling: { id: "spelling", label: "الإملاء", cls: "sec-spelling", color: "#D9A86C" },
};

/** أسماء الحروف الخيارية كما في المصدر. */
export const OPT_LETTERS = ["أ", "ب", "ج", "د", "هـ"] as const;
export const BRANCH_LETTERS = ["أ", "ب", "ج", "د"] as const;

/* ---------------- حالة المفتاح (KEY_STATUS في المصدر) ---------------- */

export type KeyStatus = "official" | "proposed" | "manual";

export interface KeyStatusMeta {
  label: string;
  cls: string;
  /** اسم أيقونة SVG داخل المكوّن (لا تُخزَّن HTML هنا). */
  icon: "check" | "info" | "pen";
}

export const KEY_STATUS: Record<KeyStatus, KeyStatusMeta> = {
  official: { label: "معتمدة رسميًا", cls: "b-official", icon: "check" },
  proposed: {
    label: "إجابة مقترحة من المنصة — غير معتمدة رسميًا",
    cls: "b-proposed",
    icon: "info",
  },
  manual: {
    label: "تحتاج تصحيحًا يدويًا — لا مفتاح معتمد",
    cls: "b-manual",
    icon: "pen",
  },
};

/* ---------------- محتوى السؤال المعروض (stimulus) ---------------- */

export interface PassageBlock {
  kind: "passage";
  title?: string;
  paragraphs: string[];
}

export interface PoemBlock {
  kind: "poem";
  title?: string;
  poet?: string;
  /** كل بيت: [الشطر الأول, الشطر الثاني]. */
  verses: [string, string][];
}

export interface Stimulus {
  label: string;
  blocks: (PassageBlock | PoemBlock)[];
}

/* ---------------- الفروع ---------------- */

interface BranchBase {
  id: string;
  marks: number;
  difficulty: string;
  prompt: string;
  keyStatus: KeyStatus;
  keyNote?: string;
  rule: string;
  explain: string;
  whyWrong?: string;
}

export interface McqBranch extends BranchBase {
  type: "mcq";
  options: string[];
  correct: number;
}

export interface WordPickBranch extends BranchBase {
  type: "wordpick";
  words: string[];
  correct: number;
}

export interface FillBranch extends BranchBase {
  type: "fill";
  /** الصيغ المقبولة (تُقارن بعد تطبيع عربي: تشكيل، همزات، مسافات). */
  accept: string[];
}

export interface TfBranch extends BranchBase {
  type: "tf";
  isTrue: boolean;
  judgeMarks: number;
  fixMarks: number;
  fixes: string[];
  correctFix: number;
}

export interface ClassifyItem {
  text: string;
  correct: number;
}

export interface ClassifyBranch extends BranchBase {
  type: "classify";
  categories: string[];
  items: ClassifyItem[];
}

export interface SlotDef {
  label: string;
  correct: number;
}

export interface SlotsBranch extends BranchBase {
  type: "slots";
  bank: string[];
  slots: SlotDef[];
}

export interface OpenBranch extends BranchBase {
  type: "open";
  /** إجابة استرشادية للمعلم (لا تُعرض للطالب قبل التصحيح). */
  guidance: string;
}

export type Branch =
  | McqBranch
  | WordPickBranch
  | FillBranch
  | TfBranch
  | ClassifyBranch
  | SlotsBranch
  | OpenBranch;

/* ---------------- الأسئلة ---------------- */

export interface Question {
  id: string;
  section: SectionId;
  title: string;
  studentRef: string;
  refText: string;
  refFiles: string[];
  stimulus: Stimulus | null;
  branches: Branch[];
}

/* ---------------- إجابات الطالب ---------------- */

/** قيمة إجابة صح/خطأ: الحكم + اختيار التصحيح (إن كان الحكم «خطأ»). */
export interface TfAnswer {
  judge?: "صح" | "خطأ";
  fix?: number;
}

/**
 * قيمة الإجابة المحفوظة لكل فرع:
 *  · mcq / wordpick / fill → رقم الخيار أو النص
 *  · tf → كائن {judge, fix}
 *  · classify / slots → كائن فهارس {itemIndex: categoryIndex}
 */
export type AnswerValue = number | string | TfAnswer | Record<number, number> | undefined;

export type Answers = Record<string, AnswerValue>;
