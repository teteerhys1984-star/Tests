import { describe, expect, it } from "vitest";
import {
  G_MOON,
  averageSpeed,
  arrowLengthCm,
  formatHMS,
  formatNumber,
  kmhToMs,
  massFromWeight,
  msToKmh,
  normalizeArabic,
  oppositeResultant,
  parseNumber,
  sameDirectionResultant,
  travelTime,
  weight,
} from "../physics";

describe("w = m·g (الدرس الثاني)", () => {
  it("يحسب ثقل جسم كتلته 5 kg على الأرض بـ g = 10", () => {
    expect(weight(5)).toBe(50);
    expect(weight(10)).toBe(100);
    expect(weight(1000)).toBe(10000);
  });

  it("يحسب ثقل جسم كتلته 5 kg على القمر بـ g = 1.62", () => {
    expect(weight(5, G_MOON)).toBeCloseTo(8.1, 6);
  });

  it("يستخرج الكتلة من الثقل", () => {
    expect(massFromWeight(3000)).toBe(300);
    expect(massFromWeight(45)).toBe(4.5);
  });

  it("يتحقّق من أن w/m ثابتة في المكان نفسه", () => {
    const g = 10;
    expect(weight(7, g) / 7).toBeCloseTo(g, 9);
  });
});

describe("محصّلتا القوتين (الدرس الثالث)", () => {
  it("في الجهة نفسها: المجموع", () => {
    expect(sameDirectionResultant(20, 30)).toBe(50);
    expect(sameDirectionResultant(400, 600)).toBe(1000);
    expect(sameDirectionResultant(800, 700)).toBe(1500);
  });

  it("في جهتين متعاكستين: القيمة المطلقة للفرق وجهة القوة الأكبر", () => {
    expect(oppositeResultant(50, 80)).toEqual({ magnitude: 30, direction: "second" });
    expect(oppositeResultant(80, 50)).toEqual({ magnitude: 30, direction: "first" });
  });

  it("القوتان المتعاكستان المتساويتان: المحصلة صفر بلا جهة", () => {
    expect(oppositeResultant(45, 45)).toEqual({ magnitude: 0, direction: "none" });
    expect(oppositeResultant(500, 500).magnitude).toBe(0);
  });

  it("مسألة شد الحبل: 800 N مقابل 700 N", () => {
    const team1 = 230 + 350 + 220;
    const team2 = 360 + 340;
    const r = oppositeResultant(team2, team1); // team1 (800) أكبر ⇒ جهة المعامل الثاني
    expect(r.magnitude).toBe(100);
    expect(r.direction).toBe("second");
  });

  it("معادلة الفرق لا تعطي قيمة سالبة", () => {
    expect(oppositeResultant(80, 50).magnitude).toBeGreaterThan(0);
    expect(oppositeResultant(50, 80).magnitude).toBe(Math.abs(80 - 50));
  });
});

describe("السرعة الوسطية والتحويل بين الوحدات (الدرس الأول)", () => {
  it("v = d / t", () => {
    expect(averageSpeed(50, 10)).toBe(5);
    expect(averageSpeed(18, 0.5)).toBe(36);
    expect(averageSpeed(1800, 900)).toBe(2);
  });

  it("من km/h إلى m/s بالقسمة على 3.6", () => {
    expect(kmhToMs(72)).toBeCloseTo(20, 9);
    expect(kmhToMs(36)).toBeCloseTo(10, 9);
    expect(kmhToMs(18 / 0.5)).toBeCloseTo(10, 9);
  });

  it("من m/s إلى km/h بالضرب في 3.6", () => {
    expect(msToKmh(20)).toBeCloseTo(72, 9);
    expect(msToKmh(5)).toBeCloseTo(18, 9);
  });

  it("الزمن = المسافة ÷ السرعة", () => {
    expect(travelTime(2.7, 9)).toBeCloseTo(0.3, 9);
    expect(travelTime(1800, 2)).toBe(900); // رحلة الذهاب والإياب
    expect(travelTime(18, 36)).toBe(0.5);
  });

  it("طول سهم القوة بمقياس الرسم", () => {
    expect(arrowLengthCm(50, 10)).toBe(5);
    expect(arrowLengthCm(40, 10)).toBe(4);
    expect(arrowLengthCm(20, 10)).toBe(2);
  });
});

describe("أدوات النص والأرقام", () => {
  it("يحوّل الأرقام العربية الهندية والفواصل", () => {
    expect(parseNumber("٥٠")).toBe(50);
    expect(parseNumber("8,1")).toBeCloseTo(8.1, 6);
    expect(parseNumber("  20 ")).toBe(20);
    expect(parseNumber("")).toBeNull();
    expect(parseNumber("abc")).toBeNull();
  });

  it("يعرض الأعداد بلا أصفاد زائدة", () => {
    expect(formatNumber(5)).toBe("5");
    expect(formatNumber(8.1)).toBe("8.1");
    expect(formatNumber(10000)).toBe("10000");
  });

  it("يوحّد الكتابة العربية للمقارنة", () => {
    expect(normalizeArabic("الحركة والسكون")).toBe(normalizeArabic("الحركه والسكون"));
    expect(normalizeArabic("إجابة صحيحة!")).toBe(normalizeArabic("اجابه صحيحه"));
    expect(normalizeArabic("  غير   منتظمة ")).toBe("غير منتظمه");
  });

  it("يحوّل المدة إلى HH:MM:SS", () => {
    expect(formatHMS(0)).toBe("00:00:00");
    expect(formatHMS(1000)).toBe("00:00:01");
    expect(formatHMS(3661000)).toBe("01:01:01");
    expect(formatHMS(-500)).toBe("00:00:00");
  });
});
