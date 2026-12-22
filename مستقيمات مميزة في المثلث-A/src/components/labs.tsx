import { useState } from "react";
import { Board, type Item } from "@/components/Scene";
import { M, Tx } from "@/components/Math";
import { Btn, K, Pill, Stat } from "@/components/ui";
import {
  type P,
  add,
  sub,
  mul,
  mid,
  dist,
  lerp,
  unit,
  area,
  angleAt,
  centroid,
  circumcenter,
  orthocenter,
  incenter,
  inradius,
  circumradius,
  classify,
  whereInTri,
  distToLine,
  toDeg,
  toRad,
  f1,
  f2,
} from "@/lib/geo";
import { COL, type Kind, type Tri, axisKit, altKit, medKit, bisKit, triItems, opp } from "@/lib/kits";
import { Check, Dice5, Hand, Eraser } from "lucide-react";

/* ================================================================== */
/*  1. The big triangle laboratory                                     */
/* ================================================================== */
const BOX: [number, number, number, number] = [0, -1.5, 16, 11];

export const PRESETS: Record<string, { label: string; T: Tri }> = {
  acute: {
    label: "حاد الزوايا",
    T: [
      [6.2, 8.2],
      [2.5, 1.8],
      [13, 2.4],
    ],
  },
  right: {
    label: "قائم في A",
    T: [
      [3, 1.6],
      [3, 7.6],
      [11, 1.6],
    ],
  },
  obtuse: {
    label: "منفرج في A",
    T: [
      [6.2, 6.9],
      [3, 3.5],
      [13, 3.5],
    ],
  },
  isos: {
    label: "متساوي الساقين",
    T: [
      [8, 8.6],
      [4, 2],
      [12, 2],
    ],
  },
  equi: {
    label: "متساوي الأضلاع",
    T: [
      [8, 1.5 + 8 * 0.8660254],
      [4, 1.5],
      [12, 1.5],
    ],
  },
};

function randomTri(): Tri {
  const r = (a: number, b: number) => a + Math.random() * (b - a);
  return [
    [r(4.5, 11.5), r(6.6, 9.2)],
    [r(1.5, 4), r(1.2, 3.2)],
    [r(11, 14.5), r(1.2, 3.2)],
  ];
}

const WHERE: Record<string, string> = { in: "داخل المثلث", on: "على أحد أضلاعه", out: "خارج المثلث" };

