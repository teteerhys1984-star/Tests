import { ComputeEngine } from '@cortex-js/compute-engine';
import { branches, branchMarks, questions } from './data/exam';
import type { Attempt, Branch, BranchResult, Criterion, CriterionResult, Response } from './types';

const engine = new ComputeEngine();
engine.tolerance = 0;
const resultCache = new Map<string, BranchResult>();
export const round = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;
export const digits = (s: string) => s.replace(/[\u0660-\u0669]/g, c => String(c.charCodeAt(0) - 0x660)).replace(/[\u06f0-\u06f9]/g, c => String(c.charCodeAt(0) - 0x6f0));
function braceFractions(text: string): string {
  function atom(start: number): { value: string; end: number } {
    while (text[start] === ' ') start++;
    if (text[start] !== '{') return { value: text[start] ?? '', end: start + 1 };
    let depth = 1;
    let end = start + 1;
    while (end < text.length && depth) {
      if (text[end] === '{') depth++;
      if (text[end] === '}') depth--;
      end++;
    }
    return { value: text.slice(start + 1, end - 1), end };
  }
  let output = '';
  for (let i = 0; i < text.length;) {
    if (text.startsWith('\\frac', i)) {
      const numerator = atom(i + 5);
      const denominator = atom(numerator.end);
      output += `\\frac{${braceFractions(numerator.value)}}{${braceFractions(denominator.value)}}`;
      i = denominator.end;
    } else output += text[i++];
  }
  return output;
}
export function normalizeMath(input: string): string {
  return braceFractions(digits(input).trim().replace(/\$/g, '').replace(/[\u2212\u2013]/g, '-').replace(/\u00d7/g, '\\times ').replace(/\u00f7/g, '\\div ').replace(/\u00b2/g, '^2').replace(/\u00b3/g, '^3').replace(/\u066b/g, '.').replace(/^(\d+),(\d+)$/, '$1.$2').replace(/\\(?:left|right|displaystyle|textstyle)/g, '').replace(/\\dfrac/g, '\\frac').replace(/\\[,;! ]/g, '').replace(/\\(?:mathrm|text)\{(?:cm|mm|km|kg|g|m|L)\}(?:\^\{?[23]\}?)?/g, '').replace(/^\s*[A-Za-z]+\s*=\s*/, '').trim());
}

