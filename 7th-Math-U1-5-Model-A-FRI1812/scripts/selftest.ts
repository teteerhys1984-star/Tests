import { QUESTIONS, TOTAL_MARKS, TOTAL_PARTS, LESSONS } from "../src/data/index";
import { gradePart, gradeAll } from "../src/lib/grading";
import type { Answers, Part } from "../src/lib/types";
import { toTex, evalSide, equivEq } from "../src/lib/mathEval";

let fail = 0;
const ok = (c: boolean, m: string) => {
  if (!c) {
    fail++;
    console.log("✗ " + m);
  }
};
const demoOf = (p: Part): unknown => (p.kind === "choice" ? p.correct : p.demo);

ok(QUESTIONS.length === 15, "15 أسئلة");
ok(QUESTIONS.every((q) => q.parts.length === 3), "3 فروع لكل سؤال");
ok(TOTAL_PARTS === 45, "45 فرعًا");
ok(Math.abs(TOTAL_MARKS - 100) < 1e-9, `مجموع العلامات ${TOTAL_MARKS}`);
const dist: Record<number, number> = {};
QUESTIONS.forEach((q) => (dist[q.unit] = (dist[q.unit] || 0) + 1));
ok(JSON.stringify(dist) === JSON.stringify({ 1: 4, 2: 3, 3: 4, 4: 2, 5: 2 }), "توزيع الوحدات " + JSON.stringify(dist));
const lessons = new Set<number>();
const kinds: Record<string, number> = {};
const ids = new Set<string>();
for (const q of QUESTIONS) {
  for (const p of q.parts) {
    ids.add(p.id);
    kinds[p.kind] = (kinds[p.kind] || 0) + 1;
    lessons.add(p.src.lesson);
    ok(p.src.lesson >= 1 && p.src.lesson <= 18 && !!LESSONS[p.src.lesson], "درس مسموح " + p.id);
    ok(LESSONS[p.src.lesson].unit === q.unit, `وحدة الدرس تطابق السؤال في ${p.id}`);
    const all = [q.intro, p.prompt, ...p.key.solution, ...(p.kind === "blanks" ? p.lines : [])].join("");
    ok((all.match(/\$/g) || []).length % 2 === 0, "علامات $ متوازنة في " + p.id);
    // الإجابة النموذجية تنال العلامة الكاملة
    const res = gradePart(p, demoOf(p));
    ok(Math.abs(res.got - p.marks) < 0.01, `الإجابة النموذجية ${p.id}: ${res.got}/${p.marks} ` + res.crit.filter((c) => !c.ok).map((c) => c.label).join(" | "));
    const sum = res.crit.reduce((s, c) => s + c.marks, 0);
    ok(Math.abs(sum - p.marks) < 0.01, `مجموع المعايير ${p.id}: ${sum}/${p.marks}`);
    // الفارغ = غير مجاب
    ok(gradePart(p, undefined).status === "blank", "فارغ " + p.id);
    // إجابات خاطئة لا تنال العلامة الكاملة
    const wrong: unknown =
      p.kind === "math" ? { steps: ["1+1=2"], final: "7" } : p.kind === "blanks" ? Object.fromEntries(Object.keys(p.blanks).map((k) => [k, p.blanks[k].type === "select" ? p.blanks[k].options![0].id === (p.demo as Record<string, string>)[k] ? p.blanks[k].options![1].id : p.blanks[k].options![0].id : "9999"])) : p.kind === "choice" ? p.options.find((o) => o.id !== p.correct)!.id : [{ k: "pt", p: [0, 0], label: "Z" }];
    const wr = gradePart(p, wrong);
    ok(wr.got < p.marks - 0.01, `إجابة خاطئة لا تنال الكامل ${p.id}: ${wr.got}`);
  }
}
ok(ids.size === 45, "معرّفات فريدة");
// الدروس: كلها بين 1 و18 ومغطاة
for (let i = 1; i <= 18; i++) ok(lessons.has(i), "الدرس " + i + " مغطى");
console.log("أنواع الفروع:", kinds, "| الدروس المغطاة:", [...lessons].sort((a, b) => a - b).join(","));

// تجميع النتيجة الكاملة
const ans: Answers = {};
QUESTIONS.forEach((q) => q.parts.forEach((p) => (ans[p.id] = demoOf(p) as never)));
const tot = gradeAll(QUESTIONS, ans);
ok(Math.abs(tot.total - 100) < 0.01 && tot.correct === 45, `العلامة الكاملة ${tot.total} صحيح=${tot.correct}`);
const empty = gradeAll(QUESTIONS, {});
ok(empty.total === 0 && empty.blank === 45, "اختبار فارغ");

// طرق بديلة مقبولة
const alt = (id: string, a: unknown, expect: number) => {
  const p = QUESTIONS.flatMap((q) => q.parts).find((x) => x.id === id)!;
  const g = gradePart(p, a).got;
  ok(Math.abs(g - expect) < 0.01, `بديل ${id}: ${g} ≠ ${expect}`);
};
alt("u1a-a", { steps: ["(-4)+9+(-12)+5"], final: "-2" }, 2);
alt("u1a-a", { steps: ["9+5=14", "-4-12=-16", "14-16"], final: "-2" }, 1); // طريقة بديلة صحيحة لكن لا تظهر كل الأعداد بالترتيب → الناتج صحيح
alt("u1a-a", { steps: ["-4+9-12+5=-3"], final: null }, 1); // خطأ حسابي بسيط: علامة العملية
alt("u1c-b", { steps: ["2.25÷0.75"], final: "3" }, 2);
alt("u1c-c", { steps: ["2/3+3/8=25/24", "2-25/24=23/24"], final: null }, 3);
alt("u2a-b", { steps: ["6x=10+4x", "2x=10"], final: "x=5" }, 2);
alt("u2b-c", { steps: ["x=-6÷2/5"], final: "-15" }, 1);
alt("u2c-b", { steps: ["6x+15-4x+1-2x+6=22"], final: "22" }, 2);
alt("u3b-b", { steps: ["24÷5"], final: "4.8" }, 2);
alt("u5b-a", { steps: ["2400×0.75=1800", "1800×1.05"], final: "1890" }, 2);
alt("u3a-b", { p1: "(CD)", p2: "[CB]", m1: "CM", c: "مركز التناظر" }, 2);
alt("u3a-c", { g: "OE=OG, OF=OH", t: "EFGH متوازي أضلاع", k1: "[GE]", k2: "[HF]", prop: "قطرا الرباعي متناصفان فهو متوازي اضلاع", con: "متوازي أضلاع" }, 2);
// صحة الأدوات
ok(evalSide("1/2+1/3")!.n === 5, "كسور");
ok(evalSide("-3×(-4)")!.n === 12, "ضرب سالب");
ok(evalSide("2(3+x)", { x: { n: 1, d: 1 } })!.n === 8, "ضرب ضمني");
ok(evalSide("10^(-2)")!.d === 100, "أس سالب");
ok(equivEq("2x+10=4x", "10=2x"), "تكافؤ معادلات");
ok(!equivEq("2x+10=4x", "10=3x"), "عدم تكافؤ");
ok(toTex("()/()+2^()") !== "", "معاينة");
console.log("LaTeX:", toTex("(3+x)/(4)+2^(3)×5"), "|", toTex("-4+9-12+5=-2"));
console.log(fail === 0 ? "✅ كل الفحوص نجحت" : `❌ فشل ${fail} فحصًا`);
process.exit(fail ? 1 : 0);
