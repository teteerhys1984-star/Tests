import type { ReactNode } from "react";
import {
  type P,
  mid,
  centroid,
  circumcenter,
  incenter,
  inradius,
  orthocenter,
  bisectorFoot,
  dist,
  triFromAngles,
} from "../lib/geo";
import { COL, FigFrame, Lbl, Dot, Seg, RightMark, Tick, Arc, ArcLabel, Tag, SegLabel, Poly } from "./svgkit";

const X = ({ c = "x" }: { c?: string }) => <tspan className="kx">{c}</tspan>;
const V = ({ p, t, dx = 0, dy = 0, color = COL.ink }: { p: P; t: string; dx?: number; dy?: number; color?: string }) => (
  <Lbl p={p} t={t} dx={dx} dy={dy} color={color} size={21} weight={500} />
);

type FigProps = { solved?: boolean };

/* ---------- 1 ---------- */
export function Fig1({ solved }: FigProps) {
  const A: P = [210, 48], B: P = [60, 232], C: P = [360, 232], M: P = [210, 232];
  return (
    <FigFrame caption={solved ? "AM متوسط وارتفاع ومحور في آنٍ واحد" : "الشكل: المثلث ABC و AM ⟂ BC"}>
      <Poly points={[A, B, C]} />
      <Seg a={A} b={M} color={COL.clay} w={3.5} />
      <RightMark at={M} t1={A} t2={C} />
      <Tick a={B} b={M} />
      <Tick a={M} b={C} />
      {solved && (
        <>
          <Tick a={A} b={B} n={2} color={COL.sky} />
          <Tick a={A} b={C} n={2} color={COL.sky} />
          <Tag p={[320, 70]} text="AB = AC" color={COL.sky} />
        </>
      )}
      {[A, B, C, M].map((p, i) => <Dot key={i} p={p} color={i === 3 ? COL.clay : COL.ink} />)}
      <V p={A} t="A" dy={-18} />
      <V p={B} t="B" dx={-16} dy={6} />
      <V p={C} t="C" dx={16} dy={6} />
      <V p={M} t="M" dy={20} color={COL.clay} />
    </FigFrame>
  );
}

/* ---------- 2 ---------- */
export function Fig2({ solved }: FigProps) {
  const A: P = [250, 40], B: P = [50, 232], C: P = [370, 232];
  const M = mid(B, C), N = mid(A, C), L = mid(A, B), G = centroid(A, B, C);
  return (
    <FigFrame caption={solved ? "AG = 2·GM ومنه AM = 3·GM" : "الشكل: ثلاثة متوسطات تتقاطع في G"}>
      <Poly points={[A, B, C]} />
      <Seg a={B} b={N} color={COL.sky} w={2} dash="6 5" />
      <Seg a={C} b={L} color={COL.sky} w={2} dash="6 5" />
      <Seg a={A} b={G} color={COL.clay} w={4} />
      <Seg a={G} b={M} color={COL.teal} w={4} />
      {[M, N, L].map((p, i) => <Dot key={i} p={p} r={3.5} color={COL.sky} />)}
      <Dot p={G} r={7} color={COL.gold} />
      {[A, B, C].map((p, i) => <Dot key={i} p={p} />)}
      <V p={A} t="A" dy={-18} />
      <V p={B} t="B" dx={-16} dy={6} />
      <V p={C} t="C" dx={16} dy={6} />
      <V p={M} t="M" dy={20} />
      <V p={N} t="N" dx={16} dy={-6} color={COL.sky} />
      <V p={L} t="L" dx={-16} dy={-6} color={COL.sky} />
      <V p={G} t="G" dx={-17} dy={-6} color="#a47d1d" />
      <SegLabel a={G} b={M} t={solved ? "2.5 cm" : "GM = 2.5 cm"} off={solved ? 22 : 34} color={COL.teal} flip />
      {solved && (
        <>
          <SegLabel a={A} b={G} t="AG = 5 cm" off={26} color={COL.clay} />
          <Tag p={[110, 100]} text="AM = 7.5 cm" color={COL.clay} />
        </>
      )}
    </FigFrame>
  );
}

