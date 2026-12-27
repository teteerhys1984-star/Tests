import { BookOpen, Check, Compass, Minus, Volume2, VolumeX } from "lucide-react";
import { EXAM_QUESTIONS } from "../examData";
import { subpartStatus } from "../utils/marking";
import type { AnswerState } from "../utils/storage";

export function TopBar({
  name,
  muted,
  onToggleMute,
  onTeacher,
  onHome,
}: {
  name: string;
  muted: boolean;
  onToggleMute: () => void;
  onTeacher: () => void;
  onHome: () => void;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur no-print">
      <div className="mx-auto flex max-w-5xl items-center gap-2 px-3 py-2.5 sm:gap-3 sm:px-5">
        <button
          type="button"
          onClick={onHome}
          className="flex items-center gap-2 rounded-xl px-1 py-1 text-left"
          title="Go to start"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0a2f52]">
            <Compass className="h-5 w-5 text-cyan-300" />
          </span>
          <span className="leading-tight">
            <span className="block font-display text-[15px] font-black tracking-tight text-[#0a2f52] sm:text-[17px]">
              English Exam – Grade 4
            </span>
            <span className="block text-[11px] font-semibold tracking-wider text-slate-500">
              LESSONS 5–10 · 7 QUESTIONS · 14 TASKS
            </span>
          </span>
        </button>
        <div className="ml-auto flex items-center gap-2">
          {name && (
            <span className="hidden max-w-[180px] truncate rounded-full bg-slate-100 px-3 py-1.5 text-[13px] font-bold text-slate-700 sm:block">
              {name}
            </span>
          )}
          <button
            type="button"
            onClick={onToggleMute}
            title={muted ? "Turn sound on" : "Turn sound off"}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:border-cyan-300 hover:text-cyan-600"
          >
            {muted ? <VolumeX className="h-4.5 w-4.5" /> : <Volume2 className="h-4.5 w-4.5" />}
          </button>
          <button
            type="button"
            onClick={onTeacher}
            className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[13px] font-bold text-slate-600 hover:border-slate-300 hover:bg-slate-50 sm:flex"
          >
            <BookOpen className="h-4 w-4" /> Teacher Area
          </button>
        </div>
      </div>
    </header>
  );
}

