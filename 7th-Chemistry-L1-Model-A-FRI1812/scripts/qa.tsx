import React from "react"; void React;
import { renderToStaticMarkup } from "react-dom/server";
import katex from "katex";
import { QUESTIONS, ALL_BRANCHES, TOTAL_MARKS } from "../src/exam/data";
import { Figure, layoutAtom, PR, ER } from "../src/components/Figures";
import { plain } from "../src/lib/report";

let fails = 0;
const ok = (c: boolean, m: string) => { if (!c) { fails++; console.log("FAIL:", m); } };

ok(QUESTIONS.length === 12, "12 questions");
QUESTIONS.forEach((q) => ok(q.branches.length === 3, `q${q.id} has 3 branches`));
ok(ALL_BRANCHES.length === 36, "36 branches");
ok(TOTAL_MARKS === 100, "marks 100 got " + TOTAL_MARKS);
const dist: Record<number, number> = {};
const letters = [0, 0, 0, 0];
const texts = new Set<string>();
for (const b of ALL_BRANCHES) {
  ok(b.options.length === 4, `${b.id} 4 options`);
  ok(b.correct >= 0 && b.correct < 4, `${b.id} correct idx`);
  ok(b.options.every((o) => o.text.trim() && o.why.trim()), `${b.id} option text/why`);
  ok(new Set(b.options.map((o) => o.text)).size === 4, `${b.id} duplicate options`);
  ok(!!b.explain && !!b.src.pages && !!b.src.skill, `${b.id} meta`);
  dist[b.marks] = (dist[b.marks] ?? 0) + 1;
  letters[b.correct]++;
  ok(!texts.has(b.prompt), `${b.id} dup prompt`); texts.add(b.prompt);
}
console.log("marks dist", dist, "letters", letters);
ok(dist[2] === 16 && dist[3] === 12 && dist[4] === 8, "mark distribution");

// KaTeX + no raw $ left
const allStrings: string[] = [];
for (const q of QUESTIONS) {
  if (q.stem) allStrings.push(q.stem);
  for (const b of q.branches) { allStrings.push(b.prompt, b.explain); b.options.forEach((o) => allStrings.push(o.text, o.why)); }
}
for (const s of allStrings) {
  for (const m of s.matchAll(/\$\$([\s\S]+?)\$\$|\$([^$]+?)\$/g)) {
    try { katex.renderToString(m[1] ?? m[2], { throwOnError: true, strict: "error" }); }
    catch (e) { ok(false, "katex error in: " + s + " -> " + e); }
  }
  const stripped = plain(s);
  ok(!stripped.includes("$") && !stripped.includes("\\"), "raw latex after plain: " + stripped);
}

// atoms: check figure counts & geometry
const figs = QUESTIONS.flatMap((q) => [q.fig, ...q.branches.map((b) => b.fig)]).filter(Boolean);
for (const f of figs) {
  if (f!.kind === "atom") {
    const a = f as any;
    const html = renderToStaticMarkup(<Figure fig={f!} />);
    const cnt = (t: string, w?: string) => (html.match(new RegExp(`data-particle="${t}"${w ? ` data-where="${w}"` : ""}`, "g")) ?? []).length;
    ok(cnt("p", "nucleus") === a.p, "protons in nucleus");
    ok(cnt("p", "outside") === 0, "no protons outside");
    ok(cnt("n", "nucleus") === a.n, "neutrons in nucleus");
    ok(cnt("n", "outside") === 0, "no neutrons outside");
    ok(cnt("e", "outside") === a.eOut, "electrons outside");
    ok(cnt("e", "nucleus") === (a.eIn ?? 0), "electrons in nucleus");
    const { items, nucleusR } = layoutAtom(a.p, a.n, a.eOut, a.eIn ?? 0);
    let minD = 1e9;
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const ri = items[i].t === "e" ? ER : PR, rj = items[j].t === "e" ? ER : PR;
      minD = Math.min(minD, Math.hypot(items[i].x - items[j].x, items[i].y - items[j].y) - ri - rj);
    }
    ok(minD >= 1, `overlap in atom ${JSON.stringify(a)} gap=${minD.toFixed(2)}`);
    for (const it of items) {
      const d = Math.hypot(it.x - 150, it.y - 150);
      if (it.where === "nucleus") ok(d + PR <= nucleusR, "nucleus particle within nucleus");
      else ok(d - ER > nucleusR + 8 && d + ER < 128, "electron in space outside nucleus, inside atom boundary");
    }
    console.log("atom", JSON.stringify(a), "nucleusR", nucleusR.toFixed(1), "min gap", minD.toFixed(1));
  } else {
    renderToStaticMarkup(<Figure fig={f!} />);
  }
}
console.log(fails ? `${fails} FAILURES` : "ALL QA CHECKS PASSED");
process.exit(fails ? 1 : 0);
