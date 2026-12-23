import { normalizeFormula, parseLevels, toEnglishDigits } from '../lib/chem'
import { OPTION_LETTERS, QUESTIONS, TOTAL_MARKS } from './questions'
import { ARROW } from './types'
import type {
  Answer,
  Answers,
  Branch,
  BranchResult,
  EquationBranch,
  ExamKey,
  ExamResult,
  KeyEntry,
  LewisDots,
  PartResult,
} from './types'

const round = (n: number) => Math.round(n * 100) / 100
const textOf = (list: { id: string; text: string }[], id: string | undefined) =>
  list.find((entry) => entry.id === id)?.text ?? null

function settle(branch: Branch, parts: PartResult[], blank: boolean, extra: Partial<BranchResult> = {}): BranchResult {
  const sum = parts.reduce((total, part) => total + part.earned, 0)
  const score = blank ? 0 : round(Math.min(branch.marks, Math.max(0, sum)))
  const status = blank ? 'blank' : score >= branch.marks ? 'correct' : score > 0 ? 'partial' : 'wrong'
  return { id: branch.id, max: branch.marks, score, status, parts, ...extra }
}

export function equationText(branch: EquationBranch, tokens: string[]): string {
  let text = ''
  tokens.forEach((token, index) => {
    if (token === ARROW) text += ' → '
    else {
      if (index > 0 && tokens[index - 1] !== ARROW) text += ' + '
      text += textOf(branch.words, token) ?? ''
    }
  })
  return text.trim()
}

export function lewisCounts(dots: LewisDots) {
  const sides = [dots.top, dots.right, dots.bottom, dots.left]
  return {
    dots: sides.reduce((a, b) => a + b, 0),
    pairs: sides.filter((n) => n === 2).length,
    singles: sides.filter((n) => n === 1).length,
  }
}

const pairsLabel = (n: number) => (n === 0 ? 'لا أزواج' : n === 1 ? 'زوج واحد' : n === 2 ? 'زوجان' : `${n} أزواج`)
const singlesLabel = (n: number) =>
  n === 0 ? 'لا نقاط منفردة' : n === 1 ? 'نقطة منفردة' : n === 2 ? 'نقطتان منفردتان' : `${n} نقاط منفردة`

