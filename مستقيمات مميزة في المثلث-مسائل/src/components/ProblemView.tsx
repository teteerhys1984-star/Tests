import type { ReactNode } from "react";
import type { Problem } from "../data/problems";
import { T, M } from "./Maths";
import { Card, SectionTitle } from "./ui";
import { FIGURES } from "./Figures";
import { W1, W2, W3, W4, W5 } from "./Widgets1";
import { W6, W7, W8, W9, W10 } from "./Widgets2";

const WIDGETS: Record<number, () => ReactNode> = { 1: W1, 2: W2, 3: W3, 4: W4, 5: W5, 6: W6, 7: W7, 8: W8, 9: W9, 10: W10 };
export const LETTERS = ["أ", "ب", "ج", "د", "هـ", "و", "ز"];

export function Statement({ p, compact = false }: { p: Problem; compact?: boolean }) {
  return (
    <div className="space-y-4">
      <div className="leading-loose text-[17px]">
        <T>{p.intro}</T>
      </div>
      {p.bullets && (
        <ul className="space-y-1.5">
          {p.bullets.map((b, i) => (
            <li key={i} className="flex gap-2.5 items-start rounded-xl bg-[#f8f1e4]/70 border border-[#eadfc9] px-3.5 py-2">
              <span className="mt-2.5 w-2 h-2 rounded-full bg-clay shrink-0" />
              <T>{b}</T>
            </li>
          ))}
        </ul>
      )}
      {p.givens.length > 0 && (
        <div className="flex flex-wrap items-center gap-2.5">
          {p.givens.map((g, i) => (
            <span key={i} className="px-4 py-1.5 rounded-2xl bg-white border border-[#d9e3dc] shadow-sm text-lg">
              <M tex={g} />
            </span>
          ))}
        </div>
      )}
      <div>
        <div className="text-sm font-bold text-tealdeep mb-2">المطلوب:</div>
        <ol className="space-y-2">
          {p.questions.map((q, i) => (
            <li key={i} className="flex gap-3 items-start">
              <span className="w-8 h-8 shrink-0 rounded-xl bg-mist border border-[#cfe0d6] text-tealdeep font-bold grid place-items-center text-sm mt-0.5">
                {LETTERS[i]}
              </span>
              <span className={compact ? "text-[15px]" : "text-[16.5px]"}>
                <T>{q}</T>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export default function ProblemView({
  p,
  onTeacher,
  onPrev,
  onNext,
}: {
  p: Problem;
  onTeacher: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}) {
  const Fig = FIGURES[p.id];
  const Widget = WIDGETS[p.id];
  return (
    <div className="space-y-8 anim-fade">
      <div className="flex flex-wrap items-center gap-4">
        <div className="w-16 h-16 rounded-3xl grid place-items-center text-3xl text-white shadow-lg" style={{ background: "linear-gradient(145deg,#3f7d74,#84a98c)" }}>
          {p.emoji}
        </div>
        <div className="flex-1 min-w-[220px]">
          <div className="text-sm text-ink/55">المسألة {p.id} من 10</div>
          <h2 className="text-2xl sm:text-3xl font-bold text-ink leading-tight">{p.title}</h2>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {p.topics.map((t) => (
              <span key={t} className="px-2.5 py-0.5 rounded-full bg-white border border-[#d9e3dc] text-xs text-ink/70">
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1.15fr_1fr] gap-6 items-start">
        <Card className="p-5 sm:p-7">
          <SectionTitle icon="📝" sub="اقرأ بتمعّن ثم حاول الحل على ورقتك قبل أن تستكشف">
            نص المسألة
          </SectionTitle>
          <Statement p={p} />
        </Card>
        <div className="lg:sticky lg:top-36">
          <Fig />
        </div>
      </div>

      <Card className="p-5 sm:p-7" tone="mist">
        <SectionTitle icon="🔬" sub={p.lab}>
          المختبر التفاعلي
        </SectionTitle>
        <Widget />
      </Card>

      <div>
        <SectionTitle icon="✨" sub="أفكار تتجاوز الكتاب لتفهم أعمق">
          إثراء وتعمّق
        </SectionTitle>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {p.concepts.map((c) => (
            <Card key={c.title} tone={c.color} className="p-5">
              <div className="font-bold mb-1.5 text-tealdeep">{c.title}</div>
              <div className="text-[15px] leading-relaxed">
                <T>{c.body}</T>
              </div>
            </Card>
          ))}
        </div>
        <div className="grid md:grid-cols-2 gap-4 mt-4">
          <Card tone="sand" className="p-5">
            <div className="font-bold mb-1.5">💡 هل تعلم؟</div>
            <div className="text-[15px] leading-relaxed">
              <T>{p.didYouKnow}</T>
            </div>
          </Card>
          <Card tone="clay" className="p-5">
            <div className="font-bold mb-1.5">⚠️ فخّ شائع</div>
            <div className="text-[15px] leading-relaxed">
              <T>{p.pitfall}</T>
            </div>
          </Card>
        </div>
        <Card tone="plum" className="p-5 sm:p-6 mt-4">
          <div className="flex items-center justify-between flex-wrap gap-3 mb-2">
            <div className="font-bold text-lg">🚀 تحدٍّ إضافي</div>
            <button
              onClick={onTeacher}
              className="text-sm px-4 py-1.5 rounded-full bg-white border border-[#d9d3e6] text-[#5f4f86] hover:bg-[#f7f5fb] transition cursor-pointer"
            >
              🔒 الحل في منطقة المعلم
            </button>
          </div>
          <div className="leading-loose">
            <T>{p.challenge.q}</T>
          </div>
        </Card>
      </div>

      <div className="flex items-center justify-between gap-3 pt-2">
        <button
          disabled={!onPrev}
          onClick={onPrev}
          className="px-5 py-2.5 rounded-2xl bg-white border border-[#d9e3dc] font-medium disabled:opacity-40 hover:bg-mist transition cursor-pointer disabled:cursor-default"
        >
          → المسألة السابقة
        </button>
        <button
          onClick={onTeacher}
          className="hidden sm:block px-5 py-2.5 rounded-2xl bg-[#efecf5] border border-[#d9d3e6] text-[#5f4f86] font-medium hover:bg-[#e7e2f1] transition cursor-pointer"
        >
          🔒 حلّ هذه المسألة
        </button>
        <button
          disabled={!onNext}
          onClick={onNext}
          className="px-5 py-2.5 rounded-2xl bg-teal text-white font-medium disabled:opacity-40 hover:bg-tealdeep transition cursor-pointer disabled:cursor-default shadow"
        >
          المسألة التالية ←
        </button>
      </div>
    </div>
  );
}
