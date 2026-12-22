import type { ReactNode } from "react";
import { Fig, type Item } from "@/components/Scene";
import { Tx, allowAuto } from "@/components/Math";
import { K } from "@/components/ui";
import { ACUTE, COL, axisKit, altKit, medKit, bisKit, triItems, type Kind } from "@/lib/kits";

export type CardInfo = {
  kind: Kind;
  title: string;
  motto: string;
  def: string;
  center: string;
  centerName: string;
  items: Item[];
};

const T = ACUTE;

export const CARDS: CardInfo[] = [
  {
    kind: "axis",
    title: "المحور",
    motto: "عمودي + منتصف",
    def: "المستقيم **العمودي** على الضلع والمارّ **بمنتصفه**.",
    center: "O",
    centerName: "مركز الدائرة المارّة برؤوس المثلث",
    items: [...triItems(T), ...axisKit(T, { sides: [0], center: false })],
  },
  {
    kind: "alt",
    title: "الارتفاع",
    motto: "رأس + عمودي",
    def: "المستقيم المارّ **بالرأس** والعمودي على الضلع المقابل له.",
    center: "H",
    centerName: "مركز التعامد",
    items: [...triItems(T), ...altKit(T, { from: [0], point: false, feet: ["", "", ""] })],
  },
  {
    kind: "med",
    title: "المتوسط",
    motto: "رأس + منتصف",
    def: "المستقيم المارّ **بالرأس** و**بمنتصف** الضلع المقابل له.",
    center: "G",
    centerName: "مركز ثقل المثلث",
    items: [...triItems(T), ...medKit(T, { from: [0], point: false })],
  },
  {
    kind: "bis",
    title: "المنصِّف",
    motto: "رأس + نصف الزاوية",
    def: "المستقيم المارّ **بالرأس** ويقسم الزاوية إلى زاويتين **متساويتين**.",
    center: "I",
    centerName: "مركز الدائرة الماسّة للأضلاع",
    items: [...triItems(T), ...bisKit(T, { from: [0], point: false })],
  },
];

export function IdCard({ c, compact = false }: { c: CardInfo; compact?: boolean }) {
  const k = K[c.kind];
  return (
    <div className={`group overflow-hidden rounded-3xl border bg-white shadow-soft transition hover:-translate-y-1 hover:shadow-lift ${k.border}/30`} style={{ borderColor: `${k.hex}55` }}>
      <div className={`flex items-center justify-between px-5 py-3 ${k.soft}`}>
        <h4 className={`text-xl font-bold ${k.dark}`}>{c.title}</h4>
        <span className={`rounded-full px-3 py-0.5 text-sm font-semibold text-white ${k.bg}`}>{c.motto}</span>
      </div>
      <div className="px-3 pt-2">
        <Fig items={c.items} w={300} maxH={compact ? 190 : 230} pad={28} alt={`رسم يوضّح ${c.title} في المثلث`} grow={1.2} />
      </div>
      <div className="space-y-2 px-5 pb-5 pt-1 text-[0.97rem] leading-8 text-ink-2">
        <p>
          <Tx>{c.def}</Tx>
        </p>
        <p className="flex items-center gap-2 rounded-xl bg-paper-2/70 px-3 py-2 text-sm">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-white" style={{ background: k.hex }}>
            <Tx>{`$${c.center}$`}</Tx>
          </span>
          <span>
            نقطة تلاقي الثلاثة: <b>{c.centerName}</b>
          </span>
        </p>
      </div>
    </div>
  );
}

export function Grid({ children, cols = 2 }: { children: ReactNode; cols?: 2 | 3 | 4 }) {
  const c = cols === 4 ? "md:grid-cols-2 xl:grid-cols-4" : cols === 3 ? "md:grid-cols-3" : "md:grid-cols-2";
  return <div className={`my-5 grid gap-5 ${c}`}>{children}</div>;
}

export function Panel({ title, kind, children }: { title: string; kind?: Kind; children: ReactNode }) {
  return (
    <div className="rounded-3xl border border-line bg-white p-3 shadow-soft">
      <div className="mb-1 flex items-center gap-2 px-2 pt-1 text-sm font-semibold text-ink-2">
        <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: kind ? K[kind].hex : COL.tri }} />
        <Tx>{title}</Tx>
      </div>
      {children}
    </div>
  );
}

/** The four lines drawn together on the same triangle (side BC, vertex A). */
export function fourLinesItems(opts: { feet?: boolean } = {}): Item[] {
  const f = opts.feet !== false;
  return [
    ...triItems(T),
    ...axisKit(T, { sides: [0], center: false }),
    ...altKit(T, { from: [0], point: false, feet: f ? ["H"] : undefined }),
    ...medKit(T, { from: [0], point: false, marks: false, mids: f ? ["M"] : undefined }),
    ...bisKit(T, { from: [0], point: false, feet: f ? ["D"] : undefined }),
  ];
}

export function Legend4() {
  return (
    <div className="mt-3 flex flex-wrap justify-center gap-2 text-sm">
      {(["axis", "alt", "med", "bis"] as Kind[]).map((k) => (
        <span key={k} className={`inline-flex items-center gap-2 rounded-full px-3 py-1 font-semibold ${K[k].soft} ${K[k].dark}`}>
          <span className={`h-2.5 w-2.5 rounded-full ${K[k].bg}`} />
          {K[k].name}
        </span>
      ))}
    </div>
  );
}

allowAuto(Grid, Panel);
