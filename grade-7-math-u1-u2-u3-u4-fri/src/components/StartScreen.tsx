import { useState } from "react";
import { M } from "./MathText";
import { Icons } from "./Icons";
import { ContactBar, SoundToggle } from "./ContactBar";
import { EXAM_TITLE, TEACHER_PASSWORD } from "../config";
import { QUESTIONS, TOTAL_MARKS } from "../data/questions";

interface StartScreenProps {
  savedName: string;
  hasSaved: boolean;
  savedSubmitted: boolean;
  savedProgress: number;
  totalParts: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onStart: (name: string) => void;
  onResume: () => void;
  onNewAttempt: () => void;
  onTeacher: () => void;
}

export function StartScreen({
  savedName,
  hasSaved,
  savedSubmitted,
  savedProgress,
  totalParts,
  soundEnabled,
  onToggleSound,
  onStart,
  onResume,
  onNewAttempt,
  onTeacher,
}: StartScreenProps) {
  const [name, setName] = useState(savedName);
  const trimmed = name.trim();

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F7FC]">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-4">
        <div className="flex items-center gap-2 text-[#7664A8]">
          <Icons.book size={22} />
          <span className="font-bold">رياضيات الصف السابع</span>
        </div>
        <SoundToggle enabled={soundEnabled} onToggle={onToggleSound} />
      </div>

      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center px-4 py-6">
        <div className="grid w-full items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <section className="space-y-6">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7664A8] to-[#9A88C2] text-white shadow-lg shadow-[#7664A8]/20">
              <Icons.shapes size={30} />
            </div>
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-wide text-[#7664A8]" dir="ltr">{EXAM_TITLE}</p>
              <h1 className="text-3xl font-extrabold leading-snug text-[#302D40] sm:text-4xl">
                رياضيات الصف السابع
              </h1>
              <p className="max-w-xl text-base leading-8 text-[#777286]">
                اختبار تفاعلي متكامل يجمع بين الأعداد والجبر والهندسة والتناظر، مع رسوم دقيقة وحلول مفصلة تظهر بعد التسليم.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
              {[
                { label: "سؤالًا رئيسيًا", value: String(QUESTIONS.length) },
                { label: "علامة", value: String(TOTAL_MARKS) },
                { label: "حفظ تلقائي", value: "✓" },
                { label: "دون مؤقت", value: "∞" },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl border border-[#E5E0EE] bg-white p-3 text-center shadow-sm">
                  <div className="text-lg font-bold text-[#7664A8]"><M tex={item.value} /></div>
                  <div className="mt-1 text-xs text-[#777286]">{item.label}</div>
                </div>
              ))}
            </div>
            <div className="rounded-2xl border border-[#E5E0EE] bg-[#F0ECF8] p-4 text-sm leading-7 text-[#5D5770]">
              اقرئي كل سؤال بعناية، ويمكنك التنقل بين الأسئلة والفروع والعودة إلى أي إجابة قبل التسليم. لا تظهر الإجابات أو العلامات قبل التسليم.
            </div>
          </section>

          <section className="rounded-3xl border border-[#E5E0EE] bg-white p-6 shadow-xl shadow-[#7664A8]/5 sm:p-8">
            <div className="mb-6 space-y-2">
              <h2 className="text-xl font-bold text-[#302D40]">ابدئي الاختبار</h2>
              <p className="text-sm text-[#777286]">اكتبي اسمك فقط، ثم انتقلي إلى الأسئلة.</p>
            </div>

            {hasSaved && savedName && (
              <div className="mb-5 rounded-2xl border border-[#D8B66F]/40 bg-[#FBF7EE] p-4">
                <p className="text-sm font-semibold text-[#302D40]">{savedSubmitted ? "توجد نتيجة محفوظة باسم" : "توجد محاولة محفوظة باسم"} {savedName}</p>
                {!savedSubmitted && (
                  <p className="mt-1 text-xs text-[#777286]">
                    أجبتِ عن <M tex={String(savedProgress)} /> من أصل <M tex={String(totalParts)} /> فرعًا.
                  </p>
                )}
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={onResume}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#7664A8] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#675595]"
                  >
                    <Icons.play size={15} /> {savedSubmitted ? "عرض النتيجة" : "متابعة المحاولة"}
                  </button>
                  <button
                    type="button"
                    onClick={onNewAttempt}
                    className="rounded-xl border border-[#E5E0EE] bg-white px-4 py-2 text-sm text-[#777286] transition hover:border-[#B6A8D8]"
                  >
                    بدء محاولة جديدة
                  </button>
                </div>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (trimmed) onStart(trimmed);
              }}
              className="space-y-4"
            >
              <label className="block space-y-2">
                <span className="flex items-center gap-2 text-sm font-semibold text-[#302D40]">
                  <Icons.user size={16} /> اسم الطالبة
                </span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={60}
                  autoComplete="name"
                  placeholder="اكتبي اسمك هنا"
                  className="w-full rounded-xl border border-[#E5E0EE] bg-[#F8F7FC] px-4 py-3 text-[#302D40] outline-none transition placeholder:text-[#B0ABB9] focus:border-[#7664A8] focus:bg-white focus:ring-4 focus:ring-[#7664A8]/10"
                />
              </label>
              <button
                type="submit"
                disabled={!trimmed}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#7664A8] px-5 py-3.5 font-bold text-white shadow-lg shadow-[#7664A8]/20 transition hover:bg-[#675595] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Icons.play size={18} /> بدء الاختبار
              </button>
            </form>

            <div className="mt-6 border-t border-[#E5E0EE] pt-4 text-center">
              <button
                type="button"
                onClick={onTeacher}
                className="inline-flex items-center gap-2 text-sm text-[#777286] transition hover:text-[#7664A8]"
              >
                <Icons.lock size={15} /> منطقة المعلم
              </button>
            </div>
          </section>
        </div>
      </main>
      <ContactBar />
    </div>
  );
}

