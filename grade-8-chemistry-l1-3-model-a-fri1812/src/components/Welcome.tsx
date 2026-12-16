import { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowLeft, BookOpenCheck, CheckCircle2, Save, Send, UserRound } from "lucide-react";
import { ContactBar, EXAM_SUBTITLE_AR, EXAM_TITLE, StudentHeader } from "./Chrome";

interface WelcomeProps {
  initialName: string;
  muted: boolean;
  onToggleMute: () => void;
  onTeacher: () => void;
  onStart: (name: string) => void;
}

function MoleculeScene() {
  return (
    <svg viewBox="0 0 620 620" className="molecule-scene" aria-hidden="true">
      <g className="molecule-scene__orbits">
        <ellipse cx="310" cy="310" rx="230" ry="96" transform="rotate(28 310 310)" />
        <ellipse cx="310" cy="310" rx="230" ry="96" transform="rotate(-28 310 310)" />
        <ellipse cx="310" cy="310" rx="230" ry="96" transform="rotate(90 310 310)" />
      </g>
      <g className="molecule-scene__network">
        <path d="M177 189 310 310 452 176M310 310 474 411M310 310 161 424M177 189 452 176M161 424 474 411" />
        {[[177,189],[452,176],[474,411],[161,424]].map(([cx,cy], index) => (
          <g key={index} className={`molecule-node molecule-node--${index + 1}`}>
            <circle cx={cx} cy={cy} r="34" />
            <circle cx={cx} cy={cy} r="12" />
          </g>
        ))}
      </g>
      <circle cx="310" cy="310" r="66" className="molecule-core" />
      <circle cx="310" cy="310" r="23" className="molecule-core__inner" />
      <circle cx="497" cy="245" r="11" className="molecule-electron" />
      <circle cx="185" cy="465" r="11" className="molecule-electron" />
      <circle cx="310" cy="80" r="11" className="molecule-electron" />
    </svg>
  );
}

