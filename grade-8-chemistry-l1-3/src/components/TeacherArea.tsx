import { useMemo, useState } from "react";
import {
  LESSON_LABEL,
  QUESTIONS,
  TOTAL_MARKS,
  marksOf,
  type Part,
} from "../data/exam";
import {
  clearAttempts,
  loadAttempts,
  type AttemptRecord,
} from "../lib/core";
import { Tex } from "../lib/tex";
import { ContactBar } from "./ContactBar";
import {
  IconArrow,
  IconLock,
  IconPrint,
  LewisSvg,
} from "./graphics";

const PASSWORD = "somer173";
const LETTERS = ["A", "B", "C", "D"];

type Check = { label: string; ok: boolean; detail: string };

function buildChecks(): Check[] {
  const out: Check[] = [];
  const add = (label: string, ok: boolean, detail: string) =>
    out.push({ label, ok, detail });

  add("عدد الأسئلة الرئيسية = 10", QUESTIONS.length === 10, `${QUESTIONS.length}`);
  add(
    "مجموع العلامات = 100",
    TOTAL_MARKS === 100,
    `المحسوب برمجياً: ${TOTAL_MARKS}`,
  );

  const partCount = QUESTIONS.reduce((s, q) => s + q.parts.length, 0);
  add("عدد الفروع ≥ 30", partCount >= 30, `${partCount} فرعاً`);

  let mcqOk = true;
  let fillOk = true;
  let tfOk = true;
  let matchOk = true;
  let explainOk = true;

  QUESTIONS.forEach((q) =>
    q.parts.forEach((p) => {
      if (!p.explain.trim()) explainOk = false;
      if (p.kind === "mcq") {
        const keys: string[] = (p.choices ?? []).map((c) => c.key);
        if (keys.length !== 4) mcqOk = false;
        if (keys.join("") !== "ABCD") mcqOk = false;
        if (!p.answer || !keys.includes(p.answer)) mcqOk = false;
      }
      if (p.kind === "fill") {
        if (!p.blanks || p.blanks.length === 0) fillOk = false;
        p.blanks?.forEach((b) => {
          if (!b.accept.length || !b.accept[0].trim()) fillOk = false;
        });
      }
      if (p.kind === "tf") {
        if (typeof p.isTrue !== "boolean") tfOk = false;
        if (!p.isTrue && (!p.correctionOptions || !p.correctionAnswer))
          tfOk = false;
      }
      if (p.kind === "match") {
        p.rows?.forEach((r) => {
          if (!r.options.includes(r.answer)) matchOk = false;
          if (r.options.length !== 4) matchOk = false;
        });
      }
    }),
  );

  add("الاختيار من متعدد: أربعة خيارات A–D وإجابة واحدة صحيحة", mcqOk, mcqOk ? "سليم" : "راجع البيانات");
  add("فروع الإكمال: لكل خانة إجابة مقبولة", fillOk, fillOk ? "سليم" : "راجع البيانات");
  add("أسئلة صح/خطأ: حكم + تصحيح عند الخطأ", tfOk, tfOk ? "سليم" : "راجع البيانات");
  add("فروع المطابقة: البند الصحيح ضمن الخيارات", matchOk, matchOk ? "سليم" : "راجع البيانات");
  add("لكل فرع إجابة نموذجية وتفسير علمي", explainOk, explainOk ? "سليم" : "راجع البيانات");

  const lessonHits: Record<string, number> = { "1": 0, "2": 0, "3": 0 };
  QUESTIONS.forEach((q) =>
    q.parts.forEach((p) => {
      const l = String(p.lesson);
      if (l.includes("1")) lessonHits["1"] += 1;
      if (l.includes("2")) lessonHits["2"] += 1;
      if (l.includes("3")) lessonHits["3"] += 1;
    }),
  );
  add(
    "تغطية الدروس الثلاثة (≥ 3 أسئلة رئيسية لكل درس)",
    lessonHits["1"] >= 3 && lessonHits["2"] >= 3 && lessonHits["3"] >= 3,
    `فروع الدرس الأول: ${lessonHits["1"]} · الثاني: ${lessonHits["2"]} · الثالث: ${lessonHits["3"]}`,
  );

  // ── computational verification of particle counts, charges and formulas ──
  const byId = (id: string): Part | undefined =>
    QUESTIONS.flatMap((q) => q.parts).find((p) => p.id === id);
  const accept = (id: string, i: number) =>
    byId(id)?.blanks?.[i]?.accept?.[0] ?? "";

  const num = (v: string) => Number(String(v).replace(/[^\d-]/g, ""));

  const chlorZ = 17;
  const chlorA = 35;
  add(
    "الكلور: النيوترونات = الكتلي − الذري",
    num(accept("Q1-b", 1)) === chlorA - chlorZ,
    `${chlorA} − ${chlorZ} = ${chlorA - chlorZ} ← البيانات: ${accept("Q1-b", 1)}`,
  );
  add(
    "الكلور: إلكترونات الذرّة المتعادلة = عدد البروتونات",
    num(accept("Q1-b", 2)) === chlorZ,
    `${chlorZ} ← البيانات: ${accept("Q1-b", 2)}`,
  );
  add(
    "نظير الكربون 12: النيوترونات = 12 − 6",
    num(accept("Q4-a", 1)) === 12 - 6,
    `${12 - 6} ← البيانات: ${accept("Q4-a", 1)}`,
  );
  add(
    "نظير الكربون 14: النيوترونات = 14 − 6",
    num(accept("Q4-a", 2)) === 14 - 6,
    `${14 - 6} ← البيانات: ${accept("Q4-a", 2)}`,
  );
  add(
    "أيون المغنزيوم: الإلكترونات = 12 − 2",
    num(accept("Q4-c", 1)) === 12 - 2,
    `${12 - 2} ← البيانات: ${accept("Q4-c", 1)}`,
  );
  add(
    "أيون الكلور: الإلكترونات = 17 + 1",
    num(accept("Q9-b", 1)) === 17 + 1,
    `${17 + 1} ← البيانات: ${accept("Q9-b", 1)}`,
  );
  add(
    "Al(NO3)3: عدد N = 1×3 وعدد O = 3×3",
    num(accept("Q2-a", 0)) === 1 * 3 && num(accept("Q2-a", 1)) === 3 * 3,
    `N=${1 * 3}, O=${3 * 3} ← البيانات: ${accept("Q2-a", 0)}, ${accept("Q2-a", 1)}`,
  );
  add(
    "Al2O3: تعادل الشحنات 2×(+3) = 3×(−2) = 6",
    num(accept("Q7-d", 0)) === 2 * 3 && num(accept("Q7-d", 1)) === 3 * 2,
    `+${2 * 3} / −${3 * 2} ← البيانات: ${accept("Q7-d", 0)}, ${accept("Q7-d", 1)}`,
  );
  add(
    "Al2O3: المجموع الكلي للشحنات = 0",
    num(accept("Q7-d", 2)) === 2 * 3 - 3 * 2,
    `${2 * 3 - 3 * 2} ← البيانات: ${accept("Q7-d", 2)}`,
  );

  return out;
}

