import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, BookOpen, CheckCircle2, FileText, GraduationCap, LockKeyhole, PenLine, Save, Volume2, VolumeX } from "lucide-react";
import { EXAM_TITLE } from "../exam";
import { ContactBar } from "./ContactBar";
import { Tex } from "./Physics";

interface LandingProps {
  name: string;
  onNameChange: (name: string) => void;
  onStart: () => void;
  onTeacher: () => void;
  hasDraft: boolean;
  muted: boolean;
  onToggleMute: () => void;
}

export function Landing({ name, onNameChange, onStart, onTeacher, hasDraft, muted, onToggleMute }: LandingProps) {
  const [progress, setProgress] = useState(0);
  const frame = useRef<number | null>(null);

  useEffect(() => {
    const update = () => {
      frame.current = null;
      const value = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));
      setProgress(value);
    };
    const onScroll = () => {
      if (frame.current === null) frame.current = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, []);

  const submitStart = (event: React.FormEvent) => {
    event.preventDefault();
    if (name.trim()) onStart();
  };

  return (
    <div className="landing" dir="rtl">
      <section className="hero" style={{ "--scroll-progress": progress } as React.CSSProperties}>
        <header className="landing-header">
          <div className="mini-brand"><span className="atom-mark" aria-hidden="true"><i /><i /><i /></span><span>الفيزياء · الصف السابع</span></div>
          <div className="header-actions">
            <button type="button" className="icon-button dark" onClick={onToggleMute} aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"} title={muted ? "تشغيل الصوت" : "كتم الصوت"}>
              {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </button>
            <button type="button" className="teacher-entry" onClick={onTeacher}><LockKeyhole size={17} /> منطقة المعلم</button>
          </div>
        </header>

        <div className="hero-grid">
          <div className="hero-copy" style={{ transform: `translateY(${progress * -42}px)`, opacity: 1 - progress * 0.7 }}>
            <div className="eyebrow hero-enter enter-1"><span /> الوحدة الأولى · الدروس 1 إلى 4</div>
            <h1 aria-label={EXAM_TITLE}>
              <span className="headline-mask"><span className="hero-enter enter-2">اختبار الفيزياء</span></span>
              <span className="headline-mask"><span className="hero-enter enter-3">الصف السابع</span></span>
              <span className="headline-mask subtitle-line"><span className="hero-enter enter-4">الوحدة الأولى – الدروس 1 إلى 4</span></span>
            </h1>
            <p className="hero-description hero-enter enter-5">ثلاثون مطلباً في مواقف من حياتك اليومية. حلّل، ارسم، اكتب خطواتك بلوحة علمية، واحفظ عملك تلقائياً على جهازك.</p>
            <form className="start-form hero-enter enter-6" onSubmit={submitStart}>
              <label htmlFor="student-name">اسم الطالب</label>
              <div className="name-row">
                <input
                  id="student-name"
                  value={name}
                  onChange={(event) => onNameChange(event.target.value)}
                  placeholder="اكتب اسمك هنا"
                  autoComplete="name"
                  required
                  maxLength={80}
                />
                <button type="submit" className="primary-cta" disabled={!name.trim()}>
                  {hasDraft ? "متابعة الاختبار" : "ابدأ الاختبار"}<ArrowLeft size={20} />
                </button>
              </div>
              {hasDraft && <span className="draft-note"><Save size={15} /> توجد إجابات محفوظة على هذا الجهاز، يمكنك متابعتها.</span>}
            </form>
          </div>

          <div
            className="hero-scene scene-enter"
            style={{ transform: `translateY(${progress * 105}px) scale(${1 - progress * 0.18}) rotate(${progress * 9}deg)` }}
            aria-hidden="true"
          >
            <div className="scene-glow" />
            <svg viewBox="0 0 620 620" className="orbit-scene">
              <circle cx="310" cy="310" r="238" fill="none" stroke="rgba(85,221,231,.13)" strokeWidth="1" />
              <circle cx="310" cy="310" r="174" fill="none" stroke="rgba(85,221,231,.23)" strokeWidth="1.5" strokeDasharray="5 10" />
              <ellipse cx="310" cy="310" rx="250" ry="105" fill="none" stroke="#55dde7" strokeOpacity=".42" strokeWidth="2" transform="rotate(-24 310 310)" />
              <ellipse cx="310" cy="310" rx="250" ry="105" fill="none" stroke="#ff8068" strokeOpacity=".34" strokeWidth="2" transform="rotate(56 310 310)" />
              <g className="orbit-spinner">
                <circle cx="527" cy="208" r="13" fill="#55dde7" />
                <circle cx="527" cy="208" r="25" fill="none" stroke="#55dde7" strokeOpacity=".25" />
              </g>
              <g className="orbit-spinner-reverse">
                <circle cx="137" cy="402" r="11" fill="#ff8068" />
              </g>
              <circle cx="310" cy="310" r="69" fill="#0d3043" stroke="#55dde7" strokeWidth="2" />
              <circle cx="310" cy="310" r="25" fill="#55dde7" />
              <circle cx="293" cy="292" r="10" fill="#d8fbff" opacity=".72" />
              <path d="M90 487 C205 420 335 545 530 443" fill="none" stroke="#ff8068" strokeWidth="3" strokeLinecap="round" />
              <path d="M515 435 l18 7 -11 16" fill="none" stroke="#ff8068" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              <g fill="#fff" opacity=".55">
                <circle cx="102" cy="130" r="3" /><circle cx="515" cy="90" r="4" /><circle cx="559" cy="358" r="3" /><circle cx="204" cy="48" r="2" /><circle cx="77" cy="335" r="4" />
              </g>
            </svg>
            <div className="floating-tag tag-one"><PenLine size={18} /><span>اكتب خطواتك</span></div>
            <div className="floating-tag tag-two"><CheckCircle2 size={18} /><span>راجع إجاباتك</span></div>
          </div>
        </div>

        <a href="#exam-details" className="scroll-cue" aria-label="الانتقال إلى تفاصيل الاختبار"><span>اكتشف طريقة الاختبار</span><ArrowDown size={18} /></a>
        <div className="hero-progress" style={{ transform: `scaleX(${progress})` }} />
      </section>

      <main id="exam-details" className="landing-content">
        <section className="exam-stats reveal-section">
          <article><Tex tex="10" /><span>أسئلة رئيسية</span><p>بترتيب ممزج بين الدروس</p></article>
          <article><Tex tex="30" /><span>فرعاً مستقلاً</span><p>لكل فرع مطلب وعلامة خاصة</p></article>
          <article><Tex tex="100" /><span>علامة نهائية</span><p>مع علامات جزئية لخطوات الحل</p></article>
        </section>

        <section className="instructions-section reveal-section">
          <div className="section-heading">
            <span className="section-index"><FileText size={20} /></span>
            <div><span>قبل أن تبدأ</span><h2>مساحتك للحل والمراجعة</h2></div>
          </div>
          <div className="instruction-grid">
            <article><span><PenLine /></span><h3>دوّن الحل بطريقتك</h3><p>في المسائل الحسابية ستجد حقولاً للقانون والتعويض والنتيجة، ولوحة رموز ووحدات مع معاينة رياضية فورية.</p></article>
            <article><span><Save /></span><h3>عملك محفوظ تلقائياً</h3><p>يمكنك الانتقال بين الأسئلة والعودة إلى أي فرع. تُستعاد إجاباتك عند فتح الصفحة مجدداً على الجهاز نفسه.</p></article>
            <article><span><BookOpen /></span><h3>راجع ثم سلّم</h3><p>تظهر حالة الفروع المجابة وغير المجابة فقط. بعد التسليم تحصل على النتيجة والحلول المفصلة وتقرير قابل للتنزيل.</p></article>
          </div>
        </section>

        <section className="scope-section reveal-section">
          <div className="section-heading">
            <span className="section-index"><GraduationCap size={20} /></span>
            <div><span>نطاق واضح</span><h2>من كتاب الوحدة الأولى فقط</h2></div>
          </div>
          <div className="scope-list">
            {["الحركة والسكون", "القوة والحركة", "القوى على حامل واحد", "العمل والاستطاعة"].map((lesson, index) => (
              <div key={lesson}><span><Tex tex={String(index + 1)} /></span><strong>{lesson}</strong><CheckCircle2 size={19} /></div>
            ))}
          </div>
          <p className="scope-note">الأسئلة والقيم التدريبية جديدة الصياغة، ومبنية على مفاهيم هذه الدروس وقوانينها فقط.</p>
        </section>
      </main>
      <ContactBar />
    </div>
  );
}
