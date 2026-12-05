// @vitest-environment jsdom
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { JSDOM, VirtualConsole } from "jsdom"
import { expect, it, vi } from "vitest"

const root = resolve(import.meta.dirname, "..")
const html = readFileSync(resolve(root, "index.html"), "utf8").replace(
  '<script type="module" src="/src/platform.ts"></script>',
  "",
)

it("runs start, answer persistence, review, grading (54/54), resend and teacher gate end to end", async () => {
  const errors: Error[] = []
  const virtualConsole = new VirtualConsole()
  virtualConsole.on("jsdomError", (error) => errors.push(error))
  const fetchMock = vi.fn(async (_url: string, _init?: RequestInit) => ({
    text: async () => JSON.stringify({ ok: true }),
  }))
  vi.stubGlobal("fetch", fetchMock)

  const dom = new JSDOM(html, {
    url: "https://example.test/",
    runScripts: "dangerously",
    virtualConsole,
    beforeParse(window) {
      window.scrollTo = () => {}
      window.requestAnimationFrame = ((callback: FrameRequestCallback) =>
        setTimeout(() => callback(Date.now()), 0) as unknown as number) as typeof window.requestAnimationFrame
      window.cancelAnimationFrame = ((id: number) => clearTimeout(id)) as typeof window.cancelAnimationFrame
    },
  })

  try {
    const { window } = dom
    const document = window.document
    expect(errors).toEqual([])
    expect(window.ExamSource?.QUESTIONS).toHaveLength(11)
    expect(window.ExamSource?.gradeAll().total).toBe(54)

    vi.stubGlobal("window", window)
    vi.stubGlobal("document", document)
    vi.stubGlobal("localStorage", window.localStorage)
    vi.stubGlobal("sessionStorage", window.sessionStorage)
    vi.stubGlobal("location", window.location)
    await import("../src/platform")
    expect(window.ExamPlatform).toBeDefined()

    // Start exam with test-only student name
    const nameInput = document.querySelector<HTMLInputElement>("#inp-name")!
    nameInput.value = "Test Student"
    document.querySelector<HTMLFormElement>("#start-form")!.dispatchEvent(
      new window.Event("submit", { bubbles: true, cancelable: true }),
    )
    expect(document.querySelector("#screen-exam")?.classList.contains("hidden")).toBe(false)

    // Answer Q1 part a (selects) + Q2a (fill) to test case/punctuation & partial/full grading
    const selects = document.querySelectorAll<HTMLSelectElement>('[data-sel="q1a"]')
    expect(selects).toHaveLength(3)
    selects[0].value = "Subject"
    selects[0].dispatchEvent(new window.Event("change", { bubbles: true }))
    selects[1].value = "Verb"
    selects[1].dispatchEvent(new window.Event("change", { bubbles: true }))
    selects[2].value = "Object"
    selects[2].dispatchEvent(new window.Event("change", { bubbles: true }))

    // Verify isolated localStorage key
    const stateRaw = window.localStorage.getItem("grade-5-english-grammar-1-to-5-and-16-to-18:state")
    expect(stateRaw).toBeTruthy()
    expect(window.localStorage.getItem("fe_exam_v1")).toBeNull()

    // Open pre-submit review via submit button
    document.querySelector<HTMLButtonElement>("#btn-submit")!.click()
    expect(document.querySelector("#screen-review")?.classList.contains("hidden")).toBe(false)
    expect(document.querySelector("#review-shell")?.textContent).toContain("Review Your Answers Before Submitting")
    expect(document.querySelector("#review-shell")?.textContent).toContain("Salma → Subject · sings → Verb · a song → Object")
    // Must not reveal explanations before final submit
    expect(document.querySelector("#review-shell")?.textContent).not.toContain("Salma does the action")

    // Confirm final submission
    document.querySelector<HTMLButtonElement>("#btn-rev-confirm")!.click()
    await new Promise((resolve) => setTimeout(resolve, 30))

    expect(document.querySelector("#screen-results")?.classList.contains("hidden")).toBe(false)
    expect(document.querySelector("#res-scoreline")?.textContent).toContain("3 / 54 marks")
    expect(document.querySelector("#res-lessons")?.textContent).toContain("L1 · Sentence Structure")
    expect(document.querySelector("#res-lessons")?.textContent).not.toContain("Present Simple")
    expect(document.querySelector("#res-lessons")?.textContent).not.toContain("Do / Does")
    expect(document.querySelector("#res-lessons")?.textContent).not.toContain("Possessive Nouns")

    const lastRaw = window.localStorage.getItem("last:grade-5-english-grammar-1-to-5-and-16-to-18")
    expect(lastRaw).toBeTruthy()
    const payload = JSON.parse(lastRaw!)
    expect(payload.examId).toBe("grade-5-english-grammar-1-to-5-and-16-to-18")
    expect(payload.examTitle).toBe("Grade 5 English Grammar 1~~5 & 16~~18")
    expect(payload.summary.total).toBe(3)
    expect(payload.summary.max).toBe(54)
    expect(payload.lessons).toHaveLength(8)
    expect(payload.lessons.reduce((s: number, l: { max: number }) => s + l.max, 0)).toBe(54)
    expect(payload.details).toHaveLength(47)
    expect(payload.details.reduce((s: number, d: { marks: number }) => s + d.marks, 0)).toBe(54)

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const firstAttemptId = JSON.parse(String(fetchMock.mock.calls[0][1]?.body)).attemptId
    expect(firstAttemptId).toBe(payload.attemptId)

    // Resend button reuses exact same attemptId
    document.querySelector<HTMLButtonElement>("#btn-resend")!.click()
    await new Promise((resolve) => setTimeout(resolve, 30))
    expect(fetchMock).toHaveBeenCalledTimes(2)
    const secondAttemptId = JSON.parse(String(fetchMock.mock.calls[1][1]?.body)).attemptId
    expect(secondAttemptId).toBe(firstAttemptId)

    // Teacher password check ("somer173")
    document.querySelector<HTMLButtonElement>("#btn-teacher")!.click()
    const passInp = document.querySelector<HTMLInputElement>("#inp-pass")!
    passInp.value = "wrong"
    document.querySelector<HTMLButtonElement>("#btn-pass-ok")!.click()
    expect(document.querySelector("#screen-teacher")?.classList.contains("hidden")).toBe(true)
    passInp.value = "somer173"
    document.querySelector<HTMLButtonElement>("#btn-pass-ok")!.click()
    expect(document.querySelector("#screen-teacher")?.classList.contains("hidden")).toBe(false)
    expect(document.querySelector("#tab-cov")?.textContent).toContain("Lesson 18 — Plural Nouns")
    expect(document.querySelector("#tab-cov")?.textContent).not.toContain("Lesson 6")
    expect(document.querySelector("#tab-cov")?.textContent).not.toContain("Lesson 7")
    expect(document.querySelector("#tab-cov")?.textContent).not.toContain("Lesson 19")

    expect(errors).toEqual([])
  } finally {
    dom.window.close()
    vi.unstubAllGlobals()
  }
})
