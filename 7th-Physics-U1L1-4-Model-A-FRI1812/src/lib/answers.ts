import type { ArrowAnswer, CalcAnswer, Part, TfAnswer } from "./types";

export interface Line { t: string; raw?: boolean }

const DIR_NAME: Record<string, string> = { L: "نحو اليسار", R: "نحو اليمين", U: "نحو الأعلى", D: "نحو الأسفل" };

/** وصف إجابة الطالب كنص (العلامة $ تُعرض بـ KaTeX عند العرض) */
export function describeAnswer(p: Part, a: unknown): Line[] {
  if (a === undefined || a === null) return [{ t: "— لم تُجَب —" }];
  switch (p.kind) {
    case "mcq": {
      const i = a as number;
      return i >= 0 ? [{ t: `${"ABCDE"[i]}: ${p.options[i]}` }] : [{ t: "— لم تُجَب —" }];
    }
    case "cloze": {
      const arr = a as number[];
      const out: Line[] = [];
      let k = 0;
      p.parts.forEach((x) => {
        if (typeof x === "string") return;
        out.push({ t: `الفراغ ${k + 1}: ${arr[k] >= 0 ? x.opts[arr[k]] : "— فارغ —"}` });
        k++;
      });
      return out;
    }
    case "match": {
      const arr = a as number[];
      return p.rows.map((r, i) => ({ t: `${r.text} ← ${arr[i] >= 0 ? p.opts[arr[i]] : "— فارغ —"}` }));
    }
    case "tf": {
      const arr = a as TfAnswer[];
      return p.items.map((it, i) => {
        const x = arr[i];
        if (!x || x.v === null) return { t: `العبارة ${i + 1}: — لم تُجَب —` };
        let t = `العبارة ${i + 1}: ${x.v ? "صح" : "خطأ"}`;
        if (!x.v && it.fix) t += ` — التصحيح: ${x.fix !== null && x.fix !== undefined ? it.fix.opts[x.fix] : "— فارغ —"}`;
        return { t };
      });
    }
    case "calc": {
      const c = a as CalcAnswer;
      const out: Line[] = [];
      c.lines.filter((l) => l.trim()).forEach((l) => out.push({ t: l, raw: true }));
      c.finals.forEach((f, i) => { if (f.trim()) out.push({ t: `${c.finals.length > 1 ? `النتيجة ${i + 1}` : "النتيجة"}: ${f}`, raw: true }); });
      if (p.dir) out.push({ t: `الجهة: ${c.dir !== null && c.dir !== undefined ? p.dir.opts[c.dir] : "— فارغ —"}` });
      return out.length ? out : [{ t: "— لم تُجَب —" }];
    }
    case "arrow": {
      const x = a as ArrowAnswer;
      return x.dir ? [{ t: `سهم ${DIR_NAME[x.dir]} بطول ${x.len} cm` }] : [{ t: "— لم تُجَب —" }];
    }
  }
}

/** تحويل نص يحوي TeX إلى نص عادي للتقرير */
export function plain(s: string): string {
  let r = s;
  for (let i = 0; i < 4; i++) r = r.replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, "($1)/($2)");
  r = r
    .replace(/\$/g, "")
    .replace(/\\text\{([^{}]*)\}/g, "$1")
    .replace(/\\times/g, "×").replace(/\\div/g, "÷").replace(/\\cdot/g, "·")
    .replace(/\\Rightarrow/g, "⇒").replace(/\\leftrightarrow/g, "↔").replace(/\\approx/g, "≈")
    .replace(/\\vec\{([^{}]*)\}/g, "$1→")
    .replace(/\\[,;!:]/g, " ").replace(/\\ /g, " ")
    .replace(/_\{([^{}]*)\}/g, "_$1").replace(/\^\{([^{}]*)\}/g, "^$1")
    .replace(/\\\|/g, "|").replace(/\\/g, "")
    .replace(/[{}]/g, "")
    .replace(/\s{2,}/g, " ");
  return r.trim();
}
