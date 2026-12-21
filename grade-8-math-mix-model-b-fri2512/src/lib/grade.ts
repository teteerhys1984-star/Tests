/**
 * محرّك التصحيح — منقول من `src/app/grading.ts` في المصدر مع الحفاظ على
 * معايير التصحيح ووزن كل حقل وسلوك مقارنة الإجابات حرفياً:
 *   · `clean`  : تطبيع النص (حذف التشكيل والمسافات، توحيد الأرقام والرموز).
 *   · `calc`   : مقارنة القيمة العددية للصيغة بالهدف (مع دعم كثير الحدود في س16).
 *   · `checks` : شروط المصدر لكل سؤال، تُرجع درجة كل حقل كما في المصدر.
 * العلامات الجزئية محسوبة بأوزان المصدر نفسها (ومنها 0..2 في س20).
 */
import { LESSONS, itemMarks, items, partId, type Item } from "../data/content";
import { KEYS } from "../data/keys";
import { SAMPLE_POINTS, nearlyEqual, parseExpr, sampleValues, type Node } from "./mathExpr";

export type Answers = Record<string, string>;

export type FieldStatus = "correct" | "partial" | "wrong" | "empty";
export type ItemStatus = "full" | "partial" | "wrong" | "empty";

export interface FieldResult {
  id: string;
  label: string;
  marks: number;
  earned: number;
  status: FieldStatus;
  raw: string;
}

export interface ItemResult {
  n: number;
  g: number;
  main: 0 | 1 | 2;
  max: number;
  earned: number;
  status: ItemStatus;
  fields: FieldResult[];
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

/* ─────────────────────── تطبيع النص ─────────────────────── */

export function clean(s: string): string {
  return s
    .toLowerCase()
    .replace(/(\d)[,٫](?=\d)/g, "$1.")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/[ً-ْـ\s،,؛]/g, "")
    .replace(/([0-9]),(?=[0-9])/g, "$1.")
    .replace(/[−–]/g, "-")
    .replace(/[×·]/g, "*")
    .replace(/÷/g, "/")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/سم|cm/g, "")
    .replace(/\/\//g, "∥");
}

/* ─────────────────────── مقارنة القيم ─────────────────────── */

function onlyX(n: Node): boolean {
  switch (n.t) {
    case "num":
      return true;
    case "var":
      return n.n === "x";
    case "neg":
    case "paren":
      return onlyX(n.a);
    case "sqrt":
      return onlyX(n.a);
    case "pow":
    case "bin":
      return onlyX(n.a) && onlyX(n.b);
  }
}

const POLY_TARGET = (x: number) => -x * x + 6 * x - 1;

/**
 * تقييم صيغة نصية ومقارنتها بالهدف — نظير `calc` في المصدر:
 * يُرفض النص الطويل أو الذي فيه رموز غير مسموحة أو `**`، ويُقارن بست نقاط كما
 * في المصدر. عند `poly` تُقارن العبارة بكثير الحدود @−x^2+6x−1@.
 */
function calc(raw: string, target: number, poly = false): boolean {
  if (!raw || raw.length > 85) return false;
  if (!/^[-0-9.*+/()x√^]+$/.test(raw)) return false;
  if (!poly && raw.includes("x")) return false;
  if (raw.includes("**")) return false;
  const p = parseExpr(raw, poly);
  if (!p.ok || !onlyX(p.ast)) return false;
  const values = sampleValues(p.ast, poly);
  if (!values) return false;
  if (poly) return values.every((v, i) => nearlyEqual(v, POLY_TARGET(SAMPLE_POINTS[i]!.x!)));
  return nearlyEqual(values[0]!, target);
}

const properties = [/طول|اطوال|مساف|ابعاد/, /زاوي|زوايا/, /توازي|تواز/, /تعامد/, /استقام/, /مساح/, /محيط/, /ترتيب/, /منتصف/];

const LETTERS = ["أ", "ب", "ج", "د"];