export function TeacherLogin({
  onSuccess,
  onBack,
}: {
  onSuccess: () => void;
  onBack: () => void;
}) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F7FC]">
      <div className="mx-auto w-full max-w-5xl px-4 py-4">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-sm text-[#777286] hover:text-[#7664A8]">
          <Icons.arrowRight size={16} /> العودة إلى البداية
        </button>
      </div>
      <main className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-10">
        <div className="w-full rounded-3xl border border-[#E5E0EE] bg-white p-7 shadow-xl shadow-[#7664A8]/5">
          <div className="mb-6 flex flex-col items-center gap-3 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F0ECF8] text-[#7664A8]">
              <Icons.lock size={26} />
            </span>
            <h1 className="text-xl font-bold text-[#302D40]">منطقة المعلم</h1>
            <p className="text-sm leading-6 text-[#777286]">أدخلي كلمة المرور للوصول إلى الأسئلة والحلول والتقارير.</p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (password === TEACHER_PASSWORD) {
                setError(false);
                onSuccess();
              } else {
                setError(true);
              }
            }}
            className="space-y-4"
          >
            <label className="block space-y-2">
              <span className="text-sm font-semibold text-[#302D40]">كلمة المرور</span>
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(false);
                }}
                dir="ltr"
                autoComplete="current-password"
                className="w-full rounded-xl border border-[#E5E0EE] bg-[#F8F7FC] px-4 py-3 text-left text-[#302D40] outline-none focus:border-[#7664A8] focus:bg-white focus:ring-4 focus:ring-[#7664A8]/10"
              />
            </label>
            {error && <p className="text-sm text-[#B0566C]">كلمة المرور غير صحيحة.</p>}
            <button type="submit" className="w-full rounded-xl bg-[#7664A8] px-5 py-3 font-bold text-white transition hover:bg-[#675595]">
              دخول
            </button>
          </form>
          <div className="mt-5 rounded-xl bg-[#F8F7FC] p-3 text-xs leading-6 text-[#777286]">
            تنبيه: كلمة المرور حاجز واجهة داخل تطبيق يعمل في المتصفح فقط، وليست حماية خادمية أو تشفيرًا للبيانات.
          </div>
        </div>
      </main>
      <ContactBar />
    </div>
  );
}