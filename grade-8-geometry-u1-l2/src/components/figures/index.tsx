import type { ReactNode } from 'react';
import {
  Arrow,
  CircleShape,
  Dot,
  FigureNote,
  FigureSvg,
  Label,
  LengthLabel,
  LineThrough,
  ParallelMarks,
  RightAngle,
  Seg,
  Ticks,
  makeProjection,
} from './primitives';
import {
  challenge,
  congruentTriangles,
  imageOfCircle,
  imageOfLines,
  imageOfSegment,
  midlineFirst,
  midlineProof,
  midlineSecond,
  midpointsTriangle,
  parallelogramDiagonals,
  parallelogramReflection,
  proportionality,
  translatedTriangle,
  translationBasic,
  type FigureId,
} from '../../geometry/figures';

/* ------------------------------------------------------------------ */
/* ١ — الانسحاب                                                        */
/* ------------------------------------------------------------------ */

function TranslationBasicFigure() {
  const f = translationBasic;
  const p = makeProjection(
    [f.A, f.B, f.C, f.A2, f.B2, f.C2, f.P, f.P1, f.P2, f.P3],
    40,
    36,
  );
  return (
    <FigureSvg
      projection={p}
      label="مثلث ABC وصورته A′B′C′ وفق انسحاب، والنقطة P مع ثلاث نقاط مرشحة P₁ و P₂ و P₃"
    >
      <Seg p={p} a={f.A} b={f.B} />
      <Seg p={p} a={f.B} b={f.C} />
      <Seg p={p} a={f.C} b={f.A} />
      <Seg p={p} a={f.A2} b={f.B2} dashed />
      <Seg p={p} a={f.B2} b={f.C2} dashed />
      <Seg p={p} a={f.C2} b={f.A2} dashed />
      <Seg p={p} a={f.B} b={f.B2} dashed />
      <Seg p={p} a={f.C} b={f.C2} dashed />
      <Arrow p={p} from={f.A} to={f.A2} />
      <Dot p={p} at={f.A} />
      <Dot p={p} at={f.B} />
      <Dot p={p} at={f.C} />
      <Dot p={p} at={f.A2} />
      <Dot p={p} at={f.B2} />
      <Dot p={p} at={f.C2} />
      <Dot p={p} at={f.P} />
      <Dot p={p} at={f.P1} />
      <Dot p={p} at={f.P2} />
      <Dot p={p} at={f.P3} />
      <Label p={p} at={f.A} dx={-13} dy={12}>A</Label>
      <Label p={p} at={f.B} dx={8} dy={14}>B</Label>
      <Label p={p} at={f.C} dx={-4} dy={-15}>C</Label>
      <Label p={p} at={f.A2} dx={-13} dy={12}>A′</Label>
      <Label p={p} at={f.B2} dx={6} dy={15}>B′</Label>
      <Label p={p} at={f.C2} dx={14} dy={-6}>C′</Label>
      <Label p={p} at={f.P} dx={-14} dy={-4}>P</Label>
      <Label p={p} at={f.P1} dx={12} dy={-10} sub>P₁</Label>
      <Label p={p} at={f.P2} dx={-12} dy={-8} sub>P₂</Label>
      <Label p={p} at={f.P3} dx={12} dy={-10} sub>P₃</Label>
      <LengthLabel p={p} a={f.A} b={f.A2} gap={15} awayFrom={f.C}>5 cm</LengthLabel>
    </FigureSvg>
  );
}

/* ------------------------------------------------------------------ */
/* ٢ — متوازي الأضلاع                                                  */
/* ------------------------------------------------------------------ */

