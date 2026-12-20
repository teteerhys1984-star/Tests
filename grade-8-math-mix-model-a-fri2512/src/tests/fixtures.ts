// إجابات نموذجية كاملة العلامة تستخدمها اختبارات التصحيح والإرسال.
import { partId } from "../data/exam";
import type { Answers } from "../lib/grade";

const A: Record<number, string[]> = {
  1: ["1"],
  2: ["2"],
  3: ["1"],
  4: ["3"],
  5: ["2"],
  6: ["0"],
  7: ["5/4"],
  8: ["1/9"],
  9: ["مركز الدائرة المحيطة بالمثلث"],
  10: ["الأضلاع الثلاثة"],
  11: ["−7/5 + −3/5 = −10/5", "−2"],
  12: ["2/15 × (−21/14) = −42/210", "−1/5"],
  13: ["(10^3)^2/10^−1 = 10^6/10^−1 = 10^7", "10^7"],
  14: ["21.5 × 3 = 64.5 × 10 = 645", "6.45×10^2"],
  15: ["−8 + 9 = 1", "1"],
  16: ["2√2", "3√2", "√2"],
  17: ["B = −2x − 5 + x − 3", "B = −x − 8"],
  18: ["B = −1 − 8", "−9"],
  19: ["AB=CD و BC=DA و AC=CA مشترك", "ضلع ضلع ضلع"],
  20: ["الزاويتان المتناظرتان في المثلثين المتطابقين متساويتان", "B̂ = D̂"],
  21: ["M منتصف [AB]، و MN يوازي (BC) فينصف الضلع [AC]", "AN = 4 cm"],
  22: ["MN = BC/2", "6 cm"],
  23: ["N منتصف [AC]، و P منتصف [BC]", "NP ∥ AB"],
  24: ["AE/AB = AF/AC = EF/BC"],
  25: ["3/AB = 4/12", "9 cm"],
  26: ["EB = AB − AE", "6 cm"],
  27: ["EF/15 = 4/12", "5 cm"],
  28: ["O على محور [AB]", "5 cm"],
  29: ["O على محور [BC]", "5 cm"],
  30: ["OA = OC", "نعم"],
  31: ["مركز الدائرة المحيطة بالمثلث"],
};

export function fullAnswers(): Answers {
  const answers: Answers = {};
  for (const [n, list] of Object.entries(A)) {
    list.forEach((v, j) => {
      answers[partId(Number(n), j)] = v;
    });
  }
  return answers;
}

/** إجابة كاملة لكن مع استبدال بعض الحقول (للاختبارات الجزئية) */
export function withOverride(overrides: Record<string, string>): Answers {
  return { ...fullAnswers(), ...overrides };
}

export { A as modelAnswers };
