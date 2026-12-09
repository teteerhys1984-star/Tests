import type { AnswerMap, AnswerValue, Part, Question } from "../types";
import { MathText, M } from "./MathText";
import { Figure } from "./figures";
import { Icons } from "./Icons";

function defaultAnswer(part: Part): AnswerValue {
  if (part.kind === "mcq") return { kind: "mcq", value: null };
  if (part.kind === "numeric") return { kind: "numeric", value: "" };
  if (part.kind === "point") return { kind: "point", x: "", y: "" };
  return { kind: "order", value: [] };
}

function isPartAnswered(answer?: AnswerValue): boolean {
  if (!answer) return false;
  if (answer.kind === "mcq") return answer.value !== null;
  if (answer.kind === "numeric") return answer.value.trim() !== "";
  if (answer.kind === "point") return answer.x.trim() !== "" || answer.y.trim() !== "";
  return answer.value.length > 0;
}

export function QuestionView({
  question,
  questionIndex,
  totalQuestions,
  answers,
  currentPartId,
  onAnswer,
  onSelectQuestion,
  onFocusPart,
  onPrev,
  onNext,
  onReview,
  isQuestionAnswered,
}: {
  question: Question;
  questionIndex: number;
  totalQuestions: number;
  answers: AnswerMap;
  currentPartId: string | null;
  onAnswer: (partId: string, value: AnswerValue) => void;
  onSelectQuestion: (index: number) => void;
  onFocusPart: (partId: string) => void;
  onPrev: () => void;
  onNext: () => void;
  onReview: () => void;
  isQuestionAnswered: (index: number) => "none" | "partial" | "all";
}) {
  const qMax = question.parts.reduce((s, p) => s + p.marks, 0);
  const setAnswer = (part: Part, next: AnswerValue) => onAnswer(part.id, next);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-5">
      <div className="no-print mb-4 rounded-2xl border border-[#E5E0EE] bg-white p-3 shadow-sm">
        <div className="mb-2 flex items-center justify-between text-xs text-[#777286]">
          <span>التنقل بين الأسئلة</span>
          <span>
            السؤال <M tex={String(questionIndex + 1)} /> من <M tex={String(totalQuestions)} />
          </span>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1" dir="rtl">
          {Array.from({ length: totalQuestions }, (_, i) => {
            const state = isQuestionAnswered(i);
            const active = i === questionIndex;
            return (
              <button
                key={i}
                type="button"
                onClick={() => onSelectQuestion(i)}
                className={`flex h-9 min-w-9 items-center justify-center rounded-xl border text-sm font-semibold transition ${
                  active
                    ? "border-[#7664A8] bg-[#7664A8] text-white"
                    : state === "all"
                      ? "border-[#B6A8D8] bg-[#F0ECF8] text-[#7664A8]"
                      : state === "partial"
                        ? "border-[#E5B4C9] bg-[#FBF0F4] text-[#9B5E7C]"
                        : "border-[#E5E0EE] bg-white text-[#777286] hover:border-[#B6A8D8]"
                }`}
                aria-label={`السؤال ${i + 1}`}
              >
                <M tex={String(i + 1)} />
              </button>
            );
          })}
        </div>
      </div>

      <article className="rounded-3xl border border-[#E5E0EE] bg-white p-5 shadow-sm sm:p-7">
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0EE] pb-4">
          <div>
            <p className="text-xs font-medium text-[#7664A8]">سؤال متكامل</p>
            <h2 className="mt-1 text-xl font-bold text-[#302D40]">
              السؤال <M tex={String(questionIndex + 1)} />
            </h2>
          </div>
          <div className="rounded-full bg-[#F0ECF8] px-4 py-2 text-sm font-semibold text-[#7664A8]">
            العلامة: <M tex={String(qMax)} />
          </div>
        </header>

        {question.intro && (
          <p className="mb-5 rounded-2xl bg-[#F8F7FC] p-4 text-[15px] leading-8 text-[#302D40]">
            <MathText text={question.intro} />
          </p>
        )}
        {question.figure && <Figure id={question.figure} className="mb-6" />}

        {question.parts.length > 1 && (
          <div className="no-print mb-5 flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#777286]">الفروع:</span>
            {question.parts.map((part, i) => (
              <button
                key={part.id}
                type="button"
                onClick={() => onFocusPart(part.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs transition ${
                  currentPartId === part.id
                    ? "border-[#7664A8] bg-[#F0ECF8] text-[#7664A8]"
                    : "border-[#E5E0EE] text-[#777286] hover:border-[#B6A8D8]"
                }`}
              >
                الفرع <M tex={String(i + 1)} />
                {isPartAnswered(answers[part.id]) && <span className="mr-1 text-[#8FC8C1]">•</span>}
              </button>
            ))}
          </div>
        )}

        <div className="space-y-5">
          {question.parts.map((part, partIndex) => {
            const answer = answers[part.id] ?? defaultAnswer(part);
            const active = currentPartId === part.id;
            return (
              <section
                key={part.id}
                id={`part-${part.id}`}
                className={`scroll-mt-28 rounded-2xl border p-4 transition sm:p-5 ${
                  active ? "border-[#B6A8D8] bg-[#FCFBFE] ring-4 ring-[#7664A8]/5" : "border-[#E5E0EE] bg-white"
                }`}
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#F0ECF8] px-3 py-1 text-xs font-semibold text-[#7664A8]">
                    الفرع <M tex={String(partIndex + 1)} />
                  </span>
                  <span className="text-xs text-[#777286]">
                    <M tex={String(part.marks)} /> {part.marks === 1 ? "علامة" : "علامات"}
                  </span>
                </div>
                <p className="text-[15px] leading-8 text-[#302D40]">
                  <MathText text={part.prompt} />
                </p>
                {part.figure && part.figure !== question.figure && <Figure id={part.figure} className="mt-4" />}

                <div className="mt-4">
                  {part.kind === "mcq" && (
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {part.options.map((option, oi) => {
                        const selected = answer.kind === "mcq" && answer.value === oi;
                        return (
                          <button
                            key={oi}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => setAnswer(part, { kind: "mcq", value: oi })}
                            className={`flex items-start gap-3 rounded-xl border p-3 text-right transition ${
                              selected
                                ? "border-[#7664A8] bg-[#F0ECF8] ring-2 ring-[#7664A8]/10"
                                : "border-[#E5E0EE] bg-white hover:border-[#B6A8D8] hover:bg-[#FCFBFE]"
                            }`}
                          >
                            <span
                              dir="ltr"
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                                selected ? "bg-[#7664A8] text-white" : "bg-[#F0ECF8] text-[#7664A8]"
                              }`}
                            >
                              {String.fromCharCode(65 + oi)}
                            </span>
                            <span className="flex-1 pt-0.5 text-sm leading-7 text-[#302D40]">
                              <MathText text={option} />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {part.kind === "numeric" && (
                    <div className="flex flex-wrap items-center gap-3">
                      <input
                        dir="ltr"
                        inputMode="text"
                        autoComplete="off"
                        spellCheck={false}
                        value={answer.kind === "numeric" ? answer.value : ""}
                        onChange={(e) => setAnswer(part, { kind: "numeric", value: e.target.value })}
                        placeholder="اكتب الناتج"
                        className="w-full max-w-[220px] rounded-xl border border-[#E5E0EE] bg-[#F8F7FC] px-4 py-2.5 text-left text-[#302D40] outline-none focus:border-[#7664A8] focus:bg-white focus:ring-4 focus:ring-[#7664A8]/10"
                      />
                      {part.unitTex && (
                        <span className="rounded-lg bg-[#F0ECF8] px-3 py-2 text-[#7664A8]">
                          <UnitLabel tex={part.unitTex} />
                        </span>
                      )}
                    </div>
                  )}

                  {part.kind === "point" && (
                    <div className="flex flex-wrap items-center gap-3" dir="ltr">
                      <span className="text-lg text-[#777286]">(</span>
                      <input
                        dir="ltr"
                        inputMode="text"
                        aria-label="الفاصلة x"
                        value={answer.kind === "point" ? answer.x : ""}
                        onChange={(e) =>
                          setAnswer(part, {
                            kind: "point",
                            x: e.target.value,
                            y: answer.kind === "point" ? answer.y : "",
                          })
                        }
                        className="w-20 rounded-xl border border-[#E5E0EE] bg-[#F8F7FC] px-3 py-2.5 text-center outline-none focus:border-[#7664A8] focus:bg-white"
                        placeholder="x"
                      />
                      <span className="text-lg text-[#777286]">,</span>
                      <input
                        dir="ltr"
                        inputMode="text"
                        aria-label="الترتيب y"
                        value={answer.kind === "point" ? answer.y : ""}
                        onChange={(e) =>
                          setAnswer(part, {
                            kind: "point",
                            x: answer.kind === "point" ? answer.x : "",
                            y: e.target.value,
                          })
                        }
                        className="w-20 rounded-xl border border-[#E5E0EE] bg-[#F8F7FC] px-3 py-2.5 text-center outline-none focus:border-[#7664A8] focus:bg-white"
                        placeholder="y"
                      />
                      <span className="text-lg text-[#777286]">)</span>
                    </div>
                  )}

                  {part.kind === "order" && (
                    <OrderInput
                      part={part}
                      value={answer.kind === "order" ? answer.value : []}
                      onChange={(value) => setAnswer(part, { kind: "order", value })}
                    />
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </article>

      <div className="no-print mt-5 flex flex-col-reverse items-stretch justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onPrev}
            disabled={questionIndex === 0}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#E5E0EE] bg-white px-4 py-3 text-sm font-semibold text-[#777286] transition hover:border-[#B6A8D8] disabled:opacity-40 sm:flex-none"
          >
            <Icons.arrowRight size={16} /> السابق
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={questionIndex === totalQuestions - 1}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#E5E0EE] bg-white px-4 py-3 text-sm font-semibold text-[#777286] transition hover:border-[#B6A8D8] disabled:opacity-40 sm:flex-none"
          >
            التالي <Icons.arrowLeft size={16} />
          </button>
        </div>
        <button
          type="button"
          onClick={onReview}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#7664A8] px-7 py-3.5 font-bold text-white shadow-lg shadow-[#7664A8]/20 transition hover:bg-[#675595]"
        >
          <Icons.check size={18} /> مراجعة الإجابات والتسليم
        </button>
      </div>
    </div>
  );
}

function OrderInput({
  part,
  value,
  onChange,
}: {
  part: Extract<Part, { kind: "order" }>;
  value: string[];
  onChange: (value: string[]) => void;
}) {
  const byId = Object.fromEntries(part.items.map((item) => [item.id, item]));
  const remaining = part.items.filter((item) => !value.includes(item.id));
  return (
    <div className="space-y-3">
      <div className="min-h-[52px] rounded-xl border border-dashed border-[#B6A8D8] bg-[#F8F7FC] p-3">
        {value.length === 0 ? (
          <span className="text-sm text-[#777286]">انقري على الأعداد بالترتيب المطلوب.</span>
        ) : (
          <div className="flex flex-wrap items-center gap-2" dir="ltr">
            {value.map((id, i) => (
              <span key={id} className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 shadow-sm">
                <span className="text-[10px] text-[#7664A8]"><M tex={String(i + 1)} /></span>
                <M tex={byId[id]?.tex ?? id} />
                {i < value.length - 1 && <span className="mr-1 text-[#B6A8D8]">&lt;</span>}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {remaining.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange([...value, item.id])}
            className="rounded-xl border border-[#E5E0EE] bg-white px-4 py-2 transition hover:border-[#7664A8] hover:bg-[#F0ECF8]"
            dir="ltr"
          >
            <M tex={item.tex} />
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onChange(value.slice(0, -1))}
          disabled={value.length === 0}
          className="inline-flex items-center gap-1 rounded-lg border border-[#E5E0EE] px-3 py-1.5 text-xs text-[#777286] disabled:opacity-40"
        >
          <Icons.undo size={13} /> تراجع
        </button>
        <button
          type="button"
          onClick={() => onChange([])}
          disabled={value.length === 0}
          className="rounded-lg border border-[#E5E0EE] px-3 py-1.5 text-xs text-[#777286] disabled:opacity-40"
        >
          إعادة
        </button>
      </div>
    </div>
  );
}
/** الوحدات العربية (مثل «ليرة») تُعرض بخط Cairo لا بخط KaTeX اللاتيني. */
function UnitLabel({ tex }: { tex: string }) {
  const arabic = tex.match(/^\\text\{([\u0600-\u06FF\s]+)\}$/);
  if (arabic) return <span className="text-sm font-semibold">{arabic[1]}</span>;
  return <M tex={tex} />;
}
