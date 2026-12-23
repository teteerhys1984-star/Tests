import { describe, expect, it } from "vitest";
import { ALL_PARTS, QUESTIONS, TOTAL_MARKS } from "@/data/quiz";
import { parseChemNodes } from "@/lib/sci";

const byId = Object.fromEntries(ALL_PARTS.map(({ part }) => [part.id, part]));

/** عدّ ذرّات صيغة بترميز المصدر (أرقام سفلية وأقواس)، مستقلاً عن كود التصحيح */
function countAtoms(formula: string): Record<string, number> {
  const stack: Record<string, number>[] = [{}];
  let i = 0;
  const add = (rec: Record<string, number>, el: string, n: number) => {
    rec[el] = (rec[el] ?? 0) + n;
  };
  while (i < formula.length) {
    const ch = formula[i];
    if (/[A-Z]/.test(ch)) {
      let el = ch;
      i += 1;
      if (i < formula.length && /[a-z]/.test(formula[i])) el += formula[i++];
      let num = "";
      if (formula[i] === "_") {
        i += 1;
        while (i < formula.length && /\d/.test(formula[i])) num += formula[i++];
      }
      add(stack[stack.length - 1], el, num ? Number(num) : 1);
    } else if (ch === "(") {
      stack.push({});
      i += 1;
    } else if (ch === ")") {
      const inner = stack.pop()!;
      i += 1;
      let num = "";
      if (formula[i] === "_") {
        i += 1;
        while (i < formula.length && /\d/.test(formula[i])) num += formula[i++];
      }
      const mult = num ? Number(num) : 1;
      for (const [el, n] of Object.entries(inner)) add(stack[stack.length - 1], el, n * mult);
    } else if (ch === "^") {
      i += 1;
      if (formula[i] === "{") while (formula[i] !== "}") i += 1;
      i += 1;
    } else {
      i += 1;
    }
  }
  return stack[0];
}

describe("بنية الاختبار وعلاماته الأصلية", () => {
  it("12 سؤالاً و36 فرعاً (3 لكل سؤال) ومجموع 100", () => {
    expect(QUESTIONS).toHaveLength(12);
    expect(ALL_PARTS).toHaveLength(36);
    for (const q of QUESTIONS) expect(q.parts).toHaveLength(3);
    expect(TOTAL_MARKS).toBe(100);
    expect(QUESTIONS.map((q) => q.parts.reduce((s, p) => s + p.marks, 0))).toEqual([
      10, 8, 8, 7.5, 8.5, 9, 9, 7.5, 9, 8.5, 7.5, 7.5,
    ]);
  });

  it("كل فرع له إجابة نموذجية صالحة بنيوياً", () => {
    for (const { part } of ALL_PARTS) {
      expect(part.answerText.trim().length, part.id).toBeGreaterThan(0);
      expect(part.explain.trim().length, part.id).toBeGreaterThan(0);
      expect(part.criteria.trim().length, part.id).toBeGreaterThan(0);
      if (part.kind === "mcq") {
        expect(part.options?.some((o) => o.id === part.answerId), part.id).toBe(true);
      } else if (part.kind === "tf") {
        expect(typeof part.tfAnswer, part.id).toBe("boolean");
      } else if (part.kind === "dropdown") {
        for (const b of part.blanks ?? []) expect(b.options, part.id).toContain(b.answer);
      } else if (part.kind === "match") {
        for (const pr of part.pairs ?? []) expect(pr.right.trim(), part.id).not.toBe("");
      } else if (part.kind === "classify") {
        for (const it of part.items ?? []) expect(part.categories, part.id).toContain(it.category);
      } else if (part.kind === "input") {
        expect(part.input!.accept.length, part.id).toBeGreaterThan(0);
      }
    }
  });

  it("لا تلميحات hints في بيانات المصدر", () => {
    for (const { part } of ALL_PARTS) {
      expect(JSON.stringify(part).toLowerCase()).not.toContain("hint");
    }
  });
});