/* ───────────────────────────── gate ───────────────────────────── */

function TeacherGate({
  onUnlock,
  onBack,
}: {
  onUnlock: () => void;
  onBack: () => void;
}) {
  const [pw, setPw] = useState("");
  const [error, setError] = useState(false);
  return (
    <div className="flex min-h-screen flex-col">
      <div className="flex flex-1 items-center justify-center px-5 py-16">
        <div className="panel w-full max-w-md p-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy text-white">
            <IconLock className="h-6 w-6" />
          </div>
          <h1 className="mt-5 font-display text-[22px] font-semibold text-navy">
            منطقة المعلم
          </h1>
          <p className="mt-2 text-[14px] leading-8 text-muted">
            هذه المنطقة تعرض الأسئلة الكاملة والإجابات النموذجية والتفسيرات وخريطة
            التغطية وتوزيع العلامات ومحاولات الطلاب.
          </p>

          <label
            htmlFor="teacher-pw"
            className="mt-6 block text-[12px] font-semibold uppercase tracking-[0.14em] text-muted"
          >
            كلمة المرور
          </label>
          <input
            id="teacher-pw"
            type="password"
            value={pw}
            onChange={(e) => {
              setPw(e.target.value);
              setError(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                if (pw === PASSWORD) onUnlock();
                else setError(true);
              }
            }}
            className="mt-2 w-full rounded-xl border border-line bg-paper px-4 py-3 text-[16px] outline-none transition-colors focus:border-teal focus:bg-white"
            placeholder="••••••••"
          />
          {error && (
            <p className="mt-2.5 text-[13px] font-medium text-[#b23b3b]">
              كلمة المرور غير صحيحة. حاول مرة أخرى.
            </p>
          )}

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                if (pw === PASSWORD) onUnlock();
                else setError(true);
              }}
              className="rounded-xl bg-navy px-6 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-navy-deep"
            >
              دخول
            </button>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-5 py-3 text-[14px] font-medium text-navy transition-colors hover:border-teal hover:bg-teal/10"
            >
              <IconArrow className="h-4.5 w-4.5" />
              رجوع إلى الاختبار
            </button>
          </div>

          <div className="mt-6 rounded-xl border border-gold/40 bg-gold/10 p-4 text-[12px] leading-7 text-[#7d5a1f]">
            تنبيه أمني: هذا التطبيق يعمل كاملاً في متصفح الطالب دون خادم، وكلمة
            المرور هذه حاجز واجهة فقط لتنظيم الدخول، وليست حماية خادمية أو تشفيراً.
          </div>
        </div>
      </div>
      <ContactBar />
    </div>
  );
}

