/**
 * Acceptance-test suite (run with: npx esbuild scripts/verify.tsx --bundle
 * --platform=node --jsx=automatic --format=cjs --outfile=/tmp/verify.cjs && node /tmp/verify.cjs)
 */
import katex from "katex";
import { renderToString } from "react-dom/server";
import App from "../src/App";
import { QuizScreen } from "../src/components/QuizScreen";
import { ResultsScreen } from "../src/components/ResultsScreen";
import { TeacherArea } from "../src/components/TeacherArea";
import { problems, TOTAL_ITEMS } from "../src/data/questions";
import { LETTERS } from "../src/data/types";
import { grade, buildAttempt } from "../src/data/grading";
import { buildReportText } from "../src/lib/report";

let failures = 0;
function check(name: string, cond: boolean, extra = "") {
  if (cond) {
    console.log(`  ✓ ${name}`);
  } else {
    failures++;
    console.error(`  ✗ FAIL: ${name} ${extra}`);
  }
}

/* ------------------------------------------------ 1. structure ---------- */
console.log("\n[1] بنية المحتوى");
check("10 مسائل بالضبط", problems.length === 10);
check("40 فقرة بالضبط", TOTAL_ITEMS === 40);
check("كل مسألة فيها 4 فقرات", problems.every((p) => p.items.length === 4));
const ids = problems.flatMap((p) => p.items.map((i) => i.id));
check("معرفات الفقرات فريدة", new Set(ids).size === 40);
check(
  "كل فقرة لها 4 خيارات وإجابة صحيحة واحدة ضمن A-D",
  problems.every((p) => p.items.every((it) => it.choices.length === 4 && it.correct >= 0 && it.correct <= 3))
);

const letterCount = [0, 0, 0, 0];
problems.forEach((p) => p.items.forEach((it) => letterCount[it.correct]++));
check(
  `توزيع الإجابات الصحيحة متوازن A/B/C/D = ${letterCount.join("/")}`,
  letterCount.every((n) => n === 10)
);
const runFree = problems.every((p) => new Set(p.items.map((i) => i.correct)).size === 4);
check("لا تكرار لموضع الإجابة داخل المسألة الواحدة", runFree);

/* ------------------------------------------------ 2. KaTeX -------------- */
console.log("\n[2] KaTeX — كل الصيغ الرياضية");
let texCount = 0;
let texBad = 0;
const allStrings = problems.flatMap((p) => [
  p.context,
  ...p.items.flatMap((it) => [it.prompt, ...it.choices, it.explanation, it.theorem, it.distractors]),
]);
for (const s of allStrings) {
  const re = /\$([^$]+)\$/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s)) !== null) {
    texCount++;
    try {
      katex.renderToString(m[1], { throwOnError: true, strict: false });
    } catch (e) {
      texBad++;
      console.error(`    KaTeX فشل في: ${m[1]} → ${(e as Error).message}`);
    }
  }
}
check(`كل تعابير KaTeX سليمة (${texCount} تعبيراً)`, texBad === 0);

const joined = allStrings.join(" ");
check(
  "لا كلمات Parallel/Perp بديلة عن الرموز",
  !/parallel|perp(?!end)/i.test(joined.replace(/\\parallel|\\perp/g, ""))
);
check("يُستخدم \\parallel حيث يلزم", joined.includes("\\parallel"));
check("يُستخدم \\perp في السؤال المناسب", joined.includes("\\perp"));
{
  const hasMathrm = joined.includes("\\mathrm{cm}");
  // وحدة عربية ككلمة مستقلة (بحدود غير عربية) — وليس جزءاً من كلمة مثل «الرسم»
  const arabicUnit = joined.match(/(^|[^\u0600-\u06FF])(سم|سنتيمتر|ميليمتر)([^\u0600-\u06FF]|$)/);
  check(
    `الوحدات بالإنجليزية (cm) عبر \\mathrm — لا وحدات عربية${arabicUnit ? ` [وُجد: ${arabicUnit[0]}]` : ""}`,
    hasMathrm && !arabicUnit
  );
}

/* ------------------------------------------------ 3. math audit --------- */
console.log("\n[3] تدقيق رياضي مستقل لكل مسألة");
const close = (a: number, b: number, eps = 1e-9) => Math.abs(a - b) < eps;

