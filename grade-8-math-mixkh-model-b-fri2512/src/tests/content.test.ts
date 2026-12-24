import { describe, expect, it } from "vitest";
import katex from "katex";
import { PART_COUNT, questions, sectionTotals, allParts } from "@/lib/exam";
import { keys, keyById } from "@/lib/keys";
import { publicKeys, publicSources } from "@/lib/publicKeys";

describe("بنية الاختبار ومطابقة المفاتيح", () => {
  it("20 سؤالاً (10 هندسة + 10 جبر) و84 فرعاً و100 علامة (50+50)، لا تداخل", () => {
    expect(questions).toHaveLength(20);
    expect(questions.filter((q) => q.section === 0)).toHaveLength(10);
    expect(questions.filter((q) => q.section === 1)).toHaveLength(10);
    expect(PART_COUNT).toBe(84);
    expect(allParts.filter(({ q }) => q.section === 0)).toHaveLength(39);
    expect(allParts.filter(({ q }) => q.section === 1)).toHaveLength(45);
    expect(sectionTotals).toEqual([50, 50]);
    expect(sectionTotals[0] + sectionTotals[1]).toBe(100);
  });

  it("لكل فرع مفتاح واحد بنفس العلامة، وللمفاتيح العامة نفس البنية دون spec", () => {
    expect(keys).toHaveLength(84);
    for (const { p } of allParts) {
      const k = keyById[p.id];
      expect(k, p.id).toBeTruthy();
      expect(k.marks).toBe(p.marks);
      expect(k.crit.reduce((s, c) => s + c.m, 0)).toBe(p.marks);
      expect(k.ans.trim()).not.toBe("");
      expect(k.sol.length).toBeGreaterThan(0);
    }
    const pub = publicKeys();
    expect(pub).toHaveLength(84);
    for (const k of pub) {
      expect(k.marks).toBe(keyById[k.id].marks);
      expect("spec" in k).toBe(false);
      expect("re" in (k.crit[0] ?? {})).toBe(false);
    }
    expect(Object.keys(publicSources())).toHaveLength(20);
  });

  it("كل تعبير LaTeX بين @...@ يُرسم بـ KaTeX دون خطأ ودون بقاء @", () => {
    const tex: string[] = [];
    const collect = (s: string) => {
      const parts = s.split("@");
      expect(parts.length % 2).toBe(1);
      for (let i = 1; i < parts.length; i += 2) tex.push(parts[i]);
    };
    for (const q of questions) {
      collect(q.intro);
      expect(q.fig ? questions.indexOf(q) < 10 : true).toBe(true);
      for (const p of q.parts) {
        collect(p.prompt);
        p.options?.forEach(collect);
      }
    }
    for (const k of keys) {
      collect(k.ans);
      k.sol.forEach(collect);
      k.crit.forEach((c) => collect(c.text));
    }
    expect(tex.length).toBeGreaterThan(100);
    for (const t of tex) {
      expect(() => katex.renderToString(t, { throwOnError: true, strict: "ignore" })).not.toThrow();
    }
  });

  it("لا تلميحات ولا مجالات إجابة فارغة في بيانات الطالب", () => {
    const raw = JSON.stringify(questions);
    expect(raw).not.toContain("hint");
    expect(raw).not.toContain("تلميح");
    for (const { p } of allParts) {
      expect(p.prompt.trim()).not.toBe("");
      if (p.kind === "choice" || p.kind === "select" || p.kind === "tf") {
        expect((p.options ?? []).length).toBeGreaterThanOrEqual(2);
      }
    }
  });
});
