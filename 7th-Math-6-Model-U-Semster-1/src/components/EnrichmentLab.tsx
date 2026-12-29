import { useState } from "react";
import { Sparkles, Lightbulb, AlertTriangle, BookOpenCheck, X } from "lucide-react";
import type { EnrichmentTopicId } from "../types";
import { Text } from "./MathTools";

interface TopicGuide {
  title: string;
  unitRef: string;
  goldenRule: string;
  enrichmentInsight: string;
  commonMistake: string;
}

const GUIDES: Record<EnrichmentTopicId, TopicGuide> = {
  "rational-ops": {
    title: "العمليات على الأعداد العادية وترتيب الأولويات",
    unitRef: "الوحدة 1 • الدروس 2–5",
    goldenRule:
      "تُنفّذ العمليات الحسابية دائماً من اليسار إلى اليمين: الأقواس أولاً، ثم القوى، ثم الضرب والقسمة، وأخيراً الجمع والطرح. وطرح عدد سالب يكافئ جمع معاكسه: |a − (−b) = a + b|.",
    enrichmentInsight:
      "عند قسمة كسرين |a/b ÷ c/d| نضرب الكسر الأول بمقلوب الثاني |a/b × d/c|. تذكّر قاعدة «الاختزال قبل الضرب»: اختصار البسط مع المقام قطرياً يجنّبك الأعداد الكبيرة ويقلّل أخطاء الحساب.",
    commonMistake:
      "الخطأ الشائع: نسيان قلب إشارة الكسر أو توحيد المقامات عند الضرب! في ضرب الكسور لا نوحّد المقامات؛ التوحيد للجمع والطرح فقط.",
  },
  "ordering-numbers": {
    title: "مقارنة وترتيب الأعداد الصحيحة والعادية",
    unitRef: "الوحدة 1 • الدروس 2 و4",
    goldenRule:
      "على مستقيم الأعداد المرسوم من اليسار إلى اليمين: كلما اتجهنا يميناً كبر العدد، وكلما اتجهنا يساراً صغر. بين عددين سالبين: الأكبر هو الأقرب إلى الصفر.",
    enrichmentInsight:
      "لإيجاد عدد عادي محصور بين كسرين مثل |−2/3| و |−1/2|، وحّد المقامين على مضاعف أكبر (مثل 12: |−8/12| و |−6/12|) فتظهر فوراً أعداد وسيطة واضحة مثل |−7/12| (أو استعمل المتوسط الحسابي |(a+b)/2|).",
    commonMistake:
      "الخطأ الشائع: الاعتقاد أن |−11 > −3| لأن |11 > 3|؛ الصحيح أن |−11 < −3| لأن |−11| أبعد عن الصفر نحو اليسار.",
  },
  "coordinate-plane": {
    title: "معلّم المستوي والتناظر المركزي بالإحداثيات",
    unitRef: "الوحدة 1 • الدرس 6 + الوحدة 4",
    goldenRule:
      "تُكتب إحداثيات النقطة |M(x, y)| من اليسار إلى اليمين: الفاصلة |x| أولاً (أفقياً)، ثم الترتيب |y| (عمودياً). إذا كان |x = 0| فالنقطة على محور التراتيب، وإذا كان |y = 0| فعلى محور الفواصل.",
    enrichmentInsight:
      "لإيجاد الرأس الرابع |D| في متوازي أضلاع |ABCD| دون رسم، نستخدم خاصية الإزاحة المتجهة: المتجه من |B| إلى |C| يساوي المتجه من |A| إلى |D|، أي |D = A + (C − B)|. ومركز التناظر |I| هو منتصف القطر: |((x_A+x_C)/2 , (y_A+y_C)/2)|.",
    commonMistake:
      "الخطأ الشائع: تبديل الفاصلة والترتيب عند تعيين النقطة، أو عكس إشارات الأرباع (الربع الثاني: |x < 0| و |y > 0|، الرابع: |x > 0| و |y < 0|).",
  },
  "scientific-notation": {
    title: "الترميز العلمي للأعداد الكبيرة والصغيرة",
    unitRef: "الوحدة 1 • الدرس 5",
    goldenRule:
      "يكتب العدد بالترميز العلمي على الشكل |a × 10^n| حيث |1 ≤ a < 10| (أي رقم واحد غير معدوم قبل الفاصلة) و |n| عدد صحيح.",
    enrichmentInsight:
      "قاعدة الإزاحة السريعة: تحريك الفاصلة نحو اليسار يعطي أسّاً موجباً (للأعداد أكبر من 10)، وتحريكها نحو اليمين يعطي أسّاً سالباً (للأعداد المحصورة بين 0 و1).",
    commonMistake:
      "الخطأ الشائع: كتابة |48 × 10^6| بدلاً من |4.8 × 10^7|؛ المعامل |48| أكبر من 10 لذا ليس ترميزاً علمياً مقبولاً.",
  },
  "algebraic-expressions": {
    title: "العبارات الجبرية: النشر وتجميع الحدود المتشابهة",
    unitRef: "الوحدة 2 • الدرس 1",
    goldenRule:
      "نجمع ونطرح الحدود المتشابهة فقط (التي لها القسم الرمزي نفسه والأس نفسه). وعند نشر |k(a + b)| نضرب |k| بكل حد داخل القوس مع الانتباه لإشارة |k|.",
    enrichmentInsight:
      "للتحقق من صحة تبسيط أي عبارة جبرية في الامتحان، اختر قيمة سهلة مثل |x = 2| وعوّضها في العبارة الأصلية وفي ناتجك المختصر؛ يجب أن يتطابق الناتجان تماماً!",
    commonMistake:
      "الخطأ الشائع: نسيان ضرب الحد الثاني عند التوزيع مثل |−3(x − 2) = −3x − 2| (الصحيح |−3x + 6| لأن سالب × سالب = موجب).",
  },
  equations: {
    title: "حل معادلات الدرجة الأولى بمجهول واحد",
    unitRef: "الوحدة 2 • الدرس 2",
    goldenRule:
      "المعادلة مثل كفتي ميزان: أي عملية نطبقها على طرف نطبقها على الطرف الآخر (الجمع، الطرح، الضرب أو القسمة على عدد غير معدوم). وإذا نُقل حد من طرف لآخر تنعكس إشارته.",
    enrichmentInsight:
      "في المعادلات الكسرية مثل |(ax + b)/c = d|، ابدأ دائماً بالتخلص من المقام بضرب الطرفين بـ |c|، فتتحول فوراً إلى معادلة خطية بسيطة. ولا تنسَ التحقق بتعويض الحل في المعادلة الأصلية.",
    commonMistake:
      "الخطأ الشائع: قسمة أو ضرب حد واحد فقط في الطرف، أو نسيان تغيير إشارة الحد عند نقله عبر إشارة المساواة.",
  },
  symmetry: {
    title: "التناظر المركزي ومحاور التناظر",
    unitRef: "الوحدة 4 • الدروس 1–3",
    goldenRule:
      "النقطة |A'| نظيرة |A| بالنسبة إلى |O| تعني أن |O| منتصف القطعة |[AA']|. التناظر المركزي يحفظ: الأطوال، الاستقامة، التوازي، المنتصفات، وقياسات الزوايا.",
    enrichmentInsight:
      "فارق جوهري: نظير مستقيم بالتناظر المركزي هو مستقيم **يوازيه** دائماً! وإذا أخذت قطعتين متناظرتين حول |O|، فإن الرباعي الموصّل بين أطرافهما يكون متوازي أضلاع لأن قطريه يتناصفان في |O|.",
    commonMistake:
      "الخطأ الشائع: الخلط بين عدد محاور التناظر ووجود مركز التناظر؛ مثلاً متوازي الأضلاع العام له مركز تناظر لكن ليس له أي محور تناظر!",
  },
  "special-parallelograms": {
    title: "متوازي الأضلاع وحالاته الخاصة ومساحته",
    unitRef: "الوحدة 3 • الدروس 1، 2، 4، 5",
    goldenRule:
      "متوازي الأضلاع: كل ضلعين متقابلين متوازيان ومتساويان، وقطراه متناصفان. المستطيل = متوازي أضلاع + زاوية قائمة (أو قطران متساويان). المعين = متوازي أضلاع + ضلعان متتاليان متساويان (أو قطران متعامدان). المربع يجمع خواص المستطيل والمعين معاً.",
    enrichmentInsight:
      "قانون ذهبي لحساب الارتفاع المجهول في متوازي الأضلاع: المساحة واحدة مهما تغيّرت القاعدة! أي |S = b_1 × h_1 = b_2 × h_2|، ومنه نستنتج بسهولة الضلع أو الارتفاع الثاني.",
    commonMistake:
      "الخطأ الشائع: ضرب ضلعين متجاورين لحساب مساحة متوازي الأضلاع؛ المساحة هي القاعدة × الارتفاع المتعلق بها (العمودي عليها) وليس الضلع المائل.",
  },
  "angles-parallel": {
    title: "مستقيمان متوازيان وثالث قاطع والزوايا",
    unitRef: "الوحدة 3 • الدرس 3",
    goldenRule:
      "إذا توازى مستقيمان وقطعهما ثالث: كل زاويتين متبادلتين داخلياً متساويتان، وكل زاويتين متناظرتين متساويتان، وكل زاويتين متحالفتين (داخلتين في جهة واحدة) متكاملتان مجموعهما |180°|. والعكس صحيح لإثبات التوازي!",
    enrichmentInsight:
      "تذكّر قاعدة الحروف البصرية: حرف |Z| يدل على التبادل الداخلي (متساويتان)، حرف |F| على التناظر (متساويتان)، وحرف |U| على التحالف الداخلي (متكاملتان |180°|).",
    commonMistake:
      "الخطأ الشائع: الادعاء أن كل زاويتين متبادلتين داخلياً متساويتان دون التأكد من توازي المستقيمين، أو الخلط بين التتام (|90°|) والتكامل (|180°|).",
  },
  proportion: {
    title: "التناسب والرابع المتناسب",
    unitRef: "الوحدة 5 • الدرس 1",
    goldenRule:
      "المساواة بين نسبتين |a/b = c/d| تسمى تناسباً، وتتحقق خاصية الضرب التقاطعي: |a × d = b × c|، ومنها نحسب الرابع المتناسب بقسمة جداء الطرفين المعلومين على المقابل للمجهول.",
    enrichmentInsight:
      "التناسب جسر يربط الجبر بالهندسة والحياة اليومية: إذا تضاعف بعدا مستطيل أو تغيّرا بنفس المعامل |k| فالمحيط يتضاعف بـ |k|، أما المساحة فتتضاعف بـ |k^2|؛ وإذا ثبت أحد البعدين فإن المساحة تتناسب طردياً مع البعد الآخر.",
    commonMistake:
      "الخطأ الشائع: عكس النسبة عند تطبيق الضرب التقاطعي؛ ركّز على وضع المقادير المتناظرة في نفس السطر أو العمود قبل الحساب.",
  },
};

