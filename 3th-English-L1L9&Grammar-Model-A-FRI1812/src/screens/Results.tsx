import { useMemo } from "react";
import { Scatter, SoundOff, SoundOn } from "../components/Deco";
import Footer from "../components/Footer";
import ResultsView from "../components/ResultsView";
import { TITLE } from "../data/exam";
import { downloadReport } from "../lib/report";
import { summarise, type Answers } from "../lib/scoring";

interface Props {
  name: string;
  answers: Answers;
  muted: boolean;
  onToggleMute: () => void;
  onRestart: () => void;
}

export default function Results({ name, answers, muted, onToggleMute, onRestart }: Props) {
  const summary = useMemo(() => summarise(answers), [answers]);
  return (
    <div className="relative flex min-h-screen flex-col">
      <Scatter />
      <header className="no-print relative z-20 border-b-2 border-lilac bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <h1 className="text-xl font-black text-ink sm:text-2xl">{TITLE} · Results</h1>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => downloadReport(name, summary)}
              className="min-h-12 rounded-full bg-teal px-5 text-base font-extrabold text-white shadow hover:brightness-110 active:scale-95"
            >
              Download Report (.txt)
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-12 rounded-full bg-violet px-5 text-base font-extrabold text-white shadow hover:bg-violet-deep active:scale-95"
            >
              Print Results
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              aria-pressed={muted}
              aria-label={muted ? "Turn sound on" : "Turn sound off"}
              className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-lilac bg-white text-violet-deep hover:bg-lilac"
            >
              {muted ? <SoundOff className="h-6 w-6" /> : <SoundOn className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-5xl flex-1 px-4 pt-6">
        <ResultsView name={name} summary={summary} />
        <div className="no-print mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => downloadReport(name, summary)}
            className="min-h-14 rounded-full bg-teal px-8 text-lg font-extrabold text-white shadow hover:brightness-110 active:scale-95"
          >
            Download Report (.txt)
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="min-h-14 rounded-full bg-rose px-8 text-lg font-extrabold text-white shadow hover:bg-rose-deep active:scale-95"
          >
            Start a New Exam
          </button>
        </div>
      </main>
      <Footer />
    </div>
  );
}
