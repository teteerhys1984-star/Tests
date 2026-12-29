import type { Model } from "./types";
import artE from "../assets/art-e.jpg";
import { E } from "./modelE";

const meta = (m: Model, palette: string, art: string, tagline: string): Model => ({ ...m, palette, art, tagline });

export const MODELS: Model[] = [
  meta(E, "Berry Macaron", artE, "اختبار بنكهة التوت والماكارون: توتي وأزرق بلوبيري وفستقي — كل كسر قطعة حلوى!"),
];
