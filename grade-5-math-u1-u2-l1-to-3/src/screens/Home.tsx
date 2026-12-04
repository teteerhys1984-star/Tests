import { K } from "../lib/math";
import { ContactBar, Logo, SoundButton } from "../components/Shared";
import { IconClock, IconLayers, IconLock, IconNext, IconTarget, IconUser } from "../components/Icons";

const U1 = ["شبكة الإحداثيات", "التمثيلات البيانية بالخطوط", "الأعداد الطبيعية", "تقريب الأعداد", "الجمع والطرح", "قياس الزوايا", "متوازي الأضلاع", "المعيّن"];
const U2 = ["مقارنة الأعداد وترتيبها", "ضرب الأعداد الطبيعية", "المضاعف المشترك الأصغر"];

function FloatingMath() {
  const chips = [
    { t: "(3{,}5)", cls: "fm-1" },
    { t: "65^\\circ", cls: "fm-2" },
    { t: "48{,}000", cls: "fm-3" },
    { t: "\\times", cls: "fm-4" },
    { t: "12", cls: "fm-5" },
    { t: "\\angle", cls: "fm-6" },
  ];
  return (
    <div className="floating-math" aria-hidden="true">
      {chips.map((c) => (
        <span key={c.cls} className={"fm-chip " + c.cls}>
          <K t={c.t} />
        </span>
      ))}
    </div>
  );
}

function HeroArt() {
  return (
    <div className="hero-art" aria-hidden="true">
      <svg viewBox="0 0 220 150" className="hero-spark">
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={"h" + i} x1="20" y1={20 + i * 26} x2="205" y2={20 + i * 26} stroke="#F0E2EE" strokeWidth="1" />
        ))}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <line key={"v" + i} x1={20 + i * 31} y1="16" x2={20 + i * 31} y2="128" stroke="#F0E2EE" strokeWidth="1" />
        ))}
        <path d="M20 128V12M20 128h190" stroke="#A78BCA" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <polyline points="28,104 62,72 96,86 130,40 164,58 198,26" fill="none" stroke="#D96B9B" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        {[
          [28, 104],
          [62, 72],
          [96, 86],
          [130, 40],
          [164, 58],
          [198, 26],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="3.4" fill="#A78BCA" stroke="#fff" strokeWidth="1.4" />
        ))}
      </svg>
      <span className="hero-badge hb-1">
        <K t="(x{,}y)" />
      </span>
      <span className="hero-badge hb-2 hero-badge-text">م.م.أ</span>
    </div>
  );
}

export function Home({
  name,
  setName,
  onStart,
  muted,
  onToggleSound,
  onTeacher,
}: {
  name: string;
  setName: (v: string) => void;
  onStart: () => void;
  muted: boolean;
  onToggleSound: () => void;
  onTeacher: () => void;
}) {
  const stats = [
    { icon: <IconTarget size={18} />, num: "10", label: "أسئلة رئيسية" },
    { icon: <IconLayers size={18} />, num: "50", label: "علامة" },
    { icon: <IconLayers size={18} />, num: "43", label: "فرعاً متنوعاً" },
    { icon: <IconClock size={18} />, num: null, label: "زمن مفتوح" },
  ];
  return (
    <div className="screen home-screen">
      <FloatingMath />
      <header className="home-head">
        <Logo />
        <div className="head-actions">
          <SoundButton muted={muted} onToggle={onToggleSound} />
          <button type="button" className="ghost-btn teacher-entry" onClick={onTeacher}>
            <IconLock size={16} /> منطقة المعلم
          </button>
        </div>
      </header>

      <section className="home-hero card">
        <div className="hero-text">
          <span className="eyebrow">منهاج الرياضيات • الصف الخامس الأساسي</span>
          <h1 className="display-title">
            اختبار الرياضيات <span className="title-accent">التفاعلي</span>
          </h1>
          <p className="hero-lead">
            عشرة أسئلة متدرّجة من السهل إلى المتقدّم، تقيس فهمك للوحدة الأولى كاملة والدروس الثلاثة الأولى من الوحدة الثانية — برسوم
            دقيقة، ومسائل حياتية، وتفكير ممتع.
          </p>
          <div className="stat-strip">
            {stats.map((s, i) => (
              <div key={i} className="stat">
                <span className="stat-icon">{s.icon}</span>
                <span className="stat-num">{s.num ? <K t={s.num} /> : <K t={"\\infty"} />}</span>
                <span className="stat-label">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
        <HeroArt />
      </section>

      <div className="home-grid">
        <section className="card start-card">
          <h2 className="card-title">
            <IconUser size={19} /> ابدئي رحلتك
          </h2>
          <label className="field-label" htmlFor="student-name">
            اسم الطالبة
          </label>
          <input
            id="student-name"
            className="text-input"
            type="text"
            value={name}
            autoComplete="off"
            placeholder="اكتبي اسمك هنا…"
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && name.trim()) onStart();
            }}
          />
          <p className="field-note">الاسم فقط مطلوب — لا نطلب أي معلومات أخرى.</p>
          <button type="button" className="primary-btn start-btn" disabled={!name.trim()} onClick={onStart}>
            بدء الاختبار <IconNext size={18} />
          </button>
          <ul className="start-rules">
            <li>يبدأ المؤقت لحظة الضغط على «بدء الاختبار».</li>
            <li>تُحفظ إجاباتك تلقائياً، ويمكن استعادة المحاولة بعد إغلاق الصفحة.</li>
            <li>لا تظهر صحة الإجابات ولا العلامة قبل التسليم.</li>
            <li>قبل التسليم تظهر صفحة مراجعة لإجاباتك، ثم تُسلَّم بتأكيد واحد.</li>
          </ul>
        </section>

        <section className="card scope-card">
          <h2 className="card-title">
            <IconLayers size={19} /> نطاق الاختبار
          </h2>
          <div className="scope-group">
            <h3 className="scope-head">الوحدة الأولى — كاملة (الدروس 1–8)</h3>
            <div className="scope-chips">
              {U1.map((l, i) => (
                <span key={l} className="scope-chip">
                  <K t={String(i + 1)} /> {l}
                </span>
              ))}
            </div>
          </div>
          <div className="scope-group">
            <h3 className="scope-head">الوحدة الثانية — الدروس 1–3 فقط</h3>
            <div className="scope-chips">
              {U2.map((l, i) => (
                <span key={l} className="scope-chip scope-chip-alt">
                  <K t={String(i + 1)} /> {l}
                </span>
              ))}
            </div>
          </div>
          <p className="scope-note">الأسئلة من تأليف جديد يقيس مهارات المنهاج نفسها، وليست نقلاً حرفياً من الكتاب أو اختباراته.</p>
        </section>
      </div>

      <ContactBar />
    </div>
  );
}
