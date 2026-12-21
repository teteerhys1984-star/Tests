// إجابات نموذجية للاختبارات — من صياغات مفاتيح المصدر نفسها.
import { items, partId } from "../data/content";
import type { Answers } from "../lib/grade";

const model: string[][] = [
  ["أ"],
  ["ب"],
  ["أ"],
  ["د"],
  ["ج"],
  ["ب"],
  ["-2/3"],
  ["8/27"],
  ["الأطوال", "قياسات الزوايا"],
  ["مركز ثقل المثلث"],
  ["10/12-9/12", "1/12"],
  ["-4/9×3/2", "-2/3"],
  ["10^5×10^(-2)/10^4=10^3/10^4=10^-1", "10^-1"],
  ["3×10^4×6×10^(-1)=18×10^3=1.8×10^4", "1.8×10^4"],
  ["5(-2)^2-3(-2)+1=27", "27"],
  ["2√3", "3√3", "5√3"],
  ["5x-x^2-1+x", "-x^2+6x-1"],
  ["-1+6-1=4", "4"],
  ["متقابلتان بالرأس"],
  ["AM=ME و BM=MF", "∠AMB=∠EMF بالتقابل بالرأس", "ضلع، زاوية، ضلع"],
  ["بمبرهنة المنتصفين: (IJ)∥(BC)", "IJ=10/2=5 cm"],
  ["متوازي أضلاع", "IJ∥KC و IJ=KC=5"],
  ["K", "يمر بمنتصف [BC]"],
  ["AM/AB", "AN/AC", "MN/BC"],
  ["2/6=3/AC", "AC=9 cm"],
  ["MN/9=2/6", "MN=3 cm"],
  ["NC=AC-AN=9-3", "NC=6 cm"],
  ["متوسط"],
  ["AM متوسط و G∈[AM]", "AG/GM=2", "G مركز ثقل المثلث"],
  ["محور القطعة [BC]", "NB=NC"],
];

export const fullAnswers = (): Answers => {
  const out: Answers = {};
  items.forEach((item, i) =>
    item.fields.forEach((_, j) => {
      out[partId(item.n, j)] = model[i]![j] ?? "";
    }),
  );
  return out;
};

export const withOverride = (patch: Answers): Answers => ({ ...fullAnswers(), ...patch });

export const blankAnswers = (): Answers => ({});
