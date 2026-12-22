import { r } from "../components/KMath";
import { P, H2, Card, Callout, Li, KIND, KINDS, type Kind } from "../components/ui";
import { TriangleLab, KindFigure, TriBase, AltLine, MedLine, BisLine, PerpLine } from "../components/TriangleLab";
import { Canvas } from "../components/svg";
import { STD } from "../lib/std";
import { derive } from "../lib/geo";

export type Section = "home" | "l1" | "l2" | "l3" | "l4" | "compare" | "problems" | "teacher";

const LESSON_OF: Record<Kind, { sec: Section; n: number; line: string; sub: string }> = {
  perp: { sec: "l1", n: 1, line: "عمودي على الضلع في منتصفه", sub: "نقطة التلاقي O — مركز الدائرة المحيطة" },
  alt: { sec: "l2", n: 2, line: "من الرأس وعمودي على الضلع المقابل", sub: "نقطة التلاقي H — مركز التعامد" },
  med: { sec: "l3", n: 3, line: "من الرأس إلى منتصف الضلع المقابل", sub: "نقطة التلاقي G — مركز الثقل" },
  bis: { sec: "l4", n: 4, line: "من الرأس يقسم الزاوية نصفين", sub: "نقطة التلاقي I — مركز الدائرة الداخلة" },
};

function HeroArt() {
  const t = STD;
  const g = derive(t);
  return (
    <div className="floaty" dir="ltr">
      <Canvas w={420} h={320} box={[0, -0.3, 11.2, 7.3]} center={g.G} label="مثلث وخطوطه الأربعة المميزة">
        <TriBase t={t} />
        <PerpLine t={t} i={2} marks={false} w={2.8} />
        <AltLine t={t} i={0} marks />
        <MedLine t={t} i={1} marks={false} w={2.8} />
        <BisLine t={t} i={2} marks={false} w={2.8} />
      </Canvas>
    </div>
  );
}

