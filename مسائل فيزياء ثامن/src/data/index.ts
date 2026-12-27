import { p1 } from './p1'
import { p2 } from './p2'
import { p3 } from './p3'
import { s1 } from './s1'
import { s2 } from './s2'
import { s3 } from './s3'
import type { Problem, Solution } from './types'

export const problems: Problem[] = [...p1, ...p2, ...p3]
export const solutions: Record<number, Solution> = { ...s1, ...s2, ...s3 }
export { lessons } from './types'