function ParallelogramFigure() {
  const f = parallelogramDiagonals;
  const p = makeProjection([f.A, f.B, f.C, f.D, f.O], 40, 40);
  return (
    <FigureSvg
      projection={p}
      label="متوازي الأضلاع ABCD وقطراه AC و BD المتقاطعان في O، حيث AC يساوي 12 و BD يساوي 8"
    >
      <Seg p={p} a={f.A} b={f.B} />
      <Seg p={p} a={f.B} b={f.C} />
      <Seg p={p} a={f.C} b={f.D} />
      <Seg p={p} a={f.D} b={f.A} />
      <Seg p={p} a={f.A} b={f.C} accent />
      <Seg p={p} a={f.B} b={f.D} accent />
      <Dot p={p} at={f.A} />
      <Dot p={p} at={f.B} />
      <Dot p={p} at={f.C} />
      <Dot p={p} at={f.D} />
      <Dot p={p} at={f.O} />
      <Label p={p} at={f.A} dx={-15} dy={0}>A</Label>
      <Label p={p} at={f.B} dx={-2} dy={-16}>B</Label>
      <Label p={p} at={f.C} dx={15} dy={0}>C</Label>
      <Label p={p} at={f.D} dx={2} dy={16}>D</Label>
      <Label p={p} at={f.O} dx={13} dy={13}>O</Label>
      <LengthLabel p={p} a={f.A} b={f.O} side={1} gap={16}>AC = 12 cm</LengthLabel>
      <LengthLabel p={p} a={f.B} b={f.O} side={1} gap={16}>BD = 8 cm</LengthLabel>
    </FigureSvg>
  );
}

/* ------------------------------------------------------------------ */
/* ٣ — صور المستقيم والقطعة والدائرة                                    */
/* ------------------------------------------------------------------ */

function ImageOfSegmentFigure() {
  const f = imageOfSegment;
  const p = makeProjection([f.A, f.B, f.A2, f.B2], 44, 34);
  return (
    <FigureSvg projection={p} label="القطعة AB وصورتها A′B′ وفق انسحاب">
      <Seg p={p} a={f.A} b={f.B} />
      <Seg p={p} a={f.A2} b={f.B2} dashed />
      <Arrow p={p} from={f.A} to={f.A2} />
      <Dot p={p} at={f.A} />
      <Dot p={p} at={f.B} />
      <Dot p={p} at={f.A2} />
      <Dot p={p} at={f.B2} />
      <Label p={p} at={f.A} dx={-12} dy={12}>A</Label>
      <Label p={p} at={f.B} dx={10} dy={12}>B</Label>
      <Label p={p} at={f.A2} dx={-14} dy={-6}>A′</Label>
      <Label p={p} at={f.B2} dx={6} dy={-14}>B′</Label>
      <LengthLabel p={p} a={f.A} b={f.B} gap={17} awayFrom={f.A2}>AB = 7 cm</LengthLabel>
    </FigureSvg>
  );
}

function ImageOfLinesFigure() {
  const f = imageOfLines;
  const p = makeProjection([f.C, f.D, f.C2, f.D2, f.F, f.E2], 40, 42);
  return (
    <FigureSvg
      projection={p}
      label="المستقيم d والعمودي عليه e، وصورتهما d′ و e′ وفق انسحاب، مع علامة زاوية قائمة عند G"
    >
      <LineThrough p={p} a={f.C} b={f.D} />
      <LineThrough p={p} a={f.E} b={f.F} />
      <LineThrough p={p} a={f.C2} b={f.D2} dashed />
      <LineThrough p={p} a={f.E2} b={f.F2} dashed />
      <RightAngle projection={p} p={f.G} a={f.D} b={f.E} />
      <Dot p={p} at={f.G} />
      <Label p={p} at={f.G} dx={-21} dy={14}>G</Label>
      <Label p={p} at={f.D} dx={16} dy={-12}>(d)</Label>
      <Label p={p} at={f.D2} dx={16} dy={-12}>(d′)</Label>
      <Label p={p} at={f.E} dx={-15} dy={-10}>(e)</Label>
      <Label p={p} at={f.E2} dx={-15} dy={-10}>(e′)</Label>
    </FigureSvg>
  );
}

