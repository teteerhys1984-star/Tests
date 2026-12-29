import type { Br, Fig, Model, Qn, Wid } from "./types";

type X = { why?: string; plus?: string; w?: Wid; fig?: Fig };
type K = "text" | "shade" | "tick" | "word";

/** سؤال اختيار من متعدد */
export const mc = (t: string, o: string[], c: number, sol: string[], x: X = {}): Br => ({ t, o, c, sol, ...x });
/** سؤال بحقول إجابة: [التسمية، الإجابة (بدائل بـ |)، النوع] */
export const fl = (t: string, inp: [string, string, K?][], sol: string[], x: X = {}): Br => ({
  t,
  inp: inp.map(([label, ans, kind]) => ({ label, ans, kind })),
  sol,
  ...x,
});
export const qn = (intro: string, br: Br[], fig?: Fig): Qn => ({ intro, br, fig });
export const mk = (id: string, q: Qn[]): Model => ({ id, q, palette: "", tagline: "", art: "" });
