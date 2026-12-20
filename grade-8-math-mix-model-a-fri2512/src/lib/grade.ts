/**
 * محرّك التصحيح — منقول من `src/app/api/exam/grading.ts` في المصدر مع الحفاظ على
 * معايير التصحيح وأوزانها وسلوك مقارنة الإجابات، ومقارنة الصيغ الرياضية المكافئة.
 */
import { LESSONS, items, partId, type Item } from "../data/exam";
import { KEYS, type ItemKey } from "../data/keys";
import { nearlyEqual, parseExpr, sampleValues, sameValues } from "./mathExpr";

export type Answers = Record<string, string>;

export type FieldStatus = "correct" | "partial" | "wrong" | "empty";

export interface FieldResult {
  id: string;
  label: string;
  marks: number;
  earned: number;
  status: FieldStatus;
  raw: string;
}

export type ItemStatus = "full" | "partial" | "wrong" | "empty";

export interface ItemResult {
  n: number;
  main: 0 | 1 | 2;
  max: number;
  earned: number;
  status: ItemStatus;
  fields: FieldResult[];
  criteria: number[];
}

export interface LessonResult {
  title: string;
  awarded: number;
  max: number;
}

export interface ExamResult {
  total: number;
  max: number;
  percent: number;
  counts: { correct: number; partial: number; wrong: number; empty: number };
  lessons: LessonResult[];
  items: ItemResult[];
}

/* ─────────────────────── مقارنة الإجابات ─────────────────────── */

export function clean(s: string): string {
  return s
    .toLowerCase()
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/[\sًٌٍَُِّْـ̂]/g, "")
    .replace(/[−–]/g, "-")
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/سم/g, "cm")
    .replace(/sqrt/g, "√")
    .replace(/٫/g, ".")
    .replace(/\|\|/g, "∥");
}

/** هل يعبّر النص عن القيمة العددية n؟ (تُقبل الصيغ المكافئة) */
function eq(s: string, n: number): boolean {
  if (!s || s.length > 150) return false;
  const p = parseExpr(s, false);
  if (!p.ok) return false;
  const v = sampleValues(p.ast, false);
  return !!v && v.length === 1 && nearlyEqual(v[0], n);
}

const UNIT: Record<string, number> = { mm: 10, cm: 1, km: 0.00001, m: 0.01 };

/** الطول: تُقبل الوحدة cm افتراضاً، وتُحوَّل الوحدات الأخرى إلى cm */
function lengthEq(s: string, n: number): boolean {
  const m = s.match(/^(.*?)(mm|cm|km|m)$/);
  return m ? eq(m[1], n * UNIT[m[2]]!) : eq(s, n);
}

/** هل التعبير مطابق للعبارة −x−8 عند نقاط العيّنة الخمس؟ */
function polyOk(s: string): boolean {
  if (!s || s.length > 150) return false;
  const a = parseExpr(s, true);
  const b = parseExpr("-x-8", true);
  if (!a.ok || !b.ok) return false;
  return sameValues(sampleValues(a.ast, true), sampleValues(b.ast, true));
}

const unordered = (s: string) => s.split("").sort().join("");

/** التعبيرات الأصلية للأسئلة لا تُحتسب «خطوة حساب» */
const QUESTION_EXPRESSIONS = [
  "-7/5+-3/5",
  "-7/5-3/5",
  "2/15*(-21/14)",
  "(10^3)^2/10^-1",
  "21.5*10^-3*3*10^4",
  "(-2)^3+3^2",
];

/**
 * معايير التصحيح لكل سؤال — الترتيب مطابق تماماً لمصفوفة الأوزان في المصدر.
 * القيمة المرجعة: تحقق المعيار (boolean) أو نسبة جزئية (number ≤ 1).
 */