function ImageOfCircleFigure() {
  const f = imageOfCircle;
  const p = makeProjection(
    [
      [f.O[0] - f.r, f.O[1] - f.r],
      [f.O[0] + f.r, f.O[1] + f.r],
      [f.O2[0] - f.r, f.O2[1] - f.r],
      [f.O2[0] + f.r, f.O2[1] + f.r],
    ],
    40,
    40,
  );
  return (
    <FigureSvg projection={p} label="دائرة مركزها O وصورتها وفق انسحاب، مركزها O′">
      <CircleShape p={p} c={f.O} r={f.r} />
      <CircleShape p={p} c={f.O2} r={f.r} dashed />
      <Arrow p={p} from={f.O} to={f.O2} />
      <Dot p={p} at={f.O} />
      <Dot p={p} at={f.O2} />
      <Label p={p} at={f.O} dx={-13} dy={-2}>O</Label>
      <Label p={p} at={f.O2} dx={13} dy={-2}>O′</Label>
    </FigureSvg>
  );
}

/* ------------------------------------------------------------------ */
/* ٤ — تطابق المثلثين                                                  */
/* ------------------------------------------------------------------ */

function CongruentTrianglesFigure() {
  const f = congruentTriangles;
  const p = makeProjection([f.A, f.B, f.C, f.D], 52, 40);
  return (
    <FigureSvg
      projection={p}
      label="رباعي ABCD قطرُه AC، حيث AB يساوي AD و BC يساوي DC، وعلامات تساوي الأضلاع مرسومة"
    >
      <Seg p={p} a={f.A} b={f.B} />
      <Seg p={p} a={f.B} b={f.C} />
      <Seg p={p} a={f.C} b={f.D} />
      <Seg p={p} a={f.D} b={f.A} />
      <Seg p={p} a={f.A} b={f.C} accent />
      <Ticks p={p} a={f.A} b={f.B} count={1} />
      <Ticks p={p} a={f.A} b={f.D} count={1} />
      <Ticks p={p} a={f.B} b={f.C} count={2} />
      <Ticks p={p} a={f.D} b={f.C} count={2} />
      <Dot p={p} at={f.A} />
      <Dot p={p} at={f.B} />
      <Dot p={p} at={f.C} />
      <Dot p={p} at={f.D} />
      <Label p={p} at={f.A} dx={-16} dy={0}>A</Label>
      <Label p={p} at={f.B} dx={-2} dy={-16}>B</Label>
      <Label p={p} at={f.C} dx={16} dy={0}>C</Label>
      <Label p={p} at={f.D} dx={2} dy={16}>D</Label>
      <LengthLabel p={p} a={f.A} b={f.B} gap={19} awayFrom={f.D} at={0.36}>5 cm</LengthLabel>
      <LengthLabel p={p} a={f.A} b={f.D} gap={19} awayFrom={f.B} at={0.36}>5 cm</LengthLabel>
      <LengthLabel p={p} a={f.B} b={f.C} gap={19} awayFrom={f.A} at={0.36}>4 cm</LengthLabel>
      <LengthLabel p={p} a={f.D} b={f.C} gap={19} awayFrom={f.A} at={0.36}>4 cm</LengthLabel>
    </FigureSvg>
  );
}

/* ------------------------------------------------------------------ */
/* ٥ — صورة مثلث والرباعي ABB′A′                                        */
/* ------------------------------------------------------------------ */

