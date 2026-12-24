import { describe, expect, it } from "vitest";
import { blank, fullAttempt } from "./fixtures";
import { items, mark, summarize } from "../lib/report";

function setField(i: number, j: number, v: string) {
  const a = fullAttempt();
  a.w[`${i}:${j}`] = v;
  return a;
}
function without(i: number, j: number) {
  const a = fullAttempt();
  delete a.w[`${i}:${j}`];
  return a;
}

describe("تصحيح الاختيار من متعدد", () => {
  it("الاختيار الخاطئ صفر والصحيح كامل", () => {
    expect(mark(setField(0, 0, "5/8"), 0).score).toBe(0);
    expect(mark(setField(0, 0, "7/8"), 0).score).toBe(2);
    expect(mark(setField(5, 0, "20"), 5).score).toBe(0);
    expect(mark(setField(5, 0, "40"), 5).score).toBe(2);
    expect(mark(setField(4, 0, "4 950 136"), 4).score).toBe(0);
    expect(mark(setField(4, 0, "4 950 163"), 4).score).toBe(2);
  });

  it("صواب وخطأ بعلامة كاملة أو صفرية", () => {
    expect(mark(setField(21, 0, "خطأ"), 21).fields[0]).toBe(0);
    expect(mark(setField(21, 0, "صح"), 21).fields[0]).toBe(1);
    expect(mark(setField(28, 1, "صح"), 28).fields[1]).toBe(0);
    expect(mark(setField(28, 1, "خطأ"), 28).fields[1]).toBe(1);
  });
});

describe("صيغ مكافئة مقبولة", () => {
  it("الكسور العشرية: أصفار زائدة وكتابة عشرية عربية", () => {
    expect(mark(setField(6, 1, "0.60"), 6).fields[1]).toBe(1);
    expect(mark(setField(6, 1, "6/10"), 6).fields[1]).toBe(0);
    expect(mark(setField(6, 1, "٠٫٦"), 6).fields[1]).toBe(1);
    expect(mark(setField(7, 1, "0.048"), 7).fields[1]).toBe(1);
    expect(mark(setField(7, 1, "0.48"), 7).fields[1]).toBe(0);
  });

  it("الكسر العادي يقبل الكسور المكافئة", () => {
    expect(mark(setField(10, 2, "4/5"), 10).fields[2]).toBe(2);
    expect(mark(setField(10, 2, "8/10"), 10).fields[2]).toBe(2);
    expect(mark(setField(10, 2, "0.8"), 10).fields[2]).toBe(0);
    expect(mark(setField(20, 1, "1/20"), 20).fields[1]).toBe(1);
  });

  it("البسط: كتابة البسط وحده أو الكسر كاملاً", () => {
    expect(mark(setField(6, 0, "9"), 6).fields[0]).toBe(1);
    expect(mark(setField(6, 0, "9/10"), 6).fields[0]).toBe(1);
    expect(mark(setField(6, 0, "90"), 6).fields[0]).toBe(0);
    expect(mark(setField(17, 0, "15"), 17).fields[0]).toBe(1);
    expect(mark(setField(17, 0, "15/24"), 17).fields[0]).toBe(1);
  });

  it("رمز المقارنة: > و< و= وكلمات عربية", () => {
    expect(mark(setField(6, 2, ">"), 6).fields[2]).toBe(1);
    expect(mark(setField(6, 2, "أكبر من"), 6).fields[2]).toBe(1);
    expect(mark(setField(6, 2, "<"), 6).fields[2]).toBe(0);
    expect(mark(setField(9, 2, "="), 9).fields[2]).toBe(1);
  });

  it("العدد المركب: يُقبل مع كسر مكافئ ويُرفض غير المركب", () => {
    expect(mark(setField(16, 3, "3 2/5"), 16).fields[3]).toBe(2);
    expect(mark(setField(16, 3, "17/5"), 16).fields[3]).toBe(0);
    expect(mark(setField(16, 3, "3 7/5"), 16).fields[3]).toBe(0);
  });

  it("الترتيب: كامل 5، وموضعان صحيحان درجتان", () => {
    expect(mark(setField(18, 0, "B>A>D>E>C"), 18).fields[0]).toBe(5);
    expect(mark(setField(18, 0, "B,A,D,E,C"), 18).fields[0]).toBe(5);
    expect(mark(setField(18, 0, "B,A,D,C,E"), 18).fields[0]).toBe(3);
  });

  it("العدد بين حدّين: إجابات متعددة صحيحة", () => {
    expect(mark(setField(11, 2, "0.25"), 11).fields[2]).toBe(2);
    expect(mark(setField(11, 2, "0.275"), 11).fields[2]).toBe(2);
    expect(mark(setField(11, 2, "0.23"), 11).fields[2]).toBe(0);
    expect(mark(setField(11, 2, "0.28"), 11).fields[2]).toBe(0);
  });

  it("الساعة: 8:00 و8 و«الثامنة» مقبولة، و8:30 مرفوضة", () => {
    expect(mark(setField(15, 2, "8:00"), 15).fields[2]).toBe(2);
    expect(mark(setField(15, 2, "8"), 15).fields[2]).toBe(2);
    expect(mark(setField(15, 2, "8:30"), 15).fields[2]).toBe(0);
    expect(mark(setField(15, 2, "9:00"), 15).fields[2]).toBe(0);
  });

  it("الوحدات وفاصل الآلاف تُقبل في الإجابة العددية", () => {
    expect(mark(setField(12, 1, "22 470"), 12).fields[1]).toBe(3);
    expect(mark(setField(12, 1, "22,470"), 12).fields[1]).toBe(3);
    expect(mark(setField(12, 1, "22470 ليتر"), 12).fields[1]).toBe(3);
    expect(mark(setField(12, 1, "22407"), 12).fields[1]).toBe(0);
    expect(mark(setField(22, 1, "26 cm"), 22).fields[1]).toBe(2);
  });

  it("مرادفات التعليل: معايير السلّم تُمنح درجة لكل معيار", () => {
    expect(mark(setField(24, 1, "لأنه متوازي أضلاع وفيه زاوية قائمة"), 24).fields[1]).toBe(1);
    expect(mark(setField(24, 1, "لأنه قائم"), 24).fields[1]).toBe(0);
    expect(mark(setField(25, 0, "AEFD مستطيل وبعداه AE و AD متساويان (4 cm)"), 25).fields[0]).toBe(2);
    expect(mark(setField(25, 0, "مستطيل"), 25).fields[0]).toBe(1);
  });
});

