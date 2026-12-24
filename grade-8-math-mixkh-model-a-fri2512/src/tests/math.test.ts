import { describe, expect, it } from "vitest";
import { bank, keyBank, publicBank, qmarks } from "@/server/bank";
import { gradeAll, gradeBranch } from "@/server/grade";
import { SEP, titles } from "@/lib/types";
import { sum } from "@/lib/report";

/** ترجمة اختبار scripts/selftest.ts في المصدر إلى Vitest، مع تدقيق إضافي. */
describe("محتوى بنك الأسئلة والتصحيح (مطابق لمصدر 8th-Math-Mixkh-Model-A-FRI2512)", () => {
  it("عدد الأسئلة والأجزاء وتوزيع العلامات كما في المصدر", () => {
    expect(bank).toHaveLength(20);
    expect(bank.filter((q) => q.sec === 0)).toHaveLength(10);
    expect(bank.filter((q) => q.sec === 1)).toHaveLength(10);
    expect(qmarks).toEqual([4, 4, 5, 6, 6, 8, 4, 5, 3, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5]);
    // مجموعة الهندسة 50 والجبر 50، والمجموع 100 (مستخرج من أوزان المصدر لا مفترض)
    expect(sum(qmarks.slice(0, 10))).toBe(50);
    expect(sum(qmarks.slice(10))).toBe(50);
    expect(sum(qmarks)).toBe(100);
    expect(titles).toEqual(["الهندسة", "الجبر"]);
    expect(qmarks).toEqual(bank.map((q) => sum(q.br.map((b) => b.w))));
    expect(publicBank().map((q) => q.m)).toEqual(qmarks);
    expect(keyBank(false).every((k) => k.src === "")).toBe(true);
    expect(keyBank(true).every((k) => k.src.length > 0)).toBe(true);
  });

  it("كل إجابة نموذجية تأخذ العلامة الكاملة، والإجابة الفارغة تأخذ صفراً", () => {
    for (const q of bank) {
      q.br.forEach((b, j) => {
        let ans = "";
        if (b.k === "choice" || b.k === "select") ans = String(b.idx);
        else if (b.k === "proof") ans = b.cr!.map((c) => c.all.map((g) => g[0]).join(" ")).join(" ");
        else if (b.k === "sci") ans = b.a![0].replace("*", "×");
        else if (b.k === "rad") ans = "5√(2)";
        else ans = b.a![0];
        expect(gradeBranch(b, ans), `${q.id}.${j} model "${ans}"`).toBe(b.w);
        expect(gradeBranch(b, ""), `${q.id}.${j} empty`).toBe(0);
        if (b.k === "proof") {
          expect(b.w).toBe(b.cr!.length);
          expect(gradeBranch(b, "نص عشوائي لا علاقة له")).toBe(0);
        }
      });
    }
    const all = gradeAll(bank.map((q) => q.br.map(() => "")));
    expect(all.flat().every((x) => x === 0)).toBe(true);
    const full = gradeAll(
      bank.map((q) =>
        q.br.map((b) =>
          b.k === "choice" || b.k === "select"
            ? String(b.idx)
            : b.k === "proof"
              ? b.cr!.map((c) => c.all.map((g) => g[0]).join(" ")).join(" ")
              : b.k === "sci"
                ? b.a![0].replace("*", "×")
                : b.k === "rad"
                  ? "5√(2)"
                  : b.a![0],
        ),
      ),
    );
    expect(sum(full.flat())).toBe(100);
  });

  it("يقبل الصيغ المكافئة رياضياً ويرفض الصيغ الخاطئة (اختبارات المصدر)", () => {
    const g = (id: string, j: number, a: string) =>
      gradeBranch(bank.find((q) => q.id === id)!.br[j], a);
    const eqs: [string, number, string, boolean][] = [
      ["g1", 0, "AE = 4.5 cm", true], ["g1", 0, "9/2", true], ["g1", 0, "4.6", false],
      ["g1", 1, "9.3", true], ["g1", 1, "28/3", true], ["g1", 1, "9.33", true], ["g1", 1, "9", false],
      ["g4", 2, "15/2", true], ["g4", 4, "50°", true], ["g4", 4, "٥٠", true],
      ["g6", 0, "x+9", true], ["g6", 0, "9 + x", true], ["g6", 0, "x", false], ["g6", 1, "3+y", true],
      ["g6", 4, "x = 27/5", true], ["g9", 0, "11.25", true], ["g9", 0, "BC=45/4", true],
      ["g10", 0, "(6, 1)", true], ["g10", 0, "M'(6,1)", true], ["g10", 0, "(1,6)", false],
      ["g10", 1, "(−4,−5)", true],
      ["a1", 0, "9/4", true], ["a1", 0, "2.25", true], ["a1", 0, "(3/2)^(2)", true],
      ["a1", 1, "1/4", true], ["a1", 1, "0.25", true], ["a1", 1, "-1/4", false], ["a1", 3, "5^(3)", true],
      ["a2", 2, "−5/12", true], ["a2", 2, "-10/24", true], ["a2", 2, "5/12", false],
      ["a3", 1, "7+2x", true], ["a3", 1, "F=2x+7", true], ["a3", 1, "2x-7", false],
      ["a3", 3, "1-a+b", true], ["a3", 3, "b-a+1", true], ["a3", 3, "3-a+b", false],
      ["a4", 1, "5√2", true], ["a4", 1, "5√(2)", true], ["a4", 1, "√50", false],
      ["a4", 1, "5×√(2)", true], ["a4", 1, "7.07", false],
      ["a5", 1, "1", true], ["a5", 3, "3", true],
      ["a6", 0, "−a−b", true], ["a6", 0, "-(a+b)", true], ["a6", 1, "3-x", true],
      ["a6", 2, "y-x-2", true], ["a6", 4, "-5", true],
      ["a7", 0, "4.7×10^(-4)", true], ["a7", 0, "4.7×10^-4", true],
      ["a7", 0, "47×10^(-5)", false], ["a7", 0, "0.00047", false],
      ["a7", 1, "6×10^(-3)", true], ["a7", 2, "0.001", true],
      ["a8", 0, "3x^(2)+2x-4", true], ["a8", 0, "3x^2+2x-4", true],
      ["a8", 0, "2x^2+2x-4", false], ["a8", 2, "5x-4", true], ["a8", 3, "6", true],
      ["a10", 0, "6×10^(7)", true], ["a10", 0, "60000000", false],
      ["a10", 1, "60,000,000", true], ["a10", 1, "60 000 000", true], ["a10", 3, "200", true],
      ["a9", 1, "-63/50", true], ["a9", 1, "−1.26", true], ["a9", 0, "-3/7", true],
    ];
    for (const [id, j, a, exp] of eqs) {
      expect(g(id, j, a) > 0, `${id}.${j} "${a}"`).toBe(exp);
    }
  });

  it("يقبل الصياغات البديلة في البراهين الكتابية", () => {
    const P = (id: string, j: number, t: string) =>
      gradeBranch(bank.find((q) => q.id === id)!.br[j], t);
    expect(P("g2", 0, [
      "AB = AD لأن أضلاع المعين متساوية",
      "AO ضلع مشترك و DO = OB لأن قطري متوازي الأضلاع متناصفان",
      "المثلثان ABO و ADO متطابقان وفق حالة الأضلاع الثلاثة",
    ].join(SEP))).toBe(3);
    expect(P("g5", 0, "CA=CB (ABC متساوي الساقين)" + SEP + "CN ضلع مشترك" + SEP +
      "الزاويتان CNA و CNB قائمتان؛ المثلثان قائمان وفيهما وتران متساويان وضلع مشترك فهما متطابقان")).toBe(3);
    expect(P("g3", 0, "في المثلث ADE: M منتصف AD و (MF)//(DE)" + SEP +
      "المستقيم المار من منتصف ضلع موازياً لضلع ثانٍ" + SEP + "إذن F منتصف AE")).toBe(3);
    expect(P("g7", 0, "AB مشترك، BC = AD (ضلعان متقابلان في المستطيل)، الزاويتان ABC و BAD قائمتان فالمثلثان متطابقان (ضلع زاوية ضلع)")).toBe(3);
    expect(P("g8", 3, "(IK)∥(AC) و (KJ)∥(AB) حسب مبرهنة منتصفي ضلعين" + SEP + "" + SEP +
      "إذن AIKJ متوازي أضلاع")).toBe(2);
  });
});