function TranslatedTriangleFigure() {
  const f = translatedTriangle;
  const p = makeProjection([f.A, f.B, f.C, f.A2, f.B2, f.C2], 44, 36);
  const poly = [f.A, f.B, f.B2, f.A2]
    .map((pt) => {
      const s = p.project(pt);
      return `${s.x},${s.y}`;
    })
    .join(' ');
  return (
    <FigureSvg
      projection={p}
      label="مثلث ABC وصورته A′B′C′ وفق انسحاب، والرباعي ABB′A′ مظلل"
    >
      <polygon points={poly} className="fill-shape" />
      <Seg p={p} a={f.A} b={f.B} />
      <Seg p={p} a={f.B} b={f.C} />
      <Seg p={p} a={f.C} b={f.A} />
      <Seg p={p} a={f.A2} b={f.B2} dashed />
      <Seg p={p} a={f.B2} b={f.C2} dashed />
      <Seg p={p} a={f.C2} b={f.A2} dashed />
      <Arrow p={p} from={f.A} to={f.A2} />
      <Seg p={p} a={f.B} b={f.B2} dashed />
      <Dot p={p} at={f.A} />
      <Dot p={p} at={f.B} />
      <Dot p={p} at={f.C} />
      <Dot p={p} at={f.A2} />
      <Dot p={p} at={f.B2} />
      <Dot p={p} at={f.C2} />
      <Label p={p} at={f.A} dx={-14} dy={12}>A</Label>
      <Label p={p} at={f.B} dx={4} dy={15}>B</Label>
      <Label p={p} at={f.C} dx={-12} dy={-12}>C</Label>
      <Label p={p} at={f.A2} dx={-5} dy={-17}>A′</Label>
      <Label p={p} at={f.B2} dx={8} dy={14}>B′</Label>
      <Label p={p} at={f.C2} dx={10} dy={-12}>C′</Label>
      <LengthLabel p={p} a={f.A} b={f.B} gap={16} awayFrom={f.C}>7 cm</LengthLabel>
    </FigureSvg>
  );
}

/* ------------------------------------------------------------------ */
/* ٦ — المنتصف الأول                                                   */
/* ------------------------------------------------------------------ */

function MidlineFirstFigure() {
  const f = midlineFirst;
  const p = makeProjection([f.A, f.B, f.C, f.M, f.N], 38, 36);
  return (
    <FigureSvg
      projection={p}
      label="المثلث ABC، M منتصف AB و N منتصف AC، والقطعة MN موازية للضلع BC"
    >
      <Seg p={p} a={f.A} b={f.B} />
      <Seg p={p} a={f.B} b={f.C} />
      <Seg p={p} a={f.C} b={f.A} />
      <Seg p={p} a={f.M} b={f.N} accent />
      <Ticks p={p} a={f.A} b={f.M} count={1} />
      <Ticks p={p} a={f.M} b={f.B} count={1} />
      <Ticks p={p} a={f.A} b={f.N} count={2} />
      <Ticks p={p} a={f.N} b={f.C} count={2} />
      <ParallelMarks p={p} a={f.M} b={f.N} />
      <ParallelMarks p={p} a={f.B} b={f.C} />
      <Dot p={p} at={f.A} />
      <Dot p={p} at={f.B} />
      <Dot p={p} at={f.C} />
      <Dot p={p} at={f.M} />
      <Dot p={p} at={f.N} />
      <Label p={p} at={f.A} dx={-2} dy={-16}>A</Label>
      <Label p={p} at={f.B} dx={-14} dy={10}>B</Label>
      <Label p={p} at={f.C} dx={14} dy={10}>C</Label>
      <Label p={p} at={f.M} dx={-15} dy={-4}>M</Label>
      <Label p={p} at={f.N} dx={15} dy={-4}>N</Label>
      <LengthLabel p={p} a={f.A} b={f.B} gap={17} awayFrom={f.C} at={0.38}>10 cm</LengthLabel>
      <LengthLabel p={p} a={f.A} b={f.C} gap={21} awayFrom={f.B} at={0.38}>12 cm</LengthLabel>
      <LengthLabel p={p} a={f.B} b={f.C} gap={16} awayFrom={f.A}>14 cm</LengthLabel>
    </FigureSvg>
  );
}

