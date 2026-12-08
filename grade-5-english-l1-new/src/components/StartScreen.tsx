import { useState } from "react";
import startScene from "../assets/start-scene.webp";
import { BRANCH_COUNT, EXAM, MARKS_PER_BRANCH } from "../data/exam";
import {
  BookDoodle,
  FlowerDoodle,
  PencilDoodle,
  SoundIcon,
  SparkleDoodle,
  StarDoodle,
} from "./Doodles";

interface Props {
  savedName: string;
  hasSavedAttempt: boolean;
  soundOn: boolean;
  onToggleSound: () => void;
  onStart: (name: string) => void;
  onResume: () => void;
}

export function StartScreen({
  savedName,
  hasSavedAttempt,
  soundOn,
  onToggleSound,
  onStart,
  onResume,
}: Props) {
  const [name, setName] = useState(hasSavedAttempt ? savedName : "");
  const ready = name.trim().length >= 2;

  return (
    <div className="relative z-10 flex min-h-[calc(100vh-130px)] w-full items-center">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-8 px-4 py-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12 lg:py-14">
        {/* ── left: the form ── */}
        <div className="order-2 lg:order-1">
          <div className="mb-5 flex items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-lilac px-3.5 py-1.5 text-[13px] font-bold text-purple-deep">
              <SparkleDoodle className="h-3.5 w-3.5" />
              الصف الخامس
            </span>
            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={soundOn}
              className="grid h-10 w-10 place-items-center rounded-2xl border border-line bg-card text-ink-soft transition hover:text-purple-deep"
              title={soundOn ? "إيقاف الصوت" : "تشغيل الصوت"}
            >
              <SoundIcon on={soundOn} className="h-5 w-5" />
            </button>
          </div>

          <h1
            dir="ltr"
            className="font-display text-[34px] leading-[1.08] font-semibold text-ink text-right sm:text-[46px] lg:text-[54px]"
          >
            Grade 5
            <span className="block text-pink-deep">– English Examination</span>
          </h1>

          <p className="mt-4 max-w-md text-[16px] leading-7 text-ink-soft sm:text-[17px]">
            اختبار تفاعلي في اللغة الإنكليزية. ثمانية أسئلة فقط، بلا مؤقت ودون ضغط وقت —
            حلّيها بهدوء وعندك كل الوقت الذي تحتاجينه.
          </p>

          <div className="paper-card relative mt-8 rounded-[28px] p-5 sm:p-7">
            <span className="tape" aria-hidden="true" />
            <label
              htmlFor="student-name"
              className="mb-2 block text-[15px] font-bold text-ink"
            >
              اسم الطالبة
            </label>
            <input
              id="student-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && ready) onStart(name.trim());
              }}
              placeholder="اكتبي اسمك هنا"
              autoComplete="off"
              className="h-14 w-full rounded-2xl border-2 border-line bg-paper px-4 text-[17px] font-semibold text-ink placeholder:font-normal placeholder:text-ink-soft/70 focus:border-purple focus:bg-card focus:outline-none"
            />
            <button
              type="button"
              disabled={!ready}
              onClick={() => onStart(name.trim())}
              className="mt-4 h-14 w-full rounded-2xl bg-pink px-6 font-display text-[19px] font-semibold text-white shadow-[0_10px_20px_-14px_rgba(212,127,168,0.9)] transition hover:bg-pink-deep disabled:cursor-not-allowed disabled:bg-line disabled:text-ink-soft disabled:shadow-none"
            >
              ابدأ الاختبار
            </button>

            {hasSavedAttempt && (
              <button
                type="button"
                onClick={onResume}
                className="mt-3 h-12 w-full rounded-2xl border border-purple/50 bg-lilac px-6 font-display text-[16px] font-medium text-purple-deep transition hover:bg-purple/25"
              >
                متابعة المحاولة المحفوظة
              </button>
            )}

            <p className="mt-4 text-center text-[13px] leading-6 text-ink-soft">
              لا يُطلب سوى اسمك — اسمك أنتِ فقط، ولا شيء غيره.
            </p>
          </div>
        </div>

        {/* ── right: illustration ── */}
        <div className="order-1 lg:order-2">
          <div className="relative mx-auto max-w-[540px]">
            <div className="absolute -left-4 -top-6 z-10 text-butter">
              <StarDoodle className="floaty h-12 w-12" />
            </div>
            <div className="absolute -right-3 top-16 z-10 text-pink">
              <FlowerDoodle className="floaty h-11 w-11" />
            </div>
            <div className="absolute -bottom-5 left-10 z-10">
              <PencilDoodle className="floaty h-6 w-16" />
            </div>

            <div className="relative overflow-hidden rounded-[36px] border border-line bg-lilac">
              <img
                src={startScene}
                alt=""
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = "none";
                }}
                className="h-[260px] w-full object-cover object-center sm:h-[340px] lg:h-[440px]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-paper/70 via-transparent to-transparent" />
              <div className="absolute bottom-4 start-4 flex items-center gap-2 rounded-2xl bg-card/90 px-3.5 py-2.5 backdrop-blur">
                <BookDoodle className="h-5 w-6 text-purple" />
                <span className="ltr font-display text-[14px] font-medium text-ink">
                  {EXAM.length} questions · {BRANCH_COUNT * MARKS_PER_BRANCH} marks
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
