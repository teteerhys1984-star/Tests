/** فتح كل التفاصيل المطوية قبل الطباعة حتى تظهر كامل المراجعة. */
export function printPage(): void {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('details').forEach((detail) => {
    detail.open = true;
  });
  window.setTimeout(() => window.print(), 60);
}
