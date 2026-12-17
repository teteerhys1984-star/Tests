import { QUESTIONS, TOTAL_MARKS } from "../src/data/questions";
import { hemis, SLUG, lessonTitle } from "../src/lib/author";
import { gradeExam, norm } from "../src/lib/grade";
import type { Branch, Line, Seg } from "../src/lib/types";

let fails = 0;
const ok = (c: boolean, m: string) => { if (!c) { fails++; console.log("FAIL:", m); } else console.log("ok  :", m); };

const brs = QUESTIONS.flatMap((q) => q.branches);
ok(QUESTIONS.length === 15, "15 أسئلة رئيسية");
ok(QUESTIONS.every((q) => q.branches.length === 3), "3 فروع لكل سؤال");
ok(brs.length === 45, "45 فرعاً");
ok(new Set(brs.map((b) => b.id)).size === 45 && brs.every((b, i) => b.id === i + 1), "ترقيم الفروع 1..45");
for (const u of [1, 2, 3]) ok(QUESTIONS.filter((q) => q.unit === u).length === 5, `الوحدة ${u}: 5 أسئلة`);
ok(TOTAL_MARKS === 100, `مجموع العلامات = ${TOTAL_MARKS}`);
ok(brs.every((b) => b.marks > 0), "علامات موجبة");

// تغطية النصوص
const poems = [SLUG.opinion, SLUG.lang, SLUG.ilm, SLUG.sci];
const bySlug: Record<string, number> = {};
QUESTIONS.forEach((q) => (bySlug[q.slug] = (bySlug[q.slug] || 0) + 1));
console.log(Object.entries(bySlug).map(([k, v]) => `${lessonTitle(k)}: ${v}`).join(" | "));
ok(Object.keys(SLUG).length === Object.keys(bySlug).length, "كل النصوص الثمانية ممثَّلة");
const poemQ = QUESTIONS.filter((q) => poems.includes(q.slug as never)).length;
console.log(`أسئلة القصائد ${poemQ} / النثر ${15 - poemQ}`);