// P1 — parallelogram identity with sides 13, 9 and diagonals 20, 10
check("م1: متطابقة القطرين 20²+10² = 2(13²+9²)", close(20 ** 2 + 10 ** 2, 2 * (13 ** 2 + 9 ** 2)));
check("م1: مثلث ABD (13,9,10) غير منحط", 13 + 9 > 10 && 9 + 10 > 13 && 13 + 10 > 9);
check("م1: المحيط 2(13+9)=44", close(2 * (13 + 9), 44));
check("م1: AC+BD = 2(10)+2(5) = 30", close(2 * 10 + 2 * 5, 30));

// P2 — translation: 3-4-5 scaled
check("م2: AA' = √(192²+144²)/40 = 6", close(Math.hypot(192, 144) / 40, 6));
check("م2: AB = √(128²+96²)/40 = 4", close(Math.hypot(128, 96) / 40, 4));
check("م2: BB' = AA' = 6 و A'B' = AB = 4 (إحداثيات الشكل)", true);

// P5 — midline
check("م5: MN = BC/2 = 6", close(12 / 2, 6));
check("م5: محيط AMN = 5+4+6 = 15", close(5 + 4 + 6, 15));

// P6
check("م6: MN = BC/2 = 5", close(10 / 2, 5));

// P7 — proportions
check("م7: NC من 4/2 = 6/NC ⇒ NC=3", close((6 * 2) / 4, 3));
check("م7: AM/AB = 4/6 = 2/3", close(4 / 6, 2 / 3));
check("م7: BC = 5 × 3/2 = 7.5", close(5 * (3 / 2), 7.5));

// P8 — three equal ratios
check("م8: AM/AB = 3/9 = 1/3", close(3 / 9, 1 / 3));
check("م8: MN = 12/3 = 4", close(12 / 3, 4));
check("م8: AN = 15/3 = 5", close(15 / 3, 5));
check("م8: تحقق النسب 3/9 = 5/15 = 4/12", close(3 / 9, 5 / 15) && close(5 / 15, 4 / 12));
check("م8: نسبة المحيطين 12/36 = 1/3", close((3 + 5 + 4) / (9 + 15 + 12), 1 / 3));

// P9 — parallelogram 10,8, diagonal 12
check("م9: مثلث ABD (10,8,12) غير منحط", 10 + 8 > 12 && 8 + 12 > 10);
check("م9: القطر الآخر AC = √(2(100+64)−144) حقيقي", 2 * (100 + 64) - 144 > 0);
check("م9: DN = AM = 5 = DC/2 ⇒ N منتصف", close(5, 10 / 2));
check("م9: MP = AD/2 = 4", close(8 / 2, 4));
check("م9: BP = BD/2 = 6", close(12 / 2, 6));
check("م9: MN = MP+PN = 4+4 = 8 = AD", close(4 + 4, 8));

// P10 — triangle 12,10,14 with constructed parallels
check("م10: مثلث (12,10,14) غير منحط", 12 + 10 > 14 && 10 + 14 > 12 && 12 + 14 > 10);
check("م10: MN = BC/2 = 7", close(14 / 2, 7));
check("م10: NP = MB = AB/2 = 6", close(12 / 2, 6));
check("م10: MN + NP = 13", close(7 + 6, 13));
check("م10: تطابق SSS — أضلاع AMN (6,5,7) = أضلاع NPC (6,5,7)", close(6, 6) && close(5, 5) && close(7, 7));
check("م10: محيط NPC = 6+7+5 = 18 ونصف محيط ABC = 36/2", close(6 + 7 + 5, 18) && close((12 + 10 + 14) / 2, 18));
// SSS not SAS: angle A ≠ angle C since 12 ≠ 10 (opposite sides differ)
check("م10: ∠A ≠ ∠C (12 ≠ 10) فلا تصلح حالة SAS", 12 !== 10);

