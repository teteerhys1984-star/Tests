import { qs, fresh } from "./src/exam";
import { report } from "./src/grade";
import assert from "node:assert/strict";
const a = fresh().answers;
assert.equal(report(a).sum, 0);
assert.equal(report(a).blank, 32);
qs.forEach((q, i) => (a[i].final = q.key));
const steps: Record<number, string> = {
  12: "8×3=24",
  13: "11²=121\n4×5=20",
  14: "4500÷15=300\n60÷15=4\n300+4=304",
  15: "156×100÷4",
  17: "42=2×3×7\n28=2²×7\n2×7=14",
  18: "92+78+80+70=320\n320÷4=80",
  19: "14=2×7\n20=2²×5\n2²×5×7=140",
  23: "4×4",
  26: "180°−65°",
  28: "80×3",
  29: "360÷80",
  30: "150÷2",
};
for (let i in steps) a[i].steps = steps[i];
a[20].plot = JSON.stringify({ A: [1, 1], B: [5, 1], C: [7, 5], D: [3, 5] });
a[21].plot = '{"I":[4,3]}';
for (let i of [22, 24, 25, 26]) a[i].reason = qs[i].why;
const r = report(a);
console.log(r.sum);
r.rows.forEach((x, i) => assert.equal(x.total, qs[i].m, "branch " + i));
assert.equal(r.sum, 100);
assert.equal(r.right, 32);
a[29].final = "(9)/(2)";
a[29].unit = "h";
a[16].final = "5×2×2×2×2";
a[27].final = "2 و 1";
a[20].final = "(3,5)";
assert.equal(report(a).sum, 100);
for (const w of a) w.final = "999";
const bad = report(a);
bad.rows.forEach((x, i) => assert.ok(x.total < qs[i].m, "branch " + i));
console.log("grading assertions complete");