/* ---------- 3 ---------- */
export function Fig3({ solved }: FigProps) {
  const A: P = [130, 232], B: P = [290, 232], N: P = [210, 232], P_: P = [210, 62];
  return (
    <FigFrame caption={solved ? "x = 4 ، ومنه PA = PB = 14" : "الشكل: P على محور القطعة AB"}>
      <Seg a={[210, 26]} b={[210, 268]} color={COL.plum} w={2} dash="7 6" />
      <Seg a={A} b={B} color={COL.ink} w={3.5} />
      <Seg a={P_} b={A} color={COL.clay} w={3} />
      <Seg a={P_} b={B} color={COL.sky} w={3} />
      <Seg a={P_} b={N} color={COL.plum} w={2} dash="3 4" />
      <RightMark at={N} t1={P_} t2={B} />
      <Tick a={A} b={N} />
      <Tick a={N} b={B} />
      {[A, B].map((p, i) => <Dot key={i} p={p} />)}
      <Dot p={N} r={4} color={COL.plum} />
      <Dot p={P_} r={6} color={COL.gold} />
      <V p={A} t="A" dx={-16} dy={4} />
      <V p={B} t="B" dx={16} dy={4} />
      <V p={N} t="N" dy={20} color={COL.plum} />
      <V p={P_} t="P" dy={-18} />
      <SegLabel
        a={P_}
        b={A}
        t={solved ? "14" : <><tspan className="kn">3</tspan><X />+2</>}
        off={-22}
        color={COL.clay}
        size={17}
      />
      <SegLabel
        a={P_}
        b={B}
        t={solved ? "14" : <>5<X />−6</>}
        off={22}
        color={COL.sky}
        size={17}
      />
      {solved && (
        <>
          <Tag p={[330, 130]} text="x = 4" color={COL.teal} />
          <SegLabel a={P_} b={N} t="4√10" off={-22} color={COL.plum} />
          <Lbl p={[170, 252]} t="6" size={14} cls="kn" color={COL.ink} />
          <Lbl p={[250, 252]} t="6" size={14} cls="kn" color={COL.ink} />
        </>
      )}
      {!solved && <Lbl p={[340, 40]} t="AB = 12 cm" size={14} cls="kn" color={COL.ink} anchor="middle" />}
    </FigFrame>
  );
}

/* ---------- 4 ---------- */
export function Fig4({ solved }: FigProps) {
  const A: P = [210, 205], C: P = [370, 205], B: P = [120, 58], H: P = [120, 205];
  return (
    <FigFrame caption={solved ? "BH ⟂ AC حتى لو كان H خارج القطعة AC" : "الشكل: مثلث منفرج عند A"}>
      <Seg a={[40, 205]} b={A} color={COL.sky} w={2.5} dash="7 6" />
      <Poly points={[A, B, C]} />
      <Seg a={B} b={H} color={COL.clay} w={3.2} dash="8 5" />
      <RightMark at={H} t1={B} t2={C} />
      <Arc at={A} p1={B} p2={C} r={30} color={COL.plum} />
      <ArcLabel at={A} p1={B} p2={C} r={52} t={solved ? "> 90°" : "منفرجة"} color={COL.plum} size={13} />
      {[A, B, C].map((p, i) => <Dot key={i} p={p} />)}
      <Dot p={H} color={COL.clay} />
      <V p={A} t="A" dx={14} dy={-20} />
      <V p={B} t="B" dy={-18} />
      <V p={C} t="C" dx={16} dy={4} />
      <V p={H} t="H" dy={22} color={COL.clay} />
      {solved && (
        <>
          <Tag p={[78, 140]} text="90°" color={COL.clay} />
          <Tag p={[290, 245]} text="H خارج القطعة AC" color={COL.sky} cls="ar" size={13} />
        </>
      )}
    </FigFrame>
  );
}

