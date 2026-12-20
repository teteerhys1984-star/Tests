// غلاف الطالب — تصميم المصدر نفسه (بطاقة الغلاف، الشعار، الحقائق، حقل الاسم).
import {
  ArrowLeft,
  Award,
  ClipboardList,
  GraduationCap,
  Info,
  Layers,
  UserRound,
} from "lucide-react";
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
      <div className="cover">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit();
          }}
        >
          <div className="badge">
            <GraduationCap size={21} />
            الصف الثامن
          </div>
          <h1>
            اختبار <em>الرياضيات</em>
          </h1>
          <div className="facts">
            <span>
              <ClipboardList />3 أسئلة رئيسية
            </span>
            <i />
            <span>
              <Layers />
              31 فرعًا
            </span>
            <i />
            <span>
              <Award />
              100 درجة
            </span>
          </div>
          <label htmlFor="name">اسم الطالب</label>
          <div className="input">
            <UserRound />
            <input
              required
              id="name"
              maxLength={90}
              autoComplete="off"
              type="text"
              placeholder="أدخل اسمك الكامل"
              value={value}
              onChange={(e) => onValue(e.target.value)}
            />
          </div>
          <button className="primary" disabled={busy}>
            ابدأ الاختبار
            <ArrowLeft />
          </button>
          <p className="hint">
            <Info size={17} />
            جميع الأسئلة والفروع إلزامية
          </p>
          {error && <p role="alert">{error}</p>}
          {pending.length > 0 && (
            <div className="notice pending-actions">
              لديك {pending.length} نتيجة لم يُؤكَّد إرسالها إلى Google Sheets.
              <button type="button" onClick={onResend} disabled={sending}>
                {sending ? "جارٍ إعادة الإرسال…" : "إعادة الإرسال"}
              </button>
              {sent && <div>تم تأكيد الإرسال.</div>}
            </div>
          )}
        </form>
        <div className="art" aria-hidden="true" />
      </div>
    </main>
  );
}
