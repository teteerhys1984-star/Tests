"use client";

import { useEffect, useMemo, useState } from "react";
import { KeyBadge, ResultView } from "./result-view";
import { LETTERS, PassageView } from "./question-card";
import { PrintIcon, SectionIcon } from "./icons";
import { ORDERED_QUESTIONS, TOTAL_MARKS, partMarks, questionMarks } from "@/lib/exam/data";
import { fmt } from "@/lib/exam/grade";
import { loadAttempts, loadPendingPayloads, updateAttemptSendStatus } from "@/lib/exam/storage";
import { resendPending } from "@/lib/exam/submit";
import { TEACHER_PASSWORD } from "@/lib/exam/teacher-config";
import { SECTION_LABEL, SECTION_MAX, type ExamResult, type Field, type Question, type SectionId } from "@/lib/exam/types";

function QHeader({ q, i, blueprint }: { q: Question; i: number; blueprint?: boolean }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3" style={{ background: "var(--sec-bg)" }}>
      <span className="flex items-center gap-3 font-bold" style={{ color: "var(--sec)" }}>
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-card">{i + 1}</span>
        السؤال {i + 1}
      </span>
      <span className="flex flex-wrap items-center gap-2 text-sm font-semibold" style={{ color: "var(--sec)" }}>
        <SectionIcon section={q.section} width={16} height={16} />
        {SECTION_LABEL[q.section]}
        {blueprint && <span className="rounded-full bg-card px-2 py-0.5 text-xs">رقم المخطط: {q.blueprintNo}</span>}
        <span className="rounded-full bg-card px-2 py-0.5 text-xs">{fmt(questionMarks(q))} علامات</span>
      </span>
    </header>
  );
}

function BlankField({ f }: { f: Field }) {
  if (f.kind === "mcq")
    return (
      <ul className="m-0 grid list-none gap-1 p-0">
        {f.options?.map((o, i) => (
          <li key={i}>
            <b>{LETTERS[i]}) </b>
            {o}
          </li>
        ))}
      </ul>
    );
  if (f.kind === "multi")
    return (
      <ul className="m-0 grid list-none gap-1 p-0 sm:grid-cols-2">
        {f.options?.map((o, i) => (
          <li key={i}>☐ {o}</li>
        ))}
      </ul>
    );
  if (f.kind === "select")
    return <div className="text-muted">اختر: {f.options?.join(" / ")} — ............</div>;
  return (
    <div className="grid gap-3 pt-2">
      <div className="border-b border-dotted border-muted" />
      {f.multiline && <div className="border-b border-dotted border-muted" />}
    </div>
  );
}