export function ExpeditionProgress({
  answers,
  current,
  onGo,
}: {
  answers: AnswerState;
  current: number;
  onGo: (q: number) => void;
}) {
  return (
    <nav aria-label="Exam progress" className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
      <div className="mb-3 flex items-center justify-between">
        <p className="font-display text-[13px] font-black tracking-wider text-[#0a2f52]">
          YOUR EXPEDITION ROUTE
        </p>
        <div className="flex items-center gap-3 text-[11px] font-bold text-slate-500">
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Done
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Started
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" /> To do
          </span>
        </div>
      </div>
      {/* desktop route */}
      <div className="hidden items-stretch gap-1 sm:flex">
        {EXAM_QUESTIONS.map((q, i) => {
          const sA = subpartStatus(q.subparts[0], answers[q.subparts[0].id]);
          const sB = subpartStatus(q.subparts[1], answers[q.subparts[1].id]);
          const done = sA === "answered" && sB === "answered";
          const started = sA !== "unanswered" || sB !== "unanswered";
          const isCurrent = current === q.id;
          return (
            <div key={q.id} className="flex flex-1 items-center">
              <button
                type="button"
                onClick={() => onGo(q.id)}
                className={`relative flex flex-1 flex-col items-center gap-1.5 rounded-2xl border-2 px-1 py-2.5 transition ${
                  isCurrent
                    ? "border-cyan-500 bg-cyan-50"
                    : done
                      ? "border-emerald-200 bg-emerald-50/60 hover:border-emerald-300"
                      : "border-slate-200 bg-white hover:border-cyan-200"
                }`}
              >
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full font-display text-[15px] font-black ${
                    done
                      ? "bg-emerald-500 text-white"
                      : started
                        ? "bg-amber-400 text-[#0a2f52]"
                        : isCurrent
                          ? "bg-cyan-500 text-white"
                          : "bg-slate-200 text-slate-500"
                  }`}
                >
                  {done ? <Check className="h-4 w-4" strokeWidth={3} /> : q.id}
                </span>
                <span className="text-[11px] font-black tracking-wide text-slate-600">
                  Q{q.id}
                </span>
                <span className="flex gap-1">
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-md text-[10px] font-black ${
                      sA === "answered"
                        ? "bg-emerald-500 text-white"
                        : sA === "partial"
                          ? "bg-amber-400 text-[#0a2f52]"
                          : "bg-slate-200 text-slate-400"
                    }`}
                    title={`Part A: ${sA}`}
                  >
                    A
                  </span>
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-md text-[10px] font-black ${
                      sB === "answered"
                        ? "bg-emerald-500 text-white"
                        : sB === "partial"
                          ? "bg-amber-400 text-[#0a2f52]"
                          : "bg-slate-200 text-slate-400"
                    }`}
                    title={`Part B: ${sB}`}
                  >
                    B
                  </span>
                </span>
              </button>
              {i < EXAM_QUESTIONS.length - 1 && (
                <span className="dashed-route mx-0.5 w-3 shrink-0" aria-hidden />
              )}
            </div>
          );
        })}
      </div>
      {/* mobile dots */}
      <div className="flex items-center justify-between gap-1 sm:hidden">
        {EXAM_QUESTIONS.map((q) => {
          const sA = subpartStatus(q.subparts[0], answers[q.subparts[0].id]);
          const sB = subpartStatus(q.subparts[1], answers[q.subparts[1].id]);
          const done = sA === "answered" && sB === "answered";
          const started = sA !== "unanswered" || sB !== "unanswered";
          const isCurrent = current === q.id;
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => onGo(q.id)}
              aria-label={`Go to Question ${q.id}`}
              className={`flex h-10 flex-1 flex-col items-center justify-center rounded-xl border-2 font-display text-[14px] font-black ${
                isCurrent
                  ? "border-cyan-500 bg-cyan-500 text-white"
                  : done
                    ? "border-emerald-500 bg-emerald-500 text-white"
                    : started
                      ? "border-amber-400 bg-amber-100 text-amber-800"
                      : "border-slate-200 bg-slate-50 text-slate-400"
              }`}
            >
              {q.id}
              <span className="flex gap-0.5">
                <Minus className={`h-2 w-2 ${sA === "unanswered" ? "opacity-30" : ""}`} strokeWidth={4} />
                <Minus className={`h-2 w-2 ${sB === "unanswered" ? "opacity-30" : ""}`} strokeWidth={4} />
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export function ContactFooter({ onTeacher }: { onTeacher: () => void }) {
  return (
    <footer className="mt-8 border-t border-slate-200 bg-white no-print">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-2 px-4 py-5 text-center sm:flex-row sm:justify-between sm:text-left">
        <div>
          <p className="text-[14px] font-bold text-[#0a2f52]">Engineer Somer Shaheen</p>
          <p className="text-[13px] text-slate-500">
            Phone:{" "}
            <a href="tel:0930215022" className="font-bold text-cyan-700 underline-offset-2 hover:underline">
              0930215022
            </a>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="https://wa.me/963930215022"
            target="_blank"
            rel="noreferrer"
            title="Chat on WhatsApp"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#25d366] shadow-sm transition hover:scale-105"
          >
            {/* genuine WhatsApp SVG icon */}
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-white" aria-hidden="true">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.536h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
            </svg>
          </a>
          <button
            type="button"
            onClick={onTeacher}
            className="rounded-xl border border-slate-200 px-3 py-2 text-[13px] font-bold text-slate-500 hover:bg-slate-50 sm:hidden"
          >
            Teacher Area
          </button>
        </div>
      </div>
    </footer>
  );
}
