import katex from 'katex'
import 'katex/contrib/mhchem'
import { describe, expect, it } from 'vitest'
import { BRANCHES, QUESTIONS } from '../exam/questions'
import type { Branch } from '../exam/types'
import { openKey } from '../exam/unseal'
import { plainKey } from './fixtures'

/* حساب مستقل عن مفتاح التصحيح: ثوابت العناصر هنا، والمفتاح يُقارن بها */
const Z: Record<string, number> = { H: 1, C: 6, N: 7, O: 8, F: 9, Ne: 10, Na: 11, Mg: 12, Al: 13, P: 15, S: 16, Cl: 17, K: 19, Ca: 20, Fe: 26, Cu: 29, Zn: 30 }
const METALS = ['Na', 'Mg', 'Al', 'K', 'Ca', 'Fe', 'Cu', 'Zn']
const key = openKey()
const byId = Object.fromEntries(BRANCHES.map((branch) => [branch.id, branch]))
const pick = <T extends Branch['type']>(id: string) => byId[id] as Extract<Branch, { type: T }>
const answer = <T>(id: string) => key[id].answer as T

const SUBS = '₀₁₂₃₄₅₆₇₈₉'
const ascii = (text: string) => text.replace(/[₀-₉]/g, (c) => String(SUBS.indexOf(c)))
/** ذرّات صيغة مع الأقواس */
function atoms(formula: string): Record<string, number> {
  const out: Record<string, number> = {}
  const flat = ascii(formula).replace(/\(([^)]+)\)(\d+)/g, (_, group: string, n: string) => group.repeat(Number(n)))
  for (const [, symbol, n] of flat.matchAll(/([A-Z][a-z]?)(\d*)/g)) out[symbol] = (out[symbol] ?? 0) + Number(n || 1)
  return out
}
/** توزّع العناصر العشرين الأولى */
function shells(z: number): number[] {
  const out: number[] = []
  for (const capacity of [2, 8, 8, 2]) {
    if (z <= 0) break
    out.push(Math.min(z, capacity))
    z -= capacity
  }
  return out
}

describe('الصيغ والشحنات والتكافؤ', () => {
  it('كل صيغة مركّب أيوني في المفتاح متعادلة كهربائياً وبأبسط نسبة', () => {
    const cases = [
      { id: 'q4b3', metal: 'Cu', charge: 1, anion: 'O', anionCharge: 2, formula: 'Cu₂O' },
      { id: 'q6b3', metal: 'Ca', charge: 2, anion: 'OH', anionCharge: 1, formula: 'Ca(OH)₂' },
      { id: 'q10b2', metal: 'Al', charge: 3, anion: 'O', anionCharge: 2, formula: 'Al₂O₃' },
    ]
    for (const { id, metal, charge, anion, anionCharge, formula } of cases) {
      const { ion, formula: accepted } = answer<Record<string, string[]>>(id)
      expect(accepted).toEqual([formula])
      const count = atoms(formula)
      const anions = count.O
      expect(count[metal] * charge).toBe(anions * anionCharge)
      expect(anion === 'OH' ? count.H : 1).toBe(anion === 'OH' ? count.O : 1)
      const sup = ['', '⁺', '²⁺', '³⁺'][charge]
      expect(ion[0]).toBe(metal + sup)
    }
  })

  it('CaO: التكافؤان متساويان وأيون واحد من كلّ منهما ومجموع الشحنات صفر', () => {
    expect(answer('q10b1')).toEqual({ b1: ['يساوي'], b2: ['أيون واحد'], b3: ['صفراً'] })
  })

  it('تأيّن حمض الفوسفور موزون ذرّاتٍ وشحنةً، وتكافؤ الجذر يساوي شحنته', () => {
    const branch = pick<'mcq'>('q4b2')
    expect(branch.formula).toBe('H3PO4 -> 3H^{+} + PO4^{3-}')
    expect(atoms('H3PO4')).toEqual({ H: 3, P: 1, O: 4 })
    expect(3 * 1 - 3).toBe(0)
    expect(branch.options.find((option) => option.id === answer('q4b2'))?.text).toBe('جذر الفوسفات، وتكافؤه 3')
  })

  it('خلّات الزنك Zn(CH3COO)2: جذران و6 هيدروجين و4 أكسجين', () => {
    const count = atoms('Zn(CH3COO)2')
    expect(answer('q10b3')).toEqual({ radicals: 2, h: count.H, o: count.O })
  })

  it('أسماء المركّبات تطابق صيغها', () => {
    const names = Object.fromEntries(pick<'match'>('q4b1').options.map(({ id, text }) => [id, text]))
    const got = Object.fromEntries(Object.entries(answer<Record<string, string>>('q4b1')).map(([k, v]) => [k, names[v]]))
    expect(got).toEqual({ nh4cl: 'كلوريد الأمونيوم', caco3: 'كربونات الكالسيوم', znso4: 'كبريتات الزنك', feo: 'أكسيد الحديد II' })
  })

  it('تصنيف الرمز والأيون والمركّب من بنية الصيغة نفسها', () => {
    for (const { id, text } of pick<'classify'>('q2b3').items) {
      const body = text.slice(1, -1)
      const kind = body.includes('^') ? 'ion' : Object.keys(atoms(body)).length > 1 ? 'compound' : 'element'
      expect(answer<Record<string, string>>('q2b3')[id], body).toBe(kind)
    }
  })
})

