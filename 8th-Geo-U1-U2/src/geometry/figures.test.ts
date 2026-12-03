import { describe, expect, it } from 'vitest';
import {
  angleAt,
  areCollinear,
  dist,
  dot,
  isMidpoint,
  isParallel,
  isParallelogram,
  isPerpendicular,
  mid,
  norm,
  sub,
  translate,
} from './core';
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
} from './figures';

const near = (a: number, b: number, tol = 1e-6) => expect(Math.abs(a - b)).toBeLessThan(tol);

describe('الانسحاب: صورة النقاط والخصائص المحفوظة', () => {
  const f = translationBasic;

  it('المعطيات المطبوعة مطابقة للرسم', () => {
    near(dist(f.A, f.B), 6);
    near(angleAt(f.B, f.A, f.C), 40);
    near(norm(f.v), 5);
  });

  it('كل نقطة وصورتها تتحرك بالحركة نفسها', () => {
    expect(f.A2).toEqual(translate(f.A, f.v));
    expect(f.B2).toEqual(translate(f.B, f.v));
    expect(f.C2).toEqual(translate(f.C, f.v));
    near(dist(f.B, f.B2), 5);
    near(dist(f.C, f.C2), 5);
  });

  it('الأطوال والزوايا محفوظة', () => {
    near(dist(f.A2, f.B2), dist(f.A, f.B));
    near(dist(f.A2, f.C2), dist(f.A, f.C));
    near(angleAt(f.B2, f.A2, f.C2), angleAt(f.B, f.A, f.C));
    expect(isParallel(f.A, f.B, f.A2, f.B2)).toBe(true);
  });

  it('النقطة P₁ هي الصورة الصحيحة وحدها', () => {
    expect(f.P1).toEqual(translate(f.P, f.v));
    expect(f.P2).not.toEqual(translate(f.P, f.v));
    expect(f.P3).not.toEqual(translate(f.P, f.v));
    expect(dist(f.P1, f.P)).toBeLessThan(6);
    expect(dist(f.P2, f.P)).toBeGreaterThan(2);
    expect(dist(f.P3, f.P)).toBeGreaterThan(2);
  });

  it('النقاط المرشحة متباعدة ولا تتداخل تسمياتها', () => {
    const pts = [f.P, f.P1, f.P2, f.P3];
    for (let i = 0; i < pts.length; i += 1) {
      for (let j = i + 1; j < pts.length; j += 1) {
        expect(dist(pts[i], pts[j])).toBeGreaterThan(1.3);
      }
    }
  });
});

describe('متوازي الأضلاع وأقطاره', () => {
  const f = parallelogramDiagonals;

  it('ABCD متوازي أضلاع حقيقي', () => {
    expect(isParallelogram(f.A, f.B, f.C, f.D)).toBe(true);
    expect(isParallel(f.A, f.B, f.D, f.C)).toBe(true);
    expect(isParallel(f.B, f.C, f.A, f.D)).toBe(true);
    near(dist(f.A, f.B), dist(f.D, f.C));
    near(dist(f.B, f.C), dist(f.A, f.D));
  });

  it('القطران متناصفان في O ومطابقان للمعطى', () => {
    expect(isMidpoint(f.O, f.A, f.C)).toBe(true);
    expect(isMidpoint(f.O, f.B, f.D)).toBe(true);
    near(f.AC, 12);
    near(f.BD, 8);
    near(f.AO, 6);
    near(f.BO, 4);
    near(dist(f.A, f.O) + dist(f.O, f.C), f.AC);
  });
});

