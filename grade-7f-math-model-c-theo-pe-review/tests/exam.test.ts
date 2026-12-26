import { describe, expect, it } from "vitest";
import { groups, grand, items, itemTotal, total } from "../src/exam";
import { blank, mark, parts, type Attempt } from "../src/grade";
import { buildPayload } from "../src/submit";

// إجابات صحيحة كاملة لكل فرع (بالترتيب نفسه لفراغات الفرع)، حسب المفتاح الأصلي للورقة
const GOOD: string[][] = [
  ["متتامتان"],
  ["متكاملتان"],
  ["الرأس", "متساويان"],
  ["متجاورتان"],
  ["داخلاً", "خارجاً"],
  ["متوازيان"],
  ["متوازي أضلاع"],
  ["مستطيل"],
  ["مستطيل"],
  ["معين"],
  ["محور القطعة المستقيمة"],
  ["معين"],
  ["معين"],
  ["مربع"],
  ["مربع"],
  ["مربع"],
  ["مربع"],
  ["الاستقامة", "الأطوال", "قياسات الزوايا", "الاتجاه"],
  ["شكل يطابقه"],
  ["A′ منتصف القطعة"],
  ["مستقيم يوازيه"],
  ["نصف مستقيم"],
  ["قطعة مستقيمة", "توازيها", "تساويها"],
  ["دائرة", "نصف القطر"],
  ["4", "نقطة تقاطع القطرين", "2", "نقطة تقاطع القطرين", "2", "نقطة تقاطع القطرين", "عدد لانهائي", "مركز الدائرة", "لا يوجد", "نقطة تقاطع القطرين", "1", "لا يوجد", "3", "لا يوجد"],
];

function attemptWith(answers: (string[] | undefined)[], name = "طالب تجريبي"): Attempt {
  const a = blank();
  a.name = name;
  a.work = items.map((_, i) => ({ fields: answers[i] ?? [] }));
  return a;
}
const allGood = () => attemptWith(GOOD);
/** محاولة فيها إجابة واحدة فقط في الفرع ذي الفهرس i (0 = السؤال 1). */
function attemptAt(i: number, fields: string[], name = "طالب تجريبي"): Attempt {
  const a = blank();
  a.name = name;
  a.work = items.map((_, k) => ({ fields: k === i ? fields : [] }));
  return a;
}
const score = (a: Attempt) => items.reduce((s, _, i) => s + mark(a, i).score, 0);

describe("بنية الاختبار والدرجات (مطابقة للورقة الأصلية)", () => {
  it("25 سؤالاً مرقّماً بالترتيب 1–25 دون تكرار", () => {
    expect(items.map((t) => t.no)).toEqual(Array.from({ length: 25 }, (_, k) => k + 1));
  });

  it("ثلاثة أقسام: 21 + 3 + 1 سؤالاً", () => {
    expect(groups.map((g) => g.length)).toEqual([21, 3, 1]);
  });

  it("مجموع الدرجات 100 محسوباً من علامات الفراغات (لا افتراض)، وكل قسم يساوي مجموع فروعه", () => {
    expect(total(0)).toBe(70);
    expect(total(1)).toBe(16);
    expect(total(2)).toBe(14);
    expect(grand).toBe(100);
    expect(total(0) + total(1) + total(2)).toBe(grand);
    expect(items.reduce((s, _, i) => s + itemTotal(i), 0)).toBe(grand);
  });

  it("46 فراغاً إجمالاً (جدول السؤال 25 فيه 14 خانة)", () => {
    expect(items.reduce((s, t) => s + t.blanks.length, 0)).toBe(46);
    expect(items[24].blanks).toHaveLength(14);
  });

  it("لا توجد تلميحات (hints) في بيانات الاختبار", () => {
    const text = JSON.stringify(items).toLowerCase();
    expect(text).not.toMatch(/hint|تلميح/);
  });

  it("الإجابة الكاملة الصحيحة تعطي 100 من 100", () => {
    const a = allGood();
    items.forEach((_, i) => expect(mark(a, i).score).toBe(itemTotal(i)));
    expect(score(a)).toBe(100);
  });
});