/* ------------------------------------------------------------------ */
/* ٧ — المنتصف الثاني                                                  */
/* ------------------------------------------------------------------ */

function MidlineSecondFigure() {
  const f = midlineSecond;
  const p = makeProjection([f.A, f.B, f.C, f.M, f.N], 38, 38);
  return (
    <FigureSvg
      projection={p}
      label="المثلث ABC، M منتصف AB، والمستقيم المار بـ M الموازي لـ BC يقطع AC في N"
    >
      <Seg p={p} a={f.A} b={f.B} />
      <Seg p={p} a={f.B} b={f.C} />
      <Seg p={p} a={f.C} b={f.A} />
      <Seg p={p} a={f.M} b={f.N} accent />
      <Ticks p={p} a={f.A} b={f.M} count={1} />
      <Ticks p={p} a={f.M} b={f.B} count={1} />
      <ParallelMarks p={p} a={f.M} b={f.N} />
      <ParallelMarks p={p} a={f.B} b={f.C} />
      <Dot p={p} at={f.A} />
      <Dot p={p} at={f.B} />
      <Dot p={p} at={f.C} />
      <Dot p={p} at={f.M} />
      <Dot p={p} at={f.N} />
      <Label p={p} at={f.A} dx={-2} dy={-16}>A</Label>
      <Label p={p} at={f.B} dx={-14} dy={10}>B</Label>
      <Label p={p} at={f.C} dx={14} dy={10}>C</Label>
      <Label p={p} at={f.M} dx={-16} dy={-2}>M</Label>
      <Label p={p} at={f.N} dx={16} dy={-2}>N</Label>
      <LengthLabel p={p} a={f.A} b={f.C} gap={22} awayFrom={f.B} at={0.26}>13 cm</LengthLabel>
    </FigureSvg>
  );
}

/* ------------------------------------------------------------------ */
/* ٨ — البرهان                                                         */
/* ------------------------------------------------------------------ */

function MidlineProofFigure() {
  const f = midlineProof;
  const p = makeProjection([f.A, f.B, f.C, f.M, f.N], 40, 42);
  return (
    <FigureSvg
      projection={p}
      label="مثلث ABC قائم الزاوية في B، M منتصف AB، والقطعة MN عمودية على AB وتقطع AC في N"
    >
      <Seg p={p} a={f.A} b={f.B} />
      <Seg p={p} a={f.B} b={f.C} />
      <Seg p={p} a={f.C} b={f.A} />
      <Seg p={p} a={f.M} b={f.N} accent />
      <RightAngle projection={p} p={f.B} a={f.A} b={f.C} />
      <RightAngle projection={p} p={f.M} a={f.A} b={f.N} />
      <Ticks p={p} a={f.A} b={f.M} count={1} />
      <Ticks p={p} a={f.M} b={f.B} count={1} />
      <Dot p={p} at={f.A} />
      <Dot p={p} at={f.B} />
      <Dot p={p} at={f.C} />
      <Dot p={p} at={f.M} />
      <Dot p={p} at={f.N} />
      <Label p={p} at={f.A} dx={-13} dy={-6}>A</Label>
      <Label p={p} at={f.B} dx={-13} dy={11}>B</Label>
      <Label p={p} at={f.C} dx={13} dy={11}>C</Label>
      <Label p={p} at={f.M} dx={-15} dy={2}>M</Label>
      <Label p={p} at={f.N} dx={14} dy={-9}>N</Label>
      <LengthLabel p={p} a={f.A} b={f.C} gap={18} awayFrom={f.B} at={0.3}>10 cm</LengthLabel>
    </FigureSvg>
  );
}

/* ------------------------------------------------------------------ */
/* ٩ — التناسب                                                         */
/* ------------------------------------------------------------------ */

