import {
  ArrowLeft,
  ArrowRight,
  BookOpenText,
  Camera,
  Compass,
  Home,
  Landmark,
  Map as MapIcon,
  Monitor,
  Send,
} from "lucide-react";
import { EXAM_QUESTIONS, READING_PASSAGE, type Subpart } from "../examData";
import type { AnswerState } from "../utils/storage";
import { ExpeditionProgress } from "./chrome";
import {
  ChooseFormControl,
  FillControl,
  FillDoubleControl,
  MapMCQControl,
  MatchingControl,
  MiniMCQControl,
  OrderingControl,
  ReadingMCQControl,
  TrueFalseControl,
  WordBankControl,
} from "./controls";
import { CompassRose } from "./maps";

const ICONS: Record<string, typeof MapIcon> = {
  camera: Camera,
  map: MapIcon,
  book: BookOpenText,
  monitor: Monitor,
  compass: Compass,
  home: Home,
  landmark: Landmark,
};

function SubpartCard({
  sub,
  answers,
  update,
  isReading,
}: {
  sub: Subpart;
  answers: AnswerState;
  update: (subId: string, itemId: string, v: any, field?: string) => void;
  isReading: boolean;
}) {
  const val = answers[sub.id] || {};
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div
        className={`flex items-center gap-3 px-4 py-3 sm:px-5 ${
          sub.part === "A" ? "bg-[#0a2f52]" : "bg-[#0d4a3a]"
        }`}
      >
        <span
          className={`flex h-9 w-9 items-center justify-center rounded-xl font-display text-[18px] font-black ${
            sub.part === "A" ? "bg-cyan-400 text-[#0a2f52]" : "bg-amber-300 text-[#0a2f52]"
          }`}
        >
          {sub.part}
        </span>
        <div>
          <p className="font-display text-[15px] font-black leading-tight text-white">
            Part {sub.part}
          </p>
          <p className={`text-[13px] font-medium ${sub.part === "A" ? "text-cyan-200" : "text-emerald-100"}`}>
            {sub.instruction}
          </p>
        </div>
      </div>
      <div className="p-3 sm:p-5">
        {sub.kind === "choose-form" && (
          <ChooseFormControl sub={sub} value={val} onChange={(i, l) => update(sub.id, i, l)} />
        )}
        {sub.kind === "wordbank" && (
          <WordBankControl sub={sub} value={val} onChange={(i, w) => update(sub.id, i, w)} />
        )}
        {sub.kind === "map-mcq" && (
          <MapMCQControl sub={sub} value={val} onChange={(i, l) => update(sub.id, i, l)} />
        )}
        {sub.kind === "ordering" && (
          <OrderingControl sub={sub} value={val} onChange={(i, w) => update(sub.id, i, w)} />
        )}
        {sub.kind === "matching" && (
          <MatchingControl sub={sub} value={val} onChange={(i, r) => update(sub.id, i, r)} />
        )}
        {sub.kind === "fill" && (
          <FillControl sub={sub} value={val} onChange={(i, t) => update(sub.id, i, t)} />
        )}
        {sub.kind === "fill-double" && (
          <FillDoubleControl
            sub={sub}
            value={val}
            onChange={(i, f, t) => update(sub.id, i, t, f)}
          />
        )}
        {sub.kind === "reading-mcq" && (
          <ReadingMCQControl sub={sub} value={val} onChange={(i, l) => update(sub.id, i, l)} />
        )}
        {sub.kind === "truefalse" && (
          <TrueFalseControl sub={sub} value={val} onChange={(i, b) => update(sub.id, i, b)} />
        )}
        {sub.kind === "mini-mcq" && (
          <MiniMCQControl sub={sub} value={val} onChange={(i, l) => update(sub.id, i, l)} />
        )}
        {isReading && sub.part === "A" && (
          <p className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-[12px] font-medium text-slate-500">
            Answer Part A first, then continue to Part B below. Both parts use the same passage.
          </p>
        )}
      </div>
    </section>
  );
}

