import { questions, branches, TOTAL } from "../src/exam/index";
import { gradeBranch, checkField } from "../src/exam/grade";
import { LESSONS, lessonOf } from "../src/exam/lessons";
import { tryParse, toTex } from "../src/exam/mathparse";
import katex from "katex";
import type { Branch } from "../src/exam/types";

let fails = 0;
const bad = (m: string) => { fails++; console.log("✗", m); };
const ok = (m: string) => console.log("✓", m);

function model(b: Branch): string[] {
  const s = b.spec;
  switch (s.k) {
    case "mcq": return [String(s.ans)];
    case "multi": return [s.ans.join(",")];
    case "tfs": return s.items.map(i => i.ans ? "T" : "F");
    case "tfj": return [s.ans ? "T" : "F", String(s.why)];
    case "blanks": return s.fields.map(f => f.ans);
    case "match": return s.ans.map(String);
    case "order": return s.ans.map(String);
  }
}
// counts
questions.length === 20 ? ok("20 questions") : bad("questions " + questions.length);
questions.every(q => q.branches.length === 3) ? ok("3 branches each") : bad("branch counts");
branches.length === 60 ? ok("60 branches") : bad("branches " + branches.length);
Math.abs(TOTAL - 100) < 1e-9 ? ok("total = 100") : bad("total " + TOTAL);
questions.forEach(q => { const t = q.branches.reduce((x,b)=>x+b.marks,0); if (t !== 5) bad(`Q${q.n} total ${t}`); });
branches.forEach(b => { if (!(b.marks > 0)) bad("marks " + b.id); });
new Set(branches.map(b=>b.id)).size === 60 ? ok("unique ids") : bad("dup ids");
// ids vs positions
questions.forEach(q => q.branches.forEach((b,i) => { if (b.id !== `q${q.n}${"abc"[i]}`) bad("id mismatch " + b.id); }));
// model answers = full marks
branches.forEach(b => {
  const r = gradeBranch(b, model(b));
  if (Math.abs(r.score - b.marks) > 1e-9) bad(`model answer not full: ${b.id} ${r.score}/${b.marks} ${JSON.stringify(r.parts.map(p=>p.earned))}`);
  const e = gradeBranch(b, []);
  if (e.score !== 0 || e.status !== "none") bad("empty not zero " + b.id);
});
ok("model answers graded");
// sources
const unitsUsed = new Set<number>(); const lessonsUsed = new Set<string>();
branches.forEach(b => {
  if (!b.src.length) bad("no src " + b.id);
  b.src.forEach(s => {
    const L = lessonOf(s.l); unitsUsed.add(L.unit); lessonsUsed.add(s.l);
    if (L.unit === 3 && L.num > 3) bad("unit3 lesson>3 " + b.id);
    if (L.unit > 3) bad("unit>3");
    s.pg.forEach(p => { if (!L.pages.includes(p)) bad(`page ${p} not in ${s.l} (${b.id})`); });
  });
  if (!b.sol || b.sol.length < 30) bad("short sol " + b.id);
});
LESSONS.every(l => lessonsUsed.has(l.id)) ? ok("all 12 lessons covered") : bad("lesson missing");
LESSONS.forEach(l => console.log("  ", l.id, branches.filter(b=>b.src[0].l===l.id).length, "primary /", branches.filter(b=>b.src.some(s=>s.l===l.id)).length, "any"));
// unit order of questions (mixed?)
console.log("primary units by question:", questions.map(q => q.branches.map(b => lessonOf(b.src[0].l).unit).join("")).join(" "));
// kinds
const kinds: Record<string, number> = {}; branches.forEach(b => kinds[b.spec.k] = (kinds[b.spec.k]||0)+1); console.log("kinds", kinds);
const panels = branches.filter(b => b.spec.k==="blanks" && b.spec.panel).length; console.log("panel branches", panels);
// every math chunk renders in katex without error and fields parse
function chunks(s: string) { return s.split("|").filter((_, i) => i % 2); }
const texts: [string,string][] = [];
questions.forEach(q => { texts.push(["stem"+q.n, q.stem]); q.branches.forEach(b => { texts.push([b.id+".prompt", b.prompt]); texts.push([b.id+".sol", b.sol]);
  const s = b.spec;
  if (s.k==="mcq"||s.k==="multi") s.opts.forEach((o,i)=>texts.push([b.id+".o"+i,o]));
  if (s.k==="tfs") s.items.forEach((o,i)=>texts.push([b.id+".t"+i,o.t]));
  if (s.k==="tfj") { texts.push([b.id+".t", s.t]); s.reasons.forEach((o,i)=>texts.push([b.id+".r"+i,o])); }
  if (s.k==="blanks") s.fields.forEach((f,i)=>texts.push([b.id+".f"+i,f.label]));
  if (s.k==="match") [...s.left, ...s.right].forEach((o,i)=>texts.push([b.id+".m"+i,o]));
  if (s.k==="order") s.items.forEach((o,i)=>texts.push([b.id+".or"+i,o]));
}); });
let nm = 0;
texts.forEach(([id, t]) => { if (t.split("|").length % 2 === 0) bad("odd pipes " + id);
  chunks(t).forEach(c => { nm++; const n = tryParse(c, false); if (!n) { bad(`unparsable [${id}] ${c}`); return; }
    const tex = toTex(n); try { katex.renderToString(tex, { throwOnError: true, strict: "ignore" }); } catch (e) { bad(`katex [${id}] ${c} -> ${tex}`); } }); });