function parsed(input: string, canonical = true) {
  const value = normalizeMath(input);
  if (!value || value.length > 700 || /[=<>]|\\(?:le|ge|neq|placeholder)/.test(value)) return null;
  // Bound user-provided nesting and exponents before invoking symbolic simplification.
  let depth = 0;
  for (const c of value) {
    if ('({['.includes(c) && ++depth > 24) return null;
    if (')}]'.includes(c)) depth--;
  }
  if (depth !== 0 || /\^\{?[-+]?\d{4,}/.test(value)) return null;
  try {
    const exact = value.replace(/\d*\.\d+/g, decimal => {
      const [whole, fraction] = decimal.split('.');
      return `\\frac{${(whole || '0') + fraction}}{1${'0'.repeat(fraction.length)}}`;
    });
    const expr = engine.parse(exact, { canonical });
    if (!expr.isValid || /NaN|Infinity|ComplexInfinity|Undefined|Error/.test(JSON.stringify(expr.json))) return null;
    return expr;
  } catch {
    return null;
  }
}

export function equivalent(input: string, expected: string): boolean {
  const lhs = parsed(input);
  const rhs = parsed(expected);
  if (!lhs || !rhs) return false;
  const raw = parsed(input, false);
  if (raw?.unknowns.some(symbol => !rhs.unknowns.includes(symbol))) return false;
  try {
    if (!lhs.unknowns.length && !rhs.unknowns.length) {
      const a = lhs.evaluate();
      const b = rhs.evaluate();
      return a.isSame(b) || a.isEqual(b) === true;
    }
    const a = lhs.simplify();
    const b = rhs.simplify();
    return a.isSame(b) || engine.box(['Subtract', a, b]).simplify().isSame(engine.number(0));
  } catch {
    return false;
  }
}

type Tree = string | number | boolean | null | Tree[] | { [key: string]: Tree };
function hasOperator(tree: Tree, names: string[]): boolean {
  return Array.isArray(tree) && (names.includes(String(tree[0])) || tree.slice(1).some(v => hasOperator(v, names)));
}
function termCount(tree: Tree): number {
  if (!Array.isArray(tree)) return 1;
  if (tree[0] === 'Delimiter') return termCount(tree[1]);
  return tree[0] === 'Add' ? tree.slice(1).reduce<number>((s, v) => s + termCount(v), 0) : 1;
}
function groupedSum(tree: Tree): boolean {
  if (!Array.isArray(tree)) return false;
  if (tree[0] === 'Delimiter' && hasOperator(tree[1], ['Add', 'Subtract'])) return true;
  return tree.slice(1).some(groupedSum);
}
function commonDenominator(value: string): boolean {
  const raw = parsed(value, false);
  if (!raw) return false;
  const unwrap = (expr: ReturnType<ComputeEngine['box']>): ReturnType<ComputeEngine['box']> => expr.operator === 'Delimiter' && expr.op1 ? unwrap(expr.op1) : expr;
  const root = unwrap(raw);
  const validDenominator = (s: string) => {
    const n = Number(parsed(s)?.N().toString());
    return Number.isInteger(n) && n !== 0 && n % 36 === 0;
  };
  if (root.operator === 'Divide' && root.op1 && root.op2) {
    const numerator = unwrap(root.op1);
    const denominator = root.op2;
    if (!validDenominator(denominator.latex) || numerator.operator !== 'Add' || numerator.ops?.length !== 2) return false;
    const parts = numerator.ops.map(term => `\\frac{${term.latex}}{${denominator.latex}}`);
    return (equivalent(parts[0], '-7/12') && equivalent(parts[1], '5/18')) || (equivalent(parts[1], '-7/12') && equivalent(parts[0], '5/18'));
  }
  if (root.operator === 'Add' && root.ops?.length === 2) {
    const parts = root.ops;
    const denominators = parts.map(term => {
      const current = term.operator === 'Negate' && term.op1 ? unwrap(term.op1) : unwrap(term);
      return current.operator === 'Divide' ? current.op2?.latex ?? '' : '';
    });
    return denominators.every(validDenominator) && equivalent(denominators[0], denominators[1]) && ((equivalent(parts[0].latex, '-7/12') && equivalent(parts[1].latex, '5/18')) || (equivalent(parts[1].latex, '-7/12') && equivalent(parts[0].latex, '5/18')));
  }
  return false;
}
function formSatisfied(value: string, criterion: Criterion): boolean {
  const s = normalizeMath(value);
  const raw = parsed(s, false);
  const normal = parsed(s);
  if (!raw || !normal) return false;
  const tree = raw.json as Tree;
  if (criterion.tokens?.some(token => !new RegExp(`(^|[^0-9.])${token.replace('.', '\\.')}([^0-9.]|$)`).test(s))) return false;
  switch (criterion.form) {
    case 'operation': return hasOperator(tree, ['Add', 'Subtract']);
    case 'common-denominator': return commonDenominator(value);
    case 'product': return hasOperator(tree, ['Multiply', 'InvisibleOperator']) && /(?:36\s*(?:\\times|\\cdot|\*)\s*2|2\s*(?:\\times|\\cdot|\*)\s*36)/.test(s.replace(/[{}()\s]/g, ''));
    case 'scientific': {
      const cleaned = s.replace(/\s/g, '').replace(/\\cdot|\*/g, '\\times');
      const match = cleaned.match(/^\(?([+-]?(?:\d+(?:\.\d+)?|\.\d+))\)?\\times10\^\{?\(?([+-]?\d+)\)?\}?$/);
      return !!match && Math.abs(Number(match[1])) >= 1 && Math.abs(Number(match[1])) < 10;
    }
    case 'radical': {
      const roots = [...s.matchAll(/\\sqrt\s*\{?(\d+)\}?/g)].map(m => Number(m[1]));
      if (!roots.length) return false;
      return roots.every(n => {
        for (let k = 2; k * k <= n; k++) if (n % (k * k) === 0) return false;
        return true;
      });
    }
    case 'factored': return /^7\s*(?:\\times|\\cdot|\*)?\s*\(/.test(s) || /^\(.+\)\s*(?:\\times|\\cdot|\*)?\s*7$/.test(s);
    case 'expanded': return !groupedSum(tree) && termCount(tree) >= (criterion.minTerms ?? 1);
    case 'reduced': return !groupedSum(tree) && termCount(tree) <= termCount(normal.simplify().json as Tree);
    default: return true;
  }
}

function constructValid(value: string): boolean {
  const expr = parsed(value);
  if (!expr || expr.unknowns.some(s => s !== 'x') || !expr.unknowns.includes('x')) return false;
  try {
    if (expr.subs({ x: 0 }).evaluate().isEqual(7) !== true) return false;
    const coefficient = engine.box(['Subtract', expr.subs({ x: 1 }).evaluate(), 7]).simplify();
    return coefficient.isInteger === true && coefficient.isPositive === true && equivalent(value, `(${coefficient.latex})x+7`);
  } catch {
    return false;
  }
}

function markCriterion(c: Criterion, answer: Response): CriterionResult {
  const value = answer[c.field];
  let earned = 0;
  let correct = false;
  let note: string | undefined;
  if (c.mode === 'order') {
    const selected = Array.isArray(value) ? value : [];
    const expected = c.expected as string[];
    earned = expected.reduce((sum, key, i) => sum + (selected[i] === key ? c.points / expected.length : 0), 0);
    correct = selected.length === expected.length && earned === c.points;
  } else if (typeof value === 'string' && value.trim()) {
    if (c.mode === 'choice') correct = value === c.expected;
    const chain = normalizeMath(value).split('=').map(s => s.trim()).filter(Boolean);
    const workingChain = c.mode === 'math' && !!c.form && chain.length > 1;
    if (c.mode === 'math') correct = workingChain ? chain.every(part => equivalent(part, String(c.expected))) : equivalent(value, String(c.expected));
    if (c.mode === 'construct') correct = constructValid(value);
    if (c.mode === 'opposite') {
      const base = answer[c.of ?? ''];
      correct = typeof base === 'string' && !!parsed(base) && equivalent(value, `-(${normalizeMath(base)})`);
    }
    if (correct) {
      if (c.form && !(workingChain ? chain.some(part => formSatisfied(part, c)) : formSatisfied(value, c))) {
        earned = c.points / 2;
        correct = false;
        note = 'القيمة صحيحة، لكن الصيغة أو خطوة العمل المطلوبة لم تُستكمل؛ مُنح نصف علامة هذا المعيار.';
      } else earned = c.points;
    }
  }
  return { description: c.description, earned: round(earned), max: c.points, correct, note };
}

export function hasResponse(response: Response | undefined): boolean {
  return !!response && Object.values(response).some(v => Array.isArray(v) ? v.length > 0 : v.trim().length > 0);
}
export function branchComplete(branch: Branch, response: Response | undefined): boolean {
  if (!response) return false;
  return branch.fields.every(f => {
    const value = response[f.id];
    return f.kind === 'order' ? Array.isArray(value) && value.length === f.options?.length : typeof value === 'string' && !!value.trim() && !/\\placeholder|^[+\-./]$/.test(value.trim());
  });
}

export function gradeBranch(branch: Branch, response: Response = {}, adjustment?: number): BranchResult {
  const key = branch.id + ':' + JSON.stringify(response) + ':' + String(adjustment);
  const cached = resultCache.get(key);
  if (cached) return cached;
  const breakdown = branch.criteria.map(c => markCriterion(c, response));
  const max = branchMarks(branch);
  const automatic = round(breakdown.reduce((s, r) => s + r.earned, 0));
  const adjusted = adjustment != null && Number.isFinite(adjustment);
  const earned = adjusted ? round(Math.min(max, Math.max(0, adjustment))) : automatic;
  const result = { id: branch.id, earned, automatic, max, used: hasResponse(response), full: earned === max, breakdown, adjusted };
  if (resultCache.size > 1500) resultCache.clear();
  resultCache.set(key, result);
  return result;
}

export function gradeAttempt(attempt: Attempt) {
  const scores = branches.map(b => gradeBranch(b, attempt.answers[b.id], attempt.adjustments?.[b.id]));
  const total = round(scores.reduce((sum, s) => sum + s.earned, 0));
  const correct = scores.filter(s => s.full && s.used).length;
  const unanswered = scores.filter(s => !s.used).length;
  const questionScores = questions.map(q => round(q.branches.reduce((sum, b) => sum + scores.find(s => s.id === b.id)!.earned, 0)));
  return { scores, total, percentage: total, correct, unanswered, partial: branches.length - correct - unanswered, questionScores };
}

export function rubricText(criterion: Criterion): string {
  const form = criterion.form ? ' عند صحة القيمة دون استيفاء الصيغة أو الخطوة المطلوبة يُمنح نصف علامة المعيار.' : '';
  return `${criterion.points} درجة: ${criterion.description}${form} الحقل المتروك أو القيمة الخاطئة: 0.`;
}