/* ---------- 5 ---------- */
export function Fig5({ solved }: FigProps) {
  const { A, B, C } = triFromAngles(70, 68, [50, 238], 310);
  const D = bisectorFoot(A, B, C);
  return (
    <FigFrame caption={solved ? "35° + 35° = 70° ومنه C = 42°" : "الشكل: AD منصف للزاوية A"}>
      <Poly points={[A, B, C]} />
      <Seg a={A} b={D} color={COL.clay} w={3.2} />
      <Arc at={A} p1={B} p2={D} r={34} color={COL.sky} />
      <Arc at={A} p1={D} p2={C} r={44} color={COL.teal} />
      <ArcLabel at={A} p1={B} p2={D} r={80} t={solved ? "35°" : <><tspan className="kn">3</tspan><X />+5</>} color={COL.sky} size={13} />
      <ArcLabel at={A} p1={D} p2={C} r={80} t={solved ? "35°" : <><tspan className="kn">2</tspan><X />+15</>} color={COL.teal} size={13} />
      <Arc at={B} p1={A} p2={C} r={30} color={COL.plum} />
      <ArcLabel at={B} p1={A} p2={C} r={52} t="68°" color={COL.plum} size={13} />
      {solved && (
        <>
          <Arc at={C} p1={A} p2={B} r={30} color={COL.gold} />
          <ArcLabel at={C} p1={A} p2={B} r={54} t="42°" color="#a47d1d" size={13} />
        </>
      )}
      {[A, B, C].map((p, i) => <Dot key={i} p={p} />)}
      <Dot p={D} color={COL.clay} />
      <V p={A} t="A" dy={-18} />
      <V p={B} t="B" dx={-16} dy={6} />
      <V p={C} t="C" dx={16} dy={6} />
      <V p={D} t="D" dy={20} color={COL.clay} />
    </FigFrame>
  );
}

/* ---------- 6 ---------- */
export function Fig6({ solved }: FigProps) {
  const B: P = [130, 242], C: P = [290, 242], M: P = [210, 242], A: P = [210, 50];
  return (
    <FigFrame caption={solved ? "ثلاثية فيثاغورية: 5 – 12 – 13" : "الشكل: مثلث متساوي الساقين (رُسم بمقياس)"}>
      <Poly points={[A, B, C]} />
      <Seg a={A} b={M} color={COL.clay} w={3.5} />
      <RightMark at={M} t1={A} t2={C} />
      <Tick a={A} b={B} n={2} color={COL.sky} />
      <Tick a={A} b={C} n={2} color={COL.sky} />
      <Tick a={B} b={M} />
      <Tick a={M} b={C} />
      {solved && (
        <>
          <Arc at={A} p1={B} p2={M} r={32} color={COL.teal} />
          <Arc at={A} p1={M} p2={C} r={42} color={COL.plum} />
        </>
      )}
      {[A, B, C, M].map((p, i) => <Dot key={i} p={p} color={i === 3 ? COL.clay : COL.ink} />)}
      <V p={A} t="A" dy={-18} />
      <V p={B} t="B" dx={-16} dy={6} />
      <V p={C} t="C" dx={16} dy={6} />
      <V p={M} t="M" dx={14} dy={-14} color={COL.clay} />
      <SegLabel a={A} b={B} t="13 cm" off={-26} color={COL.sky} />
      <SegLabel a={A} b={C} t="13 cm" off={26} color={COL.sky} />
      <Lbl p={[210, 268]} t={solved ? "BM = MC = 5 cm" : "BC = 10 cm"} size={14} cls="kn" weight={600} />
      {solved && <SegLabel a={A} b={M} t="AM = 12" off={-28} color={COL.clay} size={15} />}
    </FigFrame>
  );
}

/* ---------- 7 ---------- */
export function Fig7({ solved }: FigProps) {
  const A: P = [100, 62], B: P = [340, 62], C: P = [290, 224], D: P = [50, 224];
  const O = mid(A, C), M = mid(A, B), G = centroid(A, B, C);
  return (
    <FigFrame caption={solved ? "G مركز ثقل المثلث ABC حيث BG : GO = 2 : 1" : "الشكل: متوازي أضلاع وقطراه، والمثلث ABC"}>
      <Poly points={[A, B, C, D]} fill="rgba(91,134,163,0.08)" stroke={COL.sky} w={2.5} />
      <Poly points={[A, B, C]} fill="rgba(63,125,116,0.16)" stroke={COL.teal} w={3} />
      <Seg a={B} b={D} color={COL.sky} w={2} dash="6 5" />
      <Seg a={B} b={O} color={COL.clay} w={3.4} />
      <Seg a={C} b={M} color={COL.plum} w={3.4} />
      <Tick a={A} b={O} color={COL.gold} />
      <Tick a={O} b={C} color={COL.gold} />
      <Tick a={A} b={M} n={2} color={COL.gold} />
      <Tick a={M} b={B} n={2} color={COL.gold} />
      {[A, B, C, D].map((p, i) => <Dot key={i} p={p} />)}
      <Dot p={O} color={COL.clay} />
      <Dot p={M} color={COL.plum} />
      <Dot p={G} r={6.5} color={COL.gold} />
      <V p={A} t="A" dx={-14} dy={-14} />
      <V p={B} t="B" dx={14} dy={-14} />
      <V p={C} t="C" dx={16} dy={10} />
      <V p={D} t="D" dx={-16} dy={10} />
      <V p={O} t="O" dx={-14} dy={14} color={COL.clay} />
      <V p={M} t="M" dy={-18} color={COL.plum} />
      <V p={G} t="G" dx={-14} dy={-14} color="#a47d1d" />
      {solved ? (
        <>
          <SegLabel a={B} b={G} t="BG = 12" off={-20} color={COL.clay} size={14} />
          <SegLabel a={G} b={O} t="GO = 6" off={-22} color={COL.clay} size={14} />
        </>
      ) : (
        <Tag p={[362, 196]} text="BO = 18 cm" color={COL.clay} />
      )}
    </FigFrame>
  );
}

