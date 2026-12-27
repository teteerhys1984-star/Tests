export type LabKey =
  | 'scale' | 'perp' | 'comp' | 'incline' | 'three'
  | 'par-same' | 'par-pos' | 'par-opp' | 'balance' | 'par-cmp'
  | 'electrons' | 'tribo' | 'coulomb' | 'factor' | 'charges3'

export type Problem = {
  id: number
  lesson: 1 | 2 | 3
  level: string
  title: string
  intro: string
  givens: string[]
  parts: string[]
  lab: LabKey
  labTitle: string
  concept: string
  hints: string[]
  mistake: string
  sport: string
  quiz: { q: string; options: string[]; answer: number; why: string }
}

export type Step = { title: string; body: string }
export type Solution = { steps: Step[]; final: string }

export const lessons = [
  {
    id: 1,
    unit: 'الوحدة الأولى',
    name: 'القوى المتلاقية',
    short: 'الدرس 1',
    pages: '55–62',
    color: 'var(--orange)',
    card: [
      'القوى المتلاقية: قوى تتقاطع حواملها في نقطة واحدة، ويمكن استبدالها بقوة واحدة تُسمّى **المحصلة** ونرمز لها بالرمز \\(F\\).',
      'على حامل واحد وبجهة واحدة: \\(F=F_1+F_2\\)، وبجهتين متعاكستين: \\(F=\\left|F_1-F_2\\right|\\) وتكون بجهة الأكبر.',
      'قوتان متعامدتان: \\(F=\\sqrt{F_1^2+F_2^2}\\) و\\(\\tan\\theta=\\dfrac{F_2}{F_1}\\).',
      'تحليل قوة إلى مركبتين متعامدتين: \\(F_x=F\\cos\\theta\\) و\\(F_y=F\\sin\\theta\\).',
      'مقياس الرسم: \\(F=L\\times S\\) حيث \\(L\\) طول الشعاع بالسنتيمتر و\\(S\\) عدد النيوتنات لكل سنتيمتر.',
    ],
  },
  {
    id: 2,
    unit: 'الوحدة الأولى',
    name: 'القوى المتوازية',
    short: 'الدرس 2',
    pages: '63–70',
    color: 'var(--mustard)',
    card: [
      'قوتان متوازيتان بجهة واحدة: \\(F=F_1+F_2\\) وحاملها بينهما وأقرب إلى الأكبر.',
      'شرط تساوي العزوم حول حامل المحصلة: \\(F_1\\times d_1=F_2\\times d_2\\) و\\(d_1+d_2=L\\).',
      'قوتان متوازيتان متعاكستان غير متساويتين: \\(F=F_2-F_1\\) بجهة الأكبر، وحاملها **خارج** الحاملين وأقرب إلى الأكبر.',
      'التوازن: قوة الربيعة تساوي مجموع القوى، ومجموع العزوم حول نقطة التعليق يساوي صفراً.',
    ],
  },
  {
    id: 3,
    unit: 'الوحدة الثانية',
    name: 'الكهرباء الساكنة',
    short: 'الدرس 3',
    pages: '73–86',
    color: 'var(--teal)',
    card: [
      'الجسم المتعادل يتكهرب بانتقال **الإلكترونات** فقط: من يفقدها يصبح موجباً ومن يكتسبها يصبح سالباً.',
      'الشحنة المكتسبة أو المفقودة: \\(|q|=n\\times|e|\\) حيث \\(|e|=1.6\\times10^{-19}\\ C\\).',
      'طرق التكهرب: الدلك، اللمس، التأثير (الحث).',
      'قانون كولوم: \\(F=K\\dfrac{|q_1q_2|}{d^2}\\) مع \\(K=9\\times10^9\\ N.m^2/C^2\\). المتشابهتان تتنافران والمختلفتان تتجاذبان.',
      'ضاعف المسافة تصبح القوة \\(\\dfrac14\\) – العلاقة عكسية مع **مربع** المسافة.',
    ],
  },
]
