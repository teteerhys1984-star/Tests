import { useState } from "react";
import { Tabs, Card } from "./ui";
import { solutionTabs, teacherNotes } from "../content/solutions";

/** non-cryptographic hash (cyrb53) — keeps the passphrase out of the bundle as plain text.
 *  This is a convenience gate only (static site): not real security. */
function h53(str: string, seed = 0) {
  let h1 = 0xdeadbeef ^ seed;
  let h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}
const OK = 2348760460726227;
const KEY = "teacher-ok-v1";

export function TeacherArea() {
  const [ok, setOk] = useState(() => {
    try {
      return sessionStorage.getItem(KEY) === "1";
    } catch {
      return false;
    }
  });
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState(false);
  const [shake, setShake] = useState(0);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (h53(pw.trim()) === OK) {
      try {
        sessionStorage.setItem(KEY, "1");
      } catch {
        /* ignore */
      }
      setOk(true);
      setErr(false);
    } else {
      setErr(true);
      setShake((s) => s + 1);
    }
  };
  const logout = () => {
    try {
      sessionStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
    setOk(false);
    setPw("");
  };

  if (!ok)
    return (
      <div className="mx-auto max-w-md py-6">
        <Card className="text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-100 to-teal-100 text-4xl shadow-inner">🔐</div>
          <h2 className="text-2xl font-bold text-[#1a2440]">منطقة المعلم</h2>
          <p className="mt-1 text-slate-500">الحلول التفصيلية للمسائل العشر مع الرسوم وملاحظات التدريس. أدخل كلمة السر للمتابعة.</p>
          <form onSubmit={submit} className="mt-6 space-y-3" key={shake} style={err ? { animation: "fadeUp .3s ease" } : undefined}>
            <div className="relative">
              <input
                type={show ? "text" : "password"}
                value={pw}
                onChange={(e) => {
                  setPw(e.target.value);
                  setErr(false);
                }}
                dir="ltr"
                autoComplete="off"
                placeholder="كلمة السر"
                aria-label="كلمة السر"
                className="w-full rounded-2xl border-2 bg-white px-5 py-3 text-center text-lg tracking-widest outline-none transition-all focus:border-emerald-500 focus:shadow-[0_0_0_4px_rgba(16,185,129,.15)]"
                style={{ borderColor: err ? "#e0664a" : "#e2e8f0" }}
              />
              <button type="button" onClick={() => setShow(!show)} className="absolute left-3 top-1/2 -translate-y-1/2 text-xl" aria-label="إظهار أو إخفاء كلمة السر">
                {show ? "🙈" : "👁️"}
              </button>
            </div>
            {err && <div className="rounded-xl bg-rose-50 p-2 text-sm font-semibold text-rose-600">كلمة السر غير صحيحة — حاول مرة أخرى.</div>}
            <button type="submit" className="rounded-full bg-emerald-600 px-8 py-2.5 font-bold text-white shadow-[0_8px_20px_rgba(5,150,105,.35)] transition-all hover:-translate-y-0.5 hover:bg-emerald-700">
              دخول ←
            </button>
          </form>
          <p className="mt-5 text-xs text-slate-400">للمعلّم فقط. تحصل على كلمة السر من المهندس سومر شاهين.</p>
        </Card>
      </div>
    );

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-gradient-to-l from-emerald-600 to-teal-600 p-5 text-white shadow-lg">
        <div>
          <div className="text-2xl font-bold">🎓 منطقة المعلم</div>
          <div className="text-white/85">الحلول التفصيلية للمسائل العشر + ملاحظات التدريس</div>
        </div>
        <button onClick={logout} className="rounded-full bg-white/20 px-5 py-2 font-bold ring-1 ring-white/40 transition-all hover:bg-white/30">
          🔒 تسجيل الخروج
        </button>
      </div>
      <Tabs tabs={[...solutionTabs, teacherNotes]} accent="#059669" storeKey="teacher" />
    </div>
  );
}
