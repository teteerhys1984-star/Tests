// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Editor } from "../components/Editor";
import { items } from "../data/exam";

const item = items.find((q) => !q.choices)!;
const noop = () => {};

describe("محرر الإجابة وLaTeX", () => {
  it("يحافظ على أوامر LaTeX عند الكتابة أو لصقها", () => {
    const onChange = vi.fn();
    render(<Editor item={item} value={[""]} onChange={onChange} />);
    const latex = String.raw`$\frac{1}{18}$`;
    fireEvent.change(screen.getByRole("textbox"), { target: { value: latex } });
    expect(onChange).toHaveBeenCalledWith([latex]);
  });

  it("يعرض الكسر المكتوب بـ LaTeX في المعاينة", () => {
    const { container } = render(
      <Editor item={item} value={[String.raw`\frac{1}{18}`]} onChange={noop} />,
    );
    expect(container.querySelector(".preview .katex")).toBeTruthy();
    expect(container.querySelector(".preview .katex-html")).toBeTruthy();
  });
});