/* ──────────────────────────── content ──────────────────────────── */

const TABS = ["نظرة عامة", "خريطة التغطية", "مفتاح الإجابات", "محاولات الطلاب"];

function PartKey({ part }: { part: Part }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <p className="max-w-[70ch] text-[15px] leading-[2.1] text-ink">
          <Tex>{part.prompt}</Tex>
        </p>
        <span className="tnum rounded-full bg-paper2 px-3 py-1 text-[12px] font-semibold text-navy">
          {part.id} · {marksOf(part)} علامة
        </span>
      </div>

      {part.kind === "tf" && part.statement && (
        <div className="mt-3 rounded-xl border-r-4 border-blue bg-paper2 p-4 text-[15px] leading-[2.1]">
          <Tex>{part.statement}</Tex>
        </div>
      )}

      {part.kind === "mcq" && (
        <ul className="mt-3 grid gap-2">
          {part.choices!.map((c) => (
            <li
              key={c.key}
              className={`flex items-start gap-3 rounded-lg border p-3 ${
                c.key === part.answer
                  ? "border-teal/50 bg-teal/[0.08]"
                  : "border-line bg-white"
              }`}
            >
              <span
                className="numeral flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-paper2 text-[13px] font-semibold text-navy"
                dir="ltr"
              >
                {c.key}
              </span>
              <span className="flex-1 text-[14px] leading-[2] text-ink">
                <Tex>{c.text}</Tex>
                {c.note && (
                  <span className="mt-1 block text-[12px] text-muted">
                    وصف المخطط: {c.note}
                  </span>
                )}
                {c.diagram && (
                  <span className="mt-2 block rounded-lg border border-line bg-paper p-2">
                    <LewisSvg d={c.diagram} />
                  </span>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}

      {part.kind === "tf" && part.correctionOptions && (
        <ul className="mt-3 grid gap-2">
          {part.correctionOptions.map((o, i) => (
            <li
              key={i}
              className={`flex items-start gap-3 rounded-lg border p-3 ${
                normalizeEq(o, part.correctionAnswer ?? "")
                  ? "border-teal/50 bg-teal/[0.08]"
                  : "border-line bg-white"
              }`}
            >
              <span
                className="numeral flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-paper2 text-[13px] font-semibold text-navy"
                dir="ltr"
              >
                {LETTERS[i]}
              </span>
              <span className="flex-1 text-[14px] leading-[2] text-ink">
                <Tex>{o}</Tex>
              </span>
            </li>
          ))}
        </ul>
      )}

      {part.kind === "fill" && (
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {part.blanks!.map((b, i) => (
            <li
              key={i}
              className="rounded-lg border border-teal/40 bg-teal/[0.06] p-3"
            >
              <div className="text-[13px] text-muted">
                <Tex>{b.label}</Tex>
              </div>
              <div className="mt-1 text-[15px] font-semibold text-navy">
                <Tex>{b.accept[0]}</Tex>
              </div>
              {b.accept.length > 1 && (
                <div className="mt-1 text-[11px] text-muted">
                  إجابات مقبولة أيضاً: {b.accept.slice(1).join(" · ")}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {part.kind === "match" && (
        <ul className="mt-3 grid gap-2">
          {part.rows!.map((r, i) => (
            <li
              key={i}
              className="flex flex-wrap items-center gap-3 rounded-lg border border-teal/40 bg-teal/[0.06] p-3 text-[14px]"
            >
              <span className="font-semibold text-navy">
                <Tex>{r.left}</Tex>
              </span>
              <span className="text-muted">←</span>
              <span className="text-ink">
                <Tex>{r.answer}</Tex>
              </span>
            </li>
          ))}
        </ul>
      )}

      {part.working && part.working.length > 0 && (
        <div className="mt-3 rounded-xl border border-line bg-paper2 p-4">
          <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
            خطوات الحل
          </div>
          <ol className="grid gap-1.5">
            {part.working.map((w, i) => (
              <li key={i} className="flex items-baseline gap-2.5 text-[14px]">
                <span className="tnum text-muted">{i + 1}.</span>
                <span className="leading-[2] text-ink">
                  <Tex>{w}</Tex>
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="mt-3 rounded-xl border-r-4 border-navy bg-navy/[0.05] p-4">
        <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-navy">
          التفسير العلمي
        </div>
        <p className="text-[14px] leading-[2.15] text-ink">
          <Tex>{part.explain}</Tex>
        </p>
      </div>
    </div>
  );
}

function normalizeEq(a: string, b: string) {
  return a.replace(/\s+/g, "") === b.replace(/\s+/g, "");
}

export function TeacherArea({ onBack }: { onBack: () => void }) {
  const [unlocked, setUnlocked] = useState(false);
  const [tab, setTab] = useState(0);
  const [attempts, setAttempts] = useState<AttemptRecord[]>(() =>
    loadAttempts(),
  );

  const checks = useMemo(() => buildChecks(), []);
  const allOk = checks.every((c) => c.ok);

  if (!unlocked) return <TeacherGate onUnlock={() => setUnlocked(true)} onBack={onBack} />;

  return (
    <div className="min-h-screen">
      <header className="no-print bg-navy-deep text-white">
        <div className="mx-auto max-w-6xl px-5 py-8">
          <div
            dir="ltr"
            className="text-[11px] font-semibold uppercase tracking-[0.22em] text-teal"
          >
            Teacher Area · Grade 8 Chemistry Examination
          </div>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <h1 className="font-display text-[26px] font-semibold text-white">
              منطقة المعلم — مفتاح الاختبار والتغطية
            </h1>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-white/20"
              >
                <IconPrint className="h-4.5 w-4.5" />
                طباعة
              </button>
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-white/20"
              >
                <IconArrow className="h-4.5 w-4.5" />
                رجوع
              </button>
            </div>
          </div>

          <nav className="mt-6 flex flex-wrap gap-2">
            {TABS.map((t, i) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(i)}
                className={`rounded-xl px-5 py-2.5 text-[14px] font-medium transition-colors ${
                  tab === i
                    ? "bg-white text-navy-deep"
                    : "bg-white/10 text-white/85 hover:bg-white/20"
                }`}
              >
                {t}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10">
        {tab === 0 && (
          <div className="grid gap-8">
            <section>
              <h2 className="font-display text-[20px] font-semibold text-navy">
                تقرير توزيع الأسئلة
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  ["الأسئلة الرئيسية", QUESTIONS.length],
                  [
                    "الفروع المصحَّحة",
                    QUESTIONS.reduce((s, q) => s + q.parts.length, 0),
                  ],
                  ["مجموع العلامات", TOTAL_MARKS],
                  ["محاولات محفوظة", attempts.length],
                ].map(([k, v]) => (
                  <div key={k as string} className="panel p-5">
                    <div className="text-[12px] text-muted">{k}</div>
                    <div className="numeral mt-1 text-[32px] font-semibold text-navy">
                      {v}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="panel overflow-hidden">
              <div className="border-b border-line px-5 py-4">
                <h2 className="font-display text-[17px] font-semibold text-navy">
                  العلامات لكل سؤال رئيسي
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-start text-[14px]">
                  <thead>
                    <tr className="bg-paper2 text-muted">
                      <th className="px-4 py-3 text-start font-medium">السؤال</th>
                      <th className="px-4 py-3 text-start font-medium">الفروع</th>
                      <th className="px-4 py-3 text-start font-medium">العلامات</th>
                      <th className="px-4 py-3 text-start font-medium">
                        المحتوى المقيس
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {QUESTIONS.map((q, i) => (
                      <tr key={q.id} className="border-t border-line">
                        <td className="numeral px-4 py-3 font-semibold text-navy">
                          {i + 1}
                        </td>
                        <td className="tnum px-4 py-3 text-muted">
                          {q.parts.length}
                        </td>
                        <td className="tnum px-4 py-3 font-semibold text-ink">
                          {q.parts.reduce((s, p) => s + marksOf(p), 0)}
                        </td>
                        <td className="px-4 py-3 text-ink">
                          {q.parts.map((p) => p.skill).join(" · ")}
                        </td>
                      </tr>
                    ))}
                    <tr className="border-t border-line bg-paper2">
                      <td className="px-4 py-3 font-semibold text-navy">المجموع</td>
                      <td className="tnum px-4 py-3 font-semibold text-ink">
                        {QUESTIONS.reduce((s, q) => s + q.parts.length, 0)}
                      </td>
                      <td className="tnum px-4 py-3 font-semibold text-navy">
                        {TOTAL_MARKS}
                      </td>
                      <td />
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section className="panel p-6">
              <h2 className="font-display text-[17px] font-semibold text-navy">
                التحقق البرمجي والحسابي
              </h2>
              <p className="mt-2 text-[13px] leading-7 text-muted">
                تُنفَّذ هذه الفحوص آلياً على بيانات الاختبار نفسها عند فتح هذه
                الصفحة، وتقارن بين القيم المخزَّنة والقيم المحسوبة من العدد الذري
                والعدد الكتلي والتكافؤات.
              </p>
              <div
                className={`mt-4 rounded-xl border p-4 ${
                  allOk
                    ? "border-teal/45 bg-teal/[0.08]"
                    : "border-gold/50 bg-gold/10"
                }`}
              >
                <div className="text-[14px] font-semibold text-navy">
                  {allOk
                    ? "اجتازت جميع الفحوص بنجاح."
                    : "توجد فحوص لم تجتزها البيانات — راجع البنود المميّزة."}
                </div>
              </div>
              <ul className="mt-4 grid gap-2">
                {checks.map((c) => (
                  <li
                    key={c.label}
                    className="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-white p-3"
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold text-white ${
                        c.ok ? "bg-teal" : "bg-gold"
                      }`}
                    >
                      {c.ok ? "✓" : "!"}
                    </span>
                    <span className="flex-1 text-[13.5px] text-ink">{c.label}</span>
                    <span className="tnum text-[12px] text-muted">{c.detail}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="panel p-6">
              <h2 className="font-display text-[17px] font-semibold text-navy">
                الترتيب الفعلي المعروض للطالب
              </h2>
              <p className="mt-2 text-[13px] leading-7 text-muted">
                الترتيب التالي هو الترتيب الثابت المخلوط الذي يظهر لجميع الطلاب
                طوال المحاولة وبعد الاستعادة. لا يظهر للطالب اسم الدرس أو الوحدة
                أو رقم الصفحة.
              </p>
              <ol className="mt-4 grid gap-2">
                {QUESTIONS.map((q, i) => (
                  <li
                    key={q.id}
                    className="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-white p-3"
                  >
                    <span className="numeral flex h-8 w-8 items-center justify-center rounded-lg bg-navy text-[13px] font-semibold text-white">
                      {i + 1}
                    </span>
                    <span className="flex-1 text-[13.5px] text-ink">
                      {q.parts.map((p) => LESSON_LABEL[String(p.lesson)]).join(" / ")}
                    </span>
                    <span className="tnum text-[12px] text-muted">
                      {q.parts.reduce((s, p) => s + marksOf(p), 0)} علامة
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        )}

        {tab === 1 && (
          <section className="panel overflow-hidden">
            <div className="border-b border-line px-5 py-4">
              <h2 className="font-display text-[17px] font-semibold text-navy">
                خريطة التغطية — السؤال / الفرع / الدرس / الهدف / المرجع
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-[13px]">
                <thead>
                  <tr className="bg-paper2 text-muted">
                    <th className="px-4 py-3 text-start font-medium">السؤال</th>
                    <th className="px-4 py-3 text-start font-medium">الفرع</th>
                    <th className="px-4 py-3 text-start font-medium">الدرس</th>
                    <th className="px-4 py-3 text-start font-medium">
                      الهدف التعليمي
                    </th>
                    <th className="px-4 py-3 text-start font-medium">المرجع</th>
                    <th className="px-4 py-3 text-start font-medium">العلامة</th>
                  </tr>
                </thead>
                <tbody>
                  {QUESTIONS.map((q, qi) =>
                    q.parts.map((p, pi) => (
                      <tr
                        key={p.id}
                        className="border-t border-line align-top"
                      >
                        <td className="numeral px-4 py-3 text-navy">
                          {pi === 0 ? qi + 1 : ""}
                        </td>
                        <td className="numeral px-4 py-3 text-muted">{p.id}</td>
                        <td className="px-4 py-3 text-ink">
                          {LESSON_LABEL[String(p.lesson)]}
                        </td>
                        <td className="px-4 py-3 text-ink">{p.skill}</td>
                        <td className="px-4 py-3 text-muted">{p.ref}</td>
                        <td className="tnum px-4 py-3 font-semibold text-navy">
                          {marksOf(p)}
                        </td>
                      </tr>
                    )),
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {tab === 2 && (
          <div className="grid gap-8">
            {QUESTIONS.map((q, qi) => (
              <section key={q.id}>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="numeral flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-[15px] font-semibold text-white">
                    {qi + 1}
                  </span>
                  <h2 className="max-w-[70ch] text-[16px] leading-[2] text-ink">
                    <Tex>{q.stem}</Tex>
                  </h2>
                  <span className="tnum rounded-full bg-paper2 px-3 py-1 text-[12px] font-semibold text-navy">
                    {q.parts.reduce((s, p) => s + marksOf(p), 0)} علامة
                  </span>
                </div>
                <div className="mt-4 grid gap-4">
                  {q.parts.map((p) => (
                    <PartKey key={p.id} part={p} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {tab === 3 && (
          <section className="panel overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
              <h2 className="font-display text-[17px] font-semibold text-navy">
                محاولات الطلاب المحفوظة على هذا الجهاز
              </h2>
              <button
                type="button"
                onClick={() => {
                  clearAttempts();
                  setAttempts([]);
                }}
                className="rounded-xl border border-line bg-white px-4 py-2 text-[13px] font-medium text-muted transition-colors hover:border-gold hover:text-[#8c6220]"
              >
                مسح المحاولات
              </button>
            </div>

            {attempts.length === 0 ? (
              <div className="p-10 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-paper2 text-muted">
                  <IconPrint className="h-6 w-6" />
                </div>
                <p className="mt-4 text-[14px] text-muted">
                  لا توجد محاولات محفوظة بعد. ستظهر هنا نتائج الطلاب فور تسليمهم
                  الاختبار على هذا الجهاز.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-[13px]">
                  <thead>
                    <tr className="bg-paper2 text-muted">
                      <th className="px-4 py-3 text-start font-medium">
                        اسم الطالب
                      </th>
                      <th className="px-4 py-3 text-start font-medium">العلامة</th>
                      <th className="px-4 py-3 text-start font-medium">النسبة</th>
                      <th className="px-4 py-3 text-start font-medium">صحيح</th>
                      <th className="px-4 py-3 text-start font-medium">
                        يحتاج مراجعة
                      </th>
                      <th className="px-4 py-3 text-start font-medium">
                        غير مجاب
                      </th>
                      <th className="px-4 py-3 text-start font-medium">
                        علامة كل سؤال
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {attempts.map((a, i) => (
                      <tr key={i} className="border-t border-line">
                        <td className="px-4 py-3 font-medium text-ink">{a.name}</td>
                        <td className="tnum px-4 py-3 font-semibold text-navy">
                          {a.earned} / {a.max}
                        </td>
                        <td className="tnum px-4 py-3 text-ink">{a.percent}%</td>
                        <td className="tnum px-4 py-3 text-teal">{a.correctCount}</td>
                        <td className="tnum px-4 py-3 text-[#8c6220]">
                          {a.wrongCount}
                        </td>
                        <td className="tnum px-4 py-3 text-muted">{a.blankCount}</td>
                        <td className="tnum px-4 py-3 text-muted">
                          {a.perQuestion.map((p) => `${p.earned}/${p.max}`).join(" · ")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </main>

      <ContactBar />
    </div>
  );
}