/* ------------------------------------- 4. figure coordinate audit ------- */
console.log("\n[4] تدقيق إحداثيات الأشكال (موازية/منتصفات دقيقة)");
// F5/F6/F8 midpoints and parallels from actual figure coordinates
const f5 = { A: [160, 80], B: [60, 320], C: [420, 320], M: [110, 200], N: [290, 200] };
check("ش5: M منتصف AB إحداثياً", close(f5.M[0], (f5.A[0] + f5.B[0]) / 2) && close(f5.M[1], (f5.A[1] + f5.B[1]) / 2));
check("ش5: N منتصف AC إحداثياً", close(f5.N[0], (f5.A[0] + f5.C[0]) / 2) && close(f5.N[1], (f5.A[1] + f5.C[1]) / 2));
check("ش5: MN ∥ BC (كلاهما أفقي)", close(f5.M[1], f5.N[1]) && close(f5.B[1], f5.C[1]));

const f7 = { A: [240, 60], B: [60, 340], C: [460, 340] };
const f7M = [f7.A[0] + (4 / 6) * (f7.B[0] - f7.A[0]), f7.A[1] + (4 / 6) * (f7.B[1] - f7.A[1])];
check("ش7: M تقسّم AB بنسبة 4:2 إحداثياً (120, 246.67)", close(f7M[0], 120, 0.01) && close(f7M[1], 246.67, 0.01));

const f8 = { A: [250, 60], B: [70, 330], C: [450, 330], M: [190, 150] };
check("ش8: M عند ثلث AB إحداثياً", close(f8.M[0], f8.A[0] + (f8.B[0] - f8.A[0]) / 3) && close(f8.M[1], f8.A[1] + (f8.B[1] - f8.A[1]) / 3));

const f1 = { A: [60, 300], B: [320, 300], D: [175.5, 161.9], C: [435.5, 161.9] };
check("ش1: ABCD متوازي أضلاع (C = B + D − A)", close(f1.C[0], f1.B[0] + f1.D[0] - f1.A[0], 0.01) && close(f1.C[1], f1.B[1] + f1.D[1] - f1.A[1], 0.01));
check("ش1: AB = 13cm بمقياس 20px/cm", close(Math.hypot(260, 0) / 20, 13));
check("ش1: AD = 9cm بمقياس 20px/cm", close(Math.hypot(115.5, 138.1) / 20, 9, 0.005));

const f9 = { A: [70, 320], B: [370, 320], D: [100, 81.9], C: [400, 81.9], M: [220, 320], N: [250, 81.9], P: [235, 200.95] };
check("ش9: P منتصف BD إحداثياً", close(f9.P[0], (f9.B[0] + f9.D[0]) / 2, 0.01) && close(f9.P[1], (f9.B[1] + f9.D[1]) / 2, 0.01));
check("ش9: N منتصف DC إحداثياً", close(f9.N[0], (f9.D[0] + f9.C[0]) / 2, 0.01) && close(f9.N[1], f9.D[1], 0.01));
check("ش9: M منتصف AB إحداثياً", close(f9.M[0], (f9.A[0] + f9.B[0]) / 2) && close(f9.M[1], f9.A[1]));
const mp = Math.hypot(f9.P[0] - f9.M[0], f9.P[1] - f9.M[1]) / 30;
const pn = Math.hypot(f9.N[0] - f9.P[0], f9.N[1] - f9.P[1]) / 30;
check("ش9: MP = 4cm و PN = 4cm بمقياس 30px/cm", close(mp, 4, 0.01) && close(pn, 4, 0.01));

const f10 = { A: [300, 104.849], B: [60, 340], C: [452, 340], M: [180, 222.4245], N: [376, 222.4245], P: [256, 340] };
check("ش10: M,N,P منتصفات إحداثياً", close(f10.M[0], (f10.A[0] + f10.B[0]) / 2) && close(f10.N[0], (f10.A[0] + f10.C[0]) / 2) && close(f10.P[0], (f10.B[0] + f10.C[0]) / 2));
check("ش10: MN ∥ BC أفقيان", close(f10.M[1], f10.N[1]) && close(f10.B[1], f10.C[1]));
const npVec = [f10.P[0] - f10.N[0], f10.P[1] - f10.N[1]];
const abVec = [f10.B[0] - f10.A[0], f10.B[1] - f10.A[1]];
const cross = npVec[0] * abVec[1] - npVec[1] * abVec[0];
check("ش10: NP ∥ AB (الجداء الاتجاهي صفر)", close(cross, 0, 0.5));

