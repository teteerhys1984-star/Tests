import type { Model } from "./types";
import artB from "../assets/art-b.jpg";
import { B } from "./modelB";

const meta = (m: Model, palette: string, art: string, tagline: string): Model => ({ ...m, palette, art, tagline });

export const MODELS: Model[] = [
  meta(B, "Girly Pop", artB, "اختبار بألوان البوب الحالمة: بنفسجي ناعم وزهري وسماوي — حلّ بمرح وثقة."),
];
