/** Format milliseconds as HH:MM:SS (count-up stopwatch). */
export function formatElapsed(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(h)}:${p(m)}:${p(s)}`;
}

/**
 * Elapsed time is always calculated from saved timestamps, so it stays correct
 * after navigation, a refresh, or a hidden browser tab.
 * Before the exam starts (startedAt = null) it is 0. After submission it stops.
 */
export function elapsedMs(startedAt: number | null, submittedAt: number | null, now: number): number {
  if (startedAt === null) return 0;
  const end = submittedAt ?? now;
  return Math.max(0, end - startedAt);
}