describe("علامات جزئية لخطوات الحل", () => {
  it("خطوة صحيحة في مسألة الضرب تمنح درجة الخطوة", () => {
    expect(mark(setField(12, 0, "6×3000=18000"), 12).fields[0]).toBe(1);
    expect(mark(setField(12, 0, "6×3000=18001"), 12).fields[0]).toBe(0);
  });

  it("كتابة الناتج النهائي وحده لا تُحتسب خطوة", () => {
    expect(mark(setField(12, 0, "6×3745=22470"), 12).fields[0]).toBe(0);
    expect(mark(setField(23, 0, "9"), 23).fields[0]).toBe(0);
  });

  it("خطوتان صحيحتان في مسألة البُعد تُمنحان الدرجة كاملة", () => {
    expect(mark(setField(23, 0, "30÷2=15\n15−6=9"), 23).fields[0]).toBe(2);
    expect(mark(setField(23, 0, "30÷2=15"), 23).fields[0]).toBe(1);
  });

  it("محيط المستطيل: خطوة واحدة تكفي لعلامة الخطوة", () => {
    expect(mark(setField(22, 0, "2×(9+4)=26"), 22).fields[0]).toBe(1);
    expect(mark(setField(22, 0, "9×4=36"), 22).fields[0]).toBe(0);
  });
});

describe("بلا إجابة", () => {
  it("المحاولة الفارغة صفر وغير مستعملة", () => {
    const a = blank();
    a.name = "طالب تجريبي";
    const r = mark(a, 0);
    expect(r.used).toBe(false);
    expect(r.score).toBe(0);
    const s = summarize(a);
    expect(s.unansweredSubparts).toBe(29);
    expect(s.total).toBe(0);
  });

  it("حذف إجابة فرع يجعله بلا إجابة", () => {
    const a = without(0, 0);
    expect(mark(a, 0).used).toBe(false);
    expect(items).toHaveLength(29);
  });
});
