"use client";

import type { AnswerValue, PublicSubQuestion } from "@/lib/exam/types";
import { RefreshIcon } from "./Icons";

const LETTERS = ["A", "B", "C", "D"];

interface Props {
  item: PublicSubQuestion;
  value: AnswerValue;
  onChange: (value: AnswerValue) => void;
}

export default function QuestionInput({ item, value, onChange }: Props) {
  if (item.kind === "choice") {
    const selected = typeof value === "number" ? value : null;
    return (
      <div className="choice-grid" role="radiogroup" aria-label={item.prompt}>
        {item.options.map((option, index) => (
          <label key={option} className={`choice-option${selected === index ? " is-selected" : ""}`}>
            <input
              type="radio"
              name={item.id}
              checked={selected === index}
              onChange={() => onChange(index)}
            />
            <span className="option-letter" aria-hidden="true">{LETTERS[index]}</span>
            <span className="option-text">{option}</span>
          </label>
        ))}
      </div>
    );
  }

  if (item.kind === "text") {
    return (
      <div className="text-answer-wrap">
        {item.arabic ? <span className="arabic-prompt" dir="rtl" lang="ar">{item.arabic}</span> : null}
        <label className="sr-only" htmlFor={item.id}>{item.prompt}</label>
        <input
          id={item.id}
          className="text-answer"
          type="text"
          dir="ltr"
          autoComplete="off"
          value={typeof value === "string" ? value : ""}
          placeholder={item.placeholder || "Type your answer"}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
    );
  }

  const selected = Array.isArray(value) ? value : [];
  const available = item.tokens.filter((token) => !selected.includes(token));
  return (
    <div className="order-activity">
      <div className="order-output" aria-label="Your sentence" aria-live="polite">
        {selected.length === 0 ? <span className="order-placeholder">Choose the words in the correct order.</span> : null}
        {selected.map((token, index) => (
          <button
            type="button"
            key={token}
            className="word-chip selected-word"
            onClick={() => onChange(selected.filter((word) => word !== token))}
            aria-label={`Remove ${token} from position ${index + 1}`}
          >
            <span className="word-position">{index + 1}</span>{token}
          </button>
        ))}
      </div>
      <div className="word-bank" aria-label="Available words">
        {available.map((token) => (
          <button type="button" key={token} className="word-chip" onClick={() => onChange([...selected, token])}>
            {token}
          </button>
        ))}
      </div>
      <button type="button" className="text-button clear-order" onClick={() => onChange([])} disabled={selected.length === 0}>
        <RefreshIcon /> Clear order
      </button>
    </div>
  );
}