ok(`${nm} math chunks parse + render`);
branches.forEach(b => { if (b.spec.k==="blanks") b.spec.fields.forEach(f => { if (!tryParse(f.ans)) bad("key unparsable " + b.id + " " + f.ans); }); });

// behavioural probes
const F = (b: string, i: number) => (branches.find(x=>x.id===b)!.spec as any).fields[i];
const probe = (id: string, i: number, ans: string, exp: number) => { const c = checkField(F(id,i), ans).credit; c === exp ? null : bad(`probe ${id}[${i}] "${ans}" expected ${exp} got ${c}`); };
probe("q1b",0,"2a-3",1); probe("q1b",0,"−3+2a",1); probe("q1b",0,"4a-3b+2-2a+3b-5",0.5); probe("q1b",0,"2a+3",0); probe("q1b",0,"2a−6b−3",0);
probe("q3a",0,"−2/3",1); probe("q3a",0,"-4/6",0.5); probe("q3a",0,"A=-2/3",1); probe("q3a",0,"-0.6666",0); probe("q3a",0,"2/3",0); probe("q3a",0,"(−2)/3",1);
probe("q4a",0,"6√2",1); probe("q4a",0,"6*√(2)",1); probe("q4a",0,"√72",0.5); probe("q4a",0,"3√8",0.5); probe("q4a",0,"8.485",0);
probe("q2a",0,"8×10^-5",1); probe("q2a",0,"8*10^(-5)",1); probe("q2a",0,"0.00008",0.5); probe("q2a",0,"80×10^(−6)",0.5); probe("q2a",0,"8×10^5",0);
probe("q7b",0,"3^3",1); probe("q7b",0,"27",0.5); probe("q7b",0,"3^(1+2)",0.5); probe("q7b",0,"3^4",0);
probe("q9b",0,"6(x+3)",1); probe("q9b",0,"3(2x+6)",0.5); probe("q9b",0,"6x+18",0.5); probe("q9b",0,"6(x+2)",0);
probe("q6c",1,"a/2",1); probe("q6c",1,"0.5a",1); probe("q6c",1,"1/2a",1); probe("q6c",0,"-3x",1); probe("q6c",0,"3x",0);
probe("q6b",0,"-6ab",1); probe("q6b",0,"-6ba",1); probe("q6b",0,"-2*3ab",0.5); probe("q6b",1,"-6x^3",1); probe("q6b",1,"-6x*x^2",0.5);
probe("q13b",1,"-27/8",1); probe("q13b",1,"27/-8",1); probe("q13b",0,"7/4",1); probe("q13b",0,"1.75",0.5);
probe("q18a",0,"(−2)^(−2)",1); probe("q18a",0,"(-2)^-2",1); probe("q18a",0,"1/4",0.5); probe("q18a",0,"-2^(-2)",0);
probe("q19c",0,"-x^2+2x-6",1); probe("q19c",0,"2x-6-x^2",1); probe("q19c",0,"x^2+2x-6",0);
probe("q14b",1,"a^3/8",1); probe("q14b",1,"1/8a^3",1); probe("q14b",1,"(a/2)^3",0.5);
probe("q12c",1,"-a+b-c",1); probe("q12c",1,"-(a-b+c)",0.5); probe("q12c",0,"2a-b",1);
probe("q20a",1,"2√2",1); probe("q20a",1,"√8",0.5); probe("q20b",1,"3/2",1); probe("q20b",1,"1.5",0.5);
probe("q10b",0,"4.5×10^(−4)",1); probe("q10b",0,"45×10^(−5)",0.5); probe("q10b",0,"0.00045",0.5);
probe("q16a",0,"12x+8",1); probe("q16a",0,"4(3x+2)",0.5);
probe("q5c",1,"9/10",1); probe("q5c",1,"0.9",0.5); probe("q8b",1,"-6",1); probe("q8b",1,"-12/2",0.5);
probe("q2b",2,"2×10^2",1); probe("q2b",2,"200",0.5); probe("q2b",1,"10^3",1); probe("q2b",1,"1000",0.5); probe("q2b",0,".2",1);
// partial-credit examples
console.log("partial q7b one right:", gradeBranch(branches.find(b=>b.id==="q7b")!, ["3^3","3^5"]).score);
console.log("multi q3c {0,1,3}:", gradeBranch(branches.find(b=>b.id==="q3c")!, ["0,1,3"]).score);
console.log("tfj q12b right verdict wrong reason:", gradeBranch(branches.find(b=>b.id==="q12b")!, ["T","1"]).score);
console.log(fails ? `\n${fails} FAILURES` : "\nALL AUDIT CHECKS PASSED");
process.exit(fails ? 1 : 0);
