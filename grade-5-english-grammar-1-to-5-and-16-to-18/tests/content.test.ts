import { createHash } from "node:crypto"
import { readFileSync, readdirSync } from "node:fs"
import { resolve } from "node:path"
import vm from "node:vm"
import { describe, expect, it } from "vitest"
import { EXAM_ID, EXAM_TITLE, TOTAL_MARKS } from "../src/config"

const root = resolve(import.meta.dirname, "..")
const sourceDir = resolve(root, "../5th-English-Grammar-1-7-16-17-18")
const sourcePath = resolve(sourceDir, "index.html")
const examPath = resolve(root, "index.html")
const source = readFileSync(sourcePath, "utf8")
const exam = readFileSync(examPath, "utf8")
const sourceSha = "14f49fa1c22425839565936bab970a7dd4948aa0ddd9e420ec2ed1306d1ba3d2"

const ALLOWED_LESSONS = ["L1", "L2", "L3", "L4", "L5", "L16", "L17", "L18"]

function extractData(html: string) {
  const start = html.indexOf("const LESSONS = {")
  const end = html.indexOf("/* =========================================================\n   ENGINE", start)
  if (start < 0 || end < 0) throw new Error("Data block not found")
  const code = html.slice(start, end) + "\n;({ LESSONS, QUESTIONS });"
  return vm.runInNewContext(code) as {
    LESSONS: Record<string, { n: number; name: string; ref: string }>
    QUESTIONS: Array<{
      n: number
      type: string
      badge: string
      lessons: string[]
      marks: number
      intro: string
      ar: string
      items: Array<Record<string, unknown> & { id: string; kind: string; marks: number }>
    }>
  }
}

describe("source fidelity and lesson filtering", () => {
  it("keeps the source folder untouched (SHA-256 verified)", () => {
    expect(readdirSync(sourceDir)).toEqual(["index.html"])
    const sha = createHash("sha256").update(readFileSync(sourcePath)).digest("hex")
    expect(sha).toBe(sourceSha)
  })

  it("includes only Lessons 1–5 & 16–18 and excludes Lessons 6, 7 and 19", () => {
    const srcData = extractData(source)
    const examData = extractData(exam)

    expect(Object.keys(examData.LESSONS)).toEqual(ALLOWED_LESSONS)
    expect(examData.LESSONS.L6).toBeUndefined()
    expect(examData.LESSONS.L7).toBeUndefined()
    expect(examData.LESSONS.L19).toBeUndefined()

    const expectedSourceQuestions = srcData.QUESTIONS.filter((q) =>
      q.lessons.every((l) => ALLOWED_LESSONS.includes(l)),
    )
    expect(srcData.QUESTIONS.find((q) => q.n === 8)?.lessons).toEqual(["L3", "L7"])
    expect(expectedSourceQuestions).toHaveLength(11)
    expect(examData.QUESTIONS).toHaveLength(11)

    examData.QUESTIONS.forEach((q, idx) => {
      const orig = expectedSourceQuestions[idx]
      expect(q.n).toBe(idx + 1)
      expect({ ...q, n: orig.n }).toEqual(orig)
      expect(q.lessons.every((l) => ALLOWED_LESSONS.includes(l))).toBe(true)
    })
  })

  it("has no student-facing answer hints and preserves post-submit explanations", () => {
    expect(exam).not.toMatch(/\bhint\s*:/)
    const examData = extractData(exam)
    for (const q of examData.QUESTIONS) {
      for (const it of q.items) {
        const ex = it.ex as { why?: string } | undefined
        expect(ex?.why?.length).toBeGreaterThan(5)
      }
    }
  })

  it("sets the exact title, EXAM_ID, fixed addedAt and teacher password", () => {
    expect(EXAM_ID).toBe("grade-5-english-grammar-1-to-5-and-16-to-18")
    expect(EXAM_TITLE).toBe("Grade 5 English Grammar 1~~5 & 16~~18")
    expect(TOTAL_MARKS).toBe(54)
    expect(exam).toContain('<meta name="exam-id" content="grade-5-english-grammar-1-to-5-and-16-to-18">')
    expect(exam).toContain('<meta name="exam-added-at" content="05-12-2026">')
    expect(exam).toContain("<title>Grade 5 English Grammar 1~~5 &amp; 16~~18</title>")
    expect(exam).toContain('const EXAM_ID = "grade-5-english-grammar-1-to-5-and-16-to-18"')
    expect(exam).toContain('const DEFAULT_PASS="somer173"')
  })

  it("matches exact question (11), branch/item (47), atomic input (58) and mark (54) counts", () => {
    const examData = extractData(exam)
    expect(examData.QUESTIONS.map((q) => q.marks)).toEqual([8, 5, 4, 3, 3, 5, 5, 3, 4, 10, 4])
    const sumQMarks = examData.QUESTIONS.reduce((sum, q) => sum + q.marks, 0)
    const sumItemMarks = examData.QUESTIONS.reduce(
      (sum, q) => sum + q.items.reduce((s, it) => s + it.marks, 0),
      0,
    )
    const itemCount = examData.QUESTIONS.reduce((sum, q) => sum + q.items.length, 0)
    const atomicCount = examData.QUESTIONS.reduce(
      (sum, q) =>
        sum +
        q.items.reduce((s, it) => {
          if (it.kind === "selects") return s + (it.tokens as unknown[]).length
          if (it.kind === "toggle") return s + (it.words as unknown[]).length
          return s + 1
        }, 0),
      0,
    )
    expect(sumQMarks).toBe(54)
    expect(sumItemMarks).toBe(54)
    expect(itemCount).toBe(47)
    expect(atomicCount).toBe(58)

    // Distribution across the 8 required lessons: L1=8, L2=4, L3=7, L4=10, L5=6, L16=5, L17=4, L18=10 -> 54
    const byLesson = ALLOWED_LESSONS.map((k) =>
      examData.QUESTIONS.filter((q) => q.lessons.includes(k)).reduce((s, q) => s + q.marks, 0),
    )
    expect(byLesson).toEqual([8, 4, 7, 10, 6, 5, 4, 10])
    expect(byLesson.reduce((a, b) => a + b, 0)).toBe(54)
  })
})
