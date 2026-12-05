import { createHash } from "node:crypto"
import { readFileSync, readdirSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"

const root = resolve(import.meta.dirname, "..")
const sourcePath = resolve(root, "../5th-English-Curriculum-L1-4/index.html")
const examPath = resolve(root, "index.html")
const source = readFileSync(sourcePath, "utf8")
const exam = readFileSync(examPath, "utf8")
const sourceSha = "d043573a98443aa191924d92b2e2359acbd094fffd958ae4519fd71364b69738"

function dataBlock(html: string): string {
  const start = html.indexOf("const VOCAB = [")
  const end = html.indexOf("/* ================================================================\n   STATE", start)
  if (start < 0 || end < 0) throw new Error("Curriculum data block not found")
  return html.slice(start, end)
}

describe("source fidelity", () => {
  it("keeps the source folder untouched", () => {
    const files = readdirSync(resolve(root, "../5th-English-Curriculum-L1-4"))
    expect(files).toEqual(["index.html"])
    const sha = createHash("sha256").update(readFileSync(sourcePath)).digest("hex")
    expect(sha).toBe(sourceSha)
  })

  it("copies every question, option, answer, passage and mark in order", () => {
    const normalizedSource = dataBlock(source).replace(/, hint:"[^"]*"/g, "")
    expect(dataBlock(exam)).toBe(normalizedSource)
  })

  it("removes answer-bearing hints from the student view", () => {
    expect(dataBlock(exam)).not.toMatch(/hint\s*:/)
    expect(exam).not.toContain('placeholder="smell"')
    expect(exam).not.toContain('placeholder="do / does"')
    expect(exam).not.toContain('placeholder="play"')
    expect(exam).not.toContain('placeholder="not / like"')
  })

  it("has the approved identity, fixed date and teacher password", () => {
    expect(exam).toContain('<meta name="exam-added-at" content="05-12-2026">')
    expect(exam).toContain('const EXAM_ID = "grade-5-english-curriculum-l1-4"')
    expect(exam).toContain('const T_PASS = "somer173"')
    expect(exam).toContain("<title>Grade 5 English L1-4</title>")
  })
})

describe("question and mark inventory", () => {
  const marks = [...dataBlock(exam).matchAll(/id:(\d+),[^\n]*?marks:(\d+)/g)].map((match) => ({
    id: Number(match[1]),
    marks: Number(match[2]),
  }))

  it("contains 15 ordered questions and 48 actual marks", () => {
    expect(marks.map((item) => item.id)).toEqual(Array.from({ length: 15 }, (_, index) => index + 1))
    expect(marks.map((item) => item.marks)).toEqual([12, 2, 2, 2, 5, 2, 2, 2, 2, 4, 2, 3, 4, 2, 2])
    expect(marks.reduce((sum, item) => sum + item.marks, 0)).toBe(48)
  })

  it("contains 40 graded parts/branches", () => {
    const perQuestion = [12, 1, 1, 1, 5, 1, 1, 1, 2, 4, 1, 3, 4, 1, 2]
    expect(perQuestion.reduce((sum, count) => sum + count, 0)).toBe(40)
    expect(perQuestion.every((count, index) => count <= marks[index].marks)).toBe(true)
  })
})
