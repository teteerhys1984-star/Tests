import type { ReactNode } from "react";
import type { Branch, Field, FigCtx, Group, ModelDef } from "../lib/types";
import { M, T } from "../lib/m";
import { HundredGrid } from "../figs/Figs";
import { CHALLENGES } from "./challenges";

export const r = String.raw;
const L4 = "أبجد";

export const tx = (label: string, marks: number, answer: string[], shown: string): Field => ({ label, kind: "text", marks, answer, shown });
export const rs = (label: string, marks: number, kw: string[][], shown: string): Field => ({ label: label || "التعليل", kind: "reason", marks, kw, shown });
export const od = (label: string, marks: number, answer: string[], shown: string): Field => ({ label, kind: "order", marks, answer, shown });
export const pk = (label: string, marks: number, check: (v: string) => boolean, shown: string): Field => ({ label, kind: "pick", marks, check, shown });
export const ch = (label: string, marks: number, options: string[], ans: number): Field => ({
  label, kind: "choice", marks, options, answer: [String(ans)], shown: `(${L4[ans]}) ${options[ans]}`,
});

export const B = (text: string, fields: Field[], solution: string[], figure?: (c: FigCtx) => ReactNode): Branch => ({ text, fields, solution, figure });
export const mc = (text: string, options: string[], ans: number, solution: string[]): Branch =>
  B(text, [ch("اختر الإجابة", 14, options, ans)], solution);
export const fill = (text: string, label: string, accept: string[], shown: string, solution: string[], marks = 10): Branch =>
  B(text, [tx(label, marks, accept, shown)], solution);

export const TITLES = ["السؤال الأول", "السؤال الثاني", "التمرين الأول", "التمرين الثاني", "التمرين الثالث", "التمرين الرابع", "المسألة الأولى", "المسألة الثانية", "المسألة الثالثة"];
export const INTROS = [
  "اختر الإجابة الصحيحة لخمسة أسئلة فقط من الأسئلة الستة الآتية، ثمّ انقلها إلى ورقة إجابتك (14 درجة لكل سؤال).",
  "اختر ثلاثة فقط من الأسئلة الآتية، ثمّ أكمل الفراغات بما يناسبها على ورقة إجابتك (10 درجات لكل سؤال).",
  "حُلّ التمرين الآتي (75 درجة).",
  "احسب ناتج كلّ مما يأتي (75 درجة).",
  "حُلّ التمرين الآتي (75 درجة).",
  "حُلّ التمرين الآتي (75 درجة).",
  "المسألة الأولى (100 درجة).",
  "المسألة الثانية (100 درجة).",
  "المسألة الثالثة (100 درجة).",
];

export function build(
  id: string,
  meta: { palette: string; tagline: string; art: string },
  gs: { intro?: string; figure?: ReactNode; branches: Branch[]; challenge?: Group["challenge"] }[],
): ModelDef {
  const groups: Group[] = gs.map((g, i) => ({
    title: TITLES[i],
    intro: g.intro || INTROS[i],
    choose: i === 0 ? 5 : i === 1 ? 3 : undefined,
    pool: i >= 6,
    branches: g.branches,
    figure: g.figure,
    challenge: g.challenge || CHALLENGES[id]?.[i],
  }));
  return { id, letter: id, ...meta, groups };
}

/** جدول بيانات: ؟ = خانة فارغة */
export function DT({ head, rows }: { head?: { label: string; cells: string[] }; rows: { label: string; cells: string[] }[] }) {
  const all = head ? [head, ...rows] : rows;
  return (
    <div className="tbl-wrap">
      <table className="dt">
        <tbody>
          {all.map((row, i) => (
            <tr key={i}>
              <th><T s={row.label} /></th>
              {row.cells.map((c, j) => (
                <td key={j}>{c === "?" ? <span className="gap">&nbsp;</span> : /[ء-ي]/.test(c) || c.includes("$") ? <T s={c} /> : <M s={c} />}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const idx = (s: string) => s.split(",").filter(Boolean).map(Number);

/** شبكة مئة تفاعلية تُخزّن المربعات المظلّلة كفهارس مفصولة بفاصلة */
export function HGPick({ c }: { c: FigCtx }) {
  const sel = new Set(idx(c.pick));
  return (
    <div>
      <HundredGrid sel={sel} onChange={c.setPick ? (s) => c.setPick!([...s].sort((a, b) => a - b).join(",")) : undefined} />
      <p className="hint-row"><M s={String(sel.size)} /> <span>مربعاً مظلّلاً حتى الآن</span></p>
    </div>
  );
}
