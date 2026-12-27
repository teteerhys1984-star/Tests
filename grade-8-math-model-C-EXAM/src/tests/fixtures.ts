// إجابات كاملة الحقول للاستخدام في اختبارات الواجهة والإرسال.
import { KEYS } from "../data/keys";
import { items, partId } from "../data/exam";
import type { Answers } from "../lib/grade";

export function fullAnswers(): Answers {
  const answers: Answers = {};
  items.forEach((item, i) => {
    item.fields.forEach((_, j) => {
      answers[partId(item.n, j)] = item.choices
        ? String(KEYS[i].correct ?? 0)
        : "0";
    });
  });
  return answers;
}

export function withOverride(overrides: Record<string, string>): Answers {
  return { ...fullAnswers(), ...overrides };
}

/** إجابات نموذجية مقروءة كما يكتبها الطالب، لاختبار التصحيح الكامل. */
export function correctAnswers(): Answers {
  const values: Record<string, string> = {
    q8f0: "-3/2", q9f0: "9/16",
    q10f0: "الأطوال", q10f1: "الاتجاهات",
    q11f0: "2", q11f1: "1",
    q12f0: "7/24", q13f0: "-4/3", q14f0: "5/9",
    q15f0: "10^-2", q16f0: "0.006085", q17f0: "5.08×10^-4",
    q18f0: "A=B", q18f1: "لأن 35×10^-5 = 3.5×10^-4",
    q19f0: "21", q20f0: "6√5", q20f1: "7√5", q21f0: "5√5",
    q22f0: "نعم", q22f1: "لأن √180 = 6√5",
    q23f0: "7x+2", q24f0: "-7x-2", q25f0: "-12", q26f0: "2",
    q27f0: "متقابلتان بالرأس ومتساويتان",
    q28f0: "AO=OC و BO=OD والزاوية AOB=COD، إذن ض ز ض",
    q29f0: "11 cm", q29f1: "لأن المثلثين متطابقان",
    q30f0: "AB=CD", q30f1: "لأن المثلثين متطابقان",
    q31f0: "I و J منتصفا AB و AC، لذا IJ يوازي BC",
    q32f0: "10 cm", q32f1: "لأن IJ = BC/2",
    q33f0: "متوازي أضلاع", q33f1: "لأن IJ ∥ KC و IJ=KC=10",
    q34f0: "38 cm", q35f0: "7 cm", q35f1: "لأن L=K و JL=AB/2",
    q36f0: "AM/AB = AN/AC = MN/BC", q37f0: "20 cm", q38f0: "12 cm",
    q39f0: "6 cm", q39f1: "8 cm",
    q40f0: "لا، غير متوازيان", q40f1: "لأن AP/AB=5/15=1/3 و AQ/AC=4/20=1/5",
    q41f0: "متوسط", q41f1: "محور [BC]",
    q42f0: "AG/GM=10/5=2، لذا AG=2GM", q43f0: "15 cm",
    q44f0: "N على محور [BC]، لذا NB=NC",
    q45f0: "13 cm", q45f1: "لأن NB=NC",
    q46f0: "نعم، كل نقطة", q46f1: "لأن N على محور [BC] و NB=NC",
  };
  return { ...fullAnswers(), ...values };
}

/** درجات معايير كاملة، مفيدة لاختبار إعادة حساب النتيجة وتعديل المعلم. */
export function perfectCriteria(): number[][] {
  return KEYS.map((k) => k.weights.slice());
}

export const modelAnswers = fullAnswers;