export function checks(i: number, list: string[]): (boolean | number)[] {
  const a = list.map(clean);
  const w = a[0] ?? "";
  const f = a.at(-1) ?? "";
  const r = f.split("=").at(-1) ?? "";
  const v = (n: number) => (i >= 20 ? lengthEq(r, n) : eq(r, n));
  const has = (re: RegExp) => re.test(w);
  const calc = (n: number) =>
    w.length > 1 &&
    /[+*/^√]|.-/.test(w) &&
    w
      .split("=")
      .some(
        (s) => !QUESTION_EXPRESSIONS.includes(s) && eq(s, n),
      );
  const circle =
    /محيط|مار.*ر[ؤو]وس|خارجي|تحيط|تمر.*ر[ؤو]وس/.test(f) && !/داخل|ليست/.test(f);

  if (i < 6) return [f === String(KEYS[i].correct)];

  switch (i) {
    case 6:
      return [v(1.25) || (list[0] ?? "").trim() === "1 1/4"];
    case 7:
      return [v(1 / 9)];
    case 8:
      return [circle];
    case 9:
      return [has(/اضلاع|اضلع|ضلع.*ضلع.*ضلع/)];
    case 10:
      return [calc(-2) || (has(/^-7[+-]-?3$/) && eq(w, -10)), v(-2)];
    case 11:
      return [
        calc(-0.2) || has(/^(-?42|15\*14|2\*21)$/),
        v(-0.2) && /^(?:-1\/5|1\/-5)$/.test(r) ? 1 : v(-0.2) ? 0.5 : 0,
      ];
    case 12:
      return [
        calc(1e7) || has(/^(10\^6|6-\(-1\)|3\*2|6\+1)$/),
        v(1e7) && /^10\^\(?\+?7\)?$/.test(r) ? 1 : v(1e7) ? 0.5 : 0,
      ];
    case 13:
      return [
        calc(645) || has(/^(64\.5|21\.5\*3|-3\+4)$/),
        v(645) && /^(6\.450*\*10\^\(?2\)?|645(?:\.0+)?)$/.test(r) ? 1 : v(645) ? 0.5 : 0,
      ];
    case 14:
      return [calc(1), v(1)];
    case 15:
      return [
        ...[2, 3].map((n, j) => {
          const t = (a[j] ?? "").split("=").at(-1)!;
          return eq(t, n * Math.SQRT2) && t.includes("√") && !/√\(?(8|18)/.test(t);
        }),
        v(Math.SQRT2),
      ];
    case 16:
      return [
        polyOk(w.split("=").at(-1)!) && !/[()]/.test(w) && w.length >= 7,
        polyOk(r) && !/[()]/.test(r) && (r.match(/x/g) || []).length === 1,
      ];
    case 17:
      return [calc(-9), v(-9)];
    case 18:
      return [
        has(/ab=cd|cd=ab|ab=dc|dc=ab|متقابل|تبادل|∠.*=∠/),
        has(/bc=da|da=bc|bc=ad|ad=bc|متقابل|تبادل/),
        has(/مشترك|ac=ca|ac=ac|ca=ac|محصور/),
        /^(?:حاله)?(?:ضضض|ضزض|زضز|sss|sas|asa|.*ضلع.*ضلع.*ضلع.*|.*زاويه.*ضلع.*زاويه.*|.*ضلع.*زاويه.*ضلع.*)$/.test(
          f,
        ),
      ];
    case 19:
      return [
        has(/تناظر|متناظر|تطابق|طبوق|متقابل/),
        /^(∠?b=∠?d|∠?d=∠?b|∠?abc=∠?cda|∠?cda=∠?abc)$/.test(f.replace(/[∠()]/g, "")) ||
          /متساويتان/.test(f),
      ];
    case 20:
      return [
        has(/منتصف|am=mb/),
        has(/واز|∥/),
        has(/nمنتصف|ينصف|تنصف|an=nc|مبرهنهالمنتصف|منتصف\[?ac/),
        v(4),
      ];
    case 21:
      return [calc(6) || has(/bc\/2|نصف|منتصف/), v(6)];
    case 22:
      return [
        has(/منتصف|انصاف|an=nc.*bp=pc/),
        /^(np∥ab|ab∥np|npيوازيab|abيوازيnp)$/.test(
          f.replace(/[()]/g, "").replace(/pn/g, "np").replace(/ba/g, "ab"),
        ),
      ];
    case 23: {
      const parts = f
        .replace(/[()[\]]/g, "")
        .replace(/[:÷]/g, "/")
        .replace(/[a-f]{2}/g, unordered)
        .split("=");
      const sets = [
        ["ae/ab", "af/ac", "ef/bc"],
        ["ab/ae", "ac/af", "bc/ef"],
      ].map((set) => set.map((s) => parts.includes(s)));
      const best = sets.sort((x, y) => y.filter(Boolean).length - x.filter(Boolean).length)[0];
      return [
        ...best,
        best.every(Boolean) &&
          (parts.length === 3 ||
            (parts.length === 4 &&
              parts.some((t) => eq(t, parts.includes("ae/ab") ? 1 / 3 : 3)))),
      ];
    }
    case 24:
      return [calc(9) || has(/3\/ab=4\/12|ae\/ab=af\/ac|4\/12=3\/ab/), v(9)];
    case 25:
      return [calc(6) || has(/ab-ae/), v(6)];
    case 26:
      return [calc(5) || has(/ef\/15=4\/12|ef\/bc=af\/ac|4\/12=ef\/15/), v(5)];
    case 27:
      return [has(/محور|oa=ob|ob=oa|متساوي/), v(5)];
    case 28:
      return [has(/محور|oc=ob|ob=oc|متساوي/), v(5)];
    case 29:
      return [
        has(/oa=oc|oc=oa|متساوي.*بعد|oa=ob=oc|المحاور.*نقطه|محاور.*تتلاقي/),
        /^(نعم|تقع|بلي|بلى|صحيح)/.test(f),
      ];
    default:
      return [circle && f.includes("مركز")];
  }
}

/* ─────────────────────── بناء النتيجة ─────────────────────── */

const itemAnswers = (item: Item, answers: Answers) =>
  item.fields.map((_, j) => answers[partId(item.n, j)] ?? "");

function fieldMarks(k: ItemKey, j: number) {
  return k.fieldCriteria[j].reduce((s, c) => s + k.weights[c], 0);
}

function fieldStatus(earned: number, marks: number, raw: string): FieldStatus {
  if (!raw.trim()) return "empty";
  if (earned >= marks) return "correct";
  return earned > 0 ? "partial" : "wrong";
}

/** يبني النتيجة كاملة من درجات المعايير (تسمح بتعديل المعلم) */
export function makeResult(criteria: number[][], answers: Answers = {}): ExamResult {
  let total = 0;
  const counts = { correct: 0, partial: 0, wrong: 0, empty: 0 };
  const lessonTotals = LESSONS.map((l) => ({ title: l.title, awarded: 0, max: l.max }));

  const resultItems: ItemResult[] = items.map((item, i) => {
    const k = KEYS[i];
    const raws = itemAnswers(item, answers);
    const fields: FieldResult[] = k.fieldCriteria.map((group, j) => {
      const awarded = group.reduce((s, c) => s + (criteria[i]?.[c] ?? 0), 0);
      const marks = fieldMarks(k, j);
      const earned = Math.max(0, Math.min(marks, awarded));
      return {
        id: partId(item.n, j),
        label: item.fields[j],
        marks,
        earned,
        status: fieldStatus(earned, marks, raws[j]),
        raw: raws[j],
      };
    });
    const earned = fields.reduce((s, x) => s + x.earned, 0);
    const max = fields.reduce((s, x) => s + x.marks, 0);
    const anyAnswered = fields.some((f) => f.status !== "empty");
    const status: ItemStatus = !anyAnswered
      ? "empty"
      : earned >= max
        ? "full"
        : earned > 0
          ? "partial"
          : "wrong";
    counts[status === "full" ? "correct" : status] += 1;
    total += earned;
    lessonTotals[item.main].awarded += earned;
    return { n: item.n, main: item.main, max, earned, status, fields, criteria: criteria[i] };
  });

  return {
    total,
    max: 100,
    percent: Math.round((total / 100) * 1000) / 10,
    counts,
    lessons: lessonTotals,
    items: resultItems,
  };
}

/** التصحيح الكامل: يحسب درجات المعايير ثم يبني النتيجة. */
export function gradeExam(answers: Answers): ExamResult {
  const criteria = items.map((item, i) =>
    checks(i, itemAnswers(item, answers)).map((b, j) => Number(b) * KEYS[i].weights[j]),
  );
  return makeResult(criteria, answers);
}

/** الحالة الحالية لكل حقل (للتنقل والمراجعة قبل التسليم) */
export function answeredCount(answers: Answers): number {
  return items.reduce(
    (s, item) => s + (itemAnswers(item, answers).every((v) => v.trim()) ? 1 : 0),
    0,
  );
}

export function missingParts(answers: Answers): { n: number; fields: string[] }[] {
  return items
    .map((item) => ({
      n: item.n,
      fields: item.fields.filter((_, j) => !(itemAnswers(item, answers)[j] ?? "").trim()),
    }))
    .filter((x) => x.fields.length > 0);
}

export function fmtMarks(n: number): string {
  if (n === 1) return "علامة واحدة";
  if (n === 2) return "علامتان";
  return `${n} علامة`;
}
