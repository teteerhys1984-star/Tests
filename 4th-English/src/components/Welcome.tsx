import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Camera,
  Compass,
  Home,
  Landmark,
  Map as MapIcon,
  Monitor,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { CompassRose } from "./maps";

const STOPS = [
  { n: 1, icon: Camera, color: "bg-cyan-500" },
  { n: 2, icon: MapIcon, color: "bg-emerald-500" },
  { n: 3, icon: BookOpen, color: "bg-orange-500" },
  { n: 4, icon: Monitor, color: "bg-[#0a2f52]" },
  { n: 5, icon: Compass, color: "bg-cyan-600" },
  { n: 6, icon: Home, color: "bg-emerald-600" },
  { n: 7, icon: Landmark, color: "bg-orange-600" },
];

export function Welcome({
  savedName,
  hasProgress,
  onStart,
}: {
  savedName: string;
  hasProgress: boolean;
  onStart: (name: string) => void;
}) {
  const [name, setName] = useState(savedName);
  const [error, setError] = useState("");

  return (
    <div className="map-grid-bg map-contour-bg min-h-[calc(100vh-64px)]">
      <div className="mx-auto max-w-5xl px-3 py-6 sm:px-5 sm:py-10">
        <div className="grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
          {/* hero */}
          <div className="animate-slide-up overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="relative bg-[#0a2f52] px-5 pb-6 pt-6 sm:px-8 sm:pt-8">
              {/* deco */}
              <div
                className="pointer-events-none absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 2px 2px, #7dd3fc 1.2px, transparent 0)",
                  backgroundSize: "26px 26px",
                }}
              />
              <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-cyan-500/20 blur-2xl" />
              <div className="absolute -bottom-10 -left-6 h-36 w-36 rounded-full bg-emerald-400/15 blur-2xl" />
              <div className="relative flex items-start gap-4">
                <div className="animate-floaty hidden shrink-0 sm:block">
                  <CompassRose className="h-20 w-20 drop-shadow-lg" />
                </div>
                <div className="min-w-0">
                  <p className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-cyan-500/20 px-3 py-1 text-[11px] font-black tracking-[0.14em] text-cyan-200 ring-1 ring-cyan-400/40">
                    <Sparkles className="h-3.5 w-3.5" /> GRADE 4 · LESSONS 5–10
                  </p>
                  <h1 className="font-display text-[30px] font-black leading-[1.05] tracking-tight text-white sm:text-[42px]">
                    English Exam
                    <span className="text-cyan-300"> – Grade 4</span>
                  </h1>
                  <p className="mt-2 max-w-md text-[14px] leading-relaxed text-slate-200 sm:text-[15px]">
                    Seven expedition stops. Fourteen challenges. One exciting reading island.
                    Follow the route, solve every task, and finish like an explorer.
                  </p>
                </div>
              </div>
              <div className="relative mt-5 grid grid-cols-3 gap-2 sm:gap-3">
                {[
                  { k: "7", v: "Questions" },
                  { k: "14", v: "Tasks (A + B)" },
                  { k: "100", v: "Total marks" },
                ].map((s) => (
                  <div
                    key={s.v}
                    className="rounded-2xl bg-white/10 px-3 py-2.5 text-center ring-1 ring-white/20 backdrop-blur"
                  >
                    <p className="font-display text-[22px] font-black leading-none text-white sm:text-[26px]">
                      {s.k}
                    </p>
                    <p className="mt-1 text-[11px] font-bold tracking-wider text-cyan-100">{s.v}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="px-5 py-5 sm:px-8 sm:py-6">
              <label htmlFor="studentName" className="mb-2 flex items-center gap-2 text-[14px] font-bold text-slate-700">
                <User className="h-4 w-4 text-cyan-600" /> Student Name
                <span className="rounded-md bg-red-50 px-1.5 py-0.5 text-[11px] font-black text-red-500 ring-1 ring-red-100">
                  REQUIRED
                </span>
              </label>
              <input
                id="studentName"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError("");
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    const v = name.trim();
                    if (!v) setError("Please write your name to start the exam.");
                    else onStart(v);
                  }
                }}
                placeholder="Write your full name here…"
                autoComplete="off"
                className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-4 py-3.5 text-[17px] font-semibold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400 focus:border-cyan-500 focus:bg-white"
              />
              {error && (
                <p className="animate-pop-in mt-2 rounded-xl bg-red-50 px-3 py-2 text-[13px] font-bold text-red-600 ring-1 ring-red-100">
                  {error}
                </p>
              )}
              {hasProgress && !error && (
                <p className="mt-2 rounded-xl bg-emerald-50 px-3 py-2 text-[13px] font-semibold text-emerald-700 ring-1 ring-emerald-100">
                  Your saved answers were found on this device. Starting will continue where you stopped.
                </p>
              )}
              <button
                type="button"
                onClick={() => {
                  const v = name.trim();
                  if (!v) {
                    setError("Please write your name to start the exam.");
                    return;
                  }
                  onStart(v);
                }}
                className="group mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0a2f52] px-6 py-4 font-display text-[17px] font-black text-white shadow-[0_4px_0_0_#061a30] transition hover:bg-[#0f3d68] active:translate-y-[2px] active:shadow-none"
              >
                Start the Expedition
                <ArrowRight className="h-5 w-5 text-cyan-300 transition group-hover:translate-x-1" />
              </button>
              <div className="mt-3 flex items-center justify-center gap-1.5 text-[12px] font-semibold text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5" />
                Your answers save automatically on this device.
              </div>
            </div>
          </div>

          {/* route + rules */}
          <div className="flex flex-col gap-5">
            <div className="animate-slide-up stagger-1 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="mb-3 font-display text-[14px] font-black tracking-wider text-[#0a2f52]">
                EXPEDITION ROUTE
              </p>
              <ol className="relative space-y-0">
                {STOPS.map((s, i) => (
                  <li key={s.n} className="relative flex items-center gap-3 py-1.5">
                    {i < STOPS.length - 1 && (
                      <span className="absolute left-[17px] top-[38px] h-[14px] w-[2px] bg-slate-200" aria-hidden />
                    )}
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${s.color} text-white shadow-sm`}>
                      <s.icon className="h-4.5 w-4.5" />
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="font-display text-[14px] font-black text-slate-800">
                        Question {s.n}
                      </span>
                      <span className="text-[13px] font-medium text-slate-400">· Parts A + B</span>
                    </span>
                    <span className="ml-auto flex gap-1">
                      <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-black text-slate-500">A</span>
                      <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-black text-slate-500">B</span>
                    </span>
                  </li>
                ))}
              </ol>
              <p className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-[12px] font-medium leading-relaxed text-slate-500">
                Each question has two separate parts. Every part has its own answers and its own marks.
              </p>
            </div>

            <div className="animate-slide-up stagger-2 rounded-3xl border border-slate-200 bg-[#0a2f52] p-5 text-white shadow-sm">
              <p className="mb-3 font-display text-[14px] font-black tracking-wider text-cyan-200">
                EXPLORER RULES
              </p>
              <ul className="space-y-2.5 text-[13.5px] font-medium leading-relaxed text-slate-100">
                <li className="flex gap-2">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-cyan-500 text-[11px] font-black">1</span>
                  Answer all 14 tasks. You can move between questions freely.
                </li>
                <li className="flex gap-2">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-cyan-500 text-[11px] font-black">2</span>
                  Work at your own speed. Check every answer before you finish.
                </li>
                <li className="flex gap-2">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-cyan-500 text-[11px] font-black">3</span>
                  For A, B, C, D questions, tap the correct letter.
                </li>
                <li className="flex gap-2">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-cyan-500 text-[11px] font-black">4</span>
                  Press <span className="rounded-md bg-white px-1.5 py-0.5 font-black text-[#0a2f52]">Submit Exam</span> once when you finish.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
