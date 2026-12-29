import type { Act, Branch, Fig, Field, Question } from "./types";

export const r = String.raw;

export const mc = (q: string, choices: string[], correct: number, sol: string[], tip?: string): Branch => ({
  q,
  choices,
  correct,
  sol,
  tip,
});
export const br = (q: string, fields: Field[], sol: string[], tip?: string): Branch => ({ q, fields, sol, tip });
export const f = (a: string, label?: string): Field => ({ a, label });
export const txt = (a: string, label = "التعليل أو الاسم"): Field => ({ a, label, k: "text" });
export const ord = (a: string, label = "الترتيب"): Field => ({ a, label, k: "order" });
export const act = (fig: Act, a: string, label = "إجابتك على الرسم"): Field => ({ a, label, k: "fig", fig });
export const qu = (intro: string, branches: Branch[], fig?: Fig): Question => ({ intro, branches, fig });

export const MC_INTRO = "اختر الإجابة الصحيحة لخمسة فقط من الأسئلة الستة الآتية:";
export const FILL_INTRO = "اختر ثلاثة فقط من الأسئلة الأربعة الآتية، ثمّ أكمل الفراغات بما يناسبها:";