/** نسخة الاختبار للطباعة (دون إجابات). */
export function ExamPaper() {
  return (
    <div className="grid gap-5">
      <div className="text-center">
        <h2 className="m-0 text-2xl font-bold text-green">اختبار اللغة العربية – الصف الخامس الأساسي</h2>
        <p className="mt-1 text-muted">العلامة الكلية: {fmt(TOTAL_MARKS)} — اسم الطالب: ..............................</p>
      </div>
      {ORDERED_QUESTIONS.map((q, i) => (
        <article key={q.id} className={`sec-${q.section} card overflow-hidden`}>
          <QHeader q={q} i={i} />
          <div className="grid gap-4 p-4">
            {q.intro && <p className="m-0 font-medium">{q.intro}</p>}
            {q.passage && <PassageView passage={q.passage} />}
            {q.parts.map((p) => (
              <section key={p.id} className="rounded-xl border border-line p-3">
                <div className="mb-2 flex justify-between gap-3 font-semibold">
                  <span>
                    ({p.label}) {p.prompt}
                  </span>
                  <span className="shrink-0 text-sm text-muted">[{fmt(partMarks(p))}]</span>
                </div>
                <div className="grid gap-2">
                  {p.fields.map((f) => (
                    <div key={f.id} className="grid gap-1">
                      {f.label && <div>{f.label}</div>}
                      <BlankField f={f} />
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}

function groupText(f: Field): string {
  if (!f.groups) return "";
  return f.groups
    .map((g, i) => {
      const words = g.a.filter((a) => !a.startsWith("re:")).slice(0, 8).join("، ");
      const hasRe = g.a.some((a) => a.startsWith("re:"));
      return `المجموعة ${i + 1} (وزن ${fmt(g.w ?? 1)}): ${words}${hasRe ? (words ? " + أنماط صياغة" : "أنماط صياغة") : ""}`;
    })
    .join(" | ");
}

/** مفتاح الإجابة الكامل: الإجابات، الأدلة، القواعد، التفسير، العلامات، المراجع. */
export function AnswerKey() {
  return (
    <div className="grid gap-5">
      <div className="text-center">
        <h2 className="m-0 text-2xl font-bold text-green">مفتاح الإجابة – اختبار اللغة العربية – الصف الخامس الأساسي</h2>
      </div>
      {ORDERED_QUESTIONS.map((q, i) => (
        <article key={q.id} className={`sec-${q.section} card overflow-hidden`}>
          <QHeader q={q} i={i} blueprint />
          <div className="grid gap-4 p-4 text-sm leading-7">
            <div className="rounded-xl bg-paper2 p-3">
              <div>
                <b>المرجع: </b>
                {q.ref.unit} ← {q.ref.lesson}
              </div>
              <div>
                <b>الموضوع: </b>
                {q.ref.topic}
              </div>
              <div>
                <b>الملفات: </b>
                <span dir="auto">{q.ref.files.join(" ؛ ")}</span>
              </div>
              <div className="text-muted">{q.ref.page}</div>
            </div>
            {q.intro && <p className="m-0 font-medium">{q.intro}</p>}
            {q.passage && <PassageView passage={q.passage} />}
            {q.parts.map((p) => (
              <section key={p.id} className="rounded-xl border border-line p-3">
                <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
                  <div className="font-semibold">
                    ({p.label}) {p.prompt}
                  </div>
                  <div className="flex items-center gap-2">
                    <KeyBadge status={p.key.status} />
                    <span className="rounded-full bg-paper2 px-2.5 py-0.5 text-xs font-bold">{fmt(partMarks(p))} علامات</span>
                  </div>
                </div>
                <ul className="m-0 mb-2 grid list-none gap-1 p-0">
                  {p.fields.map((f) => (
                    <li key={f.id} className="rounded-lg bg-paper px-3 py-2">
                      <div className="flex flex-wrap justify-between gap-2">
                        <span>{f.label ?? "الإجابة"}</span>
                        <b>[{fmt(f.marks)}]</b>
                      </div>
                      <div className="text-green">
                        {f.kind === "text"
                          ? f.model
                          : f.kind === "multi"
                            ? (f.correct as number[]).map((c) => f.options?.[c]).join("، ")
                            : f.options?.[f.correct as number]}
                      </div>
                      {f.kind === "text" && <div className="mt-1 text-xs text-muted">معيار التصحيح الآلي — {groupText(f)}</div>}
                    </li>
                  ))}
                </ul>
                <div className="grid gap-1">
                  <p className="m-0 text-xs text-muted">{p.key.statusNote}</p>
                  <p className="m-0">
                    <b>الإجابة النموذجية: </b>
                    {p.key.model}
                  </p>
                  <p className="m-0">
                    <b>القاعدة أو الدليل: </b>
                    {p.key.basis}
                  </p>
                  <p className="m-0">
                    <b>التفسير: </b>
                    {p.key.explanation}
                  </p>
                  <p className="m-0">
                    <b>توزيع العلامات: </b>
                    {p.key.rubric}
                  </p>
                  {p.key.alternatives && (
                    <p className="m-0">
                      <b>إجابات بديلة مقبولة: </b>
                      {p.key.alternatives}
                    </p>
                  )}
                </div>
              </section>
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}

const SOURCE_NOTES = [
  "المصدر الوحيد للمحتوى هو مستودع GitHub: jakm92331-debug/Arabic_Curriculum-Full، وقد قُرئت منه الملفات: src/content/curriculum.json، وscripts/seed-complete-unit1.sql، وscripts/seed-lesson2.sql، وscripts/seed-lesson2-extra-and-lesson3.sql، وscripts/expansions/part1.mjs. لم تُعدَّل أي من ملفاته.",
  "المستودع منصة تعليمية، وليس نسخة من الكتاب المدرسي ولا مفتاح إجابات رسمياً منه. لذلك تعني «إجابة معتمدة» في هذا الاختبار أن الإجابة وردت نصاً أو مثالاً أو شرحاً أو مفتاح تمرين في المستودع، وتعني «إجابة نموذجية مقترحة» أنها من إعداد الاختبار اعتماداً على القاعدة، ولا تُنسب إلى الكتاب.",
  "لا يتضمن المستودع نص قصة «السمكة الذهبية» الكامل، وإنما ملخصاً لأحداثها في قائمة «تسلسل أحداث القصة». ولذلك نُقلت في سؤالي الفهم المبنيين على القصة (رقما 2 و10 في المخطط) عبارات هذا الملخص حرفياً دون اختلاق عبارات إضافية. أما أبيات القصيدتين فمنقولة من حقل الأبيات كما هي.",
  "رقم صفحة الكتاب غير متوفر في المستودع؛ فاعتُمد اسم الملف ومسار الحقل مرجعاً لكل سؤال.",
  "ملاحظات على المصدر لم تُستعمل في الاختبار لعدم دقتها: ورود «تحدّثَ» و«تعلّمَ» مثالين على ماضي الخماسي بهمزة وصل مع أنهما لا تبدآن بهمزة؛ وورود «أَلْبحرُ هادئٌ؟» مثالاً على همزة الاستفهام مع «ال»؛ وبقاء كلمة «استعارَ» في إجابة تمرين همزة القطع بعد التنبيه على أنها لا تبدأ بهمزة قطع؛ وقول المستودع إن الأسماء السماعية عشرة مع سرد ثمانية فقط. وقد اقتُصر في الأسئلة على الأسماء الثمانية المسرودة نصاً.",
  "التصحيح الآلي: الحقول المغلقة (اختيار، قوائم، ترتيب) تُصحَّح تصحيحاً قطعياً. أما الحقول النصية فتُصحَّح بمطابقة مجموعات من الكلمات الدالة بعد تطبيع الحروف (حذف التشكيل وتوحيد الألف والياء والتاء المربوطة)، وتُمنح علامة جزئية بحسب المجموعات المتحققة. هذا يقبل الصياغات المتعددة لكنه لا يفهم المعنى فهم الإنسان، فقد يرفض إجابة صحيحة بكلمات غير متوقعة أو يقبل إجابة ناقصة؛ فيُنصح بمراجعة المعلم للإجابات النصية.",
  "كلمة مرور منطقة المعلم مخزنة في شيفرة الواجهة، فهي حاجز واجهة فقط وليست حماية خادمية حقيقية ولا تشفيراً آمناً؛ ومن يستطيع فحص ملفات الصفحة يستطيع الاطلاع على نصوص الأسئلة ومفاتيحها.",
];

export function Sources() {
  const sections = Object.keys(SECTION_LABEL) as SectionId[];
  const sums = useMemo(() => {
    const m: Record<SectionId, { n: number; marks: number }> = {
      comprehension: { n: 0, marks: 0 },
      grammar: { n: 0, marks: 0 },
      spelling: { n: 0, marks: 0 },
    };
    ORDERED_QUESTIONS.forEach((q) => {
      m[q.section].n++;
      m[q.section].marks += questionMarks(q);
    });
    return m;
  }, []);
  const total = sections.reduce((s, k) => s + sums[k].marks, 0);
  return (
    <div className="grid gap-5">
      <section className="card overflow-x-auto p-4">
        <h3 className="m-0 mb-3 text-lg font-bold text-green">توزيع الأسئلة والعلامات والمراجع</h3>
        <table className="w-full min-w-[40rem] border-collapse text-sm">
          <thead>
            <tr className="bg-paper2 text-start">
              {["ترتيب العرض", "رقم المخطط", "القسم", "الدرس", "الموضوع", "الفروع", "العلامة"].map((h) => (
                <th key={h} className="border border-line px-2 py-2 text-start">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ORDERED_QUESTIONS.map((q, i) => (
              <tr key={q.id}>
                <td className="border border-line px-2 py-1.5">{i + 1}</td>
                <td className="border border-line px-2 py-1.5">{q.blueprintNo}</td>
                <td className="border border-line px-2 py-1.5">{SECTION_LABEL[q.section]}</td>
                <td className="border border-line px-2 py-1.5">{q.ref.lesson}</td>
                <td className="border border-line px-2 py-1.5">{q.ref.topic}</td>
                <td className="border border-line px-2 py-1.5">{q.parts.map((p) => p.label).join("، ")}</td>
                <td className="border border-line px-2 py-1.5 font-bold">{fmt(questionMarks(q))}</td>
              </tr>
            ))}
            <tr className="bg-goldlight font-bold">
              <td colSpan={6} className="border border-line px-2 py-1.5">
                المجموع
              </td>
              <td className="border border-line px-2 py-1.5">{fmt(total)}</td>
            </tr>
          </tbody>
        </table>
        <ul className="m-0 mt-3 flex list-none flex-wrap gap-3 p-0 text-sm">
          {sections.map((s) => (
            <li key={s} className="rounded-full bg-paper2 px-3 py-1">
              {SECTION_LABEL[s]}: {sums[s].n} أسئلة — {fmt(sums[s].marks)} من {SECTION_MAX[s]} علامة
            </li>
          ))}
        </ul>
      </section>
      <section className="card p-4">
        <h3 className="m-0 mb-3 text-lg font-bold text-green">ملاحظات المصدر والتصحيح</h3>
        <ol className="m-0 grid gap-2 ps-5 text-sm leading-7">
          {SOURCE_NOTES.map((n, i) => (
            <li key={i}>{n}</li>
          ))}
        </ol>
      </section>
    </div>
  );
}

interface Row {
  key: string;
  result: ExamResult;
  sendStatus: "pending" | "sending" | "success" | "failed";
  attemptId: string;
}

export function Attempts() {
  const [rows, setRows] = useState<Row[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    const local = loadAttempts();
    const pending = loadPendingPayloads();
    setRows([
      ...local.map((a) => ({
        key: `l${a.localId}`,
        result: a.result,
        sendStatus: a.sendStatus,
        attemptId: a.payload.attemptId,
      })),
      ...pending
        .filter((p) => !local.some((a) => a.payload.attemptId === p.attemptId))
        .map((p, i) => ({
          key: `p${i}-${p.attemptId}`,
          result: {
            version: 1 as const,
            name: p.studentName,
            earned: p.summary.total,
            max: p.summary.max,
            percent: p.summary.percentage,
            gradeLabel: p.summary.gradeLabel,
            counts: {
              correct: p.summary.correctSubparts,
              partial: p.summary.partialSubparts,
              wrong: p.summary.wrongSubparts,
              blank: p.summary.unansweredSubparts,
            },
            sections: { comprehension: { earned: 0, max: 0 }, grammar: { earned: 0, max: 0 }, spelling: { earned: 0, max: 0 } },
            lessons: p.lessons.map((l, i) => ({ id: (["lesson1", "lesson2", "lesson3"] as const)[i] ?? "lesson1", title: l.title, awarded: l.awarded, max: l.max })),
            questions: [],
            fields: [],
          },
          sendStatus: "pending" as const,
          attemptId: p.attemptId,
        })),
    ]);
  }, []);

  const current = rows.find((r) => r.key === open);

  return (
    <div className="grid gap-4">
      <section className="card p-4">
        <h3 className="m-0 text-lg font-bold text-green">محاولات الطلاب</h3>
        <p className="mb-3 mt-1 text-sm text-muted">
          تُحفظ المحاولات على هذا الجهاز. الإرسال إلى Google Sheets يحتاج تأكيد الخادم؛ ولا تُعدّ المحاولة ناجحة لمجرد نجاح محاكاة Fetch.
        </p>
        {rows.length === 0 ? (
          <p className="m-0 text-muted">لا توجد محاولات مسجّلة بعد.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] border-collapse text-sm">
              <thead>
                <tr className="bg-paper2">
                  {["#", "اسم الطالب", "العلامة", "النسبة", "التقدير", "الإرسال", "إعادة الإرسال", ""].map((h, i) => (
                    <th key={i} className="border border-line px-2 py-2 text-start">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={r.key}>
                    <td className="border border-line px-2 py-1.5">{i + 1}</td>
                    <td className="border border-line px-2 py-1.5 font-semibold">{r.result.name}</td>
                    <td className="border border-line px-2 py-1.5">{fmt(r.result.earned)} / {fmt(r.result.max)}</td>
                    <td className="border border-line px-2 py-1.5">{fmt(r.result.percent)}%</td>
                    <td className="border border-line px-2 py-1.5">{r.result.gradeLabel}</td>
                    <td className="border border-line px-2 py-1.5">
                      {r.sendStatus === "success" ? "مؤكد من الخادم" : r.sendStatus === "sending" ? "جارٍ الإرسال" : "معلّق/فشل"}
                    </td>
                    <td className="no-print border border-line px-2 py-1.5">
                      <button
                        className="btn btn-ghost !px-3 !py-1"
                        disabled={busy === r.attemptId}
                        onClick={async () => {
                          setBusy(r.attemptId);
                          const ok = await resendPending(r.attemptId);
                          updateAttemptSendStatus(r.attemptId, ok ? "success" : "failed");
                          setRows((prev) => prev.map((x) => x.attemptId === r.attemptId ? { ...x, sendStatus: ok ? "success" : "failed" } : x));
                          setBusy(null);
                        }}
                      >
                        {busy === r.attemptId ? "جارٍ الإرسال…" : "إعادة إرسال"}
                      </button>
                    </td>
                    <td className="no-print border border-line px-2 py-1.5">
                      <button className="btn btn-ghost !px-3 !py-1" onClick={() => setOpen(open === r.key ? null : r.key)}>
                        {open === r.key ? "إخفاء" : "عرض التفاصيل"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {current && current.result.fields.length > 0 && <ResultView result={current.result} />}
    </div>
  );
}

export function PrintButton({ label }: { label: string }) {
  return (
    <button className="btn btn-ghost no-print" onClick={() => window.print()}>
      <PrintIcon />
      {label}
    </button>
  );
}