describe('صور القطعة والمستقيمات والدائرة', () => {
  it('صورة القطعة قطعة موازية لها ومساوية', () => {
    const f = imageOfSegment;
    near(dist(f.A, f.B), 7);
    near(dist(f.A2, f.B2), 7);
    expect(isParallel(f.A, f.B, f.A2, f.B2)).toBe(true);
  });

  it('الترجمة واحدة في الأجزاء الثلاثة', () => {
    expect(imageOfLines.v).toEqual(imageOfSegment.v);
    expect(imageOfCircle.v).toEqual(imageOfSegment.v);
  });

  it('العناصر الأصلية تمر بنقاطها والزاوية في G قائمة', () => {
    const f = imageOfLines;
    expect(areCollinear(f.C, f.D, f.G)).toBe(true);
    near(dot(sub(f.D, f.G), sub(f.E, f.G)), 0);
    expect(isParallel(f.C, f.D, f.C2, f.D2)).toBe(true);
    expect(isPerpendicular(f.E, f.G, f.D, f.G)).toBe(true);
    expect(isParallel(f.E, f.F, f.E2, f.F2)).toBe(true);
    expect(isPerpendicular(f.E2, f.G2, f.D2, f.G2)).toBe(true);
  });

  it('صورة الدائرة لها المركز نفسه بترجمة ونصف القطر نفسه', () => {
    const f = imageOfCircle;
    expect(f.O2).toEqual(translate(f.O, f.v));
    expect(f.r).toBe(2.5);
  });
});

describe('تطابق المثلثين ABC و ADC', () => {
  const f = congruentTriangles;

  it('الأضلاع المعطاة صحيحة', () => {
    near(f.AB, 5);
    near(f.AD, 5);
    near(f.BC, 4);
    near(f.DC, 4);
    expect(f.AC).toBeGreaterThan(0);
    expect(f.AC).toBeLessThan(9);
  });

  it('الضلع AC مشترك، والتطابق SSS متحقق', () => {
    const s1 = [dist(f.A, f.B), dist(f.B, f.C), dist(f.C, f.A)].sort((a, b) => a - b);
    const s2 = [dist(f.A, f.D), dist(f.D, f.C), dist(f.C, f.A)].sort((a, b) => a - b);
    near(s1[0], s2[0]);
    near(s1[1], s2[1]);
    near(s1[2], s2[2]);
  });

  it('الزاويتان المتساويتان والزاوية الكلية', () => {
    near(angleAt(f.B, f.A, f.C), 38, 1e-6);
    near(angleAt(f.D, f.A, f.C), 38, 1e-6);
    near(angleAt(f.B, f.A, f.D), 76, 1e-6);
  });

  it('B و D في جهتين متقابلتين من AC', () => {
    const sideB = f.B[1] - f.A[1];
    const sideD = f.D[1] - f.A[1];
    expect(sideB * sideD).toBeLessThan(0);
  });
});

describe('صورة مثلث بالانسحاب والرباعي ABB′A′', () => {
  const f = translatedTriangle;

  it('الرباعي ABB′A′ متوازي أضلاع وقياساته صحيحة', () => {
    expect(isParallelogram(f.A, f.B, f.B2, f.A2)).toBe(true);
    near(f.AA2, 5);
    near(f.AB, 7);
    near(dist(f.A2, f.B2), 7);
    near(2 * (7 + 5), 24);
    expect(isParallel(f.A, f.A2, f.B, f.B2)).toBe(true);
  });
});

describe('نظرية المنتصف الأولى', () => {
  const f = midlineFirst;

  it('M و N منتصفان حقيقيان', () => {
    expect(isMidpoint(f.M, f.A, f.B)).toBe(true);
    expect(isMidpoint(f.N, f.A, f.C)).toBe(true);
    near(dist(f.A, f.M), 5);
    near(dist(f.A, f.N), 6);
  });

  it('MN توازي BC وطولها نصفه', () => {
    expect(isParallel(f.M, f.N, f.B, f.C)).toBe(true);
    near(dist(f.M, f.N), 7);
    near(dist(f.M, f.N), dist(f.B, f.C) / 2);
    near(dist(f.B, f.C), 14);
  });
});

