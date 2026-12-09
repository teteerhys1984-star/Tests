import type { ExamResult } from "../types";
import { M } from "./MathText";
import { Icons } from "./Icons";
import { QUESTION_ORDER } from "../data/questions";
import { LESSON_BY_ID } from "../data/lessons";
import { lessonMarkTotals, lessonOverlap, overlapMarks, unitTotals } from "../lib/distribution";

/** توزيع العلامات على الوحدات والدروس بألوان ومكوّنات المصدر نفسها. */
export function MarksBreakdown({
  result,
  order = QUESTION_ORDER,
}: {
  result: ExamResult;
  order?: string[];
}) {
  const units = unitTotals(result, order);
  const lessons = lessonMarkTotals(result, order);
  const overlaps = lessonOverlap(order);
  const extra = overlapMarks(order);
  const unitSum = units.reduce((s, u) => s + u.max, 0);
  const lessonSum = lessons.reduce((s, l) => s + l.max, 0);

  return (
    <section className="mt-6 rounded-3xl border border-[#E5E0EE] bg-white p-5 shadow-sm sm:p-6" data-testid="marks-breakdown">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icons.chart size={20} className="text-[#7664A8]" />
          <h2 className="text-lg font-bold text-[#302D40]">توزيع العلامات على الوحدات والدروس</h2>
        </div>
        <span className="rounded-full bg-[#F0ECF8] px-3.5 py-1.5 text-xs font-semibold text-[#7664A8]">
          المجموع الكلي: <M tex={`${result.total} / ${result.maxTotal}`} />
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {units.map((unit) => (
          <article key={unit.id} className="rounded-2xl border border-[#E5E0EE] bg-[#F8F7FC] p-4" data-unit-id={unit.id}>
            <p className="text-xs font-semibold text-[#7664A8]">الوحدة <M tex={String(unit.id)} /></p>
            <h3 className="mt-1 text-sm font-bold leading-6 text-[#302D40]">{unit.title.replace(/^الوحدة \d+ — /, "")}</h3>
            <p className="mt-2 text-lg font-extrabold text-[#7664A8]">
              <M tex={`${unit.awarded} / ${unit.max}`} />
            </p>
            <p className="mt-1 text-[11px] text-[#777286]">
              <M tex={String(unit.partCount)} /> فرعًا — الأسئلة: <M tex={unit.questionNumbers.join(", ")} />
            </p>
          </article>
        ))}
      </div>

      <p className="mt-4 rounded-2xl border border-[#E5E0EE] bg-[#F0ECF8] p-3.5 text-xs leading-6 text-[#5D5770]">
        {overlaps.length === 0 ? (
          <>
            لا توجد فروع موسومة لأكثر من درس أو وحدة في بيانات المصدر؛ لكل فرع من الفروع الـ<M tex="66" /> درس واحد ووحدة واحدة.
            لذلك مجموع علامات الوحدات (<M tex={String(unitSum)} />) ومجموع علامات الدروس (<M tex={String(lessonSum)} />)
            يساويان العلامة الكلية (<M tex={String(result.maxTotal)} />) دون أي احتساب مزدوج.
          </>
        ) : (
          <>
            الفروع المشتركة تظهر في كل درس تشير إليه، وتُحتسب مرة واحدة فقط في العلامة الكلية (
            <M tex={String(result.maxTotal)} />)؛ التداخل بين مجاميع الدروس: <M tex={String(extra)} /> علامة.
          </>
        )}
      </p>

      <details className="mt-4 rounded-2xl border border-[#E5E0EE]">
        <summary className="cursor-pointer select-none px-4 py-3 text-sm font-semibold text-[#7664A8]">
          تفصيل الدروس الستة عشر (<M tex={String(lessonSum)} /> علامة)
        </summary>
        <div className="overflow-x-auto border-t border-[#E5E0EE] px-4 pb-4">
          <table className="mt-3 w-full min-w-[540px] text-sm">
            <thead>
              <tr className="border-b border-[#E5E0EE] text-right text-xs text-[#777286]">
                <th className="py-2">الوحدة / الدرس</th>
                <th className="py-2">العنوان</th>
                <th className="py-2">الفروع</th>
                <th className="py-2">العلامة</th>
              </tr>
            </thead>
            <tbody>
              {lessons.map((lesson) => (
                <tr key={lesson.id} className="border-b border-[#F0ECF8]" data-lesson-id={lesson.id}>
                  <td className="py-2 whitespace-nowrap text-[#7664A8]">
                    و<M tex={String(LESSON_BY_ID[lesson.id]?.unitId ?? 0)} /> / د<M tex={String(lesson.id)} />
                  </td>
                  <td className="py-2 text-[#302D40]">{lesson.title}</td>
                  <td className="py-2 text-[#777286]"><M tex={String(lesson.partCount)} /></td>
                  <td className="py-2 font-semibold text-[#302D40]">
                    <M tex={`${lesson.awarded} / ${lesson.max}`} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
