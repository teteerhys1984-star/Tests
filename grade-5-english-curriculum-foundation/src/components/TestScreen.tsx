import { useEffect, useState } from "react";
import { QUESTIONS, Question } from "../data/quiz";
import { PartAnswer, countAnsweredParts, questionAnswered, totalPartsCount } from "../lib/scoring";
import { ExamState } from "../lib/storage";
import ContactBar from "./ContactBar";
import QuestionCard from "./QuestionCard";
import { ArrowBackIcon, ArrowNextIcon, LogoMark, VolumeOffIcon, VolumeOnIcon } from "./icons";

interface Props {
  state: ExamState;
  muted: boolean;
  onToggleMute: () => void;
  onAnswer: (qid: string, pid: string, answer: PartAnswer) => void;
  onGoto: (index: number) => void;
  onSubmit: () => void;
  onExit: () => void;
}

export default function TestScreen({ state, muted, onToggleMute, onAnswer, onGoto, onSubmit, onExit }: Props) {
  const q = QUESTIONS[state.currentQ] ?? QUESTIONS[0];
  const totalParts = totalPartsCount();
  const answeredParts = countAnsweredParts(state.answers);
  const [savedTick, setSavedTick] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [state.currentQ]);

  useEffect(() => {
    setSavedTick(true);
    const t = setTimeout(() => setSavedTick(false), 900);
    return () => clearTimeout(t);
  }, [state.answers]);

  return (
    <div className="app-bg flex min-h-screen flex-col">
      {/* sticky header */}
      <header className="no-print sticky top-0 z-30 border-b border-[#E6EAF1] bg-white/92 shadow-[0_2px_12px_-8px_rgba(32,40,58,0.25)] backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5">
          <button type="button" onClick={onExit} className="flex items-center gap-2.5 text-right" title="العودة لصفحة البداية (تبقى إجاباتك محفوظة)">
            <LogoMark className="h-9 w-9" />
            <span className="hidden sm:block">
              <span className="block font-ar text-sm font-extrabold leading-tight text-[#20283A]">اختبار اللغة الإنجليزية</span>
              <span className="en-display block text-[10px] font-bold text-[#778196]">Grade 5 Exam</span>
            </span>
          </button>

          <div className="hidden items-center gap-2 rounded-full border border-[#E6EAF1] bg-[#F7F8FC] px-3 py-1.5 md:flex">
            <span className="h-2 w-2 rounded-full bg-[#70AAA3]" />
            <span className="text-xs font-bold text-[#20283A]">{state.studentName}</span>
          </div>

          {/* progress */}
          <div className="order-last w-full sm:order-none sm:w-auto sm:flex-1 sm:px-2">
            <div className="flex items-center justify-between text-[11px] font-bold text-[#778196]">
              <span>
                <span dir="ltr" className="en font-display text-[#355C9A]">
                  {answeredParts} / {totalParts}
                </span>{" "}
                فرعاً مجاباً
              </span>
              <span className={savedTick ? "text-[#70AAA3] transition-colors" : "text-[#778196]/70 transition-colors"}>
                {savedTick ? "✓ حُفظ تلقائياً" : "حفظ تلقائي"}
              </span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#E6EAF1]">
              <div
                className="h-full origin-right rounded-full bg-[#355C9A] transition-all duration-500"
                style={{ width: `${(answeredParts / totalParts) * 100}%` }}
              />
            </div>
          </div>

          <div className="mr-auto flex items-center gap-2 sm:mr-0">
            <button
              type="button"
              onClick={onToggleMute}
              title={muted ? "تفعيل الصوت" : "كتم الصوت"}
              className="btn-ghost flex h-9 w-9 items-center justify-center rounded-lg border border-[#E6EAF1] bg-white text-[#355C9A]"
            >
              {muted ? <VolumeOffIcon className="h-4.5 w-4.5" /> : <VolumeOnIcon className="h-4.5 w-4.5" />}
            </button>
            <button type="button" onClick={onSubmit} className="btn-primary rounded-lg px-4 py-2 text-sm font-extrabold">
              مراجعة وتسليم
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-6xl flex-1 gap-5 px-4 py-5 lg:grid-cols-[230px_1fr]">
        {/* palette */}
        <aside className="no-print lg:sticky lg:top-[76px] lg:self-start">
          <div className="card thin-scroll flex gap-4 overflow-x-auto p-4 lg:flex-col lg:overflow-visible">
            {(["A", "B"] as const).map((sec) => (
              <div key={sec} className="shrink-0 lg:shrink">
                <p className={`mb-2 flex items-center gap-1.5 text-[11px] font-extrabold ${sec === "A" ? "text-[#9a6b24]" : "text-[#3d6b64]"}`}>
                  <span className={`font-display flex h-5 w-5 items-center justify-center rounded-md text-[10px] text-white ${sec === "A" ? "bg-[#E5A85B]" : "bg-[#70AAA3]"}`}>
                    {sec}
                  </span>
                  {sec === "A" ? "المنهاج · 50" : "التأسيسي · 50"}
                </p>
                <div className="flex gap-1.5 lg:grid lg:grid-cols-5 lg:gap-1.5">
                  {QUESTIONS.filter((qq) => qq.section === sec).map((qq) => {
                    const idx = QUESTIONS.indexOf(qq);
                    const current = idx === state.currentQ;
                    const done = questionAnswered(qq, state.answers);
                    return (
                      <button
                        key={qq.id}
                        type="button"
                        onClick={() => onGoto(idx)}
                        title={`${qq.id} — ${qq.title}`}
                        className={`font-display h-9 w-9 rounded-lg text-xs font-bold transition-all ${
                          current
                            ? "scale-105 bg-[#20283A] text-white shadow-md ring-2 ring-[#20283A]/20"
                            : done
                              ? sec === "A"
                                ? "bg-[#F6E7D2] text-[#9a6b24] ring-1 ring-[#E5A85B]/60 hover:scale-105"
                                : "bg-[#E2EFEC] text-[#3d6b64] ring-1 ring-[#70AAA3]/60 hover:scale-105"
                              : "bg-white text-[#778196] ring-1 ring-[#E6EAF1] hover:scale-105 hover:text-[#20283A]"
                        }`}
                      >
                        {qq.id}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            <div className="hidden border-t border-dashed border-[#E6EAF1] pt-3 text-[11px] leading-relaxed text-[#778196] lg:block">
              المربّعات الملوّنة = أسئلة تمت الإجابة على فرع واحد فيها على الأقل. لا تُعرض صحة الإجابات قبل التسليم.
            </div>
          </div>
        </aside>

        {/* question */}
        <main className="min-w-0">
          <QuestionHeader question={q} number={state.currentQ + 1} total={QUESTIONS.length} />

          {q.passage && (
            <div className="card anim-fade-up mb-4 border-l-4 border-l-[#70AAA3] p-4 sm:p-5" dir="ltr">
              <p className="mb-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#3d6b64]">Reading text — read carefully</p>
              <p className="en text-[15px] font-semibold leading-relaxed text-[#20283A]">{q.passage}</p>
            </div>
          )}

          <QuestionCard question={q} answers={state.answers} onChange={onAnswer} />

          {/* nav */}
          <div className="no-print mt-5 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onGoto(Math.max(0, state.currentQ - 1))}
              disabled={state.currentQ === 0}
              className="btn-ghost flex items-center gap-2 rounded-xl border border-[#E6EAF1] bg-white px-4 py-2.5 text-sm font-extrabold text-[#20283A] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowBackIcon className="h-4 w-4" />
              السؤال السابق
            </button>

            {state.currentQ < QUESTIONS.length - 1 ? (
              <button
                type="button"
                onClick={() => onGoto(Math.min(QUESTIONS.length - 1, state.currentQ + 1))}
                className="btn-primary flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-extrabold"
              >
                السؤال التالي
                <ArrowNextIcon className="h-4 w-4" />
              </button>
            ) : (
              <button type="button" onClick={onSubmit} className="btn-primary rounded-xl px-6 py-2.5 text-sm font-extrabold shadow-lg">
                مراجعة الإجابات والتسليم
              </button>
            )}
          </div>
        </main>
      </div>

      <ContactBar />
    </div>
  );
}

function QuestionHeader({ question, number, total }: { question: Question; number: number; total: number }) {
  const isA = question.section === "A";
  return (
    <div className="card anim-fade-up mb-4 overflow-hidden">
      <div className={`h-1.5 w-full ${isA ? "bg-[#E5A85B]" : "bg-[#70AAA3]"}`} />
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-3 py-1 text-[11px] font-extrabold ${
              isA ? "bg-[#F6E7D2] text-[#9a6b24]" : "bg-[#E2EFEC] text-[#3d6b64]"
            }`}
          >
            {isA ? "Part A — School Curriculum" : "Part B — Foundation English"}
          </span>
          <span className="rounded-full border border-[#E6EAF1] bg-[#F7F8FC] px-3 py-1 text-[11px] font-bold text-[#778196]">
            <span dir="ltr" className="en">{question.lesson}</span>
          </span>
        </div>
        <span className="font-display rounded-lg bg-[#355C9A]/[0.08] px-3 py-1 text-xs font-extrabold text-[#355C9A]" dir="ltr">
          {question.parts.reduce((s, p) => s + p.points, 0)} marks
        </span>
      </div>
      <div className="border-t border-[#E6EAF1] px-4 py-3.5 sm:px-5">
        <p className="text-[11px] font-bold text-[#778196]">
          السؤال <span dir="ltr" className="en font-display">{number} / {total}</span>
        </p>
        <h2 className="en-display mt-0.5 text-xl font-extrabold text-[#20283A] sm:text-2xl">
          Question {question.id} — {question.title}
        </h2>
        <p className="en mt-1 text-xs font-bold text-[#6D83B8]">Skills: {question.skill}</p>
      </div>
    </div>
  );
}
