import { useState } from "react";
import { cn } from "../utils/cn";
import type { AttemptRecord } from "../data/types";
import { ALL_BRANCHES, EXAM_TOTAL, QUESTIONS, REPO_URL } from "../data/exam";
import { K, timeTex } from "../lib/math";
import { QuestionView } from "../components/QuestionView";
import { Logo } from "../components/Shared";
import { IconBook, IconEye, IconLayers, IconLock, IconLogout, IconPrint, IconTarget, IconTrash, IconX } from "../components/Icons";

const PASSWORD = "somer173";

export function Teacher({
  attempts,
  onDeleteAttempt,
  onClearAttempts,
  onExit,
}: {
  attempts: AttemptRecord[];
  onDeleteAttempt: (id: string) => void;
  onClearAttempts: () => void;
  onExit: () => void;
}) {
  const [unlocked, setUnlocked] = useState(false);
  const [pw, setPw] = useState("");
  const [error, setError] = useState(false);
  const [tab, setTab] = useState<"questions" | "attempts" | "marks">("questions");
  const [openId, setOpenId] = useState<string | null>(null);

  const tryUnlock = () => {
    if (pw === PASSWORD) {
      setUnlocked(true);
      setError(false);
    } else {
      setError(true);
    }
  };

  if (!unlocked) {
    return (
      <div className="screen teacher-gate-screen">
        <div className={cn("card gate-card", error && "gate-shake")}>
          <span className="gate-icon">
            <IconLock size={26} />
          </span>
          <h1 className="gate-title">منطقة المعلم</h1>
          <p className="gate-sub">أدخلي كلمة المرور للاطلاع على الأسئلة والحلول ومحاولات الطالبات.</p>
          <input
            className="text-input"
            type="password"
            dir="ltr"
            value={pw}
            placeholder="كلمة المرور"
            autoComplete="off"
            onChange={(e) => {
              setPw(e.target.value);
              setError(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") tryUnlock();
            }}
          />
          {error && <p className="gate-error">كلمة المرور غير صحيحة.</p>}
          <button type="button" className="primary-btn" onClick={tryUnlock}>
            دخول
          </button>
          <button type="button" className="ghost-btn" onClick={onExit}>
            العودة لواجهة الطالبة
          </button>
          <p className="gate-note">ملاحظة: كلمة المرور حاجز واجهة فقط وليست حماية خادمية؛ الملف يعمل مباشرة في المتصفح دون خادم.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="screen teacher-screen">
      <header className="teacher-head no-print">
        <Logo small />
        <div className="teacher-head-actions">
          <button type="button" className="ghost-btn" onClick={() => window.print()}>
            <IconPrint size={16} /> طباعة
          </button>
          <button type="button" className="ghost-btn" onClick={onExit}>
            <IconLogout size={16} /> خروج
          </button>
        </div>
      </header>

      <div className="teacher-banner card no-print">
        <IconBook size={18} />
        <p>
          منطقة المعلم — الأسئلة العشرة كاملة وفروعها، الإجابات النموذجية، الحلول التفصيلية، القواعد، توزيع العلامات والعلامات الجزئية،
          الأخطاء الشائعة، ومراجع كل سؤال من المستودع، مع سجل محاولات الطالبات. كلمة المرور حاجز واجهة فقط وليست حماية خادمية.
        </p>
      </div>

      <nav className="teacher-tabs no-print" role="tablist">
        <button type="button" role="tab" aria-selected={tab === "questions"} className={cn("tab-btn", tab === "questions" && "tab-active")} onClick={() => setTab("questions")}>
          <IconBook size={16} /> الأسئلة والحلول
        </button>
        <button type="button" role="tab" aria-selected={tab === "attempts"} className={cn("tab-btn", tab === "attempts" && "tab-active")} onClick={() => setTab("attempts")}>
          <IconEye size={16} /> محاولات الطالبات (<K t={String(attempts.length)} />)
        </button>
        <button type="button" role="tab" aria-selected={tab === "marks"} className={cn("tab-btn", tab === "marks" && "tab-active")} onClick={() => setTab("marks")}>
          <IconTarget size={16} /> توزيع العلامات
        </button>
      </nav>

      {tab === "questions" && (
        <div className="teacher-content">
          <section className="card overview-card">
            <h2 className="card-title">
              <IconLayers size={18} /> بطاقة الاختبار
            </h2>
            <div className="overview-grid">
              <span>
                عدد الأسئلة: <K t="10" />
              </span>
              <span>
                عدد الفروع: <K t={String(ALL_BRANCHES.length)} />
              </span>
              <span>
                العلامة الكلية: <K t={String(EXAM_TOTAL)} />
              </span>
              <span>
                النطاق: الوحدة الأولى (1–8) + الوحدة الثانية (1–3)
              </span>
            </div>
            <p className="overview-note">
              المرجع المنهجي: مستودع <span dir="ltr">{REPO_URL}</span> — فُحصت ملفات الدروس وبياناتها وحلول المعلم قبل التأليف. الأسئلة
              جديدة تقيس المهارات نفسها دون نقل حرفي.
            </p>
          </section>
          {QUESTIONS.map((q) => (
            <QuestionView key={q.id} q={q} mode="teacher" />
          ))}
        </div>
      )}

      {tab === "attempts" && (
        <div className="teacher-content">
          {attempts.length === 0 ? (
            <div className="card empty-card">لا توجد محاولات محفوظة بعد. ستظهر هنا نتائج الطالبات بعد التسليم.</div>
          ) : (
            <>
              <div className="attempts-toolbar no-print">
                <button type="button" className="ghost-btn danger" onClick={onClearAttempts}>
                  <IconTrash size={16} /> حذف كل السجل
                </button>
              </div>
              <div className="card attempts-table-card">
                <table className="data-table attempts-table" dir="rtl">
                  <thead>
                    <tr>
                      <th>الاسم</th>
                      <th>التاريخ</th>
                      <th>العلامة</th>
                      <th>النسبة</th>
                      <th>الوقت</th>
                      <th className="no-print">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attempts.map((a) => (
                      <tr key={a.id}>
                        <td>{a.name}</td>
                        <td>
                          <span dir="ltr" className="date-cell">{new Date(a.date).toLocaleString("en-GB")}</span>
                        </td>
                        <td>
                          <K t={String(a.result.score)} /> / <K t={String(a.result.total)} />
                        </td>
                        <td>
                          <K t={`${a.result.percent}\\%`} />
                        </td>
                        <td>
                          <K t={timeTex(a.elapsed)} />
                        </td>
                        <td className="no-print">
                          <span className="row-actions">
                            <button type="button" className="icon-btn" onClick={() => setOpenId(openId === a.id ? null : a.id)} aria-label="عرض التفاصيل">
                              <IconEye size={17} />
                            </button>
                            <button type="button" className="icon-btn danger" onClick={() => onDeleteAttempt(a.id)} aria-label="حذف المحاولة">
                              <IconTrash size={17} />
                            </button>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {attempts
                .filter((a) => a.id === openId)
                .map((a) => (
                  <div key={a.id} className="attempt-detail">
                    <div className="attempt-detail-head card">
                      <h3 className="card-title">
                        <IconEye size={17} /> تفاصيل محاولة: {a.name}
                      </h3>
                      <span className="attempt-summary">
                        <K t={String(a.result.score)} /> / <K t={String(a.result.total)} /> — <K t={`${a.result.percent}\\%`} /> — صحيحة{" "}
                        <K t={String(a.result.correctCount)} /> ، جزئية <K t={String(a.result.partialCount)} /> ، خاطئة <K t={String(a.result.wrongCount)} /> ، غير مجابة{" "}
                        <K t={String(a.result.blankCount)} />
                      </span>
                      <button type="button" className="icon-btn no-print" onClick={() => setOpenId(null)} aria-label="إغلاق التفاصيل">
                        <IconX size={18} />
                      </button>
                    </div>
                    {QUESTIONS.map((q) => (
                      <QuestionView key={q.id} q={q} mode="review" answers={a.answers} result={a.result.questions.find((r) => r.qid === q.id)} />
                    ))}
                  </div>
                ))}
            </>
          )}
        </div>
      )}

      {tab === "marks" && (
        <div className="teacher-content">
          <div className="card">
            <h2 className="card-title">
              <IconTarget size={18} /> توزيع العلامات على الأسئلة والفروع
            </h2>
            <table className="data-table marks-table" dir="rtl">
              <thead>
                <tr>
                  <th>السؤال</th>
                  <th>الموضوع</th>
                  <th>الفروع وعلاماتها</th>
                  <th>المجموع</th>
                </tr>
              </thead>
              <tbody>
                {QUESTIONS.map((q) => (
                  <tr key={q.id}>
                    <td>
                      <K t={String(q.n)} /> — {q.title}
                    </td>
                    <td>{q.topic}</td>
                    <td>
                      <span className="marks-breakdown">
                        {q.branches.map((b) => (
                          <span key={b.id} className="mark-pill">
                            ({b.label}) <K t={String(b.marks)} />
                          </span>
                        ))}
                      </span>
                    </td>
                    <td>
                      <K t={String(q.branches.reduce((s, b) => s + b.marks, 0))} />
                    </td>
                  </tr>
                ))}
                <tr className="total-row">
                  <td colSpan={3}>العلامة الكلية</td>
                  <td>
                    <K t={String(EXAM_TOTAL)} />
                  </td>
                </tr>
              </tbody>
            </table>
            <div className="partial-schemes">
              <h3 className="card-title">قواعد العلامات الجزئية</h3>
              <ul>
                <li>
                  فروع الفراغات المتعددة: تُوزّع العلامة على الفراغات (مثال: <K t="1" /> لكل فراغ في س1/ب وس7/ب وس9/ج، و <K t="0.5" /> لكل فراغ في س10/أ).
                </li>
                <li>
                  فرع الترتيب س3/ب: <K t="0.5" /> لكل عدد في موضعه الصحيح.
                </li>
                <li>
                  س6/د: علامة واحدة إذا طُرحت زوار يوم واحد فقط من الهدف (<K t="31{,}525" /> أو <K t="40{,}362" />) مع حساب صحيح.
                </li>
                <li>
                  س7/و: علامة واحدة عند حساب صفحات إحدى الطالبتين فقط (<K t="300" />).
                </li>
                <li>
                  س10/ج: علامة واحدة عند اختيار مضاعف مشترك صحيح لكنه ليس الأصغر (<K t="24" />).
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
