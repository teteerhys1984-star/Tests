/**
 * شاشة البداية — نسخة من transcluded من شاشة المصدر (view-start) بنصوصها
 * وتوزيعها وأشرطتها كما هي، مع اسم الطالب والاستعادة الاختيارية للمحاولة.
 */
import { useEffect, useState } from "react";
import { QUESTIONS } from "../exam/questions";
import { totalMarks, marksSplit } from "../exam/grading";
import { mmss } from "../exam/grading";
import type { Attempt } from "../exam/session";
import { IconArrowLeft, IconClock, IconSave, IconStar } from "../components/icons";

const QUESTION_COUNT = QUESTIONS.length;
const BRANCH_COUNT = QUESTIONS.reduce((s, q) => s + q.branches.length, 0);
const TOTAL = totalMarks(QUESTIONS);
const SPLIT = marksSplit(QUESTIONS);
const SECTION_COUNT = (id: "reading" | "grammar" | "spelling") => QUESTIONS.filter((q) => q.section === id).length;

export function Welcome({
  resumed,
  onStart,
  onResume,
  onDiscard,
  toast,
}: {
  resumed: Attempt | null;
  onStart: (name: string) => void;
  onResume: () => void;
  onDiscard: () => void;
  toast: (msg: string) => void;
}) {
  const [name, setName] = useState("");
  const [invalid, setInvalid] = useState(false);

  useEffect(() => {
    document.querySelectorAll<HTMLElement>(".m-fill").forEach((el) => {
      const w = el.dataset.w;
      if (!w) return;
      const t = window.setTimeout(() => {
        el.style.width = w;
      }, 350);
      return () => window.clearTimeout(t);
    });
  }, []);

  const start = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setInvalid(true);
      document.getElementById("studentName")?.focus();
      return;
    }
    setInvalid(false);
    onStart(trimmed);
  };

  const remain = resumed ? Math.max(0, Math.round((resumed.deadline - Date.now()) / 1000)) : 0;

  return (
    <section className="view active" id="view-start">
      <div className="start-grid">
        <div className="card start-main">
          <span className="eyebrow">الوحدتان الأولى والثانية · الدرس الأول من الوحدة الثالثة</span>
          <h2>
            اختبار اللغة العربية
            <br />
            <em>الصف الخامس الأساسي</em>
          </h2>
          <div className="epigraph">
            لُغَةٌ إِذا وَقَعَت عَلى أَسماعِنا <span style={{ color: "var(--warm)" }}>✦</span> كانَت لَنا بَرداً عَلى
            الأَكبادِ
            <small>من قصيدة «لغتي» لحليم دموس — كتاب الصف الخامس، ص 26</small>
          </div>
          <div className="meta-row">
            <span className="meta-chip">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
              <span className="num">{QUESTION_COUNT}</span>&nbsp;أسئلة · <span className="num">{BRANCH_COUNT}</span>
              &nbsp;فرعًا
            </span>
            <span className="meta-chip">
              <IconClock />
              <span className="num">40</span>&nbsp;دقيقة
            </span>
            <span className="meta-chip">
              <IconStar />
              <span className="num">{TOTAL}</span>&nbsp;علامة
            </span>
          </div>
          <ul className="skills-list">
            <li>
              <span className="dot" style={{ background: "var(--teal)" }} />
              <span>
                <b>الفهم القرائي</b> — نصوص الدروس وقصائدها: المفردات، الأفكار، الاستنتاج
              </span>
              <span className="cnt num">{SECTION_COUNT("reading")} أسئلة</span>
            </li>
            <li>
              <span className="dot" style={{ background: "var(--primary)" }} />
              <span>
                <b>قواعد اللغة</b> — الجملة وأركانها، المصادر، بناء الماضي، إعراب المضارع
              </span>
              <span className="cnt num">{SECTION_COUNT("grammar")} أسئلة</span>
            </li>
            <li>
              <span className="dot" style={{ background: "var(--warm)" }} />
              <span>
                <b>الإملاء</b> — همزتا القطع والوصل، التاءان، الهمزة المتوسطة
              </span>
              <span className="cnt num">{SECTION_COUNT("spelling")} أسئلة</span>
            </li>
          </ul>
          <div className={"field" + (invalid ? " invalid" : "")} id="nameField">
            <label htmlFor="studentName">
              اسم الطالب <span className="req">*</span>
            </label>
            <input
              type="text"
              id="studentName"
              autoComplete="name"
              placeholder="اكتب اسمك الكامل هنا"
              maxLength={60}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setInvalid(false);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") start();
              }}
            />
            <div className="err">الاسم إلزامي لبدء الاختبار.</div>
          </div>
          <div className="start-actions">
            <button type="button" className="btn btn-primary" id="startBtn" style={{ minWidth: 190 }} onClick={start}>
              بدء الاختبار
              <IconArrowLeft />
            </button>
          </div>
          {resumed && (
            <div className="resume-box" id="resumeBox">
              <b>محاولة محفوظة:</b> {resumed.name} — الوقت المتبقي <span className="num">{mmss(remain)}</span>.
              <div className="row">
                <button type="button" className="btn btn-primary btn-sm" id="resumeBtn" onClick={onResume}>
                  متابعة المحاولة
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  id="discardBtn"
                  onClick={() => {
                    onDiscard();
                    toast("تم تجاهل المحاولة المحفوظة");
                  }}
                >
                  تجاهل وبدء محاولة جديدة
                </button>
              </div>
            </div>
          )}
          <div className="autosave-note">
            <IconSave />
            تُحفظ إجاباتك تلقائيًا على هذا الجهاز، ويمكنك متابعة المحاولة إذا أُغلقت الصفحة. لا يبدأ المؤقت إلا عند
            الضغط على «بدء الاختبار».
          </div>
        </div>
        <aside className="start-side">
          <div className="side-title">من نصوص المنهاج</div>
          <div className="side-verse">
            أَنا كَيفَ سِرْتُ أَرى الأَنامَ أَحِبَّتي<span className="sep">✦</span>وَالقَومُ قَومي وَالبِلادُ بِلادي
          </div>
          <div className="side-attr">حليم دموس — «لغتي»، ص 26</div>
          <div className="side-title">توزيع الأسئلة</div>
          <div className="meters">
            <div className="meter">
              <div className="m-head">
                <span>الفهم القرائي</span>
                <span className="num">
                  {SECTION_COUNT("reading")} / {QUESTION_COUNT}
                </span>
              </div>
              <div className="m-track">
                <div className="m-fill" data-w="40%" style={{ background: "var(--teal)" }} />
              </div>
            </div>
            <div className="meter">
              <div className="m-head">
                <span>قواعد اللغة</span>
                <span className="num">
                  {SECTION_COUNT("grammar")} / {QUESTION_COUNT}
                </span>
              </div>
              <div className="m-track">
                <div className="m-fill" data-w="30%" style={{ background: "var(--warm)" }} />
              </div>
            </div>
            <div className="meter">
              <div className="m-head">
                <span>الإملاء</span>
                <span className="num">
                  {SECTION_COUNT("spelling")} / {QUESTION_COUNT}
                </span>
              </div>
              <div className="m-track">
                <div className="m-fill" data-w="30%" style={{ background: "#fff" }} />
              </div>
            </div>
          </div>
          <div className="coverage">
            <b>نطاق الاختبار:</b>
            <br />
            الوحدة الأولى: السمكة الذهبية · بالرأي والرأي الآخر · لغتي
            <br />
            الوحدة الثانية: مخترع من بلادي · الذكاء الاصطناعي · بالعلم ترقى
            <br />
            الوحدة الثالثة: العلماء الصغار (الدرس الأول فقط)
          </div>
        </aside>
      </div>
      <div className="p-note" style={{ display: "none" }}>
        {/* العلامات الكلية: {SPLIT.auto} آلية + {SPLIT.manual} يدوية = {TOTAL} */}
        {`${TOTAL} (${SPLIT.auto} آلية + ${SPLIT.manual} يدوي)`}
      </div>
    </section>
  );
}
