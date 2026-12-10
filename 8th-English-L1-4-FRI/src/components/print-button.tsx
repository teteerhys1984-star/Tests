"use client";

import { PrintIcon } from "./icons";

export function PrintButton({ label = "Print" }: { label?: string }) {
  return (
    <button type="button" className="button button-secondary" onClick={() => window.print()}>
      <PrintIcon width={18} height={18} />
      {label}
    </button>
  );
}
