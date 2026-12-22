import { useState } from "react";
import type { Problem } from "../data/problems";
import { T } from "./Maths";
import { Card, SectionTitle } from "./ui";
import { FIGURES } from "./Figures";
import { Statement } from "./ProblemView";

export const hashPw = (str: string) => {
  let x = 5381;
  for (const c of str) x = ((x << 5) + x + c.charCodeAt(0)) >>> 0;
  return x;
};
const PW_HASH = 57382182;

export function Gate({ onUnlock }: { onUnlock: () => void }) {
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState(false);
  const [shake, setShake] = useState(0);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (hashPw(pw.trim()) === PW_HASH) {
      onUnlock();
    } else {
      setErr(true);
      setShake((s) => s + 1);
    }
  };

  return (
    <div className="max-w-md mx-auto py-8 anim-fade">
      <Card className="p-7 sm:p-9 text-center relative overflow-hidden" tone="white">
        <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-[#efecf5]" />
        <div className="absolute -bottom-20 -left-16 w-52 h-52 rounded-full bg-mist" />
        <div className="relative">
          <div className="mx-auto w-20 h-20 rounded-3xl grid place-items-center text-4xl text-white shadow-lg anim-float" style={{ background: "linear-gradient(145deg,#8a7ba8,#5f4f86)" }}>
            🔒
          </div>
          <h2 className="text-2xl font-bold mt-5">منطقة المعلم</h2>
          <p className="text-ink/65 mt-1 text-sm leading-relaxed">الحلول التفصيلية، مفاتيح التحديات وملاحظات التدريس محمية بكلمة سر.</p>
          <form onSubmit={submit} className="mt-6 space-y-3">
            <div key={shake} className={`relative ${err ? "anim-shake" : ""}`}>
              <input
                dir="ltr"
                type={show ? "text" : "password"}
                value={pw}
                onChange={(e) => {
                  setPw(e.target.value);
                  setErr(false);
                }}
                placeholder="كلمة السر"
                autoComplete="off"
                className={`w-full text-center tracking-widest rounded-2xl border px-4 py-3 pe-12 bg-white outline-none focus:ring-4 transition ${
                  err ? "border-[#c9825b] ring-[#c9825b]/20 focus:ring-[#c9825b]/20" : "border-[#d9e3dc] focus:border-teal focus:ring-teal/15"
                }`}
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                className="absolute top-1/2 -translate-y-1/2 end-3 text-lg opacity-60 hover:opacity-100 cursor-pointer"
                aria-label="إظهار/إخفاء"
              >
                {show ? "🙈" : "👁️"}
              </button>
            </div>
            {err && <div className="text-sm text-[#b4562f]">كلمة السر غير صحيحة، حاول مرة أخرى.</div>}
            <button type="submit" className="w-full py-3 rounded-2xl text-white font-semibold shadow-lg hover:brightness-110 transition cursor-pointer" style={{ background: "linear-gradient(135deg,#8a7ba8,#5f4f86)" }}>
              دخول
            </button>
          </form>
        </div>
      </Card>
    </div>
  );
}