describe('نظرية المنتصف الثانية', () => {
  const f = midlineSecond;

  it('M منتصف وMN توازي BC', () => {
    expect(isMidpoint(f.M, f.A, f.B)).toBe(true);
    expect(isParallel(f.M, f.N, f.B, f.C)).toBe(true);
    expect(areCollinear(f.A, f.N, f.C)).toBe(true);
  });

  it('N منتصف AC فعلاً وAC = 13', () => {
    expect(isMidpoint(f.N, f.A, f.C)).toBe(true);
    near(f.AC, 13);
    near(dist(f.A, f.N), 6.5);
  });
});

describe('البرهان: القائم في B والتعامد', () => {
  const f = midlineProof;

  it('المعطيات الهندسية محققة', () => {
    near(angleAt(f.A, f.B, f.C), 90);
    near(angleAt(f.A, f.M, f.N), 90);
    near(angleAt(f.A, f.M, f.B), 180);
    expect(isMidpoint(f.M, f.A, f.B)).toBe(true);
    expect(isPerpendicular(f.M, f.A, f.M, f.N)).toBe(true);
  });

  it('N منتصف AC وMN توازي BC', () => {
    expect(isMidpoint(f.N, f.A, f.C)).toBe(true);
    expect(isParallel(f.M, f.N, f.B, f.C)).toBe(true);
    near(f.AC, 10);
    near(dist(f.A, f.N), 5);
  });
});

describe('المستقيمات المتوازية والقاطعان', () => {
  const f = proportionality;

  it('M على AB و N على AC وMN توازي BC', () => {
    expect(areCollinear(f.A, f.M, f.B)).toBe(true);
    expect(areCollinear(f.A, f.N, f.C)).toBe(true);
    expect(isParallel(f.M, f.N, f.B, f.C)).toBe(true);
    near(dist(f.A, f.M) + dist(f.M, f.B), dist(f.A, f.B));
    near(dist(f.A, f.N) + dist(f.N, f.C), dist(f.A, f.C));
  });

  it('الأطوال المطبوعة صحيحة والتناسب متحقق', () => {
    near(dist(f.A, f.M), 4);
    near(dist(f.M, f.B), 2);
    near(dist(f.A, f.B), 6);
    near(dist(f.A, f.N), 5);
    near(dist(f.A, f.C), 7.5);
    near(dist(f.N, f.C), 2.5);
    near(dist(f.M, f.N), 6);
    near(dist(f.B, f.C), 9);

    // AM/AB = AN/AC = MN/BC = 2/3
    near(dist(f.A, f.M) / dist(f.A, f.B), 2 / 3);
    near(dist(f.A, f.N) / dist(f.A, f.C), 2 / 3);
    near(dist(f.M, f.N) / dist(f.B, f.C), 2 / 3);
    // الضرب التبادلي
    near(dist(f.A, f.M) * dist(f.A, f.C), dist(f.A, f.N) * dist(f.A, f.B));
  });
});

describe('منتصفات الأضلاع (تمارين الوحدة الثانية، السؤال ٥)', () => {
  const f = midpointsTriangle;

  it('I و J و K منتصفات الأضلاع المذكورة', () => {
    expect(isMidpoint(f.I, f.A, f.B)).toBe(true);
    expect(isMidpoint(f.J, f.A, f.C)).toBe(true);
    expect(isMidpoint(f.K, f.B, f.C)).toBe(true);
    near(dist(f.A, f.B), 8);
    near(dist(f.A, f.C), 10);
    near(dist(f.B, f.C), 12);
  });

  it('كل ضلع من IJK يوازي نظيره ويساوي نصفه', () => {
    expect(isParallel(f.I, f.J, f.B, f.C)).toBe(true);
    expect(isParallel(f.I, f.K, f.A, f.C)).toBe(true);
    expect(isParallel(f.J, f.K, f.A, f.B)).toBe(true);
    near(dist(f.I, f.J), f.BC / 2);
    near(dist(f.I, f.K), f.AC / 2);
    near(dist(f.J, f.K), f.AB / 2);
    near(dist(f.I, f.J), 6);
    near(dist(f.I, f.K), 5);
    near(dist(f.J, f.K), 4);
  });

  it('المحيطان 15 و 30 والنسبة بينهما 1/2', () => {
    const p = dist(f.I, f.J) + dist(f.I, f.K) + dist(f.J, f.K);
    const big = dist(f.A, f.B) + dist(f.B, f.C) + dist(f.C, f.A);
    near(p, f.perimeterIJK);
    near(big, f.perimeterABC);
    near(p, big / 2);
  });

  it('الرباعي AIKJ متوازي أضلاع', () => {
    expect(isParallelogram(f.A, f.I, f.K, f.J)).toBe(true);
  });
});