export function EnrichmentLab({
  topicId,
  onClose,
}: {
  topicId: EnrichmentTopicId;
  onClose: () => void;
}) {
  const g = GUIDES[topicId];
  const [angle, setAngle] = useState(65);
  const [coordX, setCoordX] = useState(-3);
  const [coordY, setCoordY] = useState(2);
  const [exp, setExp] = useState(4);
  const [eqA, setEqA] = useState(3);
  const [eqB, setEqB] = useState(-6);
  const [eqC, setEqC] = useState(12);
  const [ratioMul, setRatioMul] = useState(3);
  const [hasRight, setHasRight] = useState(false);
  const [hasPerp, setHasPerp] = useState(false);

  const quadLabel =
    coordX === 0 && coordY === 0
      ? "مبدأ الإحداثيات O"
      : coordX === 0
        ? "محور التراتيب (y)"
        : coordY === 0
          ? "محور الفواصل (x)"
          : coordX > 0 && coordY > 0
            ? "الربع الأول (+,+)"
            : coordX < 0 && coordY > 0
              ? "الربع الثاني (−,+)"
              : coordX < 0 && coordY < 0
                ? "الربع الثالث (−,−)"
                : "الربع الرابع (+,−)";

  const shapeName =
    hasRight && hasPerp
      ? "مربع (4 محاور تناظر)"
      : hasRight
        ? "مستطيل (محورا تناظر)"
        : hasPerp
          ? "معين (محورا تناظر)"
          : "متوازي أضلاع (مركز تناظر فقط)";

  const eqSol = (eqC - eqB) / (eqA || 1);

  return (
    <div className="enrichment-panel">
      <div className="between" style={{ marginBottom: 12 }}>
        <div className="badge">
          <Sparkles size={18} />
          إثراء تفاعلي وشرح مستفيض • {g.unitRef}
        </div>
        <button type="button" onClick={onClose} style={{ minHeight: 34, padding: "4px 12px" }}>
          <X size={16} /> إغلاق
        </button>
      </div>

      <h3 style={{ marginTop: 4, marginBottom: 10 }}>{g.title}</h3>

      <div className="enrichment-cards">
        <div className="e-card">
          <strong>
            <BookOpenCheck size={17} /> القاعدة الذهبية
          </strong>
          <p>
            <Text s={g.goldenRule} />
          </p>
        </div>
        <div className="e-card">
          <strong>
            <Lightbulb size={17} /> محتوى إثرائي (ما وراء الكتاب)
          </strong>
          <p>
            <Text s={g.enrichmentInsight} />
          </p>
        </div>
        <div className="e-card warn">
          <strong>
            <AlertTriangle size={17} /> احذر الخطأ الشائع
          </strong>
          <p>
            <Text s={g.commonMistake} />
          </p>
        </div>
      </div>

      {/* Interactive Mini-Lab */}
      <div className="e-lab">
        <strong style={{ marginBottom: 10 }}>
          <Sparkles size={17} /> مختبر التجربة التفاعلي
        </strong>

        {(topicId === "angles-parallel" || topicId === "symmetry" || topicId === "special-parallelograms") && (
          <div className="lab-grid">
            {topicId === "angles-parallel" ? (
              <>
                <div>
                  <label>
                    حرّك قياس الزاوية الحادة عند القاطع: <bdi dir="ltr">{angle}°</bdi>
                  </label>
                  <input
                    type="range"
                    min={25}
                    max={155}
                    value={angle}
                    onChange={(e) => setAngle(Number(e.target.value))}
                    style={{ height: 32, marginTop: 8 }}
                  />
                  <div className="lab-stats">
                    <span>المتناظرة = <bdi dir="ltr">{angle}°</bdi></span>
                    <span>المتبادلة داخلياً = <bdi dir="ltr">{angle}°</bdi></span>
                    <span>المتحالفة المكملة = <bdi dir="ltr">{180 - angle}°</bdi></span>
                  </div>
                </div>
                <svg direction="ltr" viewBox="0 0 260 130" className="diagram" style={{ maxWidth: 260, margin: 0 }}>
                  <line x1="15" y1="35" x2="245" y2="35" stroke="var(--primary)" strokeWidth="2.5" />
                  <line x1="15" y1="95" x2="245" y2="95" stroke="var(--primary)" strokeWidth="2.5" />
                  {(() => {
                    const rad = (angle * Math.PI) / 180;
                    const dx = 55 / Math.tan(rad);
                    const x1 = 130 + dx;
                    const x2 = 130 - dx;
                    return (
                      <line x1={x1} y1="10" x2={x2} y2="120" stroke="#c74337" strokeWidth="2.2" />
                    );
                  })()}
                  <text x="148" y="53" fontSize="12" fill="#c74337">{angle}°</text>
                  <text x="95" y="88" fontSize="12" fill="#2c6f9e">{180 - angle}°</text>
                </svg>
              </>
            ) : (
              <div>
                <p style={{ marginBottom: 10 }}>
                  فعّل الشروط الهندسية على متوازي الأضلاع لتشاهد تحوله إلى حالة خاصة:
                </p>
                <div className="row" style={{ marginBottom: 12 }}>
                  <button
                    type="button"
                    className={hasRight ? "selected" : ""}
                    onClick={() => setHasRight(!hasRight)}
                  >
                    {hasRight ? "✓ " : ""}زاوية قائمة (أو قطران متساويان)
                  </button>
                  <button
                    type="button"
                    className={hasPerp ? "selected" : ""}
                    onClick={() => setHasPerp(!hasPerp)}
                  >
                    {hasPerp ? "✓ " : ""}قطران متعامدان (أو ضلعان متتاليان متساويان)
                  </button>
                </div>
                <div className="good" style={{ margin: 0 }}>
                  الشكل الناتج: <strong>{shapeName}</strong>
                </div>
              </div>
            )}
          </div>
        )}

        {topicId === "coordinate-plane" && (
          <div className="lab-grid">
            <div>
              <label>
                الفاصلة <bdi dir="ltr">x = {coordX}</bdi>
              </label>
              <input
                type="range"
                min={-4}
                max={4}
                value={coordX}
                onChange={(e) => setCoordX(Number(e.target.value))}
                style={{ height: 28, marginTop: 4 }}
              />
              <label style={{ marginTop: 10 }}>
                الترتيب <bdi dir="ltr">y = {coordY}</bdi>
              </label>
              <input
                type="range"
                min={-4}
                max={4}
                value={coordY}
                onChange={(e) => setCoordY(Number(e.target.value))}
                style={{ height: 28, marginTop: 4 }}
              />
              <div className="lab-stats">
                <span>الموقع: <strong>{quadLabel}</strong></span>
                <span>
                  النظيرة حول <bdi dir="ltr">O</bdi>:{" "}
                  <bdi dir="ltr">({-coordX}, {-coordY})</bdi>
                </span>
              </div>
            </div>
            <svg direction="ltr" viewBox="0 0 180 180" className="diagram" style={{ maxWidth: 180, margin: 0 }}>
              <line x1="10" y1="90" x2="170" y2="90" stroke="#9db0cc" strokeWidth="1.5" />
              <line x1="90" y1="10" x2="90" y2="170" stroke="#9db0cc" strokeWidth="1.5" />
              <line
                x1={90 + coordX * 16}
                y1={90 - coordY * 16}
                x2={90 - coordX * 16}
                y2={90 + coordY * 16}
                stroke="var(--primary)"
                strokeDasharray="3 3"
                strokeWidth="1.5"
              />
              <circle cx={90 + coordX * 16} cy={90 - coordY * 16} r="5" fill="var(--primary)" />
              <circle cx={90 - coordX * 16} cy={90 + coordY * 16} r="4.5" fill="#c74337" />
              <text x="160" y="85" fontSize="11">x</text>
              <text x="95" y="18" fontSize="11">y</text>
            </svg>
          </div>
        )}

        {(topicId === "scientific-notation" || topicId === "rational-ops" || topicId === "ordering-numbers") && (
          <div>
            <label>
              جرّب تأثير قوى العشرة بالترميز العلمي: <bdi dir="ltr">3.5 × 10^({exp})</bdi>
            </label>
            <input
              type="range"
              min={-4}
              max={6}
              value={exp}
              onChange={(e) => setExp(Number(e.target.value))}
              style={{ height: 30, marginTop: 6 }}
            />
            <div className="good" style={{ marginTop: 10, marginBottom: 0 }}>
              الصيغة العشرية:{" "}
              <bdi dir="ltr">
                {exp >= 0
                  ? (3.5 * 10 ** exp).toLocaleString("en-US")
                  : (3.5 * 10 ** exp).toFixed(Math.abs(exp) + 1)}
              </bdi>
            </div>
          </div>
        )}

        {(topicId === "algebraic-expressions" || topicId === "equations") && (
          <div>
            <p style={{ marginBottom: 8 }}>
              استكشف خطوات حل المعادلة <bdi dir="ltr">{eqA}x {eqB >= 0 ? `+ ${eqB}` : `- ${Math.abs(eqB)}`} = {eqC}</bdi>:
            </p>
            <div className="row">
              <label style={{ flex: 1, minWidth: 90 }}>
                <bdi dir="ltr">a = {eqA}</bdi>
                <input type="range" min={1} max={6} value={eqA} onChange={(e) => setEqA(Number(e.target.value))} style={{ height: 28 }} />
              </label>
              <label style={{ flex: 1, minWidth: 90 }}>
                <bdi dir="ltr">b = {eqB}</bdi>
                <input type="range" min={-12} max={12} step={3} value={eqB} onChange={(e) => setEqB(Number(e.target.value))} style={{ height: 28 }} />
              </label>
              <label style={{ flex: 1, minWidth: 90 }}>
                <bdi dir="ltr">c = {eqC}</bdi>
                <input type="range" min={-12} max={18} step={3} value={eqC} onChange={(e) => setEqC(Number(e.target.value))} style={{ height: 28 }} />
              </label>
            </div>
            <div className="good" style={{ marginTop: 10, marginBottom: 0 }}>
              <bdi dir="ltr">
                {eqA}x = {eqC} {eqB >= 0 ? `- ${eqB}` : `+ ${Math.abs(eqB)}`} = {eqC - eqB} ⇒ x = {Number.isInteger(eqSol) ? eqSol : eqSol.toFixed(2)}
              </bdi>
            </div>
          </div>
        )}

        {topicId === "proportion" && (
          <div>
            <label>
              غيّر معامل التناسب <bdi dir="ltr">k = {ratioMul}</bdi> للنسبة <bdi dir="ltr">3 / 5</bdi>:
            </label>
            <input
              type="range"
              min={2}
              max={8}
              value={ratioMul}
              onChange={(e) => setRatioMul(Number(e.target.value))}
              style={{ height: 30, marginTop: 6 }}
            />
            <div className="good" style={{ marginTop: 10, marginBottom: 0 }}>
              <bdi dir="ltr">
                3 / 5 = {3 * ratioMul} / {5 * ratioMul} ⇐ 3 × {5 * ratioMul} = 5 × {3 * ratioMul} = {15 * ratioMul}
              </bdi>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
