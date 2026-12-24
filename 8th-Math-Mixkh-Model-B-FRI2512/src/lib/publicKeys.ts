import "server-only";
import { keys, sources, type Source } from "./keys";
import { critHits } from "./grade";

export type PublicKey = { id: string; ans: string; sol: string[]; crit: { text: string; m: number }[]; marks: number; kind: "c" | "n" | "e" | "p" };
export const publicKeys = (): PublicKey[] =>
  keys.map((k) => ({ id: k.id, ans: k.ans, sol: k.sol, crit: k.crit.map((c) => ({ text: c.text, m: c.m })), marks: k.marks, kind: k.spec.t }));
export const publicSources = (): Record<string, Source> => sources;
export function hitsFor(answers: Record<string, string>): Record<string, boolean[]> {
  const o: Record<string, boolean[]> = {};
  for (const k of keys) o[k.id] = critHits(k, answers[k.id] ?? "");
  return o;
}