function ProportionalityFigure() {
  const f = proportionality;
  const p = makeProjection([f.A, f.B, f.C, f.M, f.N], 46, 38);
  return (
    <FigureSvg
      projection={p}
      label="المثلث ABC، M على AB و N على AC، والقطعة MN موازية لـ BC، مع الأطوال AM و MB و AN و BC"
    >
      <Seg p={p} a={f.A} b={f.B} />
      <Seg p={p} a={f.B} b={f.C} />
      <Seg p={p} a={f.C} b={f.A} />
      <Seg p={p} a={f.M} b={f.N} accent />
      <ParallelMarks p={p} a={f.M} b={f.N} />
      <ParallelMarks p={p} a={f.B} b={f.C} />
      <Dot p={p} at={f.A} />
      <Dot p={p} at={f.B} />
      <Dot p={p} at={f.C} />
      <Dot p={p} at={f.M} />
      <Dot p={p} at={f.N} />
      <Label p={p} at={f.A} dx={-2} dy={-16}>A</Label>
      <Label p={p} at={f.B} dx={-12} dy={12}>B</Label>
      <Label p={p} at={f.C} dx={14} dy={10}>C</Label>
      <Label p={p} at={f.M} dx={-18} dy={4}>M</Label>
      <Label p={p} at={f.N} dx={18} dy={2}>N</Label>
      <LengthLabel p={p} a={f.A} b={f.M} gap={14} awayFrom={f.C}>4 cm</LengthLabel>
      <LengthLabel p={p} a={f.M} b={f.B} gap={14} awayFrom={f.C}>2 cm</LengthLabel>
      <LengthLabel p={p} a={f.A} b={f.N} gap={14} awayFrom={f.B}>5 cm</LengthLabel>
      <LengthLabel p={p} a={f.B} b={f.C} gap={16} awayFrom={f.A}>9 cm</LengthLabel>
    </FigureSvg>
  );
}

/* ------------------------------------------------------------------ */
/* ١٠ — التحدي الشامل                                                  */
/* ------------------------------------------------------------------ */

function ChallengeFigure() {
  const f = challenge;
  const p = makeProjection([f.A, f.B, f.C, f.D, f.O, f.M, f.N], 38, 40);
  return (
    <FigureSvg
      projection={p}
      label="متوازي الأضلاع ABCD وقطراه المتقاطعان في O، M منتصف AB، والقطعة MN موازية لـ BD وتقطع AD في N"
    >
      <Seg p={p} a={f.A} b={f.B} />
      <Seg p={p} a={f.B} b={f.C} />
      <Seg p={p} a={f.C} b={f.D} />
      <Seg p={p} a={f.D} b={f.A} />
      <Seg p={p} a={f.A} b={f.C} accent />
      <Seg p={p} a={f.B} b={f.D} accent />
      <Seg p={p} a={f.M} b={f.N} />
      <ParallelMarks p={p} a={f.M} b={f.N} at={0.42} />
      <ParallelMarks p={p} a={f.B} b={f.D} at={0.3} />
      <Ticks p={p} a={f.A} b={f.M} count={1} />
      <Ticks p={p} a={f.M} b={f.B} count={1} />
      <Dot p={p} at={f.A} />
      <Dot p={p} at={f.B} />
      <Dot p={p} at={f.C} />
      <Dot p={p} at={f.D} />
      <Dot p={p} at={f.O} />
      <Dot p={p} at={f.M} />
      <Dot p={p} at={f.N} />
      <Label p={p} at={f.A} dx={-14} dy={-10}>A</Label>
      <Label p={p} at={f.B} dx={4} dy={16}>B</Label>
      <Label p={p} at={f.C} dx={14} dy={-10}>C</Label>
      <Label p={p} at={f.D} dx={-16} dy={4}>D</Label>
      <Label p={p} at={f.O} dx={13} dy={-10}>O</Label>
      <Label p={p} at={f.M} dx={0} dy={16}>M</Label>
      <Label p={p} at={f.N} dx={-16} dy={0}>N</Label>
      <LengthLabel p={p} a={f.B} b={f.D} gap={25} awayFrom={f.A} at={0.66}>BD = 10 cm</LengthLabel>
    </FigureSvg>
  );
}

