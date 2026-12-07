import { EXAM_TITLE } from "../config";
import { OPTION_LETTERS, ORDINALS, QUESTIONS, QUIZ_META, TYPE_LABELS } from "../data/quiz";

/** ورقة الاختبار للطباعة — تُعرض فقط عند الطباعة من منطقة المعلم */
export function PrintSheet({ withAnswers }: { withAnswers: boolean }) {
  return (
    <div dir="rtl" className="bg-white p-2 font-body text-[13px] leading-relaxed text-black">
      {/* ترويسة الورقة */}
      <div className="mb-3 border-b-2 border-black pb-3 text-center">
        <h1 className="font-display text-xl font-extrabold">اختبار في مادة اللغة العربية — {EXAM_TITLE}</h1>
        <p className="mt-1 font-semibold">
          {QUIZ_META.grade} — {QUIZ_META.semester} — {QUIZ_META.unit} — {QUIZ_META.lesson}
        </p>
        <p className="mt-0.5 text-xs">العلامة الكلية: 100 علامة · عدد الأسئلة الرئيسية: 8 بفروعها · بدون مؤقت زمني</p>
      </div>

      <div className="mb-4 flex items-end justify-between gap-6 text-sm">
        <span>اسم الطالب: ..................................................</span>
        <span>التوقيع: ......................</span>
      </div>

      <div className="mb-4 rounded border border-black/50 p-2 text-xs">
        <strong>تعليمات:</strong> اقرأ كل سؤال جيداً قبل الإجابة، وأجب عن جميع الفروع في المساحات المخصصة. لا يوجد
        وقت محدد؛ أجب بهدوء وتركيز.
      </div>

      {QUESTIONS.map((q, qi) => (
        <section key={q.id} className="mb-4 break-inside-avoid">
          <h2 className="mb-1.5 border-b border-black/40 pb-1 font-display text-[15px] font-bold">
            السؤال {ORDINALS[qi]}: {q.title}{" "}
            <span className="font-body text-xs font-normal">
              ({q.axis} — {q.subParts.reduce((s, p) => s + p.points, 0)} علامة)
            </span>
          </h2>
          {q.intro && <p className="mb-1.5 text-xs italic">{q.intro}</p>}

          {q.subParts.map((s) => (
            <div key={s.id} className="mb-3">
              <p className="font-semibold">
                ({s.letter}) {s.prompt}{" "}
                <span className="text-xs font-normal">[{TYPE_LABELS[s.type]} — {s.points} علامات]</span>
              </p>

              {s.type === "mcq" && (
                <ul className="mt-1 grid grid-cols-1 gap-x-6 gap-y-1 ps-5 sm:grid-cols-2">
                  {s.options?.map((o, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-0.5 inline-grid size-4 shrink-0 place-items-center rounded-full border border-black text-[9px]">
                        {OPTION_LETTERS[i]}
                      </span>
                      <span>{o}</span>
                    </li>
                  ))}
                </ul>
              )}

              {s.type === "match" && (
                <div className="mt-1 grid grid-cols-2 gap-6 ps-5">
                  <ul className="space-y-1">
                    {s.left?.map((l, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <span>{l}</span>
                        <span className="inline-block size-4 rounded-full border border-black" />
                      </li>
                    ))}
                  </ul>
                  <ul className="space-y-1">
                    {s.right?.map((r, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <span className="inline-grid size-4 shrink-0 place-items-center rounded-full border border-black text-[9px]">
                          {i + 1}
                        </span>
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {s.type === "order" && (
                <ul className="mt-1 space-y-1 ps-5">
                  {s.items?.map((it, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className="inline-block size-5 shrink-0 rounded-full border border-black text-center text-[10px] leading-5" />
                      <span>{it}</span>
                    </li>
                  ))}
                </ul>
              )}

              {s.type === "classify" && (
                <ul className="mt-1 space-y-1 ps-5">
                  {s.items?.map((it, i) => (
                    <li key={i} className="flex flex-wrap items-center gap-2">
                      <span>{it}</span>
                      <span className="text-xs">
                        ( ............ {s.categories?.[0]} ............ {s.categories?.[1]} )
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              {s.type === "text" && (
                <div className="mt-2 space-y-5 ps-5">
                  <div className="border-b border-dotted border-black/70" />
                  <div className="border-b border-dotted border-black/70" />
                  <div className="border-b border-dotted border-black/70" />
                </div>
              )}
            </div>
          ))}
        </section>
      ))}

      {withAnswers && (
        <section className="mt-6 break-before-page border-t-2 border-black pt-3">
          <h2 className="mb-2 font-display text-lg font-extrabold">نموذج الإجابات والتفسير (للمعلم)</h2>
          {QUESTIONS.map((q, qi) => (
            <div key={q.id} className="mb-3 break-inside-avoid">
              <h3 className="font-bold">
                السؤال {ORDINALS[qi]}: {q.title}
              </h3>
              {q.subParts.map((s) => (
                <div key={s.id} className="mb-2 ps-4 text-xs">
                  <p className="font-semibold">
                    ({s.letter}) الإجابة الصحيحة:{" "}
                    {s.type === "mcq" && s.options?.[s.correctIndex ?? 0]}
                    {s.type === "match" &&
                      s.left?.map((l, i) => `${l} ⟵ ${s.right?.[(s.pairs ?? [])[i]]}`).join(" · ")}
                    {s.type === "order" &&
                      s.correctOrder?.map((idx, pos) => `${pos + 1}) ${s.items?.[idx]}`).join(" · ")}
                    {s.type === "classify" &&
                      s.items?.map((it, i) => `${it} ⟵ ${s.categories?.[(s.correctCategory ?? [])[i]]}`).join(" · ")}
                    {s.type === "text" && s.modelAnswer}
                  </p>
                  {s.type === "classify" && s.itemNotes && (
                    <ul className="ps-4">
                      {s.itemNotes.map((n, i) => (
                        <li key={i}>• {n}</li>
                      ))}
                    </ul>
                  )}
                  {s.type === "text" && s.criteria && (
                    <ul className="ps-4">
                      {s.criteria.map((c) => (
                        <li key={c.id}>
                          • {c.label} ({c.points} علامات)
                        </li>
                      ))}
                    </ul>
                  )}
                  <p>التفسير: {s.explanation}</p>
                </div>
              ))}
            </div>
          ))}
        </section>
      )}

      <p className="mt-6 border-t border-black/40 pt-2 text-center text-[11px]">
        إعداد وتطوير: المهندس سومر شاهين — الهاتف: 0930215022 — واتساب: wa.me/963930215022
      </p>
    </div>
  );
}
