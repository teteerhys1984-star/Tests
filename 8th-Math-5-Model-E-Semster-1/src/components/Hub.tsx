import { useState } from "react";
import type { ReactNode } from "react";
import { LessonFractions, LessonPowers, LessonRoots, LessonSymbolic } from "./hub/Algebra";
import { LessonCongruence, LessonMedians, LessonThales, LessonTranslation } from "./hub/Geometry";

interface Lesson {
  id: string;
  ic: string;
  title: string;
  src: string;
  sum: string;
  uses: string;
  node: ReactNode;
}

const LESSONS: Lesson[] = [
  { id: "frac", ic: "½", title: "الكسور العادية والعمليات عليها", src: "الجبر · الوحدة 1", sum: "جمع وطرح وضرب وقسمة مع مختبر خطوة بخطوة وتمثيل بالأشرطة.", uses: "السؤال الأول (1) · الثاني (1) · التمرين الأول", node: <LessonFractions /> },
  { id: "pow", ic: "10ⁿ", title: "قوى العدد 10 والصيغة المعيارية", src: "الجبر · الوحدة 2", sum: "محرّك الفاصلة، تحويل الأعداد، وقوانين الأسس.", uses: "السؤال الأول (2) · الثاني (2) · التمرين الثاني", node: <LessonPowers /> },
  { id: "root", ic: "√", title: "الجذور التربيعية وتبسيطها", src: "الجبر · الوحدة 2", sum: "ابحث عن أكبر مربع كامل واجمع الجذور المتشابهة.", uses: "السؤال الأول (4) · التمرين الثالث (2)", node: <LessonRoots /> },
  { id: "sym", ic: "x", title: "الحساب بالرموز: النظير وحذف الأقواس", src: "الجبر · الوحدة 3 (الدروس 1–3)", sum: "مصنع عبارات يحذف الأقواس ويختزل ويتحقق بالتعويض.", uses: "السؤال الأول (5) · التمرين الثالث (1) · التمرين الرابع", node: <LessonSymbolic /> },
  { id: "tr", ic: "↗", title: "الانسحاب وخواصه", src: "الهندسة · الوحدة 1", sum: "اسحب الصورة على الشبكة وراقب حفظ الأطوال والزوايا.", uses: "السؤال الأول (3) · الثاني (3)", node: <LessonTranslation /> },
  { id: "cong", ic: "≅", title: "تطابق المثلثين وحالاته", src: "الهندسة · الوحدة 1", sum: "كاشف حالات يخبرك متى تكفي العناصر المختارة.", uses: "التمرين الخامس", node: <LessonCongruence /> },
  { id: "thal", ic: "∥", title: "مستقيم المنتصفين ومبرهنة طالس", src: "الهندسة · الوحدة 2", sum: "حرّك المثلث وراقب تساوي النسب الثلاث لحظياً.", uses: "السؤال الأول (6) · المسألة الأولى والثانية", node: <LessonThales /> },
  { id: "med", ic: "G", title: "المتوسطات ومركز الثقل ومحور القطعة", src: "الهندسة · الوحدة 3 (الدرسان 1–2)", sum: "اسحب الرؤوس لترى أن AG : GM = 2 : 1 دائماً.", uses: "السؤال الثاني (4) · المسألة الثالثة", node: <LessonMedians /> },
];

export default function Hub() {
  const [cur, setCur] = useState("frac");
  const L = LESSONS.find((l) => l.id === cur)!;
  return (
    <div className="workspace">
      <section className="paper hub-hero">
        <div>
          <span className="src">مركز الإثراء التفاعلي</span>
          <h2>افهم الفكرة قبل أن تحلّ المسألة ✨</h2>
          <p style={{ color: "var(--muted)" }}>
            ثمانية دروس تتجاوز شرح الكتاب: مختبرات تفاعلية تُحرّكها بيدك، تحذيرات من الأخطاء الشائعة، وأسئلة سريعة للتأكد من الفهم. كل درس مرتبط بأسئلة الاختبار التي يخدمها.
          </p>
        </div>
        <div className="callout" style={{ margin: 0, flexDirection: "column" }}>
          <b>🗺 خريطة الاختبار</b>
          <span>أولاً (70+30): كسور · قوى · انسحاب · جذور · نظير · منتصفان</span>
          <span>ثانياً (4 تمارين من 5): جبر ×4 + تطابق</span>
          <span>ثالثاً (مسألتان من 3): منتصفان · طالس · متوسطات</span>
        </div>
      </section>

      <div className="hub-grid" role="tablist" aria-label="الدروس">
        {LESSONS.map((l) => (
          <button key={l.id} role="tab" className="hub-card" aria-current={cur === l.id} onClick={() => { setCur(l.id); document.getElementById("lesson-top")?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>
            <span className="ic">{l.ic}</span>
            <b>{l.title}</b>
            <small>{l.sum}</small>
            <span className="src">{l.src}</span>
          </button>
        ))}
      </div>

      <section className="paper" id="lesson-top" key={L.id}>
        <span className="src">{L.src}</span>
        <h2 style={{ marginTop: 6 }}>{L.title}</h2>
        <p style={{ color: "var(--muted)", fontSize: 14.5, marginBottom: 8 }}>🎯 يخدم: {L.uses}</p>
        {L.node}
        <div className="actions">
          {LESSONS.findIndex((x) => x.id === cur) > 0 && <button className="btn" onClick={() => setCur(LESSONS[LESSONS.findIndex((x) => x.id === cur) - 1].id)}>→ الدرس السابق</button>}
          {LESSONS.findIndex((x) => x.id === cur) < LESSONS.length - 1 && <button className="btn dark grow" onClick={() => setCur(LESSONS[LESSONS.findIndex((x) => x.id === cur) + 1].id)}>الدرس التالي ←</button>}
        </div>
      </section>
    </div>
  );
}
