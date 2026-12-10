"use client";

import { CheckIcon } from "./icons";

export function ReorderInput({
  id,
  tokens,
  value,
  onChange,
}: {
  id: string;
  tokens: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  const selected = value ? value.split(" | ") : [];
  const remaining = [...tokens];
  for (const token of selected) {
    const index = remaining.indexOf(token);
    if (index >= 0) remaining.splice(index, 1);
  }

  return (
    <div className="reorder-control" id={id}>
      <div className="token-bank" aria-label="Available sentence parts">
        {remaining.length ? remaining.map((token, index) => (
          <button
            type="button"
            className="token-button"
            key={`${token}-${index}`}
            onClick={() => onChange([...selected, token].join(" | "))}
          >
            {token}
          </button>
        )) : <span className="token-complete"><CheckIcon width={16} height={16} /> All parts placed</span>}
      </div>
      <div className="sentence-tray" aria-label="Your reconstructed sentence" aria-live="polite">
        {selected.length ? selected.map((token, index) => (
          <button
            type="button"
            className="selected-token"
            key={`${token}-${index}`}
            onClick={() => onChange(selected.filter((_, itemIndex) => itemIndex !== index).join(" | "))}
            aria-label={`Remove ${token}`}
          >
            <span>{index + 1}</span>{token}
          </button>
        )) : <span className="tray-placeholder">Select the parts above in the correct order.</span>}
      </div>
      {selected.length > 0 && (
        <button type="button" className="text-button" onClick={() => onChange("")}>Clear sentence</button>
      )}
    </div>
  );
}
