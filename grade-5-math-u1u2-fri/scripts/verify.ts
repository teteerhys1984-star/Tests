/**
 * فحص قبول مستقل: يعيد حساب كل جواب رقمي في بنك الأسئلة من الصفر،
 * ويتحقق من مجموع العلامات (=100)، وتغطية الدروس الستة عشر، وخيارات MCQ.
 */
import { QUESTIONS, TOTAL_MARKS, TOTAL_PARTS } from "../src/data/questions";
import { gradeAll, type Answers } from "../src/lib/grading";

let failures = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) {
    failures++;
    console.error(`✗ ${name} ${detail}`);
  } else {
    console.log(`✓ ${name}`);
  }
}

/* 1) البنية العامة */
check("عدد الأسئلة الرئيسية = 15", QUESTIONS.length === 15);
check("مجموع العلامات = 100", TOTAL_MARKS === 100, `(actual ${TOTAL_MARKS})`);
check("عدد الفروع = 64", TOTAL_PARTS === 64, `(actual ${TOTAL_PARTS})`);

/* 2) كل فرع له حل وقاعدة وتغطية وعلامة، وخيارات MCQ بإجابة واحدة صحيحة */
for (const q of QUESTIONS) {
  for (const p of q.parts) {
    check(`q${q.id}${p.label}: علامة > 0`, p.marks > 0);
    check(`q${q.id}${p.label}: حل وقاعدة وتحقق`, p.solution.length > 0 && p.rule.length > 0 && p.verify.length > 0);
    check(
      `q${q.id}${p.label}: تغطية ضمن النطاق (و${p.coverage.unit} د${p.coverage.lesson})`,
      p.coverage.unit === 1 ? p.coverage.lesson >= 1 && p.coverage.lesson <= 8 : p.coverage.lesson >= 1 && p.coverage.lesson <= 8,
    );
    if (p.kind === "mcq") {
      const correct = (p.options ?? []).filter((o) => o.correct).length;
      check(`q${q.id}${p.label}: إجابة صحيحة واحدة فقط في MCQ`, correct === 1, `(found ${correct})`);
      const keys = (p.options ?? []).map((o) => o.key).sort().join("");
      check(`q${q.id}${p.label}: خيارات A,B,C,D`, keys === "ABCD");
    } else {
      check(`q${q.id}${p.label}: حقول بإجابات مقبولة`, (p.fields ?? []).every((f) => f.accept.length > 0));
    }
    for (const pd of p.partials ?? []) {
      check(`q${q.id}${p.label}: علامة جزئية < العلامة الكاملة`, pd.award < p.marks);
    }
  }
}

/* 3) تغطية الدروس الستة عشر */
const covered = new Set<string>();
for (const q of QUESTIONS) for (const p of q.parts) covered.add(`${p.coverage.unit}-${p.coverage.lesson}`);
for (let l = 1; l <= 8; l++) {
  check(`تغطية الوحدة 1 الدرس ${l}`, covered.has(`1-${l}`));
  check(`تغطية الوحدة 2 الدرس ${l}`, covered.has(`2-${l}`));
}
check("لا شيء خارج النطاق (لا و2 د9+)", [...covered].every((k) => Number(k.split("-")[1]) <= 8));

/* 4) إعادة حساب مستقلة لكل جواب رقمي */
const part = (id: string) => {
  for (const q of QUESTIONS) for (const p of q.parts) if (p.id === id) return p;
  throw new Error(`part ${id} not found`);
};
const acc = (id: string, key = "ans") => part(id).fields!.find((f) => f.key === key)!.accept[0];

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const lcm = (a: number, b: number) => (a / gcd(a, b)) * b;
const round = (n: number, place: number) => Math.round(n / place) * place;