export function ExamScreen({
  answers,
  current,
  onCurrent,
  update,
  onSubmit,
}: {
  answers: AnswerState;
  current: number;
  onCurrent: (q: number) => void;
  update: (subId: string, itemId: string, v: any, field?: string) => void;
  onSubmit: () => void;
}) {
  const q = EXAM_QUESTIONS.find((x) => x.id === current) || EXAM_QUESTIONS[0];
  const Icon = ICONS[q.icon] || Compass;
  const isReading = q.id === 5;

  return (
    <div className="map-grid-bg min-h-[calc(100vh-64px)] bg-[#f5f2ec]">
      <div className="mx-auto max-w-5xl space-y-4 px-3 py-4 sm:px-5 sm:py-6">
        <ExpeditionProgress answers={answers} current={current} onGo={onCurrent} />

        {/* question header */}
        <div className="animate-slide-up overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 bg-gradient-to-r from-[#0a2f52] to-[#145084] px-4 py-3.5 sm:px-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25">
              <Icon className="h-5.5 w-5.5 text-cyan-200" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-[20px] font-black tracking-tight text-white sm:text-[24px]">
                Question {q.id}
              </h2>
              <p className="text-[13px] font-semibold text-cyan-100">
                Two separate tasks · Part A and Part B · Answer both
              </p>
            </div>
            <span className="ml-auto hidden rounded-full bg-white/15 px-3 py-1.5 text-[12px] font-black tracking-wider text-white ring-1 ring-white/25 sm:block">
              STOP {q.id} / 7
            </span>
          </div>
        </div>

        {isReading && (
          <div className="animate-slide-up stagger-1 overflow-hidden rounded-2xl border-2 border-cyan-200 bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-cyan-100 bg-cyan-50 px-4 py-3 sm:px-5">
              <CompassRose className="h-10 w-10 shrink-0" />
              <div>
                <p className="font-display text-[16px] font-black text-[#0a2f52]">
                  Reading Island — Jenny's Town
                </p>
                <p className="text-[12.5px] font-medium text-slate-500">
                  Read carefully. Both Part A and Part B are about this passage.
                </p>
              </div>
            </div>
            <div className="px-4 py-4 sm:px-6 sm:py-5">
              <p className="mx-auto max-w-3xl text-[16.5px] leading-[1.85] text-slate-800 sm:text-[17.5px]">
                {READING_PASSAGE}
              </p>
              <div className="mx-auto mt-4 flex max-w-3xl flex-wrap gap-2">
                {["small town", "by the sea", "museum", "cinema", "market", "park", "library"].map(
                  (t) => (
                    <span
                      key={t}
                      className="rounded-full bg-slate-100 px-2.5 py-1 text-[11.5px] font-bold text-slate-500"
                    >
                      {t}
                    </span>
                  )
                )}
              </div>
            </div>
          </div>
        )}

        <div className="grid gap-4">
          {q.subparts.map((s, i) => (
            <div key={s.id} className={`animate-slide-up stagger-${i + 1}`}>
              <SubpartCard sub={s} answers={answers} update={update} isReading={isReading} />
            </div>
          ))}
        </div>

        {/* nav */}
        <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
          <button
            type="button"
            disabled={current <= 1}
            onClick={() => onCurrent(current - 1)}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-slate-200 px-4 py-3 font-display text-[15px] font-black text-slate-600 transition hover:border-cyan-300 hover:text-cyan-700 disabled:cursor-not-allowed disabled:opacity-35 sm:flex-none sm:px-6"
          >
            <ArrowLeft className="h-4.5 w-4.5" /> Back
          </button>
          <div className="hidden flex-1 items-center justify-center gap-1.5 sm:flex">
            {EXAM_QUESTIONS.map((x) => (
              <button
                key={x.id}
                type="button"
                onClick={() => onCurrent(x.id)}
                aria-label={`Go to Question ${x.id}`}
                className={`h-2.5 rounded-full transition ${
                  x.id === current ? "w-8 bg-cyan-500" : "w-2.5 bg-slate-200 hover:bg-slate-300"
                }`}
              />
            ))}
          </div>
          {current < 7 ? (
            <button
              type="button"
              onClick={() => onCurrent(current + 1)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0a2f52] px-4 py-3 font-display text-[15px] font-black text-white transition hover:bg-[#0f3d68] sm:flex-none sm:px-8"
            >
              Next <ArrowRight className="h-4.5 w-4.5 text-cyan-300" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onSubmit}
              className="flex flex-1 animate-pulse-ring items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 font-display text-[15px] font-black text-white transition hover:bg-emerald-500 sm:flex-none sm:px-8"
            >
              <Send className="h-4.5 w-4.5" /> Submit Exam
            </button>
          )}
        </div>

        {current !== 7 && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-center sm:p-4">
            <p className="mb-2 text-[13px] font-semibold text-emerald-800">
              Finished all 7 questions? Send your exam when every task is done.
            </p>
            <button
              type="button"
              onClick={onSubmit}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 font-display text-[15px] font-black text-white transition hover:bg-emerald-500"
            >
              <Send className="h-4 w-4" /> Submit Exam
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