/* ------------------------------------------------------------------ */
/* ١١ — منتصفات أضلاع المثلث                                           */
/* ------------------------------------------------------------------ */

function MidpointsTriangleFigure() {
  const f = midpointsTriangle;
  const p = makeProjection([f.A, f.B, f.C, f.I, f.J, f.K], 40, 42);
  return (
    <FigureSvg
      projection={p}
      label="المثلث ABC، I منتصف AB و J منتصف AC و K منتصف BC، والمثلث IJK المرسوم داخل المثلث"
    >
      <Seg p={p} a={f.A} b={f.B} />
      <Seg p={p} a={f.B} b={f.C} />
      <Seg p={p} a={f.C} b={f.A} />
      <Seg p={p} a={f.I} b={f.J} accent />
      <Seg p={p} a={f.I} b={f.K} accent />
      <Seg p={p} a={f.J} b={f.K} accent />
      <Ticks p={p} a={f.A} b={f.I} count={1} />
      <Ticks p={p} a={f.I} b={f.B} count={1} />
      <Ticks p={p} a={f.A} b={f.J} count={2} />
      <Ticks p={p} a={f.J} b={f.C} count={2} />
      <Ticks p={p} a={f.B} b={f.K} count={3} />
      <Ticks p={p} a={f.K} b={f.C} count={3} />
      {/* السهم على الضلع الأصلي يُزاح عن منتصفه لأن نقطة المنتصف مطبقة عليه. */}
      <ParallelMarks p={p} a={f.I} b={f.J} at={0.38} />
      <ParallelMarks p={p} a={f.B} b={f.C} at={0.72} />
      <ParallelMarks p={p} a={f.I} b={f.K} at={0.38} />
      <ParallelMarks p={p} a={f.A} b={f.C} at={0.72} />
      <ParallelMarks p={p} a={f.J} b={f.K} at={0.38} />
      <ParallelMarks p={p} a={f.A} b={f.B} at={0.72} />
      <Dot p={p} at={f.A} />
      <Dot p={p} at={f.B} />
      <Dot p={p} at={f.C} />
      <Dot p={p} at={f.I} />
      <Dot p={p} at={f.J} />
      <Dot p={p} at={f.K} />
      <Label p={p} at={f.A} dx={0} dy={-17}>A</Label>
      <Label p={p} at={f.B} dx={-15} dy={10}>B</Label>
      <Label p={p} at={f.C} dx={14} dy={10}>C</Label>
      <Label p={p} at={f.I} dx={-15} dy={4}>I</Label>
      <Label p={p} at={f.J} dx={14} dy={-6}>J</Label>
      <Label p={p} at={f.K} dx={6} dy={16}>K</Label>
      <LengthLabel p={p} a={f.A} b={f.B} gap={18} awayFrom={f.C} at={0.24}>8 cm</LengthLabel>
      <LengthLabel p={p} a={f.A} b={f.C} gap={20} awayFrom={f.B} at={0.24}>10 cm</LengthLabel>
      <LengthLabel p={p} a={f.B} b={f.C} gap={16} awayFrom={f.A}>12 cm</LengthLabel>
    </FigureSvg>
  );
}

/* ------------------------------------------------------------------ */
/* ١٢ — متوازي أضلاع ونظيرة نقطة                                       */
/* ------------------------------------------------------------------ */

