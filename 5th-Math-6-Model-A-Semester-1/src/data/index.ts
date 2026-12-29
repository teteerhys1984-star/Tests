import type { Model } from "./types";
import artA from "../assets/art-a.jpg";
import { A } from "./modelA";

const meta = (m: Model, palette: string, art: string, tagline: string): Model => ({ ...m, palette, art, tagline });

export const MODELS: Model[] = [
  meta(A, "Barbiecore Brights", artA, "اختبار بألوان الباربي الزاهية: وردي صارخ مع لمسات فيروزية — ركّز، وخذ نفَساً عميقاً، وابدأ!"),
];
