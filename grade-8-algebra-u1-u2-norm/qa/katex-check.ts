import katex from "katex";
import { QUESTIONS } from "../src/data/questions";
import { splitMarkup, fracTex } from "../src/lib/markup";

const texs = new Set<string>();
function collect(f: string) {
  for (const s of splitMarkup(f)) if (s.math) texs.add(s.value);
}
for (const q of QUESTIONS)
  for (const p of q.parts) {
    collect(p.prompt); collect(p.rule);
    p.solution.forEach(collect);
    if (p.type === "mcq") p.options.forEach(collect);
    if (p.type === "ordering") p.steps.forEach(collect);
    if (p.type === "fill") { p.segments.forEach(collect); }
    if (p.type === "fraction") collect(`{{${fracTex(p.answer.n, p.answer.d)}}}`);
    if (p.type === "fill") p.blanks.forEach((b) => collect(`{{${fracTex(b.n, b.d)}}}`));
  }
collect("{{\\square}}"); collect("{{x^{2}=169}}"); collect("{{x>0}}");

let bad = 0;
for (const t of texs) {
  try {
    katex.renderToString(t, { throwOnError: true, strict: "error" });
  } catch (e) {
    bad++;
    console.error("KATEX ERROR:", JSON.stringify(t), (e as Error).message);
  }
}
console.log(bad === 0 ? `✅ كل تعابير KaTeX (${texs.size}) سليمة` : `❌ ${bad} تعبير خاطئ`);
process.exit(bad ? 1 : 0);
