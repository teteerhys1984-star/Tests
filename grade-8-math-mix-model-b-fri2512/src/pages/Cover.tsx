// غلاف الطالب — تصميم المصدر نفسه (بطاقة الترحيب، الشعار، الحقائق، حقل الاسم).
import { ArrowLeft, Award, ClipboardList, Info, UserRound } from "lucide-react";
import { TOTAL_MARKS, items, titles } from "../data/content";
import type { SubmissionPayload } from "../lib/submit";

export function Cover({
  value,
  onValue,
  onSubmit,
  error,
  busy,
  pending,
  onResend,
  sending,
  sent,
}: {
  value: string;
  onValue: (v: string) => void;
  onSubmit: () => void;
  error: string;
  busy: boolean;
  pending: SubmissionPayload[];
  onResend: () => void;
  sending?: boolean;
  sent?: boolean;
}) {
  return (
    <main className="landing">
      <section className="welcome">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit();
          }}
        >
          <div className="eyebrow">
            <span />
            الصف الثامن
          </div>
          <h1>اختبار الرياضيات</h1>
          <div className="stats">
            <span>
              <ClipboardList />
              {titles.length} أسئلة رئيسية
            </span>
            <i />
            <span>
              <Award />
              {TOTAL_MARKS} درجة
            </span>
          </div>
          <div className="line" />
          <label htmlFor="entry">اسم الطالب</label>
          <div className="entry">
            <UserRound />
            <input
              id="entry"
              autoComplete="off"
              required
              maxLength={90}
              type="text"
              value={value}
              onChange={(e) => onValue(e.target.value)}
              placeholder="أدخل اسمك الكامل"
            />
          </div>
          <button disabled={busy} className="primary start" type="submit">
            ابدأ الاختبار
            <ArrowLeft />
          </button>
          <div className="notice">
            <Info />
            جميع الأسئلة والفروع إلزامية
          </div>
          {error && <div role="alert">{error}</div>}
          {pending.length > 0 && (
            <div className="notice pending-actions">
              لديك {pending.length} نتيجة لم يُؤكَّد إرسالها إلى Google Sheets.
              <button type="button" onClick={onResend} disabled={sending}>
                {sending ? "جارٍ إعادة الإرسال…" : "إعادة الإرسال"}
              </button>
              {sent && <div>تم تأكيد الإرسال.</div>}
            </div>
          )}
          <div className="notice totals">
            {items.length} فرعاً · {items.reduce((s, it) => s + it.fields.length, 0)} فقرة ·{" "}
            {TOTAL_MARKS} درجة
          </div>
        </form>
        <div className="art" role="img" aria-label="كتب وآلة حاسبة وأدوات هندسية" />
      </section>
    </main>
  );
}