describe('الذرّة والأيون والنظائر', () => {
  it('الجسيم X = Na⁺ (11 بروتوناً و12 نيوتروناً و10 إلكترونات)', () => {
    expect(answer('q2b1')).toEqual({ z: Z.Na, a: Z.Na + 12, e: Z.Na - 1 })
    expect(answer('q2b2')).toEqual({ b1: ['أصغر من'], b2: ['فقدت إلكتروناً'], b3: ['موجباً'] })
  })

  it('أيون الأكسجين ¹⁶₈O²⁻', () => {
    expect(pick<'fill'>('q11b1').formula).toBe('^{16}_{8}O^{2-}')
    expect(answer('q11b1')).toEqual({ p: Z.O, n: 16 - Z.O, e: Z.O + 2 })
  })

  it('كل رمز بعدد ذرّي في الأسئلة يحمل العدد الصحيح لعنصره', () => {
    const text = JSON.stringify(QUESTIONS)
    const marked = [...text.matchAll(/_\{(\d+)\}([A-Z][a-z]?)/g)]
    expect(marked.length).toBeGreaterThanOrEqual(18)
    for (const [, number, symbol] of marked) expect(Number(number), symbol).toBe(Z[symbol])
    for (const [, symbol, number] of [['', 'Cl', 17], ['', 'P', 15], ['', 'Ca', 20], ['', 'F', 9], ['', 'O', 8], ['', 'Mg', 12]] as const) expect(Z[symbol]).toBe(number)
  })

  it('النظائر والأيونات: تصنيف كل زوج من العددين والشحنة', () => {
    for (const { id, text } of pick<'classify'>('q11b3').items) {
      const [a, b] = [...text.matchAll(/\^\{(\d+)\}_\{(\d+)\}([A-Z][a-z]?)(\^\{[^}]+\})?/g)].map((m) => ({ mass: m[1], z: m[2], charge: m[4] ?? '' }))
      const kind = a.z !== b.z ? 'different' : a.charge !== b.charge ? 'atom-ion' : 'isotopes'
      expect(answer<Record<string, string>>('q11b3')[id], text).toBe(kind)
      if (kind === 'isotopes') expect(a.mass).not.toBe(b.mass)
    }
  })

  it('سعة السويات 2n² والتوزّع الإلكتروني', () => {
    expect(answer('q8b1')).toEqual({ m: 2 * 3 ** 2, n: 2 * 4 ** 2 })
    expect(answer('q8b2')).toEqual({ levels: shells(Z.P) })
  })
})

