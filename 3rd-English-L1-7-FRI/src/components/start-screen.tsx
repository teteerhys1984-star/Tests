"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createAttempt, readCurrentAttempt, writeCurrentAttempt } from "@/lib/exam-engine";
import { BookIllustration, PageTop, SoundButton, StudentFooter } from "@/components/exam-ui";
import { playExamSound, useSoundControl } from "@/components/use-sound-control";

export default function StartScreen() {
  const router = useRouter();
  const { muted, toggle } = useSoundControl();
  const [studentName, setStudentName] = useState("");
  const [message, setMessage] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const current = readCurrentAttempt();
    if (current?.status === "active") {
      router.replace("/exam");
      return;
    }
    if (current?.status === "submitted") {
      router.replace("/results");
      return;
    }
    setReady(true);
  }, [router]);

  function handleStart(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanName = studentName.trim();
    if (!cleanName) {
      setMessage("Please enter your name before starting.");
      return;
    }
    if (cleanName.length > 60) {
      setMessage("Please use a name with 60 characters or fewer.");
      return;
    }
    const attempt = createAttempt(cleanName);
    writeCurrentAttempt(attempt);
    if (!muted) playExamSound("start");
    router.push("/exam");
  }

  return (
    <div className="app-frame">
      <div className="page-shell start-shell">
        <PageTop>
          <SoundButton muted={muted} onToggle={toggle} />
        </PageTop>

        <main className="start-hero">
          <section className="start-copy" aria-labelledby="exam-title">
            <div className="eyebrow"><span className="eyebrow-dot" />Your English check-in</div>
            <h1 id="exam-title">English Exam – Grade 3</h1>
            <p className="start-lead">A friendly exam to show what you know, one question at a time.</p>
            <div className="start-points" aria-label="Exam information">
              <div className="start-point">
                <span className="point-icon point-icon-blue" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none"><path d="M5 5h14v14H5z" stroke="currentColor" strokeWidth="1.8"/><path d="M8 9h8M8 12h8M8 15h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
                </span>
                <span><strong>16 main questions</strong><small>Each question has several parts</small></span>
              </div>
              <div className="start-point">
                <span className="point-icon point-icon-teal" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none"><path d="M6 12.5 10 16l8-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.7"/></svg>
                </span>
                <span><strong>Your answers save automatically</strong><small>Continue after a refresh</small></span>
              </div>
              <div className="start-point">
                <span className="point-icon point-icon-gold" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none"><path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/><circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8"/></svg>
                </span>
                <span><strong>Take it at your own pace</strong><small>Move between questions freely</small></span>
              </div>
            </div>
          </section>

          <section className="start-side" aria-label="Start the exam">
            <div className="hero-art-wrap"><BookIllustration /></div>
            <form className="start-form" onSubmit={handleStart} noValidate>
              <label htmlFor="studentName">Student Name</label>
              <input
                id="studentName"
                name="studentName"
                type="text"
                autoComplete="name"
                maxLength={60}
                value={studentName}
                onChange={(event) => {
                  setStudentName(event.target.value);
                  if (message) setMessage("");
                }}
                placeholder="Enter your name"
                aria-describedby={message ? "name-message" : undefined}
              />
              {message ? <p id="name-message" className="form-message" role="alert">{message}</p> : null}
              <button className="primary-button start-button" type="submit" disabled={!ready}>
                <span>Start Exam</span>
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 10h11m-4-4 4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
              <p className="form-note">You can review every question before you submit.</p>
            </form>
          </section>
        </main>
        <StudentFooter />
      </div>
    </div>
  );
}
