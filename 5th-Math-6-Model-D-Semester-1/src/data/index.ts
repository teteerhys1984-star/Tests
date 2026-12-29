import type { Model } from "./types";
import artD from "../assets/art-d.jpg";
import { D } from "./modelD";

const meta = (m: Model, palette: string, art: string, tagline: string): Model => ({ ...m, palette, art, tagline });

export const MODELS: Model[] = [
  meta(D, "Rose Gold Glow", artD, "اختبار بوهج الذهب الوردي: دفء وأناقة وهدوء — لكل خطوة قيمتها."),
];