export default function Welcome({ initialName, muted, onToggleMute, onTeacher, onStart }: WelcomeProps) {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState("");
  const heroRef = useRef<HTMLElement>(null);
  const structureRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const { scrollYProgress: assemblyProgress } = useScroll({ target: structureRef, offset: ["start 88%", "center 55%"] });
  const visualScale = useTransform(scrollYProgress, [0, 1], [1, 1.45]);
  const visualRotate = useTransform(scrollYProgress, [0, 1], [0, 24]);
  const visualY = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const heroContentY = useTransform(scrollYProgress, [0, 1], [0, -85]);
  const heroContentOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.15]);
  const leftX = useTransform(assemblyProgress, [0, 1], [-180, 0]);
  const rightX = useTransform(assemblyProgress, [0, 1], [180, 0]);
  const centerY = useTransform(assemblyProgress, [0, 1], [120, 0]);
  const cardScale = useTransform(assemblyProgress, [0, 1], [0.72, 1]);
  const leftRotate = useTransform(assemblyProgress, [0, 1], [-10, 0]);
  const rightRotate = useTransform(assemblyProgress, [0, 1], [10, 0]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setError("اكتب اسم الطالب للبدء.");
      return;
    }
    setError("");
    onStart(cleanName);
  };

  const focusName = () => {
    document.getElementById("student-name")?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
    document.getElementById("student-name")?.focus({ preventScroll: true });
  };

  const titleParts = ["اختبار الكيمياء – الصف الثامن", "الوحدة الأولى – الدروس 1 و2 و3"];

  return (
    <div className="welcome-shell">
      <section className="welcome-hero" ref={heroRef} aria-labelledby="exam-title">
        <div className="hero-grid-overlay" aria-hidden="true" />
        <StudentHeader muted={muted} onToggleMute={onToggleMute} onTeacher={onTeacher} dark />
        <motion.div
          className="welcome-hero__visual"
          style={reducedMotion ? undefined : { scale: visualScale, rotate: visualRotate, y: visualY }}
        >
          <MoleculeScene />
        </motion.div>
        <motion.div
          className="welcome-hero__content"
          style={reducedMotion ? undefined : { y: heroContentY, opacity: heroContentOpacity }}
        >
          <motion.div className="hero-kicker" initial={reducedMotion ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <span className="hero-kicker__dot" />
            <span>اختبار تفاعلي في الكيمياء</span>
            <span className="hero-kicker__sep" aria-hidden="true">·</span>
            <span dir="ltr">{EXAM_TITLE}</span>
          </motion.div>
          <h1 id="exam-title" aria-label={EXAM_SUBTITLE_AR}>
            {titleParts.map((part, index) => (
              <span className="title-mask" key={part}>
                <motion.span
                  initial={reducedMotion ? false : { y: "110%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.85, delay: 0.18 + index * 0.12, ease: [0.2, 0.75, 0.2, 1] }}
                >
                  {part}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p className="hero-intro" initial={reducedMotion ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.48, duration: 0.6 }}>
            اختر إجابةً واحدة لكل فرع، وتنقّل بحرّية بين الأسئلة. تُحفظ اختياراتك تلقائياً، وتظهر النتيجة والتفسيرات بعد التسليم.
          </motion.p>
          <motion.form
            className="name-card"
            onSubmit={submit}
            initial={reducedMotion ? false : { opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.58, duration: 0.65 }}
            noValidate
          >
            <label htmlFor="student-name">اسم الطالب</label>
            <div className={`name-input-wrap ${error ? "name-input-wrap--error" : ""}`}>
              <UserRound size={20} aria-hidden="true" />
              <input
                id="student-name"
                value={name}
                onChange={(event) => { setName(event.target.value); if (error) setError(""); }}
                placeholder="اكتب اسمك هنا"
                autoComplete="name"
                maxLength={80}
                required
                aria-describedby={error ? "name-error" : undefined}
              />
            </div>
            {error && <p className="form-error" id="name-error" role="alert">{error}</p>}
            <button className="primary-cta" type="submit">
              <span>ابدأ الاختبار</span>
              <ArrowLeft size={21} />
            </button>
          </motion.form>
        </motion.div>
        <div className="scroll-cue" aria-hidden="true"><span /><small>مرّر للتفاصيل</small></div>
      </section>

      <main className="welcome-details">
        <section className="exam-structure" ref={structureRef} aria-labelledby="structure-title">
          <div className="section-heading">
            <span className="section-eyebrow"><BookOpenCheck size={18} /> قبل أن تبدأ</span>
            <h2 id="structure-title">بنية واضحة، وخطوة واحدة في كل مرة</h2>
            <p>ثلاث بطاقات تختصر ما ستجده داخل الاختبار، دون كشف أي إجابة أو شرح مسبق.</p>
          </div>
          <div className="assembly-grid">
            <motion.article className="assembly-card assembly-card--a" style={reducedMotion ? undefined : { x: leftX, scale: cardScale, rotate: leftRotate }}>
              <span className="assembly-number" dir="ltr">12</span>
              <h3>سؤالاً رئيسياً</h3>
              <p>لكل سؤال ثلاثة فروع مستقلة، ويمكنك العودة إلى أي سؤال متى شئت.</p>
            </motion.article>
            <motion.article className="assembly-card assembly-card--b" style={reducedMotion ? undefined : { y: centerY, scale: cardScale }}>
              <span className="assembly-number" dir="ltr">36</span>
              <h3>فرع اختيار من متعدد</h3>
              <p>أربعة خيارات A، B، C، D لكل فرع، وإجابة صحيحة واحدة.</p>
            </motion.article>
            <motion.article className="assembly-card assembly-card--c" style={reducedMotion ? undefined : { x: rightX, scale: cardScale, rotate: rightRotate }}>
              <span className="assembly-number" dir="ltr">100</span>
              <h3>علامة نهائية</h3>
              <p>لكل فرع علامة محددة، ولا تظهر الصحة أو العلامة أثناء الحل.</p>
            </motion.article>
          </div>
          <div className="start-notes">
            <div><Save size={20} /><span>حفظ تلقائي على هذا الجهاز واستعادة الإجابات عند فتح الصفحة مجدداً.</span></div>
            <div><CheckCircle2 size={20} /><span>مؤشّر محايد للفروع المجابة وغير المجابة، دون أي تغذية راجعة فورية.</span></div>
            <div><Send size={20} /><span>زر «مراجعة وتسليم» يعرض ملخصاً محايداً لإجاباتك قبل التأكيد النهائي وظهور النتيجة والتقرير.</span></div>
          </div>
          <button type="button" className="secondary-cta" onClick={focusName}>إدخال الاسم والبدء <ArrowLeft size={19} /></button>
        </section>
      </main>
      <ContactBar />
    </div>
  );
}
