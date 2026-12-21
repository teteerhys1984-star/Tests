// منطقة المعلم: بوابة كلمة المرور (somer173)، محاولات الطلاب، ورقة الاختبار، وسلّم التصحيح.
import { ArrowRight, LockKeyhole, Printer } from "lucide-react";
import { useState } from "react";
import { Text } from "../components/Math";
import { Prompt } from "../components/Prompt";
import { TEACHER_PASSWORD } from "../config";
import { LESSONS, TOTAL_MARKS, itemMarks, items, titles } from "../data/content";
import { KEYS } from "../data/keys";
import { makeResult } from "../lib/grade";
import type { Attempt } from "../lib/storage";
import { label } from "./Exam";

const letters = ["أ", "ب", "ج", "د"];

export function Teacher({
  attempts,
  onSelect,
  onBackHome,
}: {
  attempts: Attempt[];
  onSelect: (a: Attempt) => void;
  onBackHome: () => void;
}) {
  const [authed, setAuthed] = useState(false);
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"list" | "paper" | "key">("list");

  if (!authed) {
    return (
      <main className="landing">
        <section className="welcome">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (pass === TEACHER_PASSWORD) {
                setAuthed(true);
                setError("");
              } else {
                setError("كلمة المرور غير صحيحة");
              }
            }}
          >
            <div className="eyebrow">
              <span />
              دخول خاص
            </div>
            <h1>منطقة المعلم</h1>
            <div className="line" />
            <label htmlFor="pass">كلمة المرور</label>
            <div className="entry">
              <LockKeyhole />
              <input
                id="pass"
                type="password"
                autoComplete="off"
                required
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                placeholder="أدخل كلمة المرور"
              />
            </div>
            <button className="primary start" type="submit">
              تسجيل الدخول
              <ArrowRight />
            </button>
            {error && <div role="alert">{error}</div>}
            <div className="notice">
              <button type="button" onClick={onBackHome}>
                العودة إلى صفحة البداية
              </button>
            </div>
          </form>
          <div className="art" aria-hidden="true" />
        </section>
      </main>
    );
  }

  const ordered = attempts.slice().reverse();

  return (
    <main className="container review">
      <section className="panel">
        <div className="between">
          <h2>منطقة المعلم</h2>
          <small>{attempts.length} محاولة محفوظة على هذا الجهاز</small>
        </div>
        <div className="tabs">
          {(["list", "paper", "key"] as const).map((t, j) => (
            <button
              key={t}
              type="button"
              className={tab === t ? "active" : ""}
              onClick={() => setTab(t)}
            >
              {["المحاولات", "الاختبار", "سلّم التصحيح"][j]}
            </button>
          ))}
        </div>
        <div className="tools">
          <button type="button" onClick={() => window.print()}>
            <Printer />
            طباعة
          </button>
          <button type="button" onClick={onBackHome}>
            الرئيسية
          </button>
        </div>

        {tab === "list" && (
          <>
            {ordered.length === 0 ? (
              <p>لا توجد محاولات بعد.</p>
            ) : (
              ordered.map((a) => {
                const r = makeResult(a.scores, a.answers);
                return (
                  <button key={a.id} type="button" className="between attempt" onClick={() => onSelect(a)}>
                    {a.name}
                    <bdi>
                      {r.total} / {r.max}
                    </bdi>
                  </button>
                );
              })
            )}
          </>
        )}

        {(tab === "paper" || tab === "key") && (
          <>
            <h3>
              اختبار الرياضيات للصف الثامن · جميع الفروع إلزامية · المجموع {TOTAL_MARKS} درجة
            </h3>
            <table className="lessons">
              <tbody>
                {LESSONS.map((l) => (
                  <tr key={l.id}>
                    <td>{l.title}</td>
                    <td>{l.max}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {tab === "key" && (
              <p>
                لكل خطوة درجتها الموضحة، وتُجمع الدرجات دون تقريب. تُقبل القيم المكافئة مع
                مراعاة الصيغة المطلوبة. لكل زوج أضلاع صحيح في برهان التطابق درجة. راجع
                التعليلات والصيغ البديلة يدوياً من المحاولات، ولا تمنح درجة النتيجة الخاطئة.
              </p>
            )}
          </>
        )}
      </section>

      {(tab === "paper" || tab === "key") &&
        items.map((item, i) => (
          <section className="panel" key={item.n}>
            {i === 0 || items[i - 1]!.main !== item.main ? (
              <h2>
                {titles[item.main]} · {LESSONS[item.main]!.max} درجة
              </h2>
            ) : null}
            <div className="between">
              <b>{label(item)}</b>
              <strong className="tag">{itemMarks(item)} درجة</strong>
            </div>
            <Prompt item={item} />
            {item.choices && (
              <div className="tools">
                {item.choices.map((o, j) => (
                  <span key={j}>
                    {letters[j]}) <Text s={o} />
                  </span>
                ))}
              </div>
            )}
            {tab === "key" && (
              <div className="solution">
                <b>
                  الإجابة الصحيحة: <Text s={KEYS[i]!.answer} />
                </b>
                <div>
                  <Text s={KEYS[i]!.solution} />
                </div>
              </div>
            )}
          </section>
        ))}

      <div className="between actions">
        <button type="button" onClick={onBackHome}>
          <ArrowRight />
          العودة إلى صفحة البداية
        </button>
      </div>
    </main>
  );
}
