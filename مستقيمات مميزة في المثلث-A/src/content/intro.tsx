import { Compass, Sparkles } from "lucide-react";
import { Fig } from "@/components/Scene";
import { Tx, r, amWrap } from "@/components/Math";
import { Callout, Card, H, P, Quiz, K } from "@/components/ui";
import { CARDS, Grid, IdCard, Legend4, fourLinesItems } from "@/content/shared";
import type { Section } from "@/content/types";
import type { Kind } from "@/lib/kits";

function StartTab() {
  return (
    <div className="space-y-6">
      <div className="grid items-center gap-6 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-axis-soft px-4 py-1 text-sm font-semibold text-axis-dark">
            <Sparkles size={16} /> الوحدة الثالثة · الصف الثامن
          </span>
          <h2 className="mt-4 text-3xl font-extrabold leading-snug text-ink md:text-4xl">
            أربعة مستقيمات…
            <br />
            <span className="bg-gradient-to-l from-axis via-alt to-med bg-clip-text text-transparent">وأربعة أسرار</span> في كل مثلث
          </h2>
          <P className="!text-lg">
            في كل مثلث أربعة أنواع من المستقيمات «المميّزة»: **المحور** و**الارتفاع** و**المتوسط** و**المنصِّف**. تبدو متشابهة، وكثيراً ما يخلط الطلاب بينها،
            لكنّ لكلٍّ منها **هويّة** و**نقطة تلاقٍ** و**قوة خاصة**. في هذه المنصّة ستتعلّم كيف تُميّزها وتُنشئها وتستخدمها في البرهان.
          </P>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ["أين يمرّ المستقيم؟", "بالرأس أم بمنتصف ضلع؟"],
              ["ماذا يفعل؟", "يعامد؟ يقسم الضلع؟ يقسم الزاوية؟"],
            ].map(([a, b]) => (
              <div key={a} className="rounded-2xl border border-line bg-white/80 p-4 shadow-soft">
                <div className="font-bold text-brand-dark">{a}</div>
                <div className="text-sm text-muted">{b}</div>
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted">
            ← بالسؤالين السابقين تستطيع تمييز أيّ مستقيم في ثوانٍ. سنتدرّب على ذلك خطوة خطوة.
          </p>
        </div>
        <div className="floaty rounded-[2rem] border border-line bg-white p-3 shadow-lift">
          <Fig items={fourLinesItems()} w={460} maxH={380} alt="مثلث تُرسم فيه أربعة مستقيمات مختلفة من الرأس A ومن منتصف الضلع BC" grow={1.2} />
          <Legend4 />
          <p className="mt-2 pb-1 text-center text-sm text-muted">
            أربعة مستقيمات مختلفة حول الضلع <Tx>$[BC]$</Tx> والرأس <Tx>$A$</Tx> — هل تستطيع تمييزها الآن؟
          </p>
        </div>
      </div>

      <H sub="تعرّف إلى الأربعة في دقيقة واحدة">بطاقات الهويّة</H>
      <Grid cols={4}>
        {CARDS.map((c) => (
          <IdCard key={c.kind} c={c} />
        ))}
      </Grid>

      <Callout kind="story" title="حكاية مدينة المثلث">
        <P>
          في مدينة صغيرة ثلاثة بيوت $A$ و$B$ و$C$ تُشكّل مثلثاً. جاء إليها أربعة موظفين: **الحَكَم** (المحور) يقف عند منتصف كل طريق ويرفع لافتة «أنا عادل مع
          الطرفين»؛ و**البنّاء** (الارتفاع) ينزل من سطح كل بيت بخيط شاقول ليلمس الطريق المقابل بزاوية قائمة؛ و**الميزانيّ** (المتوسط) يربط كل بيت بمنتصف الطريق
          المقابل ليحفظ توازن المدينة؛ و**المنصِّف** (المنصِّف) يقسم زاوية كل بيت نصفين متساويين. والعجيب أنّ لكلٍّ منهم **مكتباً مشتركاً** تلتقي فيه خطوطه
          الثلاثة!
        </P>
      </Callout>

      <H>ماذا ستتعلّم؟</H>
      <div className="grid gap-3 md:grid-cols-2">
        {[
          "تعريف كلٍّ من المحور والارتفاع والمتوسط والمنصِّف بدقّة.",
          "إنشاء كلٍّ منها بالفرجار والمسطرة والكوس.",
          "اكتشاف نقطة تلاقي كل ثلاثة منها وإثبات وجودها.",
          "معرفة موضع كل نقطة تلاقٍ (داخل المثلث؟ خارجه؟ على ضلع؟).",
          "التمييز بينها في الأشكال والمسائل دون خلط.",
          "حلّ مسائل شاملة تجمع الأربعة معاً مع برهان وتعليل.",
        ].map((t, i) => (
          <div key={i} className="flex items-start gap-3 rounded-2xl border border-line bg-white/80 p-4">
            <span className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-med text-sm font-bold text-white">
              <Tx>{`$${i + 1}$`}</Tx>
            </span>
            <span className="leading-8 text-ink-2">{t}</span>
          </div>
        ))}
      </div>

      <Callout kind="tip" title="كيف تستخدم المنصّة؟">
        <ul className="list-disc space-y-1 ps-6 leading-9">
          <li>كل فكرة في <b>تبويب مستقل</b>؛ تنقّل بينها من الشريط أعلى الصفحة أو بزرّي «السابق» و«التالي».</li>
          <li>الألوان ثابتة: <b className="text-axis">المحور بنفسجي</b> · <b className="text-alt">الارتفاع مرجاني</b> · <b className="text-med">المتوسط تركوازي</b> · <b className="text-bis-dark">المنصِّف كهرماني</b>.</li>
          <li>الأشكال التي فيها نقاط ملوّنة <b>قابلة للسحب</b>؛ حرّكها وراقب ما يتغيّر وما يبقى ثابتاً.</li>
          <li>في آخر الدرس <b>عشر مسائل شاملة</b>، وحلولها المفصّلة في «منطقة المعلّم» المحميّة بكلمة سرّ.</li>
        </ul>
      </Callout>
    </div>
  );
}

function ToolsTab() {
  const rows: [string, string, string][] = [
    [r`$[AB]$`, "القطعة المستقيمة التي طرفاها $A$ و$B$", ""],
    [r`$(AB)$`, "المستقيم المارّ بالنقطتين $A$ و$B$", ""],
    [r`$[AB)$`, "نصف المستقيم الذي مبدؤه $A$ ويمرّ بـ $B$", ""],
    [r`$AB$`, "طول القطعة $[AB]$", r`$AB = 5\cm$`],
    [r`$\widehat{BAC}$ أو $\widehat{A}$`, "الزاوية التي رأسها $A$", r`$\widehat{A} = 60\deg$`],
    [r`$\perp$`, "عمودي على", r`$(d) \perp (AB)$`],
    [r`$\parallel$`, "يوازي", r`$(d) \parallel (BC)$`],
    ["مربّع صغير عند نقطة", "زاوية قائمة $90\\deg$", ""],
    ["شرطات متماثلة على قطعتين", "القطعتان متساويتان في الطول", ""],
    ["أقواس متماثلة على زاويتين", "الزاويتان متساويتان في القياس", ""],
  ];
  const tools: [string, string][] = [
    ["المسطرة", "لرسم المستقيمات وقياس الأطوال وإيجاد منتصف قطعة."],
    ["الكوس (المثلث القائم)", "لرسم العمود على مستقيم من نقطة معلومة — أداة الارتفاع الأولى."],
    ["الفرجار", "لرسم الأقواس والدوائر وإنشاء المحور والمنصِّف بدقّة."],
    ["المنقلة", "لقياس الزوايا ولرسمها بقياس معلوم."],
  ];
  return (
    <div className="space-y-6">
      <H sub="لغة الهندسة التي سنتحدّثها في كل الدروس">الرموز الأساسية</H>
      <div className="overflow-x-auto rounded-3xl border border-line bg-white shadow-soft">
        <table className="w-full min-w-[520px] text-[0.97rem]">
          <thead>
            <tr className="bg-brand-soft text-brand-dark">
              <th className="p-3 text-start font-semibold">الرمز</th>
              <th className="p-3 text-start font-semibold">يُقرأ</th>
              <th className="p-3 text-start font-semibold">مثال</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([a, b, c], i) => (
              <tr key={i} className="border-t border-line even:bg-paper/60">
                <td className="p-3 font-medium">
                  <Tx>{a}</Tx>
                </td>
                <td className="p-3">
                  <Tx>{b}</Tx>
                </td>
                <td className="p-3">
                  <Tx>{c}</Tx>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Callout kind="warn" title="قاعدة القراءة">
        <P>
          {r`الكتابة الرياضية تُقرأ دائماً **من اليسار إلى اليمين** مهما كانت لغة الجملة؛ فنكتب $AB = 5\cm$ ونكتب الكسر بالبسط فوق والمقام تحت: $\frac{2}{3}$.`}
        </P>
      </Callout>

      <H>أدوات الرسم</H>
      <div className="grid gap-4 md:grid-cols-2">
        {tools.map(([t, d]) => (
          <div key={t} className="flex items-start gap-3 rounded-2xl border border-line bg-white p-4 shadow-soft">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand text-white">
              <Compass size={20} />
            </span>
            <div>
              <div className="font-bold text-ink">{t}</div>
              <div className="text-sm leading-7 text-muted">{d}</div>
            </div>
          </div>
        ))}
      </div>

      <Quiz
        title="مراجعة سريعة قبل الانطلاق"
        items={[
          {
            q: r`النقطة $M$ هي منتصف $[AB]$ إذا وفقط إذا:`,
            opts: [r`$M \in [AB]$ و $AM = MB$`, r`$M \in [AB]$ فقط`, r`$AM = MB$ فقط`, r`$AM + MB = 2$`],
            a: 0,
            why: r`المنتصف نقطة من القطعة **وتبعد البُعد نفسه** عن الطرفين. الشرط الثاني وحده لا يكفي (قد تكون $M$ خارج القطعة).`,
          },
          {
            q: "مستقيمان متعامدان يشكّلان زاوية قياسها:",
            opts: [r`$45\deg$`, r`$90\deg$`, r`$180\deg$`, r`$60\deg$`],
            a: 1,
            why: r`التعامد يعني أن الزاوية بينهما **قائمة** أي $90\deg$.`,
          },
          {
            q: r`نصّفنا زاوية قياسها $80\deg$؛ قياس كل جزء هو:`,
            opts: [r`$20\deg$`, r`$160\deg$`, r`$40\deg$`, r`$80\deg$`],
            a: 2,
            why: r`$$\frac{80\deg}{2} = 40\deg$$`,
          },
        ]}
      />
    </div>
  );
}

function MapTab() {
  const steps: { k: Kind; n: string; t: string; pages: string; q: string }[] = [
    { k: "axis", n: "الدرس ١", t: "محور ضلع في المثلث", pages: "ص $53$ – $55$", q: "لماذا تلتقي المحاور الثلاثة؟ وما علاقتها بدائرة تمرّ بالرؤوس؟" },
    { k: "alt", n: "الدرس ٢", t: "ارتفاع مثلث", pages: "ص $56$ – $58$", q: "أين تلتقي الارتفاعات؟ وماذا يحدث في المثلث المنفرج والقائم؟" },
    { k: "med", n: "الدرس ٣", t: "المتوسط في المثلث", pages: "ص $59$ – $61$", q: "ما سرّ الثلثين؟ وأين مركز ثقل المثلث؟" },
    { k: "bis", n: "الدرس ٤", t: "منصِّف زاوية مثلث", pages: "ص $62$ – $63$", q: "كيف نرسم دائرة تمسّ الأضلاع الثلاثة من الداخل؟" },
  ];
  return (
    <div className="space-y-6">
      <P>
        تتألف الوحدة من أربعة دروس، يتناول كل منها مستقيماً من المستقيمات المميّزة. وقد أضفنا إليها **مقارنة شاملة** و**عشر مسائل** تجمع كل ما تعلّمته.
      </P>
      <ol className="relative space-y-4 border-s-2 border-dashed border-line ps-6">
        {steps.map((s) => (
          <li key={s.k} className="relative">
            <span className={`absolute -start-[2.15rem] top-4 grid h-7 w-7 place-items-center rounded-full text-xs font-bold text-white ring-4 ring-paper ${K[s.k].bg}`}>
              ●
            </span>
            <div className={`rounded-3xl border bg-white p-5 shadow-soft ${K[s.k].soft}`} style={{ borderColor: `${K[s.k].hex}44` }}>
              <div className="flex flex-wrap items-center gap-3">
                <span className={`rounded-full px-3 py-0.5 text-sm font-bold text-white ${K[s.k].bg}`}>{s.n}</span>
                <h4 className="text-lg font-bold text-ink">{s.t}</h4>
                <span className="text-sm text-muted">
                  <Tx>{s.pages}</Tx>
                </span>
              </div>
              <p className="mt-1 text-ink-2">
                سؤال الدرس: <b>{s.q}</b>
              </p>
            </div>
          </li>
        ))}
        <li className="relative">
          <span className="absolute -start-[2.15rem] top-4 grid h-7 w-7 place-items-center rounded-full bg-brand text-xs font-bold text-white ring-4 ring-paper">★</span>
          <div className="rounded-3xl border border-brand/30 bg-brand-soft/70 p-5">
            <h4 className="text-lg font-bold text-brand-dark">المقارنة الشاملة</h4>
            <p className="text-ink-2">جدول وشجرة قرار ومختبر واحد يجمع الأربعة، مع لعبة «من أنا؟» وخط أويلر للمتميّزين.</p>
          </div>
        </li>
        <li className="relative">
          <span className="absolute -start-[2.15rem] top-4 grid h-7 w-7 place-items-center rounded-full bg-ink text-xs font-bold text-white ring-4 ring-paper">✎</span>
          <div className="rounded-3xl border border-line bg-white p-5">
            <h4 className="text-lg font-bold text-ink">المسائل العشر</h4>
            <p className="text-ink-2">مسائل متدرّجة؛ حاول حلّها بنفسك، ثم اطلب من معلّمك فتح «منطقة المعلّم» لتقارن بالحلّ المفصّل.</p>
          </div>
        </li>
      </ol>
      <Card className="!bg-gradient-to-l from-brand-soft/80 to-white">
        <h4 className="mb-2 text-lg font-bold text-brand-dark">الفكرة الذهبية للوحدة</h4>
        <P>
          كل مستقيم من الأربعة يُعرَّف بـ **شرطين**: «من أين يمرّ؟» و«ماذا يحقّق؟». وكل ثلاثة منها من النوع نفسه **تتلاقى في نقطة واحدة** — وهذه النقاط الأربع
          ($O$ و$H$ و$G$ و$I$) هي نجوم الوحدة.
        </P>
      </Card>
    </div>
  );
}

export const introSection: Section = {
  id: "intro",
  title: "البداية",
  short: "ابدأ هنا",
  kind: "brand",
  icon: <Sparkles size={18} />,
  tagline: "تعرّف إلى المستقيمات الأربعة، ورموز الوحدة وأدواتها، وخريطة الطريق.",
  tabs: [
    { id: "start", title: "ابدأ من هنا", render: amWrap(StartTab) },
    { id: "tools", title: "الرموز والأدوات", render: amWrap(ToolsTab) },
    { id: "map", title: "خريطة الوحدة", render: amWrap(MapTab) },
  ],
};
