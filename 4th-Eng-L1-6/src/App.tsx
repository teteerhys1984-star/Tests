import examHtml from "../public/exam.html?raw";

/**
 * The complete interactive exam lives in public/exam.html as a single,
 * standalone HTML document (inline CSS + JS, no backend). It is embedded
 * here verbatim so the built single-file bundle carries the whole exam,
 * and public/exam.html can also be opened directly in any browser.
 */
export default function App() {
  return (
    <iframe
      title="Grade 4 English Exam – Unit 1 (Lessons 1–6)"
      srcDoc={examHtml}
      allow="autoplay"
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        border: 0,
        display: "block",
        background: "#0C171D",
      }}
    />
  );
}
