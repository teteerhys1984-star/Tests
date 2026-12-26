import { branches } from "../src/exam/index";
const out: Record<string, string[]> = {};
for (const b of branches) {
  const s = b.spec;
  out[b.id] = s.k==="mcq"?[String(s.ans)]:s.k==="multi"?[s.ans.join(",")]:s.k==="tfs"?s.items.map(i=>i.ans?"T":"F"):s.k==="tfj"?[s.ans?"T":"F",String(s.why)]:s.k==="blanks"?s.fields.map(f=>f.ans):s.ans.map(String);
}
console.log(JSON.stringify(out));
