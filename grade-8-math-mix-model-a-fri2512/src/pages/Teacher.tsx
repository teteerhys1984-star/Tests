// منطقة المعلم: بوابة كلمة المرور، محاولات الطلاب، ورقة الاختبار، وسلّم التصحيح.
import { ArrowLeft, LockKeyhole, Printer, UnlockKeyhole } from "lucide-react";
import { useState } from "react";
import { Diagram, Text } from "../components/Math";
import { TEACHER_PASSWORD } from "../config";
import { LESSONS, groups, items, titles } from "../data/exam";
import { KEYS, itemMarks } from "../data/keys";
import type { Attempt } from "../lib/storage";
import { makeResult } from "../lib/grade";
import { label } from "./Exam";

const LETTERS = ["أ", "ب", "ج", "د"];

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
      <main className="workspace">
        <div className="paper teacher-login">
          <h2>منطقة المعلم</h2>
          <p style={{ color: "#4d6277", fontSize: 14 }}>
            أدخل كلمة المرور لعرض محاولات الطلاب وسلّم التصحيح.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (pass.trim() === TEACHER_PASSWORD) {
                setAuthed(true);
                setError("");
              } else {
                setError("كلمة المرور غير صحيحة");
              }
            }}
          >
            <label htmlFor="pass">كلمة المرور</label>
            <div className="input">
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
            <button className="primary" type="submit">
              <UnlockKeyhole />
              تسجيل الدخول
            </button>
            {error && <p role="alert">{error}</p>}
            <p className="hint">
              <button type="button" onClick={onBackHome} style={{ minHeight: 36 }}>
                العودة إلى الصفحة الرئيسية
              </button>
            </p>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="workspace">
      <div className="paper">
        <div className="line">
          <h2 style={{ margin: 0 }}>منطقة المعلم</h2>
          <span>{attempts.length} محاولة محفوظة على هذا الجهاز</span>
        </div>
        <div className="teacher-tabs">
          {(["list", "paper", "key"] as const).map((t, j) => (
            <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)}>
              {["المحاولات", "الاختبار", "سلّم التصحيح"][j]}
            </button>
          ))}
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
            <h3>نتائج الطلاب</h3>
            {attempts.length === 0 ? (
              <p style={{ color: "#5c7089" }}>لا توجد محاولات بعد.</p>
            ) : (
              attempts
                .slice()
                .reverse()
                .map((a) => {
                  const r = makeResult(a.criteria, a.answers);
                  return (
                    <button key={a.id} type="button" className="record" onClick={() => onSelect(a)}>
                      <span>{a.name}</span>
                      <b dir="ltr">
                        {r.total} / {r.max}
                      </b>
                    </button>
                  );
                })
            )}
          </>
        )}

        {(tab === "paper" || tab === "key") && (
          <>
            <h2>اختبار الرياضيات — الصف الثامن</h2>
            <p style={{ color: "#4d6277", fontSize: 14 }}>
              جميع الأسئلة إلزامية · المجموع: 20 + 40 + 40 = 100 درجة
            </p>
            <table className="lessons">
              <thead>
                <tr>
                  <th>الدرس / المحور</th>
                  <th>العلامة</th>
                </tr>
              </thead>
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
              <p style={{ color: "#4d6277", fontSize: 14 }}>
                تُجمع درجات المعايير المتحققة فقط. تُقبل الصيغ المتكافئة، ويُمنح نصف معيار
                النتيجة للقيمة الصحيحة بغير الصيغة المطلوبة في الكسر الثاني والقوتين. راجع
                البراهين والصياغات البديلة يدويًا قبل اعتماد النتيجة.
              </p>
            )}
          </>
        )}
      </div>

      {(tab === "paper" || tab === "key") &&
        items.map((item, i) => {
          const first = i === 0 || items[i - 1].main !== item.main;
          const firstOfGroup = i === 0 || items[i - 1].g !== item.g;
          const groupText = groups[item.g] ?? "";
          return (
            <article className="paper" key={item.n}>
              {first && (
                <h2>
                  {titles[item.main]} · {LESSONS[item.main].max} درجة
                </h2>
              )}
              <div className="line">
                <b>
                  {label(item)} · صفحة {item.page}
                </b>
                <span>{itemMarks(item)} درجة</span>
              </div>
              {(groupText.length > 0 || item.g >= 6) && firstOfGroup && (
                <div className="intro">
                  <div>{groupText ? <Text s={groupText} /> : null}</div>
                  <Diagram g={item.g} compact />
                </div>
              )}
              <h3>
                <Text s={item.prompt} />
              </h3>
              {item.choices && (
                <div className="options">
                  {item.choices.map((s, j) => (
                    <span key={j}>
                      {LETTERS[j]}) <Text s={s} />
                    </span>
                  ))}
                </div>
              )}
              {tab === "key" && (
                <div className="solution">
                  <strong>الحل</strong> <Text s={KEYS[i].solution} />
                  <div className="rubric">
                    {KEYS[i].criteria.map((c, j) => (
                      <div key={j}>
                        <span>{c}</span>
                        <span>{KEYS[i].weights[j]}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </article>
          );
        })}

      <div className="actions">
        <button type="button" onClick={onBackHome}>
          <ArrowLeft />
          العودة إلى الغلاف
        </button>
      </div>
    </main>
  );
}
