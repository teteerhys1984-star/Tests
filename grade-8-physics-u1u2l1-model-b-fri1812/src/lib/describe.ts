import type { Branch, BranchAnswer, ClozeBranch, Key } from "@/data/types";
import { lineToTex } from "./mathparse";

export function fillTemplate(template: string, blanks: ClozeBranch["blanks"], values: Record<string, string> | undefined, mode: "student" | "key", correct?: Record<string, string>): string {
  return template.replace(/\[\[(\w+)\]\]/g, (_m, id: string) => {
    const bl = blanks.find((b) => b.id === id);
    if (!bl) return "…";
    const idx = mode === "key" ? correct?.[id] : values?.[id];
    if (idx === undefined || idx === "") return "«— لم يُجب —»";
    return `«${bl.options[Number(idx)] ?? "؟"}»`;
  });
}

const mathLine = (l: string) => {
  const t = lineToTex(l);
  return t ? `$${t}$` : l;
};

/** إجابة الطالب كنص غني (أسطر) */
export function describeAnswer(b: Branch, a: BranchAnswer | undefined): string[] {
  if (!a) return ["لم تُجب عن هذا الفرع."];
  const out: string[] = [];
  switch (b.kind) {
    case "calc": {
      (a.lines ?? []).filter((l) => l.trim()).forEach((l) => out.push(mathLine(l)));
      for (const r of b.results) {
        const x = a.res?.[r.id];
        if (!x?.v) { out.push(`${r.label}: — لم يُجب —`); continue; }
        if (r.kind === "choice") out.push(`${r.label}: ${r.options?.[Number(x.v)] ?? "؟"}`);
        else out.push(`${r.label} = ${mathLine(x.v)} ${x.u ? `$\\mathrm{${x.u === "μC" ? "\\mu C" : x.u}}$` : r.fixedUnit ? `(${r.fixedUnit})` : ""}`);
      }
      break;
    }
    case "point": {
      out.push(a.pt ? `الرأس M المحدد: $(${a.pt[0]}\\,\\mathrm{cm},\\,${a.pt[1]}\\,\\mathrm{cm})$` : "لم تحدد الرأس M");
      for (const r of b.results) out.push(`${r.label} = ${a.res?.[r.id]?.v ? mathLine(a.res[r.id].v!) : "—"} ${r.fixedUnit ?? ""}`);
      break;
    }
    case "mcq": {
      const o = b.options.find((x) => x.key === a.choice);
      out.push(a.choice ? `${a.choice}) ${o?.text ?? "(شكل)"}` : "لم تختر");
      break;
    }
    case "cloze": out.push(fillTemplate(b.template, b.blanks, a.b, "student")); break;
    case "tf":
      for (const st of b.statements) {
        const s = a.s?.[st.id];
        const t = s?.t === "T" ? "صح" : s?.t === "F" ? "غلط" : "لم تجب";
        let line = `${st.text} ← ${t}`;
        if (s?.t === "F") line += ` — التصحيح: ${fillTemplate(st.correction.template, st.correction.blanks, s.b, "student")}`;
        out.push(line);
      }
      break;
    case "order": {
      const seq = a.seq ?? [];
      seq.forEach((id, i) => out.push(`${i + 1}. ${b.items.find((x) => x.id === id)?.text ?? id}`));
      break;
    }
  }
  return out;
}

export function describeCorrect(b: Branch, key: Key): string[] {
  const out: string[] = [key.answer];
  if (b.kind === "cloze" && key.kind === "cloze") out.push(fillTemplate(b.template, b.blanks, undefined, "key", key.correct));
  if (b.kind === "tf" && key.kind === "tf") {
    for (const st of b.statements) {
      const k = key.statements[st.id];
      let line = `${st.text} ← ${k.truth ? "صح" : "غلط"}`;
      if (!k.truth && k.fix) line += ` — التصحيح: ${fillTemplate(st.correction.template, st.correction.blanks, undefined, "key", k.fix)}`;
      out.push(line);
    }
  }
  if (b.kind === "order" && key.kind === "order") key.correct.forEach((id, i) => out.push(`${i + 1}. ${b.items.find((x) => x.id === id)?.text}`));
  return out;
}

/** اسم بند علامة جزئية بالعربية (نص غني) */
export function itemLabel(b: Branch, raw: string): string {
  if (raw.startsWith("res:")) {
    const id = raw.slice(4);
    const r = (b.kind === "calc" || b.kind === "point" ? b.results : []).find((x) => x.id === id);
    return `النتيجة: ${r?.label ?? id}`;
  }
  if (raw.startsWith("blank:")) return `الفراغ ${raw.slice(6).replace("b", "")}`;
  if (raw.startsWith("tf:")) return `العبارة ${raw.slice(4)}: صح/غلط`;
  if (raw.startsWith("fix:")) return `تصحيح العبارة ${raw.split(":")[1].slice(1)}`;
  return raw;
}