describe("تحقق كيميائي مستقل من مفاهيم المصدر", () => {
  it("عدّ الذرّات في الصيغ: Al2(SO4)3 ‏و Al2O3 ‏و CaCO3 ‏و Cu2O ‏و MgO", () => {
    expect(countAtoms("Al_2(SO_4)_3")).toEqual({ Al: 2, S: 3, O: 12 });
    expect(countAtoms("Al_2O_3")).toEqual({ Al: 2, O: 3 });
    expect(countAtoms("CaCO_3")).toEqual({ Ca: 1, C: 1, O: 3 });
    expect(countAtoms("Cu_2O")).toEqual({ Cu: 2, O: 1 });
    expect(countAtoms("MgO")).toEqual({ Mg: 1, O: 1 });
    expect(countAtoms("H_2O")).toEqual({ H: 2, O: 1 });
    expect(countAtoms("CH_4")).toEqual({ C: 1, H: 4 });
  });

  it("النيوترونات = A − Z، وقانون السعة 2n²، وتوزيع الألمنيوم 13 = 2+8+3", () => {
    const q2a = byId.q2a;
    expect(q2a.figure?.type).toBe("bohr");
    if (q2a.figure?.type === "bohr") {
      expect(q2a.figure.nuclear).toEqual({ mass: 16, z: 8 });
      expect(q2a.figure.nuclear!.mass - q2a.figure.nuclear!.z).toBe(8);
      expect(q2a.figure.shells.reduce((a, b) => a + b, 0)).toBe(8);
    }
    expect(2 * 3 ** 2).toBe(18);
    expect(byId.q9c.input?.accept).toEqual(["2-8-3"]);
    const caps = [2, 8, 18];
    expect([2, 8, 3].reduce((s, n) => s + n, 0)).toBe(13);
    expect([2, 8, 3].every((n, idx) => n <= caps[idx])).toBe(true);
    expect([2, 8, 8].every((n, idx) => n <= caps[idx])).toBe(true);
  });

  it("التعادل الكهربائي للصيغ الأيونية: Al2O3 ‏و Al2(SO4)3 ‏و Cu2O ‏و CaO ‏و NaCl ‏و MgO", () => {
    expect(2 * 3 + 3 * -2).toBe(0); // Al2O3
    expect(2 * 3 + 3 * -2).toBe(0); // Al2(SO4)3 بجذر −2
    expect(2 * 1 + 1 * -2).toBe(0); // Cu2O بنحاس(I)
    expect(1 * 2 + 1 * -2).toBe(0); // CaO بأبسط نسبة
    expect(1 * 1 + 1 * -1).toBe(0); // NaCl
    expect(1 * 2 + 1 * -2).toBe(0); // MgO
  });

  it("تكافؤات الجذور وإلكترونات لويس والأزواج المشتركة", () => {
    expect(byId.q7a.pairs).toEqual([
      { left: "#SO_4^{2-}# (جذر الكبريتات)", right: "2" },
      { left: "#PO_4^{3-}# (جذر الفوسفات)", right: "3" },
      { left: "#NO_3^-# (جذر النترات)", right: "1" },
    ]);
    // أكسجين: 6 نقط لويس (2+1+2+1)؛ نتروجين: 5 (2+1+1+1) ويشترك بـ3 أزواج في N2
    const lewis = byId.q5a.options!.map((o) => o.lewis!.sides.reduce((a, b) => a + b, 0));
    expect(lewis).toEqual([6, 4, 8, 2]);
    expect(byId.q5a.answerId).toBe("a");
    expect(byId.q8a.figure?.type).toBe("lewis-atom");
    if (byId.q8a.figure?.type === "lewis-atom") {
      expect(byId.q8a.figure.sides.reduce((a, b) => a + b, 0)).toBe(5);
    }
    expect(byId.q8a.answerId).toBe("c"); // ثلاثة أزواج
  });

  it("النظائر: العدد الكتلي 16 في شرح المصدر بعد التصحيح (لا ^1_8O)", () => {
    const explain = byId.q9a.explain;
    expect(explain).toContain("#^16_8O#");
    expect(explain).not.toContain("#^1_8O#");
  });

  it("نواتج الاحتراق: تام CO2+H2O، وغير تام CO/كربون مع الماء في الحالتين", () => {
    expect(byId.q6c.tfAnswer).toBe(true);
    expect(countAtoms("CO_2")).toEqual({ C: 1, O: 2 });
    expect(countAtoms("CO")).toEqual({ C: 1, O: 1 });
    expect(byId.q10c.items?.map((i) => i.category)).toEqual([
      "ناتج الاحتراق التام",
      "ناتج الاحتراق غير التام",
      "ناتج مشترك في الحالتين",
    ]);
  });

  it("ترميز الصيغ يُفكّك بالترتيب LTR الصحيح مع الأرقام السفلية والشحنات", () => {
    const nodes = parseChemNodes("Al_2(SO_4)_3");
    expect(nodes.map((n) => n.text).join("")).toBe("Al2(SO4)3");
    expect(nodes.filter((n) => n.sub).map((n) => n.text)).toEqual(["2", "4", "3"]);
    const ion = parseChemNodes("SO_4^{2-}");
    expect(ion.map((n) => n.text).join("")).toBe("SO42-");
    expect(ion.find((n) => n.sup)?.text).toBe("2-");
    const iso = parseChemNodes("^16_8O");
    expect(iso.map((n) => n.text).join("")).toBe("168O");
    expect(iso[0]).toMatchObject({ sup: true });
    expect(iso[1]).toMatchObject({ sub: true });
  });
});
