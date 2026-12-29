import type { Model } from "./types";
import artF from "../assets/art-f.jpg";
import { F } from "./modelF";

const meta = (m: Model, palette: string, art: string, tagline: string): Model => ({ ...m, palette, art, tagline });

export const MODELS: Model[] = [
  meta(F, "Mauve Whisper", artF, "اختبار بهمسة الموف الهادئة: ألوان ترابية ناعمة تساعدك على التركيز."),
];
