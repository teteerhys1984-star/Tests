import type { Model } from "./types";
import { modelA } from "./modelA";
import { modelB } from "./modelB";
import { modelC } from "./modelC";
import { modelD } from "./modelD";
import { modelE } from "./modelE";
import { modelF } from "./modelF";

export const MODELS: Model[] = [modelA, modelB, modelC, modelD, modelE, modelF];

/** لون التبويب (يطابق اللون الأساسي للنمط) والنص عليه */
export const TAB_COLORS: Record<string, [string, string]> = {
  A: ["#1f8a8a", "#ffffff"],
  B: ["#c9a24b", "#2a1a45"],
  C: ["#d6402f", "#ffffff"],
  D: ["#2b6ca3", "#ffffff"],
  E: ["#587263", "#ffffff"],
  F: ["#1f3a6b", "#ffffff"],
};

export const SECTION_TEXT = [
  { title: "السؤال الأول", rule: "اختر الإجابة الصحيحة لخمسة فقط من الأسئلة الستة الآتية.", take: 5, intro: "أولاً: أجب عن السؤالين الآتيين (70 درجة للأول – 30 درجة للثاني)" },
  { title: "السؤال الثاني", rule: "اختر ثلاثة فقط من الأسئلة الآتية، ثم أكمل الفراغات بما يناسبها.", take: 3, intro: "" },
  { title: "التمارين", rule: "حُلّ أربعة فقط من التمارين الخمسة الآتية.", take: 4, intro: "ثانياً: حُلّ أربعة فقط من التمارين الخمسة الآتية (75 درجة لكل تمرين)" },
  { title: "المسائل", rule: "حُلّ مسألتين فقط من المسائل الثلاث الآتية.", take: 2, intro: "ثالثاً: حُلّ مسألتين فقط من المسائل الثلاث الآتية (100 درجة لكل مسألة)" },
];
export const ORD = ["الأول", "الثاني", "الثالث", "الرابع", "الخامس"];
export const LETTERS = ["أ", "ب", "ج", "د"];