export default function TeacherView({ p, onLock, onStudent }: { p: Problem; onLock: () => void; onStudent: () => void }) {
  const [shown, setShown] = useState(1);
  const [showCh, setShowCh] = useState(false);
  const Fig = FIGURES[p.id];
  const total = p.steps.length;
  const done = shown >= total;

  return (
    <div className="space-y-7 anim-fade">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-[#efecf5] border border-[#d9d3e6] px-5 py-3">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🔓</span>
          <div>
            <div className="font-bold text-[#4d3f73]">منطقة المعلم — الحل التفصيلي</div>
            <div className="text-xs text-ink/55">المسألة {p.id}: {p.title}</div>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={onStudent} className="px-4 py-1.5 rounded-full bg-white border border-[#d9d3e6] text-sm hover:bg-[#f7f5fb] cursor-pointer">
            عرض المسألة
          </button>
          <button onClick={onLock} className="px-4 py-1.5 rounded-full bg-[#5f4f86] text-white text-sm hover:bg-[#4d3f73] cursor-pointer">
            🔒 قفل
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1.15fr_1fr] gap-6 items-start">
        <Card className="p-5 sm:p-6">
          <SectionTitle icon="📝">نص المسألة</SectionTitle>
          <Statement p={p} compact />
        </Card>
        <div className="lg:sticky lg:top-36">
          <Fig solved />
          <div className="text-center text-xs text-ink/50 mt-2">الرسم بعد الحل — تظهر فيه القيم المحسوبة</div>
        </div>
      </div>

      <Card className="p-5 sm:p-7" tone="white">
        <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
          <SectionTitle icon="🧩" sub={`الخطوة ${Math.min(shown, total)} من ${total}`}>
            الحل خطوة بخطوة
          </SectionTitle>
          <div className="flex gap-2">
            <button
              onClick={() => setShown((s) => Math.max(1, s - 1))}
              disabled={shown <= 1}
              className="px-3.5 py-1.5 rounded-full bg-white border border-[#d9e3dc] text-sm disabled:opacity-40 hover:bg-mist cursor-pointer disabled:cursor-default"
            >
              إخفاء خطوة
            </button>
            <button
              onClick={() => setShown(total)}
              disabled={done}
              className="px-3.5 py-1.5 rounded-full bg-[#f8f1e4] border border-[#eadfc9] text-sm disabled:opacity-40 hover:bg-[#f2e6cf] cursor-pointer disabled:cursor-default"
            >
              اكشف الكل
            </button>
          </div>
        </div>
        <ol className="relative space-y-4">
          <span className="absolute top-2 bottom-2 start-[17px] w-0.5 bg-gradient-to-b from-teal/40 to-transparent" aria-hidden />
          {p.steps.slice(0, shown).map((st, i) => (
            <li key={i} className="relative flex gap-4 items-start anim-fade">
              <span className="w-9 h-9 shrink-0 z-10 rounded-full bg-teal text-white font-bold grid place-items-center shadow">{i + 1}</span>
              <div className="flex-1 rounded-2xl bg-[#f3f7f4] border border-[#dde8e1] px-4 py-3">
                {st.t && (
                  <div className="font-bold text-tealdeep mb-1">
                    <T>{st.t}</T>
                  </div>
                )}
                <div className="leading-loose">
                  <T>{st.b}</T>
                </div>
              </div>
            </li>
          ))}
        </ol>
        {!done && (
          <div className="mt-5 text-center">
            <button
              onClick={() => setShown((s) => s + 1)}
              className="px-7 py-3 rounded-2xl bg-teal text-white font-semibold shadow-lg hover:bg-tealdeep transition cursor-pointer"
            >
              الخطوة التالية ↓
            </button>
          </div>
        )}
      </Card>

      {done && (
        <Card tone="mist" className="p-5 sm:p-7 anim-fade">
          <SectionTitle icon="✅" sub="ملخص الإجابات النهائية">
            النتائج
          </SectionTitle>
          <div className="grid sm:grid-cols-2 gap-3">
            {p.answers.map((a, i) => (
              <div key={i} className="rounded-2xl bg-white border border-[#cfe0d6] px-4 py-3 flex gap-3 items-center">
                <span className="w-7 h-7 rounded-full bg-[#dcefe3] text-[#25664a] grid place-items-center text-sm font-bold shrink-0">{i + 1}</span>
                <T>{a}</T>
              </div>
            ))}
          </div>
        </Card>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        <Card tone="plum" className="p-5">
          <div className="flex items-center justify-between mb-2">
            <div className="font-bold">🚀 مفتاح التحدي الإضافي</div>
            <button onClick={() => setShowCh((s) => !s)} className="text-sm px-3 py-1 rounded-full bg-white border border-[#d9d3e6] cursor-pointer hover:bg-[#f7f5fb]">
              {showCh ? "إخفاء" : "إظهار"}
            </button>
          </div>
          <div className="text-sm text-ink/70 mb-2 leading-loose">
            <T>{p.challenge.q}</T>
          </div>
          {showCh && (
            <div className="rounded-2xl bg-white border border-[#d9d3e6] p-3 anim-fade leading-loose">
              <T>{p.challenge.a}</T>
            </div>
          )}
        </Card>
        <Card tone="sand" className="p-5">
          <div className="font-bold mb-2">🎓 ملاحظة للمعلم</div>
          <div className="leading-loose text-[15px]">
            <T>{p.tip}</T>
          </div>
        </Card>
      </div>
    </div>
  );
}
