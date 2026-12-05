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

it("runs the original exam, review, submission and isolated payload end to end", async () => {
  const errors: Error[] = []
  const virtualConsole = new VirtualConsole()
  virtualConsole.on("jsdomError", (error) => errors.push(error))
  const fetchMock = vi.fn(async (_url: string, _init?: RequestInit) => ({
    text: async () => JSON.stringify({ ok: true }),
  }))
  vi.stubGlobal("fetch", fetchMock)

  const dom = new JSDOM(html, {
    url: "https://example.test/#start",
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
    expect(window.ExamSource?.QUESTIONS).toHaveLength(15)
    expect(window.ExamSource?.MAXMARK).toBe(48)

    const name = document.querySelector<HTMLInputElement>("#nameInput")!
    name.value = "Test Student"
    document.querySelector<HTMLButtonElement>("#startBtn")!.click()
    window.location.hash = "#exam"
    window.ExamSource!.route()
    expect(document.querySelector("#view-exam")?.classList.contains("active")).toBe(true)

    const firstAnswer = document.querySelector<HTMLInputElement>(".vocab-in")!
    firstAnswer.value = "library"
    firstAnswer.dispatchEvent(new window.Event("input", { bubbles: true }))

    vi.stubGlobal("window", window)
    vi.stubGlobal("document", document)
    vi.stubGlobal("localStorage", window.localStorage)
    vi.stubGlobal("sessionStorage", window.sessionStorage)
    vi.stubGlobal("location", window.location)
    await import("../src/platform")
    expect(window.ExamPlatform).toBeDefined()

    document.querySelector<HTMLButtonElement>("#submitSide")!.click()
    window.location.hash = "#review"
    window.ExamSource!.route()
    expect(document.querySelector("#view-review")?.classList.contains("active")).toBe(true)
    expect(document.querySelector("#reviewShell")?.textContent).toContain("Review your answers")
    expect(document.querySelector("#reviewShell")?.textContent).toContain("Test Student")
    expect(document.querySelector("#reviewShell")?.textContent).toContain("library")

    document.querySelector<HTMLButtonElement>("#reviewSubmit")!.click()
    window.location.hash = "#results"
    window.ExamSource!.route()
    expect(document.querySelector("#view-results")?.classList.contains("active")).toBe(true)
    expect(document.querySelector("#resShell")?.textContent).toContain("1 of 48 marks")

    const raw = window.localStorage.getItem("last:grade-5-english-curriculum-l1-4")
    expect(raw).toBeTruthy()
    const payload = JSON.parse(raw!)
    expect(payload.examId).toBe("grade-5-english-curriculum-l1-4")
    expect(payload.summary.max).toBe(48)
    expect(payload.details).toHaveLength(40)
    expect(payload.details.reduce((sum: number, detail: { marks: number }) => sum + detail.marks, 0)).toBe(48)
    expect(payload.attemptId).toBeTruthy()
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const sent = JSON.parse(String(fetchMock.mock.calls[0][1]?.body))
    expect(sent.attemptId).toBe(payload.attemptId)
    expect(errors).toEqual([])
    // Let the source's delayed name-field focus finish before the DOM is closed.
    await new Promise((resolve) => setTimeout(resolve, 300))
  } finally {
    dom.window.close()
    vi.unstubAllGlobals()
  }
})