/** درجات الحقول لسؤال واحد كما في المصدر (رقم = درجة جزئية مسموحة). */
export function checks(i: number, list: string[]): number[] {
  const item = items[i]!;
  const a = list.map(clean);
  const used = new Set<number>();
  let inverse = false;

  return item.marks.map((m, j) => {
    const s = a[j] ?? "";
    if (!s || /ليس|غير|لايساوي|≠/.test(s)) return 0;
    const parts = s.split("=");
    const r = parts.at(-1)!;
    const val = (v: number) => calc(r, v);
    const has = (re: RegExp) => re.test(s);

    const ok = (): boolean | number => {
      // 1..6 — اختيار من متعدد: مفتاح المصدر نفسه (أ، ب، أ، د، ج، ب)
      if (i < 6) return s === clean(LETTERS[KEYS[i]!.index!]!);

      switch (i) {
        case 6:
          return val(-2 / 3);
        case 7:
          return val(8 / 27);
        case 8: {
          const k = properties.findIndex((t) => t.test(s));
          if (k < 0 || used.has(k)) return false;
          used.add(k);
          return true;
        }
        case 9:
          return has(/مركز(ال)?ثقل|ملتقيالمتوسطات|ملتقىالمتوسطات/);
        case 10:
          return j
            ? val(1 / 12) && /^\(?1\/12\)?$/.test(r)
            : has(/10\/12-9\/12|\(10-9\)\/12|20\/24-18\/24/) ||
                (val(1 / 12) && s.includes("-") && !s.startsWith("5/6-3/4"));
        case 11:
          return j
            ? val(-2 / 3) && /^[-(]*2\/-?3\)?$/.test(r)
            : val(-2 / 3) && has(/\*|12\/18/);
        case 12:
          return j
            ? val(0.1) && /^10\^\(?-1\)?$/.test(r)
            : (val(-1) && s.length > 2) || (val(0.1) && s.includes("^")) || s === "10^3/10^4";
        case 13:
          return j
            ? val(18000) && /^1\.80*\*10\^\(?4\)?$/.test(r)
            : (val(18000) && s.includes("^")) || s === "18";
        case 14:
          return val(27) && (j > 0 || s.length > 3);
        case 15:
          return (
            val([2, 3, 5][j]! * Math.sqrt(3)) &&
            /^(?:[235]\*?√\(?3\)?|√\(?3\)?\*[235])$/.test(r)
          );
        case 16:
          return (
            calc(r, 0, true) &&
            !r.includes("(") &&
            (j ? r.split("x").length === 3 : r.split("x").length >= 4)
          );
        case 17:
          return val(4) && (j > 0 || s.length > 2);
        case 18:
          return has(/تقابل|متقابل/) && has(/راس/);
        case 19:
          return j === 0
            ? Number(has(/am=me|me=am|am=em|am=5.*me=5/)) +
                Number(has(/bm=mf|mf=bm|bm=fm|bm=7.*mf=7/))
            : j === 1
              ? has(/تقابل|متقابل|amb=∠?emf|emf=∠?amb|bma=∠?fme/)
              : has(/ضزض|sas|ضلعزاويهضلع|ضلعين.*زاويه|ضلعان.*زاويه/);
        case 20:
          return j ? val(5) : has(/منتصف|منتصفين|واصل.*نصف/);
        case 21:
          return j
            ? has(/تواز|∥|يوازي|متوازي/) && has(/تساو|متساوي|=|نصف|∥.*∥|يوازي.*يوازي/)
            : has(/متوازي(ال)?اضلاع/);
        case 22:
          return j ? has(/منتصف|منتصفين|ينصف/) : s === "k" || s === "النقطهk";
        case 23: {
          const pairs = ["am/ab", "an/ac", "mn/bc"];
          const rev = pairs.map((t) => t.split("/").reverse().join("/"));
          if (!used.size) inverse = rev.includes(s);
          const k = (inverse ? rev : pairs).indexOf(s);
          if (k < 0 || used.has(k)) return false;
          used.add(k);
          return true;
        }
        case 24:
          return j
            ? val(9)
            : (val(9) && s.length > 2) ||
                has(/2\/6=3\/ac|3\/ac=2\/6|ac=18\/2|2ac=18|am\/ab=an\/ac/);
        case 25:
          return j
            ? val(3)
            : (val(3) && s.length > 2) || has(/2\/6=mn\/9|mn\/9=2\/6|6mn=18|am\/ab=mn\/bc/);
        case 26:
          return j ? val(6) : (val(6) && s.length > 2) || has(/ac-an/);
        case 27:
          return has(/متوسط/);
        case 28:
          return j === 0
            ? has(/متوسط|منتصف|ag=4.*gm=2/)
            : j === 1
              ? has(/ag=2\*?(gm|mg)|ag\/gm=2|ag\/am=2\/3|4\/2=2|ثلثي|2:1|2\/3|ag=4=2/)
              : has(/مركز(ال)?ثقل/);
        case 29:
          return j
            ? has(/nb=nc|nc=nb|bn=cn|cn=nb|متساوي/)
            : has(/محور|منصف(ال)?عمودي|عمود(ال)?منصف/);
      }
      return false;
    };

    const v = ok();
    if (typeof v === "number") return Math.max(0, Math.min(m, v));
    return v ? m : 0;
  });
}

/* ─────────────────────── بناء النتيجة ─────────────────────── */

const itemAnswers = (item: Item, answers: Answers) => item.fields.map((_, j) => answers[partId(item.n, j)] ?? "");

function fieldStatus(earned: number, marks: number, raw: string): FieldStatus {
  if (!raw.trim()) return "empty";
  if (earned >= marks) return "correct";
  return earned > 0 ? "partial" : "wrong";
}

/** يبني النتيجة من مصفوفة درجات الحقول (تسمح بتعديل المعلم). */
export function makeResult(scores: number[][], answers: Answers = {}): ExamResult {
  const counts = { correct: 0, partial: 0, wrong: 0, empty: 0 };
  const lessons = LESSONS.map((l) => ({ title: l.title, awarded: 0, max: l.max }));
  let total = 0;

  const resultItems: ItemResult[] = items.map((item, i) => {
    const raws = itemAnswers(item, answers);
    const fields: FieldResult[] = item.fields.map((label, j) => {
      const marks = item.marks[j]!;
      const earned = Math.max(0, Math.min(marks, Number(scores[i]?.[j]) || 0));
      return { id: partId(item.n, j), label, marks, earned, status: fieldStatus(earned, marks, raws[j] ?? ""), raw: raws[j] ?? "" };
    });
    const earned = fields.reduce((s, f) => s + f.earned, 0);
    const max = itemMarks(item);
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
    lessons[item.main]!.awarded += earned;
    return { n: item.n, g: item.g, main: item.main, max, earned, status, fields };
  });

  const max = items.reduce((s, item) => s + itemMarks(item), 0);

  return {
    total,
    max,
    percent: Math.round((total / max) * 1000) / 10,
    counts,
    lessons,
    items: resultItems,
  };
}

/** التصحيح الكامل وفق شروط المصدر. */
export function gradeExam(answers: Answers): ExamResult {
  const scores = items.map((item, i) => checks(i, itemAnswers(item, answers)));
  return makeResult(scores, answers);
}

/** عدد الفروع المكتملة (للتنقل والمراجعة قبل التسليم) */
export function answeredCount(answers: Answers): number {
  return items.reduce((s, item) => s + (itemAnswers(item, answers).every((v) => v.trim()) ? 1 : 0), 0);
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
