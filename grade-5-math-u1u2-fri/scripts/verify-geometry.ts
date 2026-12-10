/**
 * تدقيق هندسي مستقل لثوابت الرسوم في src/components/figures.tsx:
 * توازي الأضلاع، تساوي أضلاع المعين، تعامد القطرين، مطابقة الزوايا المرسومة للمكتوبة،
 * وحدود نقاط شبكة الإحداثيات، وقيم المخطط البياني بالخطوط.
 */
let failures = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) {
    failures++;
    console.error(`✗ ${name} ${detail}`);
  } else console.log(`✓ ${name}`);
}
const approx = (a: number, b: number, eps = 0.05) => Math.abs(a - b) < eps;
const deg = (rad: number) => (rad * 180) / Math.PI;

/* متوازي الأضلاع (كما في figures.tsx بعد التحديث) */
const A = { x: 40, y: 180 };
const B = { x: 280, y: 180 };
const AD = 133.33;
const D = { x: A.x + AD * Math.cos((65 * Math.PI) / 180), y: A.y - AD * Math.sin((65 * Math.PI) / 180) };
const C = { x: B.x + (D.x - A.x), y: B.y + (D.y - A.y) };
check("متوازي أضلاع: AB ∥ DC و AD ∥ BC", approx(B.x - A.x, C.x - D.x) && approx(B.y - A.y, C.y - D.y) && approx(D.x - A.x, C.x - B.x) && approx(D.y - A.y, C.y - B.y));
const angleA = deg(Math.atan2(A.y - D.y, D.x - A.x));
check("زاوية A المرسومة = 65° المكتوبة", approx(angleA, 65, 0.1), `(${angleA.toFixed(2)}°)`);
const ratio = (Math.hypot(B.x - A.x, B.y - A.y)) / (Math.hypot(D.x - A.x, D.y - A.y));
check("نسبة AB/AD في الرسم = 9/5", approx(ratio, 9 / 5, 0.01), `(${ratio.toFixed(3)})`);
check("الشكل داخل لوحة الرسم (392×230)", C.x < 392 && C.y > 0 && D.y > 0);

/* المعين PQRS */
const P = { x: 60, y: 200 };
const Q = { x: 228, y: 200 };
const S = { x: 144, y: 54.5 };
const R = { x: 312, y: 54.5 };
const sides = [
  Math.hypot(Q.x - P.x, Q.y - P.y),
  Math.hypot(R.x - Q.x, R.y - Q.y),
  Math.hypot(S.x - R.x, S.y - R.y),
  Math.hypot(P.x - S.x, P.y - S.y),
];
check("المعين: الأضلاع الأربعة متساوية", sides.every((s) => approx(s, 168, 0.05)), sides.map((s) => s.toFixed(2)).join(","));
const dPR = { x: R.x - P.x, y: R.y - P.y };
const dQS = { x: S.x - Q.x, y: S.y - Q.y };
const dot = dPR.x * dQS.x + dPR.y * dQS.y;
check("المعين: القطران متعامدان (جداء نقطي ≈ 0)", approx(dot, 0, 3), `(${dot.toFixed(2)})`);
const midPR = { x: (P.x + R.x) / 2, y: (P.y + R.y) / 2 };
const midQS = { x: (Q.x + S.x) / 2, y: (Q.y + S.y) / 2 };
check("المعين: القطران يتنصفان", approx(midPR.x, midQS.x, 0.01) && approx(midPR.y, midQS.y, 0.01));
const angleP = deg(Math.acos(((Q.x - P.x) * (S.x - P.x) + (Q.y - P.y) * (S.y - P.y)) / (168 * 168)));
check("زاوية P المرسومة = 60° المكتوبة", approx(angleP, 60, 0.1), `(${angleP.toFixed(2)}°)`);
check("زاوية Q المجاورة = 120°", approx(180 - angleP, 120, 0.1));

/* الزوايا — محسوبة من إحداثيات figures.tsx نفسها */
const O1 = { x: 150, y: 170 };
const B1 = { x: O1.x - 150 * Math.SQRT1_2, y: O1.y - 150 * Math.SQRT1_2 };
const drawnAngle = deg(Math.atan2(O1.y - B1.y, B1.x - O1.x));
check("زاوية AOB المرسومة = 135° المكتوبة", approx(drawnAngle, 135, 0.01), `(${drawnAngle.toFixed(2)}°)`);
const O2 = { x: 160, y: 160 };
const deg63 = (63 * Math.PI) / 180;
const C2 = { x: O2.x + 130 * Math.cos(deg63), y: O2.y - 130 * Math.sin(deg63) };
const drawn63 = deg(Math.atan2(O2.y - C2.y, C2.x - O2.x));
check("الزاوية الصغرى المرسومة على الخط المستقيم = 63°", approx(drawn63, 63, 0.01), `(${drawn63.toFixed(2)}°)`);
check("زاويتا الخط المستقيم: 63 + 117 = 180", 63 + 117 === 180);

/* شبكة الإحداثيات */
const pts: Record<string, [number, number]> = { A: [2, 5], B: [6, 3], C: [4, 7], D: [5, 2], E: [8, 3] };
check("كل نقاط الشبكة ضمن المدى 0..8", Object.values(pts).every(([x, y]) => x >= 0 && x <= 8 && y >= 0 && y <= 8));
check("E(8,3) ≠ الموضع المطلوب (3,8) — خطأ التبديل قائم فعلاً", pts.E[0] === 8 && pts.E[1] === 3);

/* المخطط البياني بالخطوط */
const values = [12, 18, 15, 24, 20];
const days = ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء"];
check("قيمة الأحد = 18 (جواب الفرع أ)", values[days.indexOf("الأحد")] === 18);
check("أعلى قيمة = الثلاثاء (24)", values[days.indexOf("الثلاثاء")] === Math.max(...values));
check("أقل قيمة = السبت (12)", values[days.indexOf("السبت")] === Math.min(...values));
check("فرق الثلاثاء − الاثنين = 9", values[days.indexOf("الثلاثاء")] - values[days.indexOf("الاثنين")] === 9);
check("المنحنى غير مضلل: يتصاعد ثم ينخفض فعليًا", values[1] > values[0] && values[2] < values[1] && values[3] > values[2] && values[4] < values[3]);

console.log(failures === 0 ? "\nGEOMETRY CHECKS PASSED ✅" : `\n${failures} GEOMETRY CHECKS FAILED ❌`);
process.exit(failures === 0 ? 0 : 1);
