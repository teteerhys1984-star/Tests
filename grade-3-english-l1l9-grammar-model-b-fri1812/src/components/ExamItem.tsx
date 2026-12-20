import { Icon } from "./Decor";
import type { AnswerValue, ExamItem as ExamItemData } from "../exam/types";

type Props = {
  item: ExamItemData;
  subLabel: string;
  value: AnswerValue | undefined;
  onChange: (value: AnswerValue) => void;
};

export function ExamItem({ item, subLabel, value, onChange }: Props) {
  const prompt = item.prompt.replace(/^\([abc]\)\s*/, "");
  const selectedTokens = Array.isArray(value) ? value : [];
  const textValue = typeof value === "string" ? value : "";

  if (item.type === "order") {
    const tokens = item.tokens ?? [];
    const usedCount = (token: string) => selectedTokens.filter((selected) => selected === token).length;
    const totalCount = (token: string) => tokens.filter((candidate) => candidate === token).length;

    return (
      <section className="subquestion-card" aria-label={`Part ${subLabel}`}>
        <div className="subquestion-heading"><span className="sub-label">({subLabel})</span><h3>{prompt}</h3></div>
        <div className="order-workspace">
          <div className="sentence-tray" aria-label="Your sentence">
            <span className="tray-label">Your sentence</span>
            {selectedTokens.length === 0 ? (
              <span className="tray-placeholder">Tap the words below to build your answer.</span>
            ) : (
              <div className="selected-token-list">
                {selectedTokens.map((token, index) => (
                  <button
                    type="button"
                    className="word-token selected-token"
                    key={`${token}-${index}`}
                    onClick={() => onChange(selectedTokens.filter((_, tokenIndex) => tokenIndex !== index))}
                    aria-label={`Remove ${token}`}
                  >
                    {token}<Icon name="x" />
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="word-bank" aria-label="Words to choose">
            {tokens.map((token, index) => {
              const used = usedCount(token) >= totalCount(token);
              return (
                <button
                  type="button"
                  className="word-token"
                  key={`${token}-${index}`}
                  disabled={used}
                  onClick={() => onChange([...selectedTokens, token])}
                >
                  {token}
                </button>
              );
            })}
          </div>
          {selectedTokens.length > 0 && (
            <button type="button" className="clear-order" onClick={() => onChange([])}>Clear and start again</button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className={`subquestion-card ${item.arabic ? "vocabulary-card" : ""}`} aria-label={`Part ${subLabel}`}>
      <div className="subquestion-heading"><span className="sub-label">({subLabel})</span><h3>{prompt}</h3></div>
      {item.arabic && (
        <div className="arabic-word" lang="ar" dir="rtl">{item.arabic}</div>
      )}

      {item.type === "text" && (
        <label className="answer-field">
          <span>{item.arabic ? "English translation" : "Your answer"}</span>
          <input
            type="text"
            value={textValue}
            onChange={(event) => onChange(event.target.value)}
            placeholder={item.arabic ? "Write in English" : "Type your answer"}
            autoComplete="off"
            autoCapitalize="sentences"
            spellCheck={false}
            dir="ltr"
          />
        </label>
      )}

      {(item.type === "choice" || item.type === "truefalse") && (
        <div className={`answer-options ${item.type === "truefalse" ? "true-false-options" : ""}`} role="group" aria-label={`Answer choices for part ${subLabel}`}>
          {(item.options ?? []).map((option, index) => {
            const selected = textValue === option;
            return (
              <button
                type="button"
                key={option}
                className={`answer-option ${selected ? "selected" : ""}`}
                aria-pressed={selected}
                onClick={() => onChange(option)}
              >
                <span className="option-letter">{item.type === "truefalse" ? (index === 0 ? "T" : "F") : String.fromCharCode(65 + index)}</span>
                <span>{option}</span>
                <span className="option-check" aria-hidden="true">{selected && <Icon name="check" />}</span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
