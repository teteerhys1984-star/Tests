import { useEffect, useState } from "react";
import type { Answers, ExamResult } from "./marking";
import { fmtMarks } from "./marking";
import { QUESTIONS } from "../data/exam";

import { EXAM_ID } from "../config";

/* --------------------------------------------------------------- storage */
const KEY = `${EXAM_ID}:state`;
const ATT = `${EXAM_ID}:attempts`;
const PW = `${EXAM_ID}:teacher-password`;
const MUTE = `${EXAM_ID}:muted`;
export const DEFAULT_PASSWORD = "somer173";

export interface ExamState {
  name: string;
  started: boolean;
  submitted: boolean;
  answers: Answers;
  page: number;
  attemptId?: string;
  startAt?: string;
  submitAt?: string;
}
export interface Attempt {
  id: number;
  name: string;
  answers: Answers;
}

const empty: ExamState = { name: "", started: false, submitted: false, answers: {}, page: 0 };

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, v: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* storage may be unavailable */
  }
}

export function loadState(): ExamState {
  return { ...empty, ...read<Partial<ExamState>>(KEY, {}) };
}
export function saveState(s: ExamState) {
  write(KEY, s);
}
export function clearState() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
export function loadAttempts(): Attempt[] {
  return read<Attempt[]>(ATT, []);
}
export function addAttempt(name: string, answers: Answers): Attempt {
  const list = loadAttempts();
  const id = list.reduce((m, a) => Math.max(m, a.id), 0) + 1;
  const att = { id, name, answers };
  write(ATT, [...list, att]);
  return att;
}
export function deleteAttempt(id: number) {
  write(ATT, loadAttempts().filter((a) => a.id !== id));
}
export function getPassword(): string {
  return read<string>(PW, DEFAULT_PASSWORD) || DEFAULT_PASSWORD;
}
export function setPassword(p: string) {
  write(PW, p);
}

export function useMuted(): [boolean, (m: boolean) => void] {
  const [m, setM] = useState<boolean>(() => read<boolean>(MUTE, false));
  const set = (v: boolean) => {
    setM(v);
    write(MUTE, v);
  };
  return [m, set];
}

export function useHashRoute(): string {
  const [h, setH] = useState(window.location.hash);
  useEffect(() => {
    const f = () => setH(window.location.hash);
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  return h;
}

/* ----------------------------------------------------------------- sounds */
let ctx: AudioContext | null = null;
function tone(freq: number, start: number, dur: number, gain = 0.12, type: OscillatorType = "sine") {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, ctx.currentTime + start);
  g.gain.exponentialRampToValueAtTime(gain, ctx.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
  o.connect(g).connect(ctx.destination);
  o.start(ctx.currentTime + start);
  o.stop(ctx.currentTime + start + dur + 0.05);
}
function prep(): boolean {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return false;
    ctx = ctx ?? new AC();
    if (ctx.state === "suspended") void ctx.resume();
    return true;
  } catch {
    return false;
  }
}
/** Soft rising chime - locally generated with the Web Audio API. */
export function playStart(muted: boolean) {
  if (muted || !prep()) return;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.11, 0.35, 0.1));
}
/** Happy little finish melody. */
export function playSubmit(muted: boolean) {
  if (muted || !prep()) return;
  [659.25, 783.99, 659.25, 880, 1046.5].forEach((f, i) => tone(f, i * 0.13, 0.4, 0.1, "triangle"));
}

/* ----------------------------------------------------------------- report */
export function safeFileName(name: string): string {
  const cleaned = name.trim().replace(/[\\/:*?"<>|]+/g, "").replace(/\s+/g, "_");
  return cleaned || "Student";
}

export function buildReport(name: string, r: ExamResult): string {
  const L: string[] = [];
  const line = "=".repeat(64);
  L.push(line, "ENGLISH EXAM - GRADE 3", "Student report", line, "");
  L.push(`Student name: ${name}`);
  L.push(`Final score: ${fmtMarks(r.score)} / ${r.total}`);
  L.push(`Percentage: ${r.percent}%`);
  L.push(`Correct subparts: ${r.correct}`);
  L.push(`Incorrect subparts: ${r.incorrect} (partly correct: ${r.partly})`);
  L.push(`Unanswered subparts: ${r.unanswered}`);
  L.push("");
  QUESTIONS.forEach((q) => {
    const subs = r.subs.filter((s) => s.sub.q === q.n);
    const e = subs.reduce((t, s) => t + s.earned, 0);
    const m = subs.reduce((t, s) => t + s.max, 0);
    L.push(line, `QUESTION ${q.n}  -  ${fmtMarks(e)} / ${m}`, line);
    subs.forEach((s) => {
      L.push("", `Part ${s.sub.part}  (${fmtMarks(s.earned)} / ${s.max})  -  ${s.state.toUpperCase()}`);
      L.push(`Task: ${s.sub.instruction}`);
      s.rows.forEach((row, i) => {
        L.push(`  ${i + 1}. ${row.prompt}`);
        L.push(`     Your answer: ${row.student}`);
        L.push(`     Correct answer: ${row.correct}`);
        L.push(`     Marks: ${fmtMarks(row.earned)} / ${row.max}`);
        L.push(`     Explanation: ${row.explain}`);
      });
    });
    L.push("");
  });
  L.push(line, "End of report");
  return L.join("\r\n");
}

export function downloadReport(name: string, r: ExamResult) {
  const text = buildReport(name, r);
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `English_Grade3_Report_${safeFileName(name)}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