function ParallelogramReflectionFigure() {
  const f = parallelogramReflection;
  const p = makeProjection([f.A, f.B, f.C, f.D, f.O, f.E], 40, 40);
  return (
    <FigureSvg
      projection={p}
      label="متوازي الأضلاع ABCD وقطراه المتقاطعان في المركز O، والنقطة E نظيرة D بالنسبة إلى C، مع القطعتين OC و BE"
    >
      <Seg p={p} a={f.A} b={f.B} />
      <Seg p={p} a={f.B} b={f.C} />
      <Seg p={p} a={f.C} b={f.D} />
      <Seg p={p} a={f.D} b={f.A} />
      <Seg p={p} a={f.D} b={f.E} />
      <Seg p={p} a={f.A} b={f.C} />
      <Seg p={p} a={f.B} b={f.D} />
      <Seg p={p} a={f.O} b={f.C} accent />
      <Seg p={p} a={f.B} b={f.E} accent />
      <Ticks p={p} a={f.B} b={f.O} count={1} />
      <Ticks p={p} a={f.O} b={f.D} count={1} />
      <Ticks p={p} a={f.D} b={f.C} count={2} />
      <Ticks p={p} a={f.C} b={f.E} count={2} />
      <ParallelMarks p={p} a={f.O} b={f.C} />
      <ParallelMarks p={p} a={f.B} b={f.E} />
      <Dot p={p} at={f.A} />
      <Dot p={p} at={f.B} />
      <Dot p={p} at={f.C} />
      <Dot p={p} at={f.D} />
      <Dot p={p} at={f.O} />
      <Dot p={p} at={f.E} />
      <Label p={p} at={f.A} dx={-15} dy={-4}>A</Label>
      <Label p={p} at={f.B} dx={10} dy={-12}>B</Label>
      <Label p={p} at={f.C} dx={8} dy={17}>C</Label>
      <Label p={p} at={f.D} dx={-14} dy={-8}>D</Label>
      <Label p={p} at={f.O} dx={-13} dy={13}>O</Label>
      <Label p={p} at={f.E} dx={14} dy={-6}>E</Label>
      <LengthLabel p={p} a={f.O} b={f.C} gap={14} awayFrom={f.B}>2 cm</LengthLabel>
      <LengthLabel p={p} a={f.O} b={f.B} gap={15} awayFrom={f.A}>3 cm</LengthLabel>
    </FigureSvg>
  );
}

/* ------------------------------------------------------------------ */

const REGISTRY: Record<FigureId, { node: ReactNode; note?: string }> = {
  'translation-basic': { node: <TranslationBasicFigure /> },
  'parallelogram-diagonals': { node: <ParallelogramFigure /> },
  'image-segment': { node: <ImageOfSegmentFigure /> },
  'image-lines': { node: <ImageOfLinesFigure /> },
  'image-circle': { node: <ImageOfCircleFigure /> },
  'congruent-triangles': { node: <CongruentTrianglesFigure /> },
  'translated-triangle': { node: <TranslatedTriangleFigure /> },
  'midline-first': { node: <MidlineFirstFigure /> },
  'midline-second': { node: <MidlineSecondFigure /> },
  'midline-proof': { node: <MidlineProofFigure /> },
  proportionality: { node: <ProportionalityFigure /> },
  challenge: { node: <ChallengeFigure /> },
  'midpoints-triangle': { node: <MidpointsTriangleFigure /> },
  'parallelogram-reflection': { node: <ParallelogramReflectionFigure /> },
};

export function Figure({ id }: { id: FigureId }) {
  const entry = REGISTRY[id];
  return (
    <div className="figure-block">
      {entry.node}
      {entry.note ? <FigureNote>{entry.note}</FigureNote> : null}
    </div>
  );
}

export {
  TranslationBasicFigure,
  ParallelogramFigure,
  ImageOfSegmentFigure,
  ImageOfLinesFigure,
  ImageOfCircleFigure,
  CongruentTrianglesFigure,
  TranslatedTriangleFigure,
  MidlineFirstFigure,
  MidlineSecondFigure,
  MidlineProofFigure,
  ProportionalityFigure,
  ChallengeFigure,
  MidpointsTriangleFigure,
  ParallelogramReflectionFigure,
};