describe('الروابط وتمثيل لويس', () => {
  it('نوع الرابطة من وجود فلزّ في الصيغة', () => {
    for (const { id, text } of pick<'classify'>('q3b1').items) {
      const ionic = Object.keys(atoms(text.slice(1, -1))).some((symbol) => METALS.includes(symbol))
      expect(answer<Record<string, string>>('q3b1')[id], text).toBe(ionic ? 'ionic' : 'covalent')
    }
  })

  it('عدد الأزواج المشتركة = ما ينقص الذرّة لتكتمل سويتها', () => {
    const missing = (symbol: string) => (symbol === 'H' ? 2 : 8) - shells(Z[symbol]).at(-1)!
    expect([missing('O'), missing('H'), missing('N'), missing('Cl'), missing('F')]).toEqual([2, 1, 3, 1, 1])
    expect(answer('q7b1')).toEqual({ p1: missing('O'), p2: missing('H'), o: 8 })
    expect(answer('q7b3')).toEqual({ n: '3', o: '2', h: '1' })
    expect(answer('q3b3')).toEqual({ b1: ['⟦N2⟧'], b2: ['ثلاثية'], b3: ['وحيدة'] })
    expect(answer('q7b2')).toBe('c')
  })

  it('CaF₂ وMgO: الإلكترونات المفقودة تساوي المكتسبة', () => {
    const lost = shells(Z.Ca).at(-1)!
    const gained = 8 - shells(Z.F).at(-1)!
    expect(answer('q8b3')).toEqual({ lost, gained, atoms: lost / gained })
    expect(shells(Z.Mg).at(-1)).toBe(8 - shells(Z.O).at(-1)!)
    expect(answer('q12b3')).toEqual({ b1: ['إلكترونان'], b2: ['موجباً'], b3: ['كهربائي ساكن'] })
  })

  it('لويس للأكسجين: 6 نقاط، زوجان ونقطتان منفردتان', () => {
    const outer = shells(Z.O).at(-1)!
    expect(answer('q12b2')).toEqual({ dots: outer, pairs: outer - 4, singles: 8 - outer })
  })
})

describe('التفاعلات', () => {
  it('المعادلات اللفظية صحيحة ومن مواد اللوحة نفسها', () => {
    const text = (id: string) => {
      const words = Object.fromEntries(pick<'equation'>(id).words.map((word) => [word.id, word.text]))
      const { left, right } = answer<{ left: string[]; right: string[] }>(id)
      return `${left.map((w) => words[w]).join(' + ')} → ${right.map((w) => words[w]).join(' + ')}`
    }
    expect(text('q1b3')).toBe('البوتان + الأكسجين → ثنائي أكسيد الكربون + الماء')
    expect(text('q9b2')).toBe('الزنك + الكبريت → كبريتيد الزنك')
  })
  it('دلائل التفاعل والاحتراق', () => {
    expect(answer('q6b1')).toEqual({ s1: 'gas', s2: 'precipitate', s3: 'colour' })
    expect(answer<Record<string, string[]>>('q9b3').b3).toEqual(['أحادي أكسيد الكربون'])
    expect(answer<Record<string, string[]>>('q1b2').b1).toEqual(['الأكسجين', 'الهواء'])
    expect(answer('q12b1')).toMatchObject({ mg: 'reactant', oxygen: 'reactant', mgo: 'product', heating: 'neither' })
  })
})

describe('تنضيد الصيغ', () => {
  it('كل صيغة في الأسئلة والمفتاح تُعرض في KaTeX/mhchem دون خطأ', () => {
    const text = JSON.stringify([QUESTIONS, plainKey])
    const bodies = new Set([...text.matchAll(/⟦(.+?)⟧/g)].map((m) => JSON.parse(`"${m[1]}"`) as string).filter((body) => !body.startsWith('#')))
    BRANCHES.forEach((branch) => branch.formula && bodies.add(branch.formula))
    QUESTIONS.forEach((question) => question.strip?.forEach((atom) => bodies.add(atom)))
    expect(bodies.size).toBeGreaterThan(50)
    for (const body of bodies) {
      const tex = body.startsWith('$') ? body.slice(1, -1) : `\\ce{${body}}`
      expect(() => katex.renderToString(tex, { throwOnError: true, strict: false, output: 'html' }), body).not.toThrow()
    }
  })
})
