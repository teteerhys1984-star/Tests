// أنواع بيانات الاختبار

export type FigId =
  | "spring"
  | "bus-table"
  | "lift"
  | "tug"
  | "graph"
  | "scale-arrow"
  | "cart-work"
  | "bus-ref"
  | "cart-forces";

export interface Source {
  unit: string;
  lessonNo: number;
  lessonTitle: string;
  pages: string;
  file: string;
  topic: string;
  fromBook: string[]; // معلومات/قوانين/قيم منقولة من الكتاب
  authored: string; // المسألة الجديدة المصاغة للتقييم
  figure?: string; // الرسم المعاد إنشاؤه
}

export interface KeyInfo {
  answer: string; // الإجابة النهائية ($ للرياضيات)
  solution: string[]; // خطوات الحل
  law: string; // القانون أو المبدأ
  units: string; // الوحدات الصحيحة
  errors: string[]; // أخطاء شائعة
  alts: string[]; // إجابات بديلة مقبولة
}

interface Base {
  id: string;
  marks: number;
  prompt: string;
  key: KeyInfo;
}

export interface McqPart extends Base {
  kind: "mcq";
  options: string[];
  correct: number;
}

export type ClozeItem = string | { opts: string[]; correct: number };
export interface ClozePart extends Base {
  kind: "cloze";
  parts: ClozeItem[];
}

export interface TfItem {
  text: string;
  truth: boolean;
  marks: number;
  fix?: { prompt: string; opts: string[]; correct: number; marks: number };
}
export interface TfPart extends Base {
  kind: "tf";
  items: TfItem[];
}

export interface MatchPart extends Base {
  kind: "match";
  opts: string[];
  rows: { text: string; correct: number }[];
}

export interface ResultAlt {
  value: number;
  units: string[];
  tol?: number; // نسبية، الافتراضي 0.005
}
export interface CalcStep {
  sym: string; // رمز المطلوب (TeX) لحقل النتيجة
  lawRe?: string[]; // تعابير نمطية على السطر المطبَّع
  sub?: number[][]; // مجموعات أرقام بديلة تدل على التعويض
  res: ResultAlt[];
  ecf?: (prev: number) => ResultAlt[]; // نقل الخطأ من الخطوة السابقة
  marks: { law: number; sub: number; val: number; unit: number };
}
export interface CalcPart extends Base {
  kind: "calc";
  sheet: boolean; // ورقة الحل (قانون/تعويض) أم نتيجة فقط
  steps: CalcStep[];
  dir?: { prompt: string; opts: string[]; correct: number; marks: number };
}

export interface ArrowPart extends Base {
  kind: "arrow";
  scaleText: string; // نص مقياس الرسم
  origin: { x: number; y: number }; // سم من الزاوية العلوية اليسرى
  grid: { w: number; h: number };
  correct: { dir: "L" | "R" | "U" | "D"; len: number };
  marksDir: number;
  marksLen: number;
  bodyLabel: string;
}

export type Part = McqPart | ClozePart | TfPart | MatchPart | CalcPart | ArrowPart;

export interface Question {
  no: number;
  intro: string; // نص المسألة المشترك
  fig?: FigId;
  parts: Part[]; // 3 فروع بالضبط
  source: Source;
}

// إجابات الطالب
export interface CalcAnswer {
  lines: string[];
  finals: string[];
  dir: number | null;
}
export interface TfAnswer {
  v: boolean | null;
  fix: number | null;
}
export interface ArrowAnswer {
  dir: "L" | "R" | "U" | "D" | null;
  len: number;
}
export type AnswerValue =
  | number // mcq
  | number[] // cloze / match (-1 = فارغ)
  | TfAnswer[]
  | CalcAnswer
  | ArrowAnswer;
export type Answers = Record<string, AnswerValue | undefined>;

export interface PartResult {
  id: string;
  earned: number;
  max: number;
  status: "full" | "partial" | "wrong" | "none";
  detail: { label: string; earned: number; max: number }[];
}
