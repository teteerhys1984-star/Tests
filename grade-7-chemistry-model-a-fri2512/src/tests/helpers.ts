import { allBranches, type Branch } from "../data/questions";
import { answerKey } from "../data/answers";
import type { StorageLike } from "../lib/submit";

/** الإجابة الكاملة الصحيحة لفرع بالشكل نفسه الذي تحفظه الواجهة */
export function fullAnswer(b: Branch): unknown {
  const k = answerKey[b.id].answer;
  switch (k.kind) {
    case "index": return String(k.value);
    case "bool": return String(k.value);
    case "text": return k.value;
    case "symbol": return { A: k.A, Z: k.Z, X: k.X };
    case "order": return [...k.values];
    case "indices": return Object.fromEntries(k.values.map((v, i) => [String(i), String(v)]));
    case "list": {
      if (b.kind === "classify") return Object.fromEntries(k.values.map((v, i) => [String(i), v]));
      if (b.kind === "match") {
        const cols = b.colHeaders!.length;
        return Object.fromEntries(k.values.map((v, i) => [`${Math.floor(i / cols)}:${i % cols}`, v]));
      }
      return Object.fromEntries(b.fields!.map((f, i) => [f.id, k.values[i]]));
    }
  }
}

export const fullAnswers = () => Object.fromEntries(allBranches.map((b) => [b.id, fullAnswer(b)]));
export const branch = (id: string) => allBranches.find((b) => b.id === id)!;

export class MemoryStorage implements StorageLike {
  private m = new Map<string, string>();
  get length() { return this.m.size; }
  key(i: number) { return [...this.m.keys()][i] ?? null; }
  getItem(k: string) { return this.m.get(k) ?? null; }
  setItem(k: string, v: string) { this.m.set(k, v); }
  removeItem(k: string) { this.m.delete(k); }
  keys() { return [...this.m.keys()]; }
}