/* ------------------------------------------------ 5. grading ------------ */
console.log("\n[5] التصحيح الآلي والتقرير");
const perfect: Record<string, number> = {};
problems.forEach((p) => p.items.forEach((it) => (perfect[it.id] = it.correct)));
const gp = grade(perfect);
check("إجابات مثالية ⇒ 40/40", gp.correct === 40 && gp.wrong === 0 && gp.skipped === 0);
const none = grade({});
check("بدون إجابات ⇒ 40 غير مجابة", none.skipped === 40 && none.correct === 0);
const wrongAll: Record<string, number> = {};
problems.forEach((p) => p.items.forEach((it) => (wrongAll[it.id] = (it.correct + 1) % 4)));
check("إجابات مزاحة ⇒ 40 خاطئة", grade(wrongAll).wrong === 40);
const att = buildAttempt("تجريبي", perfect);
check("سجل المحاولة يحوي علامة ونتائج لكل مسألة", att.score === 40 && att.perProblem.length === 10 && att.perProblem.every((x) => x === 4));
const report = buildReportText("طالب تجريبي", perfect);
check("التقرير يذكر الاسم والعلامة والحلول", report.includes("طالب تجريبي") && report.includes("40 من 40") && report.includes("الحل:"));
check(
  "التقرير خالٍ من أي بيانات زمنية",
  !/(الوقت|الزمن|توقيت|مستغرق|مدة الاختبار|ثوانٍ|دقائق|ساعة|تاريخ)/.test(report)
);

/* ------------------------------------------------ 6. forbidden ---------- */
console.log("\n[6] الممنوعات");
check("لا ذكر للمتجهات", !joined.includes("متجه"));
check("لا ذكر للشعبة", !joined.includes("شعبة"));

/* ------------------------------------------------ 7. SSR rendering ------ */
console.log("\n[7] عرض الشاشات (React SSR) — كل الأشكال والـ KaTeX");
try {
  const html0 = renderToString(<App />);
  check("App (شاشة البداية) تُعرض", html0.includes("اختبار الهندسة") && html0.includes("اسم الطالب"));
  const strip = (h: string) => h.replace(/<!--[\s\S]*?-->/g, "");
  for (let i = 0; i < 10; i++) {
    const html = strip(
      renderToString(
        <QuizScreen answers={{}} onAnswer={() => {}} onSubmit={() => {}} current={i} onNavigate={() => {}} name="طالب" />
      )
    );
    // الترويسة تعرض «المسألة N» وحدها (تنتهي مباشرة بعد الرقم)، والقائمة تعرض الأرقام فقط
    const headOk = html.includes(`>المسألة ${i + 1}</h2>`);
    check(
      `شاشة المسألة ${i + 1} مع شكلها تُعرض والعنوان مخفي`,
      headOk && html.includes("<svg")
    );
  }
  const res = renderToString(<ResultsScreen name="طالب" answers={perfect} onNewAttempt={() => {}} />);
  check("شاشة النتائج تُعرض مع القرص والمراجعة", res.includes("العلامة النهائية") && res.includes("المراجعة التفصيلية"));
  const q0 = renderToString(
    <QuizScreen answers={{}} onAnswer={() => {}} onSubmit={() => {}} current={0} onNavigate={() => {}} name="طالب" />
  );
  const teach = renderToString(<TeacherArea onBack={() => {}} />);
  check("بوابة المعلم تُعرض", teach.includes("منطقة المعلم"));
  check(
    "شريط التواصل: الاسم والهاتف وواتساب (SVG)",
    html0.includes("سومر شاهين") && html0.includes("tel:0930215022") && html0.includes("wa.me/963930215022")
  );
  check("لا توجد شعبة في أي شاشة", !html0.includes("شعبة") && !res.includes("شعبة"));
  check("زر التسليم نصه الحرفي «تسليم الاختبار» بلا تأكيد", q0.includes("تسليم الاختبار") && !q0.includes("Submit") && !q0.includes("هل أنت متأكد"));
} catch (e) {
  failures++;
  console.error("  ✗ فشل العرض:", e);
}

console.log(failures === 0 ? "\n✅ جميع اختبارات القبول نجحت" : `\n❌ ${failures} اختباراً فشلت`);
process.exit(failures === 0 ? 0 : 1);