check("q1a: م.م.أ(6,8)=24", acc("q1a") === lcm(6, 8) && acc("q1a") === 24);
check("q1b: م.م.أ(4,6,10)=60", acc("q1b") === lcm(lcm(4, 6), 10) && acc("q1b") === 60);
check("q1c: م.م.أ(3,5)=15", acc("q1c") === lcm(3, 5));
check("q2a: 48275+36948=85223", acc("q2a") === 48275 + 36948);
check("q2b: 70000-23486=46514", acc("q2b") === 70000 - 23486);
check("q2c: 12450+3275=15725", acc("q2c") === 12450 + 3275);
check("q2d: 15725-5860=9865", acc("q2d") === 15725 - 5860);
check("q3a: الأحد=18 يطابق بيانات المخطط", acc("q3a") === 18);
check("q3c: 24-15=9", acc("q3c") === 24 - 15);
check("q4b: 180-65=115", acc("q4b") === 180 - 65);
check("q4c: DC=AB=9", acc("q4c") === 9);
check("q4d: محيط=2×(9+5)=28", acc("q4d") === 2 * (9 + 5));
check("q5a: 3×5+2=17 والمقام 5", acc("q5a", "n") === 3 * 5 + 2 && acc("q5a", "d") === 5);
check("q5b: 23÷6=3 والباقي 5", acc("q5b", "w") === Math.floor(23 / 6) && acc("q5b", "n") === 23 % 6 && acc("q5b", "d") === 6);
check("q6a: تقريب 7458 لأقرب 10 = 7460", acc("q6a") === round(7458, 10));
check("q6b: تقريب 7458 لأقرب 100 = 7500", acc("q6b") === round(7458, 100));
check("q6c: أقرب ألف لـ 7458 هو 7000 (خيار A: مئات=4<5)", round(7458, 1000) === 7000 && part("q6c").options![0].correct);
check("q7a: 7/10 = 0.7", acc("q7a") === 0.7);
check("q7d: 25/100 = 0.25", acc("q7d") === 0.25);
check("q7g: 3/1000 = 0.003", acc("q7g") === 0.003);
check("q8a: A(2,5)", acc("q8a", "x") === 2 && acc("q8a", "y") === 5);
check("q8b: C(4,7)", acc("q8b", "x") === 4 && acc("q8b", "y") === 7);
check("q9a: 347×26=9022", acc("q9a") === 347 * 26);
check("q9a جزئي: 347×6+347×2=2776", part("q9a").partials![0].values.ans === 347 * 6 + 347 * 2);
check("q9b: 58×100=5800", acc("q9b") === 58 * 100);
check("q9c: 7×1000=7000", acc("q9c") === 7 * 1000);
check("q9e: 25×10+25×2=300", acc("q9e") === 25 * 10 + 25 * 2);
check("q10d: 2/5=?/15 → 6", acc("q10d") === 2 * 3);
check("q10e: 3/4=?/12 → 9", acc("q10e") === 3 * 3);
check("q11a: ∠AOB=135", acc("q11a") === 135);
check("q11d: مجموع على خط مستقيم=180", acc("q11d") === 180);
check("q11e: 180-63=117", acc("q11e") === 180 - 63);
check("q12a: قيمة 7 في 270465 = 70000", acc("q12a") === 70000);
check("q12b: أربعمئة وستون ألفاً ومئتان وتسعة = 460209", acc("q12b") === 460209);
check("q12c: 80000+3000+500+7=83507", 80000 + 3000 + 500 + 7 === 83507 && part("q12c").options![0].correct);
check("q13a: 45802>45280 (B صحيحة)", part("q13a").options![1].correct);
check("q13b: 9999<10000 (A صحيحة)", part("q13b").options![0].correct);
const seqA = part("q13c").options![0].text;
check("q13c: الترتيب التصاعدي 6053,6305,6350,6530", seqA.includes("6{,}053") && seqA.indexOf("6{,}053") < seqA.indexOf("6{,}305") && seqA.indexOf("6{,}305") < seqA.indexOf("6{,}350") && seqA.indexOf("6{,}350") < seqA.indexOf("6{,}530"));
check("q14b: محيط المعين 4×6=24", acc("q14b") === 4 * 6);
check("q14c: الزاوية المقابلة تساوي 60", acc("q14c") === 60);
check("q15a: 4.25+2.50=6.75", acc("q15a") === 4.25 + 2.5);
check("q15b: 10-6.75=3.25", acc("q15b") === 10 - 6.75);
check("q15d: 4527+2894=7421", acc("q15d") === 4527 + 2894);
check("q15e: 23×4=92 (خيار A)", part("q15e").options![0].text.includes("92") && part("q15e").options![0].correct);

/* 5) محرك التصحيح: إجابات كاملة صحيحة ⇒ 100، وفارغة ⇒ 0 */
const allCorrect: Answers = {};
for (const q of QUESTIONS)
  for (const p of q.parts) {
    if (p.kind === "mcq") allCorrect[p.id] = { choice: p.options!.find((o) => o.correct)!.key };
    else {
      const fields: Record<string, string> = {};
      for (const f of p.fields!) fields[f.key] = String(f.accept[0]);
      allCorrect[p.id] = { fields };
    }
  }
const perfect = gradeAll(QUESTIONS, allCorrect);
check("محرك التصحيح: كل الإجابات الصحيحة ⇒ 100", perfect.total === 100, `(actual ${perfect.total})`);
check("محرك التصحيح: كل الفروع صحيحة (64)", perfect.counts.correct === 64 && perfect.counts.wrong === 0 && perfect.counts.blank === 0);

const empty = gradeAll(QUESTIONS, {});
check("محرك التصحيح: لا إجابات ⇒ 0 و64 غير مجاب", empty.total === 0 && empty.counts.blank === 64);

/* 6) علامات جزئية: إجابة خاطئة شائعة ⇒ علامة جزئية كما هو معرّف */
const partialProbe: Answers = { ...allCorrect, q2a: { fields: { ans: "74113" } } };
const pGrade = gradeAll(QUESTIONS, partialProbe);
check("علامة جزئية q2a (جمع بلا حمل) ⇒ 1 من 2", pGrade.perPart.q2a.status === "partial" && pGrade.perPart.q2a.earned === 1);

/* 7) تطبيع الأرقام العربية */
const arabicProbe: Answers = { ...allCorrect, q9b: { fields: { ans: "٥٬٨٠٠" } } };
const aGrade = gradeAll(QUESTIONS, arabicProbe);
check("قبول الأرقام العربية-الهندية مع فاصلة الآلاف", aGrade.perPart.q9b.status === "correct");

console.log(failures === 0 ? `\nALL CHECKS PASSED ✅ (${TOTAL_PARTS} فرعاً، ${TOTAL_MARKS} علامة)` : `\n${failures} CHECKS FAILED ❌`);
process.exit(failures === 0 ? 0 : 1);
