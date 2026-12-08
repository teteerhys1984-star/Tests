import { useMemo, useRef, useState } from "react";
import {
  BRANCH_LETTER,
  COVERAGE,
  DISPLAY_ORDER,
  QUESTIONS,
  SOURCE_MAP,
  TOTAL_MARKS,
  type Question,
} from "../data/questions";
import { branchLabel, branchModel, gradeQuestion } from "../lib/grade";
import { kindLabel } from "../lib/report";
import { isTeacherAuthed, setTeacherAuthed, type AttemptRecord } from "../lib/storage";
import { resendPending } from "../lib/submit";
import { TEACHER_PASSWORD } from "../config";
import {
  CheckIcon,
  CrossIcon,
  DotIcon,
  KeyIcon,
  PrinterIcon,
  SparkMark,
} from "./art";

const PASSWORD = TEACHER_PASSWORD;

interface Props {
  onExit: () => void;
  attempts: AttemptRecord[];
  onDeleteAttempt: (index: number) => void;
  onRefresh: () => void;
  onPrint: () => void;
}

export default function TeacherArea({
  onExit,
  attempts,
  onDeleteAttempt,
  onRefresh,
  onPrint,
}: Props) {
  const [open, setOpen] = useState<boolean>(() => isTeacherAuthed());
  const [pass, setPass] = useState("");
  const [err, setErr] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const records = attempts;

  const ordered = useMemo(
    () => DISPLAY_ORDER.map((id) => QUESTIONS[id]),
    []
  );

  function submitPass(e: React.FormEvent) {
    e.preventDefault();
    if (pass === PASSWORD) {
      setOpen(true);
      setErr(false);
      setPass("");
      setTeacherAuthed(true);
    } else {
      setErr(true);
    }
  }

  function logout() {
    setOpen(false);
    setTeacherAuthed(false);
  }

  /* ---------------- بوابة كلمة المرور ---------------- */
  if (!open) {
    return (
      <main className="mx-auto flex w-full max-w-md px-4 pt-14 pb-10">
        <form
          onSubmit={submitPass}
          className="sheet w-full rounded-[24px] border border-edge bg-white p-7"
        >
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-lilac text-violetdeep">
              <KeyIcon className="h-6 w-6" />
            </span>
            <div>
              <h2 className="font-display text-[21px] font-extrabold text-ink">
                منطقة المعلم
              </h2>
              <p className="text-[13px] text-ink2">إدخال كلمة المرور</p>
            </div>
          </div>

          <label
            htmlFor="tpass"
            className="mb-1.5 block text-[14px] font-bold text-ink"
          >
            كلمة المرور
          </label>
          <input
            id="tpass"
            type="password"
            dir="ltr"
            value={pass}
            onChange={(e) => {
              setPass(e.target.value);
              setErr(false);
            }}
            autoComplete="current-password"
            className="write-line w-full rounded-lg bg-transparent px-2 pt-1 pb-2 text-[17px] tracking-widest text-ink placeholder:tracking-normal placeholder:text-ink2/60"
            placeholder="••••••••"
          />
          {err && (
            <p className="mt-2 text-[14px] font-medium text-rosedeep">
              كلمة المرور غير صحيحة.
            </p>
          )}

          <button
            type="submit"
            className="mt-5 w-full rounded-full bg-violetdeep px-6 py-3.5 font-display text-[16px] font-bold text-white transition hover:brightness-95"
          >
            دخول
          </button>
          <button
            type="button"
            onClick={onExit}
            className="mt-3 w-full rounded-full border border-edge bg-white px-6 py-3 text-[15px] font-semibold text-ink2 transition hover:border-violet"
          >
            العودة إلى الاختبار
          </button>

          <p className="mt-5 rounded-xl bg-paper px-3.5 py-3 text-[13px] leading-6 text-ink2">
            تنبيه أمني: كلمة المرور المخزّنة في تطبيق يعمل من جهة المتصفح فقط هي
            حاجز واجهة، وليست حماية خادمية حقيقية. لا يوجد أي تشفير أو أمان
            خادمي في هذا المشروع.
          </p>
        </form>
      </main>
    );
  }

  /* ---------------- لوحة المعلم ---------------- */
  return (
    <main className="mx-auto w-full max-w-5xl px-4 pt-6 pb-6">
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-lilac text-violetdeep">
            <KeyIcon className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-[20px] font-extrabold text-ink">
              منطقة المعلم
            </h2>
            <p className="text-[12.5px] text-ink2">
              مرجع الاختبار الكامل ومحاولات الطالبات
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onPrint}
            className="inline-flex items-center gap-2 rounded-full border border-edge bg-white px-4 py-2.5 text-[14px] font-semibold text-ink transition hover:border-violet"
          >
            <PrinterIcon className="h-4 w-4" />
            طباعة
          </button>
          <button
            type="button"
            onClick={logout}
            className="rounded-full border border-edge bg-white px-4 py-2.5 text-[14px] font-semibold text-ink2 transition hover:border-rose"
          >
            تسجيل الخروج
          </button>
          <button
            type="button"
            onClick={onExit}
            className="rounded-full bg-violetdeep px-4 py-2.5 text-[14px] font-bold text-white transition hover:brightness-95"
          >
            العودة إلى الاختبار
          </button>
        </div>
      </div>

      {/* ============ 1. التغطية ============ */}
      <section className="sheet mb-6 rounded-[22px] border border-edge bg-white p-5 sm:p-6">
        <h3 className="mb-3 font-display text-[18px] font-extrabold text-ink">
          1) تغطية الاختبار
        </h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Stat
            label="عدد الأسئلة الرئيسية"
            value={`${DISPLAY_ORDER.length}`}
            tint="bg-lilac text-violetdeep"
          />
          <Stat
            label="مجموع العلامات"
            value={`${TOTAL_MARKS}`}
            tint="bg-mint/50 text-ink"
          />
          <Stat
            label="عدد الفروع (٣ لكل سؤال)"
            value={`${COVERAGE.branchCount}`}
            tint="bg-rose/30 text-ink"
          />
          <Stat
            label="أسئلة قواعد اللغة والإعراب"
            value={`${COVERAGE.grammarCount}`}
            tint="bg-butter/60 text-ink"
          />
          <Stat
            label="أسئلة الإملاء"
            value={`${COVERAGE.spellingCount}`}
            tint="bg-rose/40 text-ink"
          />
        </div>
        <ul className="mt-4 space-y-1.5 text-[14.5px] leading-7 text-ink2">
          <li>
            • من الدرس الأول:{" "}
            <b className="text-ink">
              <span className="ltr tnum">{COVERAGE.fromLesson1}</span> أسئلة
            </b>{" "}
            — الجملة وأنواعها، أركان الجملة الفعلية، الهمزة الأولية، الجملة وشبه
            الجملة، والإعراب.
          </li>
          <li>
            • من الدرس الثاني:{" "}
            <b className="text-ink">
              <span className="ltr tnum">{COVERAGE.fromLesson2}</span> أسئلة
            </b>{" "}
            — المصادر، وهمزة القطع ومواضعها.
          </li>
          <li>
            • سؤالا الإعراب مستقلان وموزّعان بين بقية الأسئلة وغير متجاورين.
          </li>
          <li>
            • لا يوجد أي سؤال تعبير كتابي، ولا حقول بيانات إضافية، ولا مؤقت أو
            بيانات زمنية.
          </li>
          <li>
            • خيارات الاختيار من متعدد مرمّزة بالحروف{" "}
            <b className="ltr text-ink">A, B, C, D</b> حصراً.
          </li>
        </ul>
      </section>

      {/* ============ 2. خريطة المصدر والترتيب ============ */}
      <section className="sheet mb-6 overflow-hidden rounded-[22px] border border-edge bg-white">
        <div className="px-5 pt-5 sm:px-6">
          <h3 className="mb-1 font-display text-[18px] font-extrabold text-ink">
            2) ترتيب الأسئلة الفعلي المعروض للطالبة وخريطة المصدر
          </h3>
          <p className="mb-4 text-[13.5px] text-ink2">
            هذا هو الترتيب الوحيد المعروض في واجهة الطالبة، وهو ثابت ويُحفظ مع
            المحاولة.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-right text-[14px]">
            <thead className="bg-lilac text-ink">
              <tr>
                <th className="px-4 py-3 font-bold">#</th>
                <th className="px-4 py-3 font-bold">نوع السؤال</th>
                <th className="px-4 py-3 font-bold">المصدر</th>
                <th className="px-4 py-3 font-bold">القسم</th>
                <th className="px-4 py-3 font-bold">العلامة</th>
                <th className="px-4 py-3 font-bold">الفروع (أ ب ج)</th>
              </tr>
            </thead>
            <tbody>
              {SOURCE_MAP.map((m) => (
                <tr key={m.id} className="border-t border-edge">
                  <td className="px-4 py-3">
                    <span className="ltr tnum font-bold">{m.position}</span>
                  </td>
                  <td className="px-4 py-3 font-medium">{kindLabel(m.kind)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        "rounded-full px-2.5 py-1 text-[12.5px] font-bold " +
                        (m.lesson.includes("الأول")
                          ? "bg-violet/40 text-ink"
                          : "bg-mint/50 text-ink")
                      }
                    >
                      {m.lesson}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-ink2">{m.section}</td>
                  <td className="px-4 py-3">
                    <span className="ltr tnum font-bold">{m.marks}</span>
                  </td>
                  <td className="px-4 py-3 text-ink2">
                    <span className="ltr tnum">{m.branchMarks.join(" / ")}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="border-t border-edge px-5 py-4 text-[13.5px] leading-7 text-ink2 sm:px-6">
          ملاحظة على سؤال الإعراب الثاني: الجملة «سارَ الصيادُ إلى شاطئِ البحرِ»
          مُعدّة وفق المواصفات الرسمية للاختبار (فعل + فاعل + حرف جر + اسم مجرور +
          مضاف إليه)، قائمة على أركان الدرس الأول نفسه. أمّا سؤال الإعراب الأول
          فجملةٌ من أمثلة الدرس النموذجية: «صنعَ العمّالُ مركباً».
        </div>
      </section>

      {/* ============ 3. الأسئلة والإجابات النموذجية ============ */}
      <section className="mb-6 space-y-5">
        <h3 className="font-display text-[18px] font-extrabold text-ink">
          3) الأسئلة الثمانية: الإجابات النموذجية والتوضيحات وتوزيع العلامات
        </h3>

        {ordered.map((q, i) => {
          return (
            <article
              key={q.id}
              className="sheet rounded-[22px] border border-edge bg-white p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-start gap-3">
                <span className="ltr tnum flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violetdeep font-display text-[16px] font-bold text-white">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-lilac px-2.5 py-1 text-[12px] font-bold text-violetdeep">
                      {kindLabel(q.kind)}
                    </span>
                    <span className="rounded-full bg-mint/50 px-2.5 py-1 text-[12px] font-bold text-ink">
                      {q.source.lesson}
                    </span>
                    <span className="rounded-full bg-edge px-2.5 py-1 text-[12px] font-bold text-ink2">
                      {q.source.section}
                    </span>
                    <span className="rounded-full bg-butter/70 px-2.5 py-1 text-[12px] font-bold text-ink">
                      <span className="ltr tnum">{q.marks}</span> درجة
                    </span>
                    <span className="rounded-full bg-rose/30 px-2.5 py-1 text-[12px] font-bold text-ink2">
                      صعوبة: {q.difficulty}
                    </span>
                  </div>
                  <p className="mt-2 text-[15px] leading-8 font-medium text-ink">
                    {q.instruction}
                  </p>
                  {q.source.note && (
                    <p className="mt-1 text-[13px] text-ink2">
                      المصدر: {q.source.note}
                    </p>
                  )}
                </div>
              </div>

              {q.sentence && (
                <p className="mt-3 rounded-xl border-2 border-dashed border-rose/60 bg-lilac/60 px-3 py-2.5 text-center font-arabic text-[25px] font-bold text-ink">
                  {q.sentence}
                </p>
              )}

              {/* الإجابة النموذجية */}
              <div className="mt-4 rounded-2xl border border-mint bg-mint/25 px-4 py-3.5">
                <div className="mb-2 text-[14px] font-bold text-ink">
                  الإجابة النموذجية
                </div>
                <ModelAnswer q={q} />
              </div>

              {/* الإعراب الكامل */}
              {q.kind === "irab" && (
                <ol className="mt-3 space-y-1.5 rounded-2xl bg-paper px-4 py-3.5">
                  {q.branches.flatMap((b) => b.irabWords ?? []).map((w, wi) => (
                    <li key={w.word} className="flex gap-2.5 text-[15.5px] leading-8">
                      <span className="ltr tnum shrink-0 font-bold text-ink2">
                        {wi + 1}.
                      </span>
                      <span className="font-arabic text-[20px] font-bold text-ink">
                        {w.word}
                      </span>
                      <span className="font-arabic text-[19px] text-ink">
                        {w.model}
                      </span>
                    </li>
                  ))}
                </ol>
              )}

              {/* التوزيع */}
              <div className="mt-3 overflow-hidden rounded-2xl border border-edge">
                <div className="bg-lilac px-4 py-2 text-[13.5px] font-bold text-ink">
                  توزيع العلامات والعلامات الجزئية
                </div>
                {q.branches.map((b, bi) => (
                  <div
                    key={b.key}
                    className={
                      "flex flex-wrap items-center gap-2.5 px-4 py-2.5 text-[14px] " +
                      (bi % 2 ? "bg-paper/70" : "bg-white")
                    }
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violetdeep font-display text-[13px] font-bold text-white">
                      {BRANCH_LETTER[b.key]}
                    </span>
                    <span className="min-w-0 flex-1 font-arabic text-[18px] text-ink">
                      {branchLabel(b)}
                    </span>
                    <span className="ltr tnum rounded-full bg-edge px-2.5 py-0.5 text-[13px] font-bold text-ink">
                      {b.marks}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-3 rounded-2xl bg-lilac px-4 py-3.5">
                <div className="mb-1.5 text-[13.5px] font-bold text-violetdeep">
                  التوضيح النحوي والإملائي
                </div>
                <p className="font-arabic text-[19px] leading-[2] text-ink">
                  {q.explanation}
                </p>
              </div>
            </article>
          );
        })}
      </section>

      {/* ============ 4. محاولات الطالبات ============ */}
      <section className="sheet rounded-[22px] border border-edge bg-white p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-[18px] font-extrabold text-ink">
            4) مراجعة محاولات الطالبات ونتائجهن
          </h3>
          <button
            type="button"
            onClick={onRefresh}
            className="rounded-full border border-edge bg-white px-4 py-2 text-[13.5px] font-semibold text-ink2 transition hover:border-violet"
          >
            تحديث القائمة
          </button>
        </div>

        {records.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-edge bg-paper px-5 py-8 text-center">
            <SparkMark className="mx-auto mb-2 h-6 w-6 text-butter" />
            <p className="text-[15px] font-medium text-ink2">
              لا توجد محاولات مسجّلة بعد على هذا الجهاز.
            </p>
            <p className="mt-1 text-[13.5px] text-ink2">
              تُسجَّل المحاولة هنا فور تأكيد التسليم بعد مراجعة الإجابات.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {records.map((r, ri) => {
              const res = r.result;
              const total = res?.total ?? 0;
              const marks = res?.marks ?? TOTAL_MARKS;
              const pct = marks ? Math.round((total / marks) * 100) : 0;
              const isOpen = expanded === r.attemptId;
              return (
                <div key={r.attemptId} className="rounded-2xl border border-edge">
                  <button
                    type="button"
                    onClick={() => setExpanded(isOpen ? null : r.attemptId)}
                    className="flex w-full flex-wrap items-center gap-3 px-4 py-3.5 text-right transition hover:bg-paper"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-mint/50 font-display text-[15px] font-bold text-ink">
                      {r.studentName.trim().charAt(0) || "؟"}
                    </span>
                    <span className="flex-1 font-display text-[16px] font-bold text-ink">
                      {r.studentName}
                    </span>
                    <span className="ltr tnum rounded-full bg-lilac px-3 py-1 text-[14px] font-bold text-violetdeep">
                      {total} / {marks}
                    </span>
                    <span className="ltr tnum rounded-full bg-mint/50 px-3 py-1 text-[14px] font-bold text-ink">
                      {pct}%
                    </span>
                    <ResendButton attemptId={r.attemptId} />
                    <span className="text-[13px] text-ink2">
                      {isOpen ? "إخفاء" : "عرض الإجابات"}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="border-t border-edge px-4 py-4">
                      <div className="space-y-3">
                        {DISPLAY_ORDER.map((id, qi) => {
                          const q = QUESTIONS[id];
                          const res = gradeQuestion(q, r.answers?.[id]);
                          return (
                            <div
                              key={id}
                              className="rounded-xl bg-paper px-3.5 py-3"
                            >
                              <div className="mb-1.5 flex flex-wrap items-center gap-2 text-[13.5px]">
                                <span className="ltr tnum font-bold text-ink2">
                                  {qi + 1}.
                                </span>
                                <span className="font-bold text-ink">
                                  {kindLabel(q.kind)}
                                </span>
                                <span className="ltr tnum rounded-full bg-white px-2.5 py-0.5 font-bold text-violetdeep">
                                  {res.earned} / {res.marks}
                                </span>
                                <span className="rounded-full bg-white px-2.5 py-0.5 text-ink2">
                                  {q.source.lesson}
                                </span>
                              </div>
                              {res.branches.map((b) => (
                                <div
                                  key={b.key}
                                  className="flex flex-wrap items-start gap-2 border-t border-edge/70 py-1.5 text-[14px]"
                                >
                                  <span
                                    className={
                                      "mt-1 " +
                                      (b.earned >= b.marks
                                        ? "text-mintdeep"
                                        : b.student === "لم يُجب"
                                          ? "text-rose/70"
                                          : "text-rosedeep")
                                    }
                                  >
                                    {b.earned >= b.marks ? (
                                      <CheckIcon className="h-4 w-4" />
                                    ) : b.student === "لم يُجب" ? (
                                      <DotIcon className="h-4 w-4" />
                                    ) : (
                                      <CrossIcon className="h-4 w-4" />
                                    )}
                                  </span>
                                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violetdeep font-display text-[11.5px] font-bold text-white">
                                    {b.letter}
                                  </span>
                                  <span className="min-w-0 flex-1 font-arabic text-[17px] text-ink">
                                    {b.label}
                                  </span>
                                  <span className="text-ink2">
                                    الطالبة:{" "}
                                    <b className="font-arabic text-[17px] text-ink">
                                      {b.student}
                                    </b>
                                  </span>
                                  <span className="text-ink2">
                                    النموذج:{" "}
                                    <b className="font-arabic text-[17px] text-mintdeep">
                                      {b.model}
                                    </b>
                                  </span>
                                  <span className="ltr tnum font-bold text-ink2">
                                    {b.earned}/{b.marks}
                                  </span>
                                </div>
                              ))}
                            </div>
                          );
                        })}
                      </div>
                      <div className="mt-3 flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteAttempt(ri);
                            setExpanded(null);
                          }}
                          className="rounded-full border border-rose bg-white px-4 py-2 text-[13.5px] font-semibold text-rosedeep transition hover:bg-lilac"
                        >
                          حذف هذه المحاولة
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <p className="mt-6 rounded-2xl bg-lilac px-4 py-3.5 text-[13.5px] leading-7 text-ink2">
        تنبيه أمني: كلمة المرور المخزّنة في تطبيق يعمل من جهة المتصفح فقط هي حاجز
        واجهة، وليست حماية خادمية حقيقية. لا يدّعي هذا المشروع وجود تشفير أو أمان
        خادمي غير منفَّذ.
      </p>
    </main>
  );
}

function Stat({
  label,
  value,
  tint,
}: {
  label: string;
  value: string;
  tint: string;
}) {
  return (
    <div className={"rounded-2xl px-4 py-3.5 " + tint}>
      <div className="text-[12.5px] font-bold opacity-80">{label}</div>
      <div className="ltr tnum font-display text-[30px] font-extrabold leading-tight">
        {value}
      </div>
    </div>
  );
}

function ModelAnswer({ q }: { q: Question }) {
  return (
    <ul className="space-y-2.5">
      {q.branches.map((b) => (
        <li key={b.key} className="flex gap-2.5">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white font-display text-[13px] font-bold text-violetdeep">
            {BRANCH_LETTER[b.key]}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-arabic text-[19.5px] font-bold text-ink">
              {branchLabel(b)}
            </span>
            <span className="block font-arabic text-[19px] leading-[1.9] text-mintdeep">
              {branchModel(b)}
            </span>
          </span>
          <span className="ltr tnum shrink-0 self-start rounded-full bg-white px-2.5 py-0.5 text-[13px] font-bold text-ink">
            {b.marks}
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * زر إرسال/إعادة إرسال محاولة معيّنة بالمعرّف نفسه (attemptId) — لا يُنشئ معرّفًا
 * جديدًا، فيتجاهل الخادم أي تكرار. يعرض النتيجة الفعلية فقط.
 */
function ResendButton({ attemptId }: { attemptId: string }) {
  const [state, setState] = useState<"idle" | "sending" | "ok" | "fail">("idle");
  const busy = useRef(false);

  const run = async () => {
    if (busy.current) return;
    busy.current = true;
    setState("sending");
    const ok = await resendPending(attemptId);
    busy.current = false;
    setState(ok ? "ok" : "fail");
  };

  return (
    <button
      type="button"
      onClick={run}
      disabled={state === "sending"}
      title="إعادة إرسال الحمولة المحفوظة بالمعرّف نفسه"
      className={
        "rounded-full border px-3 py-1.5 text-[12.5px] font-bold transition disabled:opacity-60 " +
        (state === "ok"
          ? "border-mintdeep bg-mint/40 text-ink"
          : state === "fail"
            ? "border-rosedeep bg-rose/20 text-rosedeep"
            : "border-edge bg-white text-ink2 hover:border-violet hover:text-ink")
      }
    >
      {state === "idle" && "إرسال / إعادة إرسال"}
      {state === "sending" && "جارٍ الإرسال…"}
      {state === "ok" && "أكّد الخادم الاستلام"}
      {state === "fail" && "لم يصل تأكيد — أعيدي المحاولة"}
    </button>
  );
}
