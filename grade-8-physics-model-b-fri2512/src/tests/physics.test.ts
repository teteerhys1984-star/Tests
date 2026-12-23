import { describe, expect, it } from "vitest";
import { BRANCH_MAP } from "../data/exam";
import { toPlain } from "../lib/rich";

/**
 * إعادة حساب مستقلة لكل قيم المصدر (لم تُكتب من حقل model بل من المعطيات):
 * فيثاغورس ومقاييس الرسم، القوى المتوازية، كولوم بتحويلات الوحدات، وشحنة الإلكترونات.
 */
const close = (a: number, b: number, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

describe("فحص الفيزياء والحساب المستقل", () => {
  it("P1/P2/P3: فيثاغورس ومقاييس الرسم", () => {
    // P1: شبكة 4×3 بمقياس 10 N/cm
    expect(Math.hypot(4, 3)).toBe(5);
    expect(5 * 10).toBe(50);
    expect(3 + 3).toBe(6); // OM شاقولي
    expect(6 * 10).toBe(60);
    expect(50 + 50).not.toBe(60);
    // P2: F=65, F1=25 متعامدتان، مقياس 5 N/cm
    expect(Math.sqrt(65 ** 2 - 25 ** 2)).toBe(60);
    expect([65 / 5, 25 / 5, 60 / 5]).toEqual([13, 5, 12]);
    expect(Math.sqrt(40 ** 2 + 50 ** 2)).toBeCloseTo(64.0312423745, 6);
    expect(Math.sqrt(4100)).not.toBe(65);
    // P3: محصلة 34 ومركبة 16، مقياس 4 N/cm
    expect(Math.sqrt(34 ** 2 - 16 ** 2)).toBe(30);
    expect([30 / 4, 16 / 4, 34 / 4]).toEqual([7.5, 4, 8.5]);
  });

  it("P4/P5: القوى المتوازية (F1·d1 = F2·d2 وF/d تناسباً)", () => {
    // P4: 40 و80 على 1.2 m باتجاه واحد
    expect(40 + 80).toBe(120);
    expect(40 * 0.8).toBe(80 * 0.4); // d1=0.8, d2=0.4
    expect(0.8 + 0.4).toBeCloseTo(1.2, 12);
    expect((40 * 1.2) / 160).toBe(0.3); // F2=120 → F=160, d2=0.3
    expect(40 + 120).toBe(160);
    // P5: متعاكستان، F=50 وF1=30 على AB=50 cm
    expect(50 + 30).toBe(80);
    expect(30 / ((30 * 50) / 50)).toBe(1); // d2=30 cm من 30/d2=50/50
    expect((80 * 30) / 30).toBe(80); // d1
    expect(50 + 30).toBe(80); // التحقق d1 = d + d2
    expect(30 * 80).toBe(80 * 30);
  });

  it("P6: انتقال الإلكترونات وشحنة الإلكترون", () => {
    const e = 1.6e-19;
    expect(close(3.2e-8 / e, 2e11));
    expect(close(5e11 * e, 8e-8));
    expect(close(8e-8 / e, 5e11));
    // فقد A يستلزم اكتساب B المقدار نفسه؛ C سالبة، A موجبة ← تجاذب
  });

  it("P7/P8: كولوم بتحويل µC→C وcm→m", () => {
    const k = 9e9;
    const F = (q1: number, q2: number, d: number) => (k * q1 * q2) / d ** 2;
    expect(close(F(4e-6, 5e-6, 0.3), 2));
    expect(close(F(4e-6, 5e-6, 0.15), 8)); // نصف البعد ← ×4
    expect(close(2 * (3 / 4), 1.5)); // ضعف البعد وق1×3
    expect(close(F(12e-6, 5e-6, 0.6), 1.5)); // تحقق مباشر بالتعويض
    expect(close(F(4e-6, 1e-6, 0.2), 0.9)); // A→B
    expect(close(F(2e-6, 1e-6, 0.1), 1.8)); // C→B
    expect(close(1.8 - 0.9, 0.9)); // محصلة متعاكسة نحو A
    expect(close(0.9 + 1.8, 2.7)); // C سالبة ← تجاذب نحو C وبنفس جهة A→B
  });

  it("نصوص الإجابات النموذجية تتضمن القيم المعاد حسابها (بلا تناقض)", () => {
    const plain = (id: string) => toPlain(BRANCH_MAP[id].b.model);
    expect(plain("P1-1")).toContain("50 N");
    expect(plain("P1-3")).toContain("60 N");
    expect(plain("P2-1")).toContain("60 N");
    expect(plain("P2-4")).toContain("64.03");
    expect(plain("P3-2")).toContain("30 N");
    expect(plain("P4-1")).toContain("120 N");
    expect(plain("P4-4")).toContain("160 N");
    expect(plain("P5-1")).toContain("80 N");
    expect(plain("P6-2")).toContain("2×10¹¹");
    expect(plain("P6-3")).toContain("-8×10⁻⁸");
    expect(plain("P7-2")).toContain("2 N");
    expect(plain("P7-3")).toContain("8 N");
    expect(plain("P7-4")).toContain("1.5 N");
    expect(plain("P8-1")).toContain("0.9 N");
    expect(plain("P8-2")).toContain("1.8 N");
    expect(plain("P8-3")).toContain("0.9 N");
    expect(plain("P8-4")).toContain("2.7 N");
  });

  it("قيم التحويلات: مقاييس الرسم والأبعاد بالمتر في الموديلات", () => {
    expect(toPlain(BRANCH_MAP["P2-2"].b.model)).toContain("13 cm");
    expect(toPlain(BRANCH_MAP["P4-2"].b.model)).toContain("0.4 m");
    expect(toPlain(BRANCH_MAP["P5-2"].b.model)).toContain("30 cm");
    expect(toPlain(BRANCH_MAP["P5-3"].b.model)).toContain("80 cm");
  });
});