/* ---------- 8 ---------- */
export function Fig8({ solved }: FigProps) {
  const A: P = [310, 46], B: P = [60, 232], C: P = [350, 232];
  const M = mid(B, C);
  const H: P = [310, 232];
  return (
    <FigFrame caption={solved ? "المتوسط AM والارتفاع AH مستقيمان مختلفان" : "هل كل متوسط هو ارتفاع؟"}>
      <Poly points={[A, B, C]} />
      <Seg a={A} b={M} color={COL.clay} w={3.5} />
      {solved ? (
        <>
          <Seg a={A} b={H} color={COL.sky} w={3.5} />
          <RightMark at={H} t1={A} t2={B} />
          <Tick a={B} b={M} />
          <Tick a={M} b={C} />
          <Tag p={[120, 70]} text="متوسط AM" color={COL.clay} cls="ar" size={14} />
          <Tag p={[120, 110]} text="ارتفاع AH" color={COL.sky} cls="ar" size={14} />
          <V p={H} t="H" dx={12} dy={20} color={COL.sky} />
        </>
      ) : (
        <>
          <Tag p={[130, 70]} text="متوسط؟" color={COL.clay} cls="ar" size={14} />
          <Tag p={[130, 110]} text="ارتفاع؟" color={COL.sky} cls="ar" size={14} />
        </>
      )}
      {[A, B, C].map((p, i) => <Dot key={i} p={p} />)}
      <Dot p={M} color={COL.clay} />
      <V p={A} t="A" dy={-18} />
      <V p={B} t="B" dx={-16} dy={6} />
      <V p={C} t="C" dx={16} dy={6} />
      <V p={M} t="M" dx={-4} dy={20} color={COL.clay} />
    </FigFrame>
  );
}

/* ---------- 9 ---------- */
export function triangle9(): { A: P; B: P; C: P } {
  return { A: [210, 52], B: [105, 214], C: [322, 202] };
}
export function Fig9({ solved }: FigProps) {
  const { A, B, C } = triangle9();
  const O = circumcenter(A, B, C), G = centroid(A, B, C), I = incenter(A, B, C), H = orthocenter(A, B, C);
  const R = dist(O, A), r = inradius(A, B, C);
  return (
    <FigFrame caption={solved ? "خط أويلر: O و G و H على استقامة واحدة" : "الشكل: أربع نقاط مميزة O ، H ، G ، I"}>
      {solved && (
        <>
          <circle cx={O[0]} cy={O[1]} r={R} fill="none" stroke={COL.plum} strokeWidth={2} strokeDasharray="6 6" opacity={0.8} />
          <circle cx={I[0]} cy={I[1]} r={r} fill="rgba(91,134,163,0.12)" stroke={COL.sky} strokeWidth={2} />
          <Seg a={O} b={H} color={COL.gold} w={2.4} dash="2 5" />
        </>
      )}
      <Poly points={[A, B, C]} />
      {[A, B, C].map((p, i) => <Dot key={i} p={p} />)}
      <Dot p={O} r={6} color={COL.plum} />
      <Dot p={H} r={6} color={COL.clay} />
      <Dot p={G} r={6} color={COL.teal} />
      <Dot p={I} r={6} color={COL.sky} />
      <V p={A} t="A" dy={-16} />
      <V p={B} t="B" dx={-16} dy={4} />
      <V p={C} t="C" dx={16} dy={4} />
      <V p={O} t="O" dx={-13} dy={-12} color={COL.plum} />
      <V p={H} t="H" dx={13} dy={-12} color={COL.clay} />
      <V p={G} t="G" dx={-4} dy={17} color={COL.teal} />
      <V p={I} t="I" dx={-12} dy={14} color={COL.sky} />
    </FigFrame>
  );
}