export function gradeBranch(branch: Branch, key: KeyEntry, answer: Answer | undefined): BranchResult {
  const record = (answer ?? {}) as Record<string, string | boolean | undefined>
  const isBlank = (values: unknown[]) =>
    values.every((value) => value === undefined || value === null || value === '' || value === false)

  switch (branch.type) {
    case 'mcq': {
      const correct = key.answer as string
      const label = (id: string | undefined) => {
        const index = branch.options.findIndex((option) => option.id === id)
        if (index < 0) return null
        return branch.options[index].text ?? `التمثيل (${OPTION_LETTERS[index]})`
      }
      const given = typeof answer === 'string' ? answer : undefined
      const ok = given === correct
      return settle(
        branch,
        [{ label: '', given: label(given), expected: label(correct) ?? '', earned: ok ? branch.marks : 0, max: branch.marks }],
        !given,
      )
    }

    case 'tf': {
      const correct = key.answer as Record<string, boolean>
      const each = branch.marks / branch.statements.length
      const word = (value: boolean) => (value ? 'صح' : 'خطأ')
      const parts = branch.statements.map((statement): PartResult => {
        const given = record[statement.id]
        const known = typeof given === 'boolean'
        return {
          label: statement.text,
          given: known ? word(given) : null,
          expected: word(correct[statement.id]),
          earned: known && given === correct[statement.id] ? each : 0,
          max: each,
        }
      })
      return settle(branch, parts, parts.every((part) => part.given === null))
    }

    case 'fill': {
      const correct = key.answer as Record<string, number>
      const each = branch.marks / branch.items.length
      const parts = branch.items.map((item): PartResult => {
        const given = toEnglishDigits(String(record[item.id] ?? '')).trim()
        return {
          label: item.label,
          given: given || null,
          expected: String(correct[item.id]),
          earned: /^\d+$/.test(given) && Number(given) === correct[item.id] ? each : 0,
          max: each,
        }
      })
      return settle(branch, parts, parts.every((part) => part.given === null))
    }

    case 'dropdown': {
      const accepted = key.answer as Record<string, string[]>
      const each = branch.marks / branch.blanks.length
      const parts = branch.blanks.map((blank, index): PartResult => {
        const given = record[blank.id] as string | undefined
        return {
          label: `الفراغ ${index + 1}`,
          given: given || null,
          expected: accepted[blank.id].join(' أو '),
          earned: given && accepted[blank.id].includes(given) ? each : 0,
          max: each,
        }
      })
      return settle(branch, parts, parts.every((part) => part.given === null))
    }

    case 'match': {
      const correct = key.answer as Record<string, string>
      const each = branch.marks / branch.prompts.length
      const parts = branch.prompts.map((prompt): PartResult => {
        const given = record[prompt.id] as string | undefined
        return {
          label: prompt.text,
          given: textOf(branch.options, given),
          expected: textOf(branch.options, correct[prompt.id]) ?? '',
          earned: given === correct[prompt.id] ? each : 0,
          max: each,
        }
      })
      return settle(branch, parts, parts.every((part) => part.given === null))
    }

    case 'classify': {
      const correct = key.answer as Record<string, string>
      const each = branch.marks / branch.items.length
      const bins = branch.bins.map((bin) => ({ id: bin.id, text: bin.label }))
      const parts = branch.items.map((item): PartResult => {
        const given = record[item.id] as string | undefined
        return {
          label: item.text,
          given: textOf(bins, given),
          expected: textOf(bins, correct[item.id]) ?? '',
          earned: given === correct[item.id] ? each : 0,
          max: each,
        }
      })
      return settle(branch, parts, parts.every((part) => part.given === null))
    }

    case 'formula': {
      if (branch.mode === 'config') {
        const { levels } = key.answer as { levels: number[] }
        const raw = String(record[branch.fields[0].id] ?? '').trim()
        const given = parseLevels(raw)
        const each = branch.marks / levels.length
        const parts: PartResult[] = levels.map((expected, index) => ({
          label: `السوية ${'KLMNOPQ'[index]}`,
          given: given[index] === undefined ? null : String(given[index]),
          expected: String(expected),
          earned: given[index] === expected ? each : 0,
          max: each,
        }))
        const surplus = given.slice(levels.length)
        if (surplus.length > 0)
          parts.push({ label: 'سويات زائدة', given: surplus.join('-'), expected: 'لا شيء', earned: -each * surplus.length, max: 0 })
        return settle(branch, parts, raw === '', { givenText: raw || undefined, expectedText: levels.join('-') })
      }
      const accepted = key.answer as Record<string, string[]>
      const parts = branch.fields.map((field): PartResult => {
        const given = String(record[field.id] ?? '').trim()
        const max = key.partMarks?.[field.id] ?? branch.marks / branch.fields.length
        const ok = accepted[field.id].some((form) => normalizeFormula(form) === normalizeFormula(given))
        return { label: field.label, given: given || null, expected: accepted[field.id][0], earned: ok ? max : 0, max }
      })
      return settle(branch, parts, parts.every((part) => part.given === null))
    }

    case 'lewis': {
      const target = key.answer as { dots: number; pairs: number; singles: number }
      const dots = (answer as LewisDots | undefined) ?? { top: 0, right: 0, bottom: 0, left: 0 }
      const got = lewisCounts(dots)
      const each = branch.marks / 2
      const countOk = got.dots === target.dots
      const spreadOk = countOk && got.pairs === target.pairs && got.singles === target.singles
      const describe = (pairs: number, singles: number) => `${pairsLabel(pairs)} و${singlesLabel(singles)}`
      return settle(
        branch,
        [
          { label: 'عدد النقاط', given: got.dots ? String(got.dots) : null, expected: String(target.dots), earned: countOk ? each : 0, max: each },
          {
            label: 'توزيع النقاط',
            given: got.dots ? describe(got.pairs, got.singles) : null,
            expected: describe(target.pairs, target.singles),
            earned: spreadOk ? each : 0,
            max: each,
          },
        ],
        got.dots === 0,
      )
    }

    case 'equation': {
      const target = key.answer as { left: string[]; right: string[] }
      const tokens = Array.isArray(answer) ? answer : []
      const arrow = tokens.indexOf(ARROW)
      const left = arrow < 0 ? [] : tokens.slice(0, arrow)
      const right = arrow < 0 ? [] : tokens.slice(arrow + 1)
      const needed = [...target.left.map((id) => ({ id, side: 'left' })), ...target.right.map((id) => ({ id, side: 'right' }))]
      const each = branch.marks / needed.length
      const sideLabel = { left: 'قبل السهم', right: 'بعد السهم' }
      const parts = needed.map(({ id, side }): PartResult => {
        const at = left.includes(id) ? 'left' : right.includes(id) ? 'right' : null
        const unplaced = at === null && tokens.includes(id)
        return {
          label: textOf(branch.words, id) ?? '',
          given: at ? sideLabel[at as 'left' | 'right'] : unplaced ? 'دون سهم' : null,
          expected: sideLabel[side as 'left' | 'right'],
          earned: at === side ? each : 0,
          max: each,
        }
      })
      const known = new Set(needed.map((entry) => entry.id))
      const surplus = [...left, ...right].filter((id) => !known.has(id))
      if (surplus.length > 0)
        parts.push({
          label: 'مواد لا تنتمي إلى المعادلة',
          given: surplus.map((id) => textOf(branch.words, id)).join('، '),
          expected: 'لا شيء',
          earned: -each * surplus.length,
          max: 0,
        })
      return settle(branch, parts, isBlank(tokens), {
        givenText: equationText(branch, tokens) || undefined,
        expectedText: equationText(branch, [...target.left, ARROW, ...target.right]),
      })
    }
  }
}

export function gradeExam(answers: Answers, key: ExamKey): ExamResult {
  const branches: ExamResult['branches'] = {}
  const counts: ExamResult['counts'] = { correct: 0, partial: 0, wrong: 0, blank: 0 }
  const questions = QUESTIONS.map((question) => {
    let score = 0
    let max = 0
    for (const branch of question.branches) {
      const result = gradeBranch(branch, key[branch.id], answers[branch.id])
      branches[branch.id] = result
      counts[result.status] += 1
      score += result.score
      max += result.max
    }
    return { number: question.number, score: round(score), max }
  })
  return { score: round(questions.reduce((sum, q) => sum + q.score, 0)), max: TOTAL_MARKS, branches, questions, counts }
}
