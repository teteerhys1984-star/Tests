if (typeof window !== "undefined") {
  window.scrollTo = () => {};
  if (typeof HTMLElement !== "undefined") {
    HTMLElement.prototype.scrollIntoView = () => {};
  }
  if (typeof HTMLMediaElement !== "undefined") {
    HTMLMediaElement.prototype.play = () => Promise.resolve();
  }
  // Prevent jsdom "Not implemented: navigation" noise when synthetic <a download> links are clicked
  document.addEventListener("click", (e) => {
    const target = e.target as HTMLElement | null;
    if (target && target.tagName === "A" && target.hasAttribute("download")) {
      e.preventDefault();
    }
  });
}