/* ---------- 10 ---------- */
export function Fig10({ solved }: FigProps) {
  const { A, B, C } = triFromAngles(50, 70, [112, 246], 196);
  const M = mid(B, C), G = centroid(A, B, C), I = incenter(A, B, C);
  const DA = bisectorFoot(A, B, C);
  const DB = bisectorFoot(B, A, C);
  return (
    <FigFrame caption={solved ? "C = 60° ،  ∠AIB = 90° + C/2 = 120°" : "الشكل: المتوسط AM ومنصفا الزاويتين A و B"}>
      <Poly points={[A, B, C]} />
      <Seg a={B} b={DB} color={COL.plum} w={2.2} dash="7 5" />
      <Seg a={A} b={DA} color={COL.sky} w={2.2} dash="7 5" />
      <Seg a={A} b={M} color={COL.clay} w={3.6} />
      <Tick a={B} b={M} />
      <Tick a={M} b={C} />
      {solved ? (
        <>
          <Arc at={A} p1={B} p2={DA} r={30} color={COL.sky} />
          <Arc at={A} p1={DA} p2={C} r={38} color={COL.sky} />
          <ArcLabel at={A} p1={B} p2={DA} r={74} t="25°" color={COL.sky} size={12} />
          <ArcLabel at={A} p1={DA} p2={C} r={74} t="25°" color={COL.sky} size={12} />
          <Arc at={B} p1={A} p2={DB} r={28} color={COL.plum} />
          <Arc at={B} p1={DB} p2={C} r={36} color={COL.plum} />
          <ArcLabel at={B} p1={A} p2={DB} r={64} t="35°" color={COL.plum} size={12} />
          <ArcLabel at={B} p1={DB} p2={C} r={64} t="35°" color={COL.plum} size={12} />
          <Arc at={C} p1={A} p2={B} r={28} color={COL.gold} />
          <ArcLabel at={C} p1={A} p2={B} r={50} t="60°" color="#a47d1d" size={13} />
          <Dot p={I} r={5.5} color={COL.plum} />
          <Dot p={G} r={5.5} color={COL.gold} />
          <V p={I} t="I" dx={-14} dy={8} color={COL.plum} />
          <V p={G} t="G" dx={14} dy={8} color="#a47d1d" />
          <Tag p={[350, 90]} text="AG = 12 cm" color={COL.clay} />
          <Tag p={[350, 126]} text="GM = 6 cm" color={COL.teal} />
          <Tag p={[350, 162]} text="∠AIB = 120°" color={COL.plum} />
        </>
      ) : (
        <>
          <Arc at={A} p1={B} p2={C} r={30} color={COL.sky} />
          <ArcLabel at={A} p1={B} p2={C} r={56} t="50°" color={COL.sky} size={13} />
          <Arc at={B} p1={A} p2={C} r={30} color={COL.plum} />
          <ArcLabel at={B} p1={A} p2={C} r={54} t="70°" color={COL.plum} size={13} />
          <Tag p={[350, 100]} text="AM = 18 cm" color={COL.clay} />
        </>
      )}
      {[A, B, C].map((p, i) => <Dot key={i} p={p} />)}
      <Dot p={M} color={COL.clay} />
      <V p={A} t="A" dy={-17} />
      <V p={B} t="B" dx={-16} dy={6} />
      <V p={C} t="C" dx={16} dy={6} />
      <V p={M} t="M" dy={20} color={COL.clay} />
    </FigFrame>
  );
}

export const FIGURES: Record<number, (p: FigProps) => ReactNode> = {
  1: Fig1,
  2: Fig2,
  3: Fig3,
  4: Fig4,
  5: Fig5,
  6: Fig6,
  7: Fig7,
  8: Fig8,
  9: Fig9,
  10: Fig10,
};