describe("التصحيح والعلامات الجزئية", () => {
  it("إجابات مرادفة مقبولة (الصيغ المتكافئة والهمزات والتاء المربوطة)", () => {
    const a = attemptWith([["متتامتين"]]);
    expect(mark(a, 0).score).toBe(3);
    expect(mark(attemptAt(6, ["متوازي اضلاع"]), 6).score).toBe(3);
    expect(mark(attemptAt(10, ["محور تناظر القطعة"]), 10).score).toBe(3);
  });

  it("الإجابة الخاطئة صفر، والفراغ الفارغ لا يُحتسب مُجاباً", () => {
    const a = attemptWith([["متوازيان"]]);
    expect(mark(a, 0).score).toBe(0);
    expect(mark(a, 0).used).toBe(true);
    expect(mark(blank(), 0).used).toBe(false);
  });

  it("السؤال 3: فراغ الرأس والتساوي يُمنحان بشكل مستقل (2 + 2)", () => {
    expect(parts(attemptAt(2, ["الرأس", "متساوٍ"]), 2)).toEqual([2, 2]);
    expect(parts(attemptAt(2, ["الضلع", "متساوٍ"]), 2)).toEqual([0, 2]);
  });

  it("السؤال 5: الكلمتان «داخلاً» و«خارجاً» بأي ترتيب، ولا تُحسب الكلمة المكررة مرتين", () => {
    expect(parts(attemptAt(4, ["خارجاً", "داخلاً"]), 4)).toEqual([2, 2]);
    expect(parts(attemptAt(4, ["داخلاً", "داخلاً"]), 4)).toEqual([2, 0]);
  });

  it("السؤال 18: الاستقامة والأطوال وقياسات الزوايا (بأي ترتيب) و«الاتجاه» أو «الموقع»", () => {
    expect(parts(attemptAt(17, ["الأطوال", "الاستقامة", "قياسات الزوايا", "الموقع"]), 17)).toEqual([2, 2, 2, 2]);
    expect(parts(attemptAt(17, ["الاستقامة", "الاستقامة", "الزوايا", "الاتجاه"]), 17)).toEqual([2, 0, 2, 2]);
  });

  it("السؤال 23: الكلمات الثلاث بأي ترتيب تُقبل، وتُحسب كل كلمة مرة واحدة", () => {
    expect(parts(attemptAt(22, ["تساويها", "قطعة مستقيمة", "توازيها"]), 22)).toEqual([3, 3, 3]);
    expect(parts(attemptAt(22, ["قطعة مستقيمة", "قطعة مستقيمة", "توازيها"]), 22)).toEqual([3, 0, 3]);
  });

  it("الأسئلة ذات الإجابة الجزئية المعرّفة في المفتاح تعطي نصف العلامة (floor(m/2))", () => {
    expect(mark(attemptAt(18, ["شكل"]), 18).score).toBe(1); // السؤال 19
    expect(mark(attemptAt(19, ["A′"]), 19).score).toBe(1); // السؤال 20
    expect(mark(attemptAt(20, ["مستقيم"]), 20).score).toBe(1); // السؤال 21
    expect(mark(attemptAt(21, ["نصف"]), 21).score).toBe(1); // السؤال 22
    expect(mark(attemptAt(23, ["دائرة", "القطر"]), 23).parts).toEqual([2, 1]); // السؤال 24
  });

  it("السؤال 25: الجدول كله صحيح = 14، وخانة واحدة خاطئة تُنقص درجة واحدة", () => {
    const table = GOOD[24];
    expect(mark(attemptWith([...GOOD.slice(0, 24), table]), 24).score).toBe(14);
    const wrong = [...table];
    wrong[0] = "3";
    expect(mark(attemptWith([...GOOD.slice(0, 24), wrong]), 24).score).toBe(13);
  });

  it("السؤال 15 (مراجعة المعلّم): تُقبل مربع ومتوازي أضلاع ومستطيل كما هو مكتوب في المفتاح", () => {
    expect(mark(attemptAt(14, ["مربع"]), 14).score).toBe(3);
    expect(mark(attemptAt(14, ["متوازي أضلاع"]), 14).score).toBe(3);
    expect(mark(attemptAt(14, ["مستطيل"]), 14).score).toBe(3);
    expect(mark(attemptAt(14, ["معين"]), 14).score).toBe(0);
  });

  it("تعديل المعلّم للدرجة يتقدّم على التصحيح التلقائي", () => {
    const a = attemptWith([["معين"]]);
    a.adjust = { 9: 3 };
    expect(mark(a, 9).score).toBe(3);
    expect(mark(a, 9).auto).toBe(0);
  });
});

describe("حمولة Google Sheets (من الدوال الحتمية نفسها)", () => {
  it("تحتوي الحقول المطلوبة وتطابق المجاميع", () => {
    const p = buildPayload({
      attempt: allGood(),
      attemptId: "att-1",
      startAt: "2026-12-26T10:00:00.000Z",
      submitAt: "2026-12-26T10:30:05.000Z",
      elapsedSec: 1805,
    });
    expect(Object.keys(p).sort()).toEqual(
      ["token", "attemptId", "examId", "examTitle", "startAt", "submitAt", "elapsedSec", "summary", "lessons", "details", "reportText", "studentName"].sort(),
    );
    expect(p.examId).toBe("grade-7f-math-model-c-theo-pe-review");
    expect(p.summary.total).toBe(100);
    expect(p.summary.max).toBe(100);
    expect(p.summary.percentage).toBe(100);
    expect(p.summary.fullQuestions).toBe(3);
    expect(p.summary.correctSubparts).toBe(25);
    expect(p.summary.unansweredSubparts).toBe(0);
    expect(p.lessons.map((l) => l.max)).toEqual([70, 16, 14]);
    expect(p.lessons.reduce((s, l) => s + l.awarded, 0)).toBe(100);
    expect(p.details).toHaveLength(25);
    expect(p.details.every((d) => d.status === "correct")).toBe(true);
    expect(p.reportText).toContain("الطالب: طالب تجريبي");
    expect(p.reportText).not.toContain("|");
  });

  it("الفروع غير المُجابة تُحسب بلا إجابة، ولا تُحسب ضمن الصحيحة", () => {
    const p = buildPayload({
      attempt: attemptWith([["متتامتان"]]),
      attemptId: "x",
      startAt: "a",
      submitAt: "b",
      elapsedSec: 0,
    });
    expect(p.summary.correctSubparts).toBe(1);
    expect(p.summary.unansweredSubparts).toBe(24);
    expect(p.summary.total).toBe(3);
    expect(p.details[0].status).toBe("correct");
    expect(p.details[1].status).toBe("unanswered");
  });
});
