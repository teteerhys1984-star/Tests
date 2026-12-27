// غلاف الطالب — بطاقة الغلاف، الشعار، الحقائق، حقل الاسم، والصورة الإبداعية.
import {
  ArrowLeft,
  Award,
  ClipboardList,
  GraduationCap,
  Info,
  Layers,
  UserRound,
} from "lucide-react";
import coverArt from "../assets/cover-art.jpg";
import { MCQ_COUNT, TOTAL_FIELDS, TOTAL_MARKS, items } from "../data/exam";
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
            الصف الثامن · الفصل الأول
          </div>
          <h1>
            اختبار <em>الرياضيات</em>
          </h1>
          <p className="cover__sub">النموذج ج · متقدم جداً · للطالب المتميز · الفصل الدراسي الأول</p>
          <div className="facts">
            <span>
              <ClipboardList />
              3 أقسام رئيسية
            </span>
            <i />
            <span>
              <Layers />
              {items.length} سؤالاً · {TOTAL_FIELDS} جزئية
            </span>
            <i />
            <span>
              <Award />
              {TOTAL_MARKS} درجة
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
            جميع الأسئلة والفروع إلزامية · {MCQ_COUNT} فقرة اختيار من متعدد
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
        <div className="art" aria-hidden="true">
          <img src={coverArt} alt="" />
          <div className="art__overlay" />
          <div className="art__badge">
            <span className="art__sigma">∑</span>
            <span className="art__frac">
              <b>2</b>
              <i />
              <b>3</b>
            </span>
            <span className="art__rad">√192</span>
          </div>
        </div>
      </div>
    </main>
  );
}