export function Home({ go }: { go: (s: Section) => void }) {
  return (
    <div className="space-y-8">
      {/* hero */}
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#243049] via-[#2c3d63] to-[#37507f] p-6 text-white shadow-[0_24px_60px_rgba(36,48,73,.28)] md:p-10">
        <div className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-[#1f9d8b]/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 right-10 h-64 w-64 rounded-full bg-[#7b6bd6]/25 blur-3xl" />
        <div className="relative grid items-center gap-6 md:grid-cols-[1.2fr_1fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1 text-sm ring-1 ring-white/20">📚 الصف الثامن · الهندسة · الوحدة الثالثة</span>
            <h1 className="mt-4 text-3xl font-bold leading-tight md:text-5xl">مستقيمات مميزة في المثلث</h1>
            <p className="mt-3 text-lg leading-9 text-white/85">
              <b className="text-[#7be3d2]">المحور</b> · <b className="text-[#ffa58f]">الارتفاع</b> · <b className="text-[#ffd479]">المتوسط</b> · <b className="text-[#c4baff]">المنصّف</b>
              <br />
              أربعة خطوط تتشابه في الرسم وتختلف في المعنى. هنا ستفهم كلًّا منها وتميّز بينها بالتجربة والرسم التفاعلي.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button onClick={() => go("l1")} className="rounded-full bg-white px-6 py-2.5 font-bold text-[#243049] shadow-lg transition-all hover:-translate-y-1">ابدأ الدرس الأول ←</button>
              <button onClick={() => go("compare")} className="rounded-full bg-white/10 px-6 py-2.5 font-bold ring-1 ring-white/30 transition-all hover:-translate-y-1 hover:bg-white/20">المقارنة الشاملة</button>
            </div>
          </div>
          <div className="rounded-3xl bg-white/95 p-3 shadow-xl">
            <HeroArt />
          </div>
        </div>
      </section>

      {/* four cards */}
      <section>
        <H2 accent="#1f9d8b" sub="اضغط على أي بطاقة لتدخل درسها">الدروس الأربعة</H2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {KINDS.map((k) => {
            const L = LESSON_OF[k];
            return (
              <button key={k} onClick={() => go(L.sec)} className="group overflow-hidden rounded-3xl border-2 bg-white text-right shadow-sm transition-all hover:-translate-y-1.5 hover:shadow-xl" style={{ borderColor: KIND[k].color + "55" }}>
                <div className="flex items-center justify-between px-4 py-2 text-white" style={{ background: KIND[k].color }}>
                  <span className="font-bold">الدرس {L.n}</span>
                  <span className="text-xl">{KIND[k].icon}</span>
                </div>
                <div className="bg-[#fcfbf8] p-2" dir="ltr">
                  <KindFigure t={STD} kind={k} i={0} w={300} h={200} marks />
                </div>
                <div className="p-4">
                  <div className="text-lg font-bold" style={{ color: KIND[k].dark }}>{KIND[k].name}</div>
                  <div className="text-sm leading-7 text-slate-600">{L.line}</div>
                  <div className="mt-1 text-xs text-slate-400">{L.sub}</div>
                  <div className="mt-3 text-sm font-bold transition-transform group-hover:-translate-x-1" style={{ color: KIND[k].color }}>ادخل الدرس ←</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* objectives + path */}
      <section className="grid gap-5 lg:grid-cols-2">
        <Card>
          <H2 accent="#2f6fcb">ماذا ستتقن بعد هذه الوحدة؟</H2>
          <ul className="list-disc space-y-1 pr-6">
            <Li>تعرّف كل خط من الخطوط الأربعة بتعريفه وعلامات رسمه.</Li>
            <Li>رسم كل خط بالأدوات المناسبة (فرجار، مسطرة، مثلث الرسم).</Li>
            <Li>تحديد نقطة تلاقي كل ثلاثة خطوط (O, H, G, I) وموقعها بحسب نوع المثلث.</Li>
            <Li>استعمال الخواص في البرهان والحساب (دوائر، زوايا، أطوال، مساحات).</Li>
            <Li>التمييز بين الخطوط الأربعة بالتعليل لا بالتخمين، ومعرفة متى تتطابق.</Li>
          </ul>
        </Card>
        <Card>
          <H2 accent="#7b6bd6">كيف تستعمل المنصّة؟</H2>
          <div className="space-y-2">
            {[
              ["①", "اختر درسًا من الشريط العلوي. لكل درس تبويبات مرتّبة: تمهيد ← تعريف ← خاصة ← برهان ← أمثلة ← إثراء."],
              ["②", "جرّب المختبرات: اسحب رؤوس المثلث، حرّك المنزلقات، وراقب الأرقام الحيّة."],
              ["③", "بعد الدروس الأربعة افتح «المقارنة الشاملة» للتمييز بينها."],
              ["④", "اختم بالمسائل العشر (كل مسألة في تبويب). الحلول عند المعلم في منطقته المحمية."],
            ].map(([n, t]) => (
              <div key={n} className="flex gap-3 rounded-2xl bg-slate-50 p-3">
                <span className="text-xl text-[#7b6bd6]">{n}</span>
                <P>{t}</P>
              </div>
            ))}
          </div>
        </Card>
      </section>

      {/* big lab */}
      <section>
        <Card>
          <H2 accent="#243049" sub="شغّل الخطوط الأربعة معًا، واسحب أي رأس">🔬 المختبر الشامل</H2>
          <P>{r`لاحظ كيف تتغيّر المراكز $O$ و $H$ و $G$ و $I$ ؛ بعضها يبقى داخل المثلث دائمًا وبعضها يغادره. هذه الأسئلة هي محور الوحدة كلها.`}</P>
          <TriangleLab euler initial={["alt", "med"]} />
        </Card>
      </section>

      <Callout type="tip" title="لنبدأ بسؤال">
        <P>{r`ماذا لو رأيت مثلثًا فيه خط واحد داخلي، ولا تعرف اسمه؟ بعد هذه الوحدة ستسأل أربعة أسئلة فقط: هل يمرّ برأس؟ هل هو عمودي؟ هل يمرّ بالمنتصف؟ هل ينصّف الزاوية؟ وتعرف فورًا.`}</P>
      </Callout>
    </div>
  );
}