export function TriangleLab({
  mode,
  presets = ["acute", "right", "obtuse", "isos", "equi"],
  init = "acute",
  hint = "اسحب الرؤوس $A$ و $B$ و $C$ بإصبعك أو بالفأرة، أو اختر مثلثاً جاهزاً.",
  eulerInit = false,
}: {
  mode: Kind | "all";
  presets?: string[];
  init?: string;
  hint?: string;
  eulerInit?: boolean;
}) {
  const [T, setT] = useState<Tri>(PRESETS[init].T);
  const [show, setShow] = useState<Record<Kind, boolean>>({ axis: true, alt: true, med: true, bis: true });
  const [marks, setMarks] = useState(mode !== "all");
  const [circ, setCirc] = useState(false);
  const [euler, setEuler] = useState(eulerInit);
  const [A, B, C] = T;

  const setV = (i: number) => (p: P) => {
    const n = [...T] as Tri;
    n[i] = p;
    if (area(...n) > 1) setT(n);
  };

  const kinds: Kind[] = mode === "all" ? (["axis", "alt", "med", "bis"] as Kind[]).filter((k) => show[k]) : [mode];
  const O = circumcenter(A, B, C);
  const G = centroid(A, B, C);
  const H = orthocenter(A, B, C);
  const I = incenter(A, B, C);
  const info = classify(A, B, C);

  const items: Item[] = [...triItems(T)];
  for (const k of kinds) {
    if (k === "axis") items.push(...axisKit(T, { marks, circle: circ, radii: circ && mode === "axis" }));
    if (k === "alt") items.push(...altKit(T, { marks }));
    if (k === "med") items.push(...medKit(T, { marks }));
    if (k === "bis") items.push(...bisKit(T, { marks, incircle: circ }));
  }
  if (euler) {
    if (!kinds.includes("axis")) items.push({ t: "pt", p: O, l: "O", c: COL.axis, r: 5, pos: "se" });
    if (!kinds.includes("med")) items.push({ t: "pt", p: G, l: "G", c: COL.med, r: 5, pos: "se" });
    if (!kinds.includes("alt")) items.push({ t: "pt", p: H, l: "H", c: COL.alt, r: 5, pos: "ne" });
    if (dist(O, H) > 0.06) items.push({ t: "line", a: O, b: H, c: COL.ink, dash: "10 6", w: 2.2 });
  }

  const handles = T.map((p, i) => ({ id: "ABC"[i], p, onMove: setV(i), c: COL.tri }));

  const row = (label: string, v: string) => <Stat key={label} label={label} value={<M>{v}</M>} />;
  const readout: React.ReactNode[] = [];
  readout.push(<Stat key="type" label="نوع المثلث" value={<span className="text-sm">{info.byAngle}</span>} />);
  readout.push(<Stat key="type2" label="بالنسبة لأضلاعه" value={<span className="text-sm">{info.bySide}</span>} />);

  if (mode === "axis") {
    const eq = Math.abs(dist(O, A) - dist(O, B)) < 0.01 && Math.abs(dist(O, A) - dist(O, C)) < 0.01;
    readout.push(row("$OA$", f2(dist(O, A))), row("$OB$", f2(dist(O, B))), row("$OC$", f2(dist(O, C))));
    readout.push(<Stat key="eq" kind="axis" ok={eq} label="OA = OB = OC ؟" value={eq ? "نعم ✓" : "…"} />);
    readout.push(<Stat key="w" kind="axis" label="موقع $O$" value={<span className="text-sm">{WHERE[whereInTri(O, A, B, C)]}</span>} />);
  } else if (mode === "alt") {
    const a = dist(B, C);
    const b = dist(C, A);
    const c = dist(A, B);
    const ha = distToLine(A, B, C);
    const hb = distToLine(B, C, A);
    const hc = distToLine(C, A, B);
    readout.push(row("$h_a$", f2(ha)), row("$h_b$", f2(hb)), row("$h_c$", f2(hc)));
    readout.push(
      <Stat key="ar" kind="alt" ok label="$\tfrac{a\,h_a}{2}=\tfrac{b\,h_b}{2}=\tfrac{c\,h_c}{2}$" value={<M>{f1((a * ha) / 2)}</M>} />,
    );
    const w = whereInTri(H, A, B, C);
    readout.push(
      <Stat
        key="w"
        kind="alt"
        label="موقع $H$"
        value={<span className="text-sm">{w === "on" && info.right ? "عند رأس القائمة" : WHERE[w]}</span>}
      />,
    );
    void b;
    void c;
  } else if (mode === "med") {
    const M1 = mid(B, C);
    readout.push(row("$AG$", f2(dist(A, G))), row("$GA'$", f2(dist(G, M1))));
    readout.push(<Stat key="r" kind="med" ok label="$AG \div GA'$" value={<M>{f2(dist(A, G) / (dist(G, M1) || 1))}</M>} />);
    readout.push(<Stat key="r3" kind="med" label="$AG \div AA'$" value={<M>{f2(dist(A, G) / (dist(A, M1) || 1))}</M>} />);
    readout.push(<Stat key="w" kind="med" label="موقع $G$" value={<span className="text-sm">{WHERE[whereInTri(G, A, B, C)]} دائماً</span>} />);
  } else if (mode === "bis") {
    const r = inradius(A, B, C);
    const [P1, P2] = opp(T, 0);
    void P1;
    void P2;
    readout.push(row("$r$ (بُعد $I$ عن $[BC]$)", f2(distToLine(I, B, C))));
    readout.push(row("بُعد $I$ عن $[CA]$", f2(distToLine(I, C, A))), row("بُعد $I$ عن $[AB]$", f2(distToLine(I, A, B))));
    readout.push(<Stat key="eq" kind="bis" ok label="الأبعاد الثلاثة متساوية؟" value={`نعم ✓ (${f2(r)})`} />);
    readout.push(
      <Stat key="ang" kind="bis" label="$\widehat{BIC}$ و $90°+\tfrac{\widehat{A}}{2}$" value={<M>{`${f1(angleAt(B, I, C))}° = ${f1(90 + angleAt(B, A, C) / 2)}°`}</M>} />,
    );
  } else {
    const wO = whereInTri(O, A, B, C);
    const wH = whereInTri(H, A, B, C);
    readout.push(
      <Stat key="o" kind="axis" label="موقع $O$ (محاور)" value={<span className="text-sm">{WHERE[wO]}</span>} />,
      <Stat key="h" kind="alt" label="موقع $H$ (ارتفاعات)" value={<span className="text-sm">{wH === "on" && info.right ? "عند الرأس القائم" : WHERE[wH]}</span>} />,
      <Stat key="g" kind="med" label="موقع $G$ (متوسطات)" value={<span className="text-sm">داخل المثلث دائماً</span>} />,
      <Stat key="i" kind="bis" label="موقع $I$ (منصِّفات)" value={<span className="text-sm">داخل المثلث دائماً</span>} />,
    );
    if (euler) {
      readout.push(
        <Stat
          key="eu"
          ok={dist(O, H) > 0.06}
          label="$HG \div GO$ (خط أويلر)"
          value={dist(O, H) > 0.06 ? <M>{f2(dist(H, G) / (dist(G, O) || 1))}</M> : "تنطبق النقاط"}
        />,
      );
    }
  }

  return (
    <div className="rounded-3xl border border-line bg-white p-3 shadow-soft md:p-5">
      <div className="mb-3 flex flex-wrap gap-2">
        {mode === "all" &&
          (["axis", "alt", "med", "bis"] as Kind[]).map((k) => (
            <Pill key={k} on={show[k]} kind={k} onClick={() => setShow((s) => ({ ...s, [k]: !s[k] }))}>
              {K[k].name}
            </Pill>
          ))}
        <Pill on={marks} onClick={() => setMarks((m) => !m)}>
          العلامات
        </Pill>
        {(mode === "all" || mode === "axis" || mode === "bis") && (
          <Pill on={circ} onClick={() => setCirc((c) => !c)}>
            {mode === "axis" ? "الدائرة المارّة بالرؤوس" : mode === "bis" ? "الدائرة الماسّة داخلاً" : "الدائرتان"}
          </Pill>
        )}
        {mode === "all" && (
          <Pill on={euler} onClick={() => setEuler((e) => !e)}>
            خط أويلر
          </Pill>
        )}
      </div>

      <Board
        box={BOX}
        items={items}
        handles={handles}
        alt="مثلث تفاعلي يمكن تحريك رؤوسه لرؤية المستقيمات المميزة"
        className="border border-line bg-[linear-gradient(rgba(35,52,70,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(35,52,70,0.05)_1px,transparent_1px)] bg-[length:40px_40px] bg-paper/70"
      />

      <p className="mt-2 flex items-center gap-2 text-sm text-muted">
        <Hand size={16} /> <Tx>{hint}</Tx>
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-ink-2">مثلثات جاهزة:</span>
        {presets.map((k) => (
          <Btn key={k} variant="ghost" onClick={() => setT(PRESETS[k].T)} className="!px-3 !py-1.5 text-sm">
            {PRESETS[k].label}
          </Btn>
        ))}
        <Btn variant="soft" onClick={() => setT(randomTri())} className="!px-3 !py-1.5 text-sm">
          <Dice5 size={16} /> عشوائي
        </Btn>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-4">{readout}</div>
      {mode === "all" && (
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-ink-2">
          {(
            [
              ["axis", "O", "مركز الدائرة المحيطة"],
              ["alt", "H", "مركز التعامد"],
              ["med", "G", "مركز الثقل"],
              ["bis", "I", "مركز الدائرة الماسّة"],
            ] as [Kind, string, string][]
          ).map(([k, s, n]) => (
            <span key={k} className="inline-flex items-center gap-2">
              <span className={`inline-block h-3 w-3 rounded-full ${K[k].bg}`} />
              <Tx>{`$${s}$`}</Tx> — {n}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/* ================================================================== */
/*  2. Two-clue tester for the perpendicular bisector                  */
/* ================================================================== */
export function LineTester() {
  const [t, setT] = useState(0.3);
  const [th, setTh] = useState(70);
  const A: P = [2, 3.5];
  const B: P = [10, 3.5];
  const Pp = lerp(A, B, t);
  const d: P = [Math.cos(toRad(th)), Math.sin(toRad(th))];
  const perpOk = th === 90;
  const midOk = Math.abs(t - 0.5) < 1e-9;
  const ok = perpOk && midOk;
  const c = ok ? COL.axis : "#8a97a8";
  const items: Item[] = [
    { t: "seg", a: A, b: B, c: COL.ink, w: 3.4 },
    { t: "pt", p: A, l: "A", c: COL.ink, pos: "w" },
    { t: "pt", p: B, l: "B", c: COL.ink, pos: "e" },
    { t: "pt", p: lerp(A, B, 0.5), c: COL.muted, hollow: true, r: 4.5 },
    { t: "txt", p: lerp(A, B, 0.5), s: "M", math: true, dy: 24, c: COL.muted, size: 16 },
    { t: "line", a: add(Pp, mul(d, -5)), b: add(Pp, mul(d, 5)), c, w: ok ? 3 : 2.4 },
    { t: "pt", p: Pp, c, r: 4.5 },
  ];
  if (perpOk) items.push({ t: "right", at: Pp, d1: t < 0.5 ? B : A, d2: add(Pp, d), c: COL.alt });
  if (midOk) items.push({ t: "tick", a: A, b: Pp, n: 2, c: COL.med }, { t: "tick", a: Pp, b: B, n: 2, c: COL.med });

  const setTSnap = (v: number) => setT(Math.abs(v - 0.5) < 0.03 ? 0.5 : v);
  const setThSnap = (v: number) => setTh(Math.abs(v - 90) < 3 ? 90 : v);

  let verdict: React.ReactNode;
  let tone = "bg-paper-2 text-ink-2";
  if (ok) {
    tone = "bg-axis-soft text-axis-dark";
    verdict = (
      <>
        <b>✔ هذا هو المحور!</b> المستقيم عمودي على <Tx>$[AB]$</Tx> <b>و</b> يمرّ بمنتصفه — الشرطان معاً.
      </>
    );
  } else if (perpOk) {
    tone = "bg-alt-soft text-alt-dark";
    verdict = <>عمودي على القطعة لكنّه <b>لا يمرّ بمنتصفها</b> — شرط واحد فقط، فهو ليس محوراً.</>;
  } else if (midOk) {
    tone = "bg-med-soft text-med-dark";
    verdict = <>يمرّ بمنتصف القطعة لكنّه <b>ليس عمودياً</b> عليها — شرط واحد فقط، فهو ليس محوراً.</>;
  } else {
    verdict = <>لا هو عمودي ولا يمرّ بالمنتصف. حرّك المنزلقين لتحقيق الشرطين معاً.</>;
  }

  return (
    <div className="rounded-3xl border border-line bg-white p-3 shadow-soft md:p-5">
      <Board
        box={[0, 0, 12, 7]}
        w={600}
        items={items}
        alt="قطعة مستقيمة ومستقيم متحرك لاختبار شرطي المحور"
        className="border border-line bg-paper/70"
      />
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <label className="block">
          <div className="mb-1 flex justify-between text-sm font-medium text-ink-2">
            <span>① موضع المستقيم على القطعة</span>
            <span className={midOk ? "font-bold text-med-dark" : ""}>
              <M>{`AP = ${f2(t * 8)}\\ \\text{cm}`}</M> {midOk ? "(المنتصف ✓)" : ""}
            </span>
          </div>
          <input type="range" min={0.1} max={0.9} step={0.01} value={t} onChange={(e) => setTSnap(+e.target.value)} style={{ ["--thumb" as string]: COL.med }} />
        </label>
        <label className="block">
          <div className="mb-1 flex justify-between text-sm font-medium text-ink-2">
            <span>② زاوية ميل المستقيم</span>
            <span className={perpOk ? "font-bold text-alt-dark" : ""}>
              <M>{`${th}^{\\circ}`}</M> {perpOk ? "(عمودي ✓)" : ""}
            </span>
          </div>
          <input type="range" min={30} max={150} step={1} value={th} onChange={(e) => setThSnap(+e.target.value)} style={{ ["--thumb" as string]: COL.alt }} />
        </label>
      </div>
      <div className={`mt-4 rounded-2xl p-4 text-center font-medium leading-9 transition-colors ${tone}`}>{verdict}</div>
    </div>
  );
}

/* ================================================================== */
/*  3. Equidistance laboratory (point M and the axis of [AB])          */
/* ================================================================== */
export function EquiLab() {
  const A: P = [4.5, 3.2];
  const B: P = [9.5, 3.2];
  const AX = 7;
  const [m, setM] = useState<P>([9.6, 6.6]);
  const dA = dist(m, A);
  const dB = dist(m, B);
  const on = Math.abs(m[0] - AX) < 1e-9;
  const setSnap = (p: P) => setM(Math.abs(p[0] - AX) < 0.14 ? [AX, p[1]] : p);
  const items: Item[] = [
    { t: "poly", pts: [[0, 0], [AX, 0], [AX, 8], [0, 8]], fill: "rgba(51,91,123,0.07)" },
    { t: "poly", pts: [[AX, 0], [14, 0], [14, 8], [AX, 8]], fill: "rgba(214,154,28,0.09)" },
    { t: "line", a: [AX, 0], b: [AX, 8], c: COL.axis, w: 3 },
    { t: "right", at: [AX, A[1]], d1: B, d2: [AX, 8], c: COL.axis },
    { t: "tick", a: A, b: [AX, A[1]], n: 2, c: COL.axis },
    { t: "tick", a: [AX, A[1]], b: B, n: 2, c: COL.axis },
    { t: "seg", a: A, b: B, c: COL.ink, w: 3 },
    { t: "seg", a: m, b: A, c: on ? COL.axis : COL.tri, w: 2.6, dash: on ? undefined : "7 5" },
    { t: "seg", a: m, b: B, c: on ? COL.axis : COL.bis, w: 2.6, dash: on ? undefined : "7 5" },
    { t: "pt", p: A, l: "A", c: COL.ink, pos: "w" },
    { t: "pt", p: B, l: "B", c: COL.ink, pos: "e" },
    { t: "txt", p: [1.9, 7.3], s: "منطقة أقرب إلى A", ar: true, c: COL.tri, size: 14, bold: true },
    { t: "txt", p: [11.9, 7.3], s: "منطقة أقرب إلى B", ar: true, c: COL.bis, size: 14, bold: true },
    { t: "txt", p: [AX, 0.45], s: "المحور (d)", ar: true, c: COL.axis, size: 14, bold: true },
  ];
  if (on) items.push({ t: "tick", a: m, b: A, n: 1, c: COL.axis }, { t: "tick", a: m, b: B, n: 1, c: COL.axis });

  const verdict = on ? (
    <>
      <b>✔ <Tx>$M$</Tx> تقع على المحور</b> ← <Tx>{`$MA = MB$`}</Tx>
    </>
  ) : dA < dB ? (
    <>
      <Tx>$M$</Tx> أقرب إلى <Tx>$A$</Tx> ← <Tx>{`$MA < MB$`}</Tx> ← وهي <b>ليست</b> على المحور
    </>
  ) : (
    <>
      <Tx>$M$</Tx> أقرب إلى <Tx>$B$</Tx> ← <Tx>{`$MA > MB$`}</Tx> ← وهي <b>ليست</b> على المحور
    </>
  );

  return (
    <div className="rounded-3xl border border-line bg-white p-3 shadow-soft md:p-5">
      <Board
        box={[0, 0, 14, 8]}
        w={640}
        items={items}
        handles={[{ id: "M", p: m, onMove: setSnap, c: COL.alt, l: "M" }]}
        alt="نقطة متحركة M ومحور القطعة AB لاكتشاف خاصة تساوي البعدين"
        className="border border-line bg-paper/70"
      />
      <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
        <Stat label="$MA$" value={<M>{f2(dA)}</M>} />
        <Stat label="$MB$" value={<M>{f2(dB)}</M>} />
        <Stat label="$|MA-MB|$" value={<M>{f2(Math.abs(dA - dB))}</M>} kind="axis" ok={on} />
        <div className="flex items-center justify-center">
          <Btn variant="soft" kind="axis" onClick={() => setM([AX, m[1]])}>
            اجذب <Tx>$M$</Tx> إلى المحور
          </Btn>
        </div>
      </div>
      <div className={`mt-3 rounded-2xl p-3 text-center leading-9 ${on ? "bg-axis-soft text-axis-dark" : "bg-paper-2 text-ink-2"}`}>{verdict}</div>
    </div>
  );
}

/* ================================================================== */
/*  4. Angle-bisector tester + equidistance lab                        */
/* ================================================================== */
export function BisTester() {
  const [theta, setTheta] = useState(70);
  const [phi, setPhi] = useState(20);
  const V: P = [2, 1.2];
  const ray = (a: number): P => add(V, [10 * Math.cos(toRad(a)), 10 * Math.sin(toRad(a))]);
  const R1 = ray(0);
  const R2 = ray(theta);
  const Rm = ray(phi);
  const ok = Math.abs(phi - theta / 2) < 1e-9;
  const items: Item[] = [
    { t: "poly", pts: [V, R1, R2], fill: "rgba(51,91,123,0.06)" },
    { t: "seg", a: V, b: R1, c: COL.ink, w: 3 },
    { t: "seg", a: V, b: R2, c: COL.ink, w: 3 },
    { t: "seg", a: V, b: Rm, c: ok ? COL.bis : "#8a97a8", w: ok ? 3.4 : 2.6 },
    { t: "arc", at: V, from: R1, to: Rm, r: 54, c: COL.tri, fill: true, l: `${phi}°` },
    { t: "arc", at: V, from: Rm, to: R2, r: 54, c: COL.alt, fill: true, l: `${theta - phi}°` },
    { t: "pt", p: V, l: "A", c: COL.ink, pos: 225 },
  ];
  if (ok) items.push({ t: "arc", at: V, from: R1, to: Rm, r: 66, c: COL.bis }, { t: "arc", at: V, from: Rm, to: R2, r: 66, c: COL.bis });
  return (
    <div className="rounded-3xl border border-line bg-white p-3 shadow-soft md:p-5">
      <Board box={[0, 0, 14, 8]} w={640} items={items} alt="زاوية وشعاع متحرك لاختبار التنصيف" className="border border-line bg-paper/70" />
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <label className="block">
          <div className="mb-1 flex justify-between text-sm font-medium text-ink-2">
            <span>قياس الزاوية كلّها</span>
            <M>{`${theta}^{\\circ}`}</M>
          </div>
          <input
            type="range"
            min={40}
            max={130}
            step={2}
            value={theta}
            onChange={(e) => {
              const v = +e.target.value;
              setTheta(v);
              setPhi((p) => Math.min(p, v - 4));
            }}
            style={{ ["--thumb" as string]: COL.tri }}
          />
        </label>
        <label className="block">
          <div className="mb-1 flex justify-between text-sm font-medium text-ink-2">
            <span>موضع الشعاع الأوسط</span>
            <M>{`${phi}^{\\circ}`}</M>
          </div>
          <input
            type="range"
            min={2}
            max={theta - 2}
            step={1}
            value={phi}
            onChange={(e) => {
              const v = +e.target.value;
              setPhi(Math.abs(v - theta / 2) < 1.6 ? theta / 2 : v);
            }}
            style={{ ["--thumb" as string]: COL.bis }}
          />
        </label>
      </div>
      <div className={`mt-4 rounded-2xl p-4 text-center leading-9 ${ok ? "bg-bis-soft text-bis-dark" : "bg-paper-2 text-ink-2"}`}>
        {ok ? (
          <>
            <b>✔ هذا منصِّف الزاوية!</b> قسَمها إلى زاويتين متساويتين: <Tx>{`$${phi}^{\\circ} = ${theta - phi}^{\\circ}$`}</Tx>
          </>
        ) : (
          <>
            الزاويتان <Tx>{`$${phi}^{\\circ}$`}</Tx> و <Tx>{`$${theta - phi}^{\\circ}$`}</Tx> غير متساويتين — ليس منصِّفاً. جرّب أن تجعلهما متساويتين.
          </>
        )}
      </div>
    </div>
  );
}

export function BisDistLab() {
  const V: P = [1.6, 1.3];
  const theta = 62;
  const u1: P = [1, 0];
  const u2: P = [Math.cos(toRad(theta)), Math.sin(toRad(theta))];
  const R1 = add(V, mul(u1, 12));
  const R2 = add(V, mul(u2, 12));
  const [m, setM] = useState<P>([8.2, 5.8]);
  const snap = (p: P) => {
    const v = sub(p, V);
    const a = toDeg(Math.atan2(v[1], v[0]));
    const rho = Math.hypot(v[0], v[1]);
    const a2 = Math.min(theta - 3, Math.max(3, a));
    const fin = Math.abs(a2 - theta / 2) < 1.6 ? theta / 2 : a2;
    setM(add(V, [rho * Math.cos(toRad(fin)), rho * Math.sin(toRad(fin))]));
  };
  const F1 = add(V, mul(u1, (m[0] - V[0]) * u1[0] + (m[1] - V[1]) * u1[1]));
  const proj = (m[0] - V[0]) * u2[0] + (m[1] - V[1]) * u2[1];
  const F2 = add(V, mul(u2, proj));
  const d1 = dist(m, F1);
  const d2 = dist(m, F2);
  const ang = toDeg(Math.atan2(m[1] - V[1], m[0] - V[0]));
  const on = Math.abs(ang - theta / 2) < 1e-6;
  const bEnd = add(V, [12 * Math.cos(toRad(theta / 2)), 12 * Math.sin(toRad(theta / 2))]);
  const items: Item[] = [
    { t: "poly", pts: [V, R1, R2], fill: "rgba(51,91,123,0.05)" },
    { t: "seg", a: V, b: R1, c: COL.ink, w: 3 },
    { t: "seg", a: V, b: R2, c: COL.ink, w: 3 },
    { t: "seg", a: V, b: bEnd, c: COL.bis, w: 2.8, dash: "9 6" },
    { t: "seg", a: m, b: F1, c: on ? COL.bis : COL.tri, w: 2.6 },
    { t: "seg", a: m, b: F2, c: on ? COL.bis : COL.alt, w: 2.6 },
    { t: "right", at: F1, d1: m, d2: R1, c: COL.ink, s: 10 },
    { t: "right", at: F2, d1: m, d2: R2, c: COL.ink, s: 10 },
    { t: "pt", p: V, l: "A", c: COL.ink, pos: 225 },
    { t: "pt", p: F1, c: COL.ink, r: 3 },
    { t: "pt", p: F2, c: COL.ink, r: 3 },
    { t: "txt", p: add(V, [9.6, 5.9]), s: "المنصِّف", ar: true, c: COL.bis, bold: true, size: 14 },
  ];
  if (on) items.push({ t: "tick", a: m, b: F1, n: 1, c: COL.bis }, { t: "tick", a: m, b: F2, n: 1, c: COL.bis });
  return (
    <div className="rounded-3xl border border-line bg-white p-3 shadow-soft md:p-5">
      <Board
        box={[0, 0, 14, 9]}
        w={640}
        items={items}
        handles={[{ id: "M", p: m, onMove: snap, c: COL.alt, l: "M", pos: "n" }]}
        alt="نقطة متحركة داخل زاوية وبعداها عن ضلعيها"
        className="border border-line bg-paper/70"
      />
      <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4">
        <Stat label="بُعد $M$ عن الضلع السفلي" value={<M>{f2(d1)}</M>} />
        <Stat label="بُعد $M$ عن الضلع العلوي" value={<M>{f2(d2)}</M>} />
        <Stat kind="bis" ok={on} label="الفرق" value={<M>{f2(Math.abs(d1 - d2))}</M>} />
        <div className="flex items-center justify-center">
          <Btn variant="soft" kind="bis" onClick={() => snap(add(V, mul([Math.cos(toRad(theta / 2)), Math.sin(toRad(theta / 2))], dist(V, m))))}>
            اجذب <Tx>$M$</Tx> إلى المنصِّف
          </Btn>
        </div>
      </div>
      <div className={`mt-3 rounded-2xl p-3 text-center leading-9 ${on ? "bg-bis-soft text-bis-dark" : "bg-paper-2 text-ink-2"}`}>
        {on ? (
          <>
            <b>✔ <Tx>$M$</Tx> على المنصِّف</b> ← بُعداها عن ضلعَي الزاوية <b>متساويان</b>
          </>
        ) : (
          <>
            <Tx>$M$</Tx> ليست على المنصِّف ← بُعداها عن الضلعين <b>مختلفان</b>
          </>
        )}
      </div>
    </div>
  );
}

/* ================================================================== */
/*  5. Hanging a triangular plate: where is the centre of mass?        */
/* ================================================================== */
const PL: [P, P, P] = [
  [120, 0],
  [0, 175],
  [205, 190],
];
const PG: P = [(PL[0][0] + PL[1][0] + PL[2][0]) / 3, (PL[0][1] + PL[1][1] + PL[2][1]) / 3];
const W0: P = [300, 46];

function exitT(q: P, dir: P): number {
  let best = 0;
  for (let i = 0; i < 3; i++) {
    const a = PL[i];
    const b = PL[(i + 1) % 3];
    const e = sub(b, a);
    const den = dir[0] * e[1] - dir[1] * e[0];
    if (Math.abs(den) < 1e-9) continue;
    const w = sub(a, q);
    const t = (w[0] * e[1] - w[1] * e[0]) / den;
    const s = (w[0] * dir[1] - w[1] * dir[0]) / den;
    if (t > 1e-6 && s >= -1e-6 && s <= 1 + 1e-6) best = Math.max(best, t);
  }
  return best;
}

export function HangLab() {
  const [hung, setHung] = useState<P[]>([]);
  const [q, setQ] = useState<P | null>(null);
  const [phi, setPhi] = useState(0);
  const [showMed, setShowMed] = useState(false);

  const hang = (p: P) => {
    const v = sub(PG, p);
    let target = 90 - toDeg(Math.atan2(v[1], v[0]));
    target += 360 * Math.round((phi - target) / 360);
    setPhi(target);
    setQ(p);
    setHung((h) => (h.some((x) => dist(x, p) < 3) ? h : [...h, p]));
  };
  const randomEdge = () => {
    const e = Math.floor(Math.random() * 3);
    hang(lerp(PL[e], PL[(e + 1) % 3], 0.25 + Math.random() * 0.5));
  };
  const reset = () => {
    setHung([]);
    setQ(null);
    setPhi(0);
  };

  const anchor = q ?? PG;
  const place = q ? W0 : ([300, 215] as P);
  const tr = `translate(${place[0]}px, ${place[1]}px) rotate(${phi}deg) translate(${-anchor[0]}px, ${-anchor[1]}px)`;
  const pts = PL.map((p) => p.join(",")).join(" ");

  return (
    <div className="rounded-3xl border border-line bg-white p-3 shadow-soft md:p-5">
      <svg viewBox="0 0 600 420" className="block h-auto w-full rounded-2xl border border-line bg-paper/70" role="img" aria-label="صفيحة مثلثية معلّقة من نقطة وخيط شاقول يمرّ بمركز الثقل">
        <rect x="170" y="14" width="260" height="14" rx="7" fill="#c9bfa6" />
        <rect x="170" y="14" width="260" height="5" rx="3" fill="#b8ad92" />
        {q ? <line x1={W0[0]} y1={W0[1]} x2={W0[0]} y2={410} stroke={COL.tri} strokeWidth="2" strokeDasharray="7 6" opacity="0.7" /> : null}
        <g style={{ transform: tr, transition: "transform 1.1s cubic-bezier(.3,.9,.3,1.1)" }}>
          <polygon points={pts} fill="rgba(51,91,123,0.16)" stroke={COL.tri} strokeWidth="3" strokeLinejoin="round" />
          {showMed &&
            PL.map((V, i) => {
              const M1 = mid(PL[(i + 1) % 3], PL[(i + 2) % 3]);
              return <line key={i} x1={V[0]} y1={V[1]} x2={M1[0]} y2={M1[1]} stroke={COL.med} strokeWidth="2.6" />;
            })}
          {hung.map((h, i) => {
            const dir = unit(sub(PG, h));
            const L = exitT(h, dir);
            const e = add(h, mul(dir, L));
            return <line key={i} x1={h[0]} y1={h[1]} x2={e[0]} y2={e[1]} stroke={COL.ink} strokeWidth="2" strokeDasharray="6 5" />;
          })}
          {hung.length >= 2 && (
            <g>
              <circle cx={PG[0]} cy={PG[1]} r="7" fill={COL.alt} stroke="#fff" strokeWidth="2.5" />
              <text x={PG[0] + 14} y={PG[1] + 14} className="fig-math" fontSize="20" fill={COL.alt} stroke="#fbf9f3" strokeWidth="4" paintOrder="stroke">
                G
              </text>
            </g>
          )}
          {PL.map((p, i) => {
            const dx = p[0] - PG[0];
            const dy = p[1] - PG[1];
            const l = Math.hypot(dx, dy);
            return (
              <text key={i} x={p[0] + (dx / l) * 18} y={p[1] + (dy / l) * 18 + 6} textAnchor="middle" className="fig-math" fontSize="20" fill={COL.ink}>
                {"ABC"[i]}
              </text>
            );
          })}
          {q ? <circle cx={q[0]} cy={q[1]} r="5" fill="#fff" stroke={COL.ink} strokeWidth="2.5" /> : null}
        </g>
        {q ? <circle cx={W0[0]} cy={W0[1]} r="4" fill={COL.ink} /> : null}
      </svg>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-ink-2">علّق الصفيحة من:</span>
        {["A", "B", "C"].map((n, i) => (
          <Btn key={n} variant="soft" onClick={() => hang(PL[i])} className="!px-4">
            الرأس <Tx>{`$${n}$`}</Tx>
          </Btn>
        ))}
        <Btn variant="soft" kind="med" onClick={randomEdge}>
          <Dice5 size={16} /> نقطة على ضلع
        </Btn>
        <Pill on={showMed} kind="med" onClick={() => setShowMed((s) => !s)}>
          أظهر المتوسطات
        </Pill>
        <Btn variant="ghost" onClick={reset}>
          <Eraser size={16} /> مسح
        </Btn>
      </div>
      <div
        className={`mt-3 rounded-2xl p-3 text-center leading-9 ${hung.length >= 2 ? "bg-alt-soft text-alt-dark" : "bg-paper-2 text-ink-2"}`}
      >
        {hung.length === 0 && <>اضغط على أحد الأزرار لتعليق الصفيحة؛ ستستقرّ بحيث يكون مركز ثقلها تحت نقطة التعليق مباشرةً.</>}
        {hung.length === 1 && <>خيط الشاقول يمرّ بمركز الثقل. علّق الصفيحة الآن من نقطة <b>أخرى</b>…</>}
        {hung.length >= 2 && (
          <>
            <Check size={16} className="inline" /> الخطّان الشاقوليّان يتقاطعان في نقطة واحدة <Tx>$G$</Tx> — وهي <b>مركز الثقل</b>. فعّل «أظهر المتوسطات» لترى أنّها تمرّ بالنقطة نفسها!
          </>
        )}
      </div>
    </div>
  );
}

/* helper re-exports so content files stay small */
export { circumradius };