// الفراغات
const flat = (segs: Seg[], b: Branch, fill: boolean) => segs.map((s) => (typeof s === "string" ? s : fill ? b.blanks[s.b].answers[0] : `[${s.b}]`)).join("");
const lineText = (l: Line, b: Branch, fill: boolean) => (l.t === "p" ? flat(l.segs, b, fill) : `${flat(l.h[0], b, fill)}     ${flat(l.h[1], b, fill)}`);
for (const b of brs) {
  ok(b.blanks.length >= 1, `فرع ${b.id}: فيه فراغ (${b.blanks.length})`);
  for (const bl of b.blanks) {
    if (bl.kind !== "text") {
      if (!bl.options!.includes(bl.answers[0])) ok(false, `فرع ${b.id}: الإجابة ليست ضمن الخيارات`);
      if (new Set(bl.options).size !== bl.options!.length) ok(false, `فرع ${b.id}: خيارات مكررة`);
    }
  }
}
// مطابقة الأبيات حرفياً
const allLines: [Branch | null, Line][] = [];
QUESTIONS.forEach((q) => { q.stem.forEach((l) => allLines.push([null, l])); q.branches.forEach((b) => b.lines.forEach((l) => allLines.push([b, l]))); });
const versesByRaw = new Map<string, string>();
for (const slug of Object.values(SLUG)) for (let o = 1; o <= 10; o++) { try { const [a, c] = hemis(slug, o); versesByRaw.set(norm(a + " " + c), `${lessonTitle(slug)}#${o}`); } catch {} }
let vcount = 0;
for (const [b, l] of allLines) if (l.t === "v") {
  const bb = b ?? ({ blanks: [] } as unknown as Branch);
  const txt = `${flat(l.h[0], bb, true)} ${flat(l.h[1], bb, true)}`;
  const hit = versesByRaw.get(norm(txt));
  vcount++;
  if (!hit) ok(false, `بيت غير مطابق: ${txt}`);
  else if (b) console.log(`   بيت مطابق (فرع ${b.id}): ${hit}`);
}
ok(true, `عدد الأبيات المعروضة ${vcount}`);
// الفروع المنسوخة من خيارات الأبيات
for (const b of brs) for (const bl of b.blanks) if (bl.kind === "radio" && bl.options!.some((o) => o.includes(" … "))) {
  for (const o of bl.options!) { const [x, y] = o.split(" … "); ok(versesByRaw.has(norm(x + " " + y)), `فرع ${b.id}: خيار بيت مطابق`); }
}
// أسئلة الحفظ
const memo = brs.filter((b) => b.memo);
console.log("فروع الحفظ:", memo.map((b) => b.id).join(","));
ok(new Set(memo.map((b) => QUESTIONS[b.qid - 1].slug)).size >= 2, "حفظ من قصيدتين على الأقل");
// تسرّب الكلمات المحذوفة
for (const b of memo) {
  for (const bl of b.blanks) {
    const w = norm(bl.answers[0]);
    for (const o of brs) {
      if (o.id === b.id) continue;
      const txt = norm(o.lines.map((l) => lineText(l, o, false)).join(" ") + " " + o.blanks.flatMap((x) => x.options ?? []).join(" "));
      if ((" " + txt + " ").includes(" " + w + " ")) console.log(`   تنبيه تسرّب: كلمة «${bl.answers[0]}» (فرع ${b.id}) تظهر في فرع ${o.id}`);
    }
  }
}
// كلمات ممنوعة
const forb = ["إعراب", "اعرب", "أعرب", "إملاء", "همزة", "اشرح", "فسّر", "علّل", "ما رأيك", "تحدث عن", "وضّح بأسلوبك", "الاستراحة"];
for (const b of brs) { const t = b.lines.map((l) => lineText(l, b, false)).join(" "); for (const f of forb) if (t.includes(f)) ok(false, `كلمة ممنوعة «${f}» في فرع ${b.id}`); }
// توزيع موضع الإجابة
const pos = brs.flatMap((b) => b.blanks.filter((x) => x.kind !== "text").map((x) => x.options!.indexOf(x.answers[0])));
console.log("مواضع الإجابة الصحيحة:", [0, 1, 2, 3, 4].map((i) => `${i}:${pos.filter((p) => p === i).length}`).join(" "));
// تصحيح
const full: Record<string, string[]> = {};
for (const b of brs) { const cnt: Record<string, number> = {}; full[b.id] = b.blanks.map((x) => { if (!x.group) return x.answers[0]; const k = (cnt[x.group] = (cnt[x.group] ?? -1) + 1); return x.answers[k]; }); }
const r = gradeExam(QUESTIONS, full);
ok(r.total === 100 && r.counts.correct === 45, `إجابات كاملة = ${r.total}`);
const e = gradeExam(QUESTIONS, {});
ok(e.total === 0 && e.counts.empty === 45, "بلا إجابات = 0");
// مجموعات: تبديل الترتيب
const sw: Record<string, string[]> = { ...full };
const gb = brs.find((b) => b.blanks.some((x) => x.group) && b.blanks.filter((x) => x.group).length >= 3)!;
const gi = gb.blanks.map((x, i) => (x.group ? i : -1)).filter((i) => i >= 0);
const vals = [...full[gb.id]]; const t0 = vals[gi[0]]; vals[gi[0]] = vals[gi[gi.length - 1]]; vals[gi[gi.length - 1]] = t0; sw[gb.id] = vals;
ok(gradeExam(QUESTIONS, sw).total === 100, "تبديل ترتيب فراغات المجموعة مقبول");
// حفظ: تسامح
const mb = memo[0]; const mv = full[mb.id].map((x) => x.replace(/[\u064B-\u0652]/g, "")); 
ok(gradeExam(QUESTIONS, { ...full, [mb.id]: mv }).total === 100, "حفظ: تسامح التشكيل");
const mv2 = [...full[mb.id]]; mv2[0] = "خطأ";
const rr = gradeExam(QUESTIONS, { ...full, [mb.id]: mv2 });
ok(rr.branches[mb.id].earned > 0 && rr.branches[mb.id].earned < mb.marks, `حفظ: علامة جزئية عند خطأ كلمة (${rr.branches[mb.id].earned}/${mb.marks})`);
console.log("\nالعلامات لكل سؤال:", QUESTIONS.map((q) => `${q.id}:${q.branches.map((b) => b.marks).join("+")}`).join("  "));
console.log(fails ? `\n${fails} فشل` : "\nكل الفحوص نجحت");
process.exit(fails ? 1 : 0);