describe('النظيرة والمنتصف في متوازي الأضلاع (تمارين الوحدة الثانية، السؤال ٦)', () => {
  const f = parallelogramReflection;

  it('ABCD متوازي أضلاع وO منتصف القطرين مع الأطوال المعطاة', () => {
    expect(isParallelogram(f.A, f.B, f.C, f.D)).toBe(true);
    expect(isMidpoint(f.O, f.A, f.C)).toBe(true);
    expect(isMidpoint(f.O, f.B, f.D)).toBe(true);
    near(dist(f.O, f.B), 3);
    near(dist(f.O, f.C), 2);
  });

  it('C منتصف [DE] لأن E نظيرة D بالنسبة إلى C', () => {
    expect(isMidpoint(f.C, f.D, f.E)).toBe(true);
    near(dist(f.D, f.C), dist(f.C, f.E));
    expect(areCollinear(f.D, f.C, f.E)).toBe(true);
  });

  it('OC توازي BE وطولها نصفه', () => {
    expect(isParallel(f.O, f.C, f.B, f.E)).toBe(true);
    near(dist(f.O, f.C), 2);
    near(f.BE, 4);
    near(dist(f.O, f.C), f.BE / 2);
    near(dist(f.O, f.B) * 2, 6);
  });

  it('النقاط متباعدة فلا تتداخل تسمياتها', () => {
    const pts = [f.A, f.B, f.C, f.D, f.O, f.E];
    for (let i = 0; i < pts.length; i += 1) {
      for (let j = i + 1; j < pts.length; j += 1) {
        expect(dist(pts[i], pts[j])).toBeGreaterThan(0.9);
      }
    }
  });
});

describe('التحدي الشامل', () => {
  const f = challenge;

  it('ABCD متوازي أضلاع وO منتصف القطرين', () => {
    expect(isParallelogram(f.A, f.B, f.C, f.D)).toBe(true);
    expect(isMidpoint(f.O, f.A, f.C)).toBe(true);
    expect(isMidpoint(f.O, f.B, f.D)).toBe(true);
  });

  it('M منتصف AB وN منتصف AD وMN توازي BD', () => {
    expect(isMidpoint(f.M, f.A, f.B)).toBe(true);
    expect(isMidpoint(f.N, f.A, f.D)).toBe(true);
    expect(isParallel(f.M, f.N, f.B, f.D)).toBe(true);
    near(f.BD, 10);
    near(f.MN, 5);
    near(f.MN, f.BD / 2);
  });

  it('ON توازي AB وطولها نصف AB', () => {
    expect(isParallel(f.O, f.N, f.A, f.B)).toBe(true);
    near(dist(f.O, f.N), 5);
    near(dist(f.O, f.N), f.AB / 2);
  });

  it('O,N,M ليست على استقامة واحدة (لا تقاطع وهمي)', () => {
    expect(areCollinear(f.O, f.N, f.M)).toBe(false);
    expect(dist(mid(f.A, f.B), f.M)).toBeLessThan(1e-9);
  });

  it('كل نقاط الشكل داخل مجال الرسم ومتباعدة', () => {
    const pts = [f.A, f.B, f.C, f.D, f.O, f.M, f.N];
    for (let i = 0; i < pts.length; i += 1) {
      for (let j = i + 1; j < pts.length; j += 1) {
        expect(dist(pts[i], pts[j])).toBeGreaterThan(0.9);
      }
    }
  });
});
