import { useCallback, useEffect, useRef, useState } from "react";
import type { Attempt } from "../lib/types";
import { buildPayload, sendWithRetry, type SendStatus } from "../lib/submit";

export function SubmissionPanel({ attempt }: { attempt: Attempt }) {
  const [status, setStatus] = useState<SendStatus>("idle");
  const started = useRef(false);
  const send = useCallback(async () => {
    setStatus("sending");
    const ok = await sendWithRetry(buildPayload(attempt));
    setStatus(ok ? "success" : "failed");
  }, [attempt]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void send();
  }, [send]);

  return (
    <div className={"submission-panel submit-" + status} role="status" aria-live="polite">
      <span>
        {status === "sending" && "جارٍ إرسال النتيجة إلى المعلّم…"}
        {status === "success" && "تم تأكيد استلام النتيجة."}
        {status === "failed" && "تعذّر تأكيد الإرسال؛ سيبقى الإرسال معلّقاً محلياً لإعادة المحاولة."}
        {status === "idle" && "لم يبدأ الإرسال بعد."}
      </span>
      <button type="button" className="btn btn-ghost btn-xs" disabled={status === "sending"} onClick={() => void send()}>إعادة الإرسال</button>
    </div>
  );
}
