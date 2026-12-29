import type { Model } from "./types";
import artA from "../assets/art-a.jpg";
import artB from "../assets/art-b.jpg";
import artC from "../assets/art-c.jpg";
import artD from "../assets/art-d.jpg";
import artE from "../assets/art-e.jpg";
import artF from "../assets/art-f.jpg";
import { A } from "./modelA";
import { B } from "./modelB";
import { C } from "./modelC";
import { D } from "./modelD";
import { E } from "./modelE";
import { F } from "./modelF";

const meta = (m: Model, palette: string, art: string, tagline: string): Model => ({ ...m, palette, art, tagline });

export const MODELS: Model[] = [
  meta(A, "Barbiecore Brights", artA, "اختبار بألوان الباربي الزاهية: وردي صارخ مع لمسات فيروزية — ركّز، وخذ نفَساً عميقاً، وابدأ!"),
  meta(B, "Girly Pop", artB, "اختبار بألوان البوب الحالمة: بنفسجي ناعم وزهري وسماوي — حلّ بمرح وثقة."),
  meta(C, "Y2K Cyber-Girly", artC, "اختبار بروح الألفية الرقمية: سماوي لامع وبنفسجي وفوشيا — انطلق في عالم الأرقام."),
  meta(D, "Rose Gold Glow", artD, "اختبار بوهج الذهب الوردي: دفء وأناقة وهدوء — لكل خطوة قيمتها."),
  meta(E, "Berry Macaron", artE, "اختبار بنكهة التوت والماكارون: توتي وأزرق بلوبيري وفستقي — كل كسر قطعة حلوى!"),
  meta(F, "Mauve Whisper", artF, "اختبار بهمسة الموف الهادئة: ألوان ترابية ناعمة تساعدك على التركيز."),
];
