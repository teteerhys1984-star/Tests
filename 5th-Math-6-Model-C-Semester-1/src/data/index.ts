import type { Model } from "./types";
import artC from "../assets/art-c.jpg";
import { C } from "./modelC";

const meta = (m: Model, palette: string, art: string, tagline: string): Model => ({ ...m, palette, art, tagline });

export const MODELS: Model[] = [
  meta(C, "Y2K Cyber-Girly", artC, "اختبار بروح الألفية الرقمية: سماوي لامع وبنفسجي وفوشيا — انطلق في عالم الأرقام."),
];
