"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { X, Heart, CheckCircle2, XCircle, Zap, Flame, Volume2, VolumeX, Sparkles, Trophy } from "lucide-react";
import ExerciseInput from "../../../components/ExerciseInput";
import { startLesson, submitAnswer, refillHearts, type Attempt, type Answer, type Feedback } from "../../../lib/api";
import { prepareAudio, playCue, speakExercise, speakText, stopSpeech } from "../../../lib/audio";
import "./lesson-polish.css";

function formatAnswer(answer: Answer) {
  if (Array.isArray(answer)) return answer.join(" ");
  if (typeof answer === "object") return Object.entries(answer).map(([left, right]) => `${left} — ${right}`).join(", ");
  return answer;
}

function CapyMascot({ className = "" }: { className?: string }) {
  return <div className={`capy-character ${className}`} role="img" aria-label="Happy CapyLingo mascot" />;
}

function Confetti() {
  const colors = ["#79b94c", "#f2c550", "#f39a7e", "#78c7d3", "#a9cf71"];
  return (
    <div className="capy-confetti" aria-hidden="true">
      {Array.from({ length: 24 }, (_, index) => (
        <i key={index} style={{
          left: `${(index * 37) % 100}%`,
          background: colors[index % colors.length],
          animationDelay: `${(index % 8) * .08}s`,
          animationDuration: `${1.6 + (index % 5) * .18}s`,
        }} />
      ))}
    </div>
  );
}

function LessonPlayer() {
  const { id } = useParams<{ id: string }>();
  const lessonId = Number(id);
  const language = useSearchParams().get("lang") === "fr" ? "fr" : "es";
  const languageName = language === "fr" ? "French" : "Spanish";
  const locale = language === "fr" ? "fr-FR" : "es-ES";
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  useEffect(() => {
    let active = true;
    startLesson(lessonId)
      .then(data => { if (active) setAttempt(data); })
      .catch((err: Error) => { if (active) setError(err.message); });
    return () => { active = false; stopSpeech(); };
  }, [lessonId]);

  async function handleCheck() {
    if (!attempt?.exercise || answer === null || busy || feedback) return;
    stopSpeech();
    if (soundEnabled) void prepareAudio();
    setBusy(true);
    setError("");
    try {
      const result = await submitAnswer(attempt.attempt_id, attempt.exercise.id, answer);
      setFeedback(result);
      if (soundEnabled) void playCue(result.correct ? "correct" : "wrong");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to submit answer");
    } finally {
      setBusy(false);
    }
  }

  function handleContinue() {
    if (!feedback) return;
    if (soundEnabled && feedback.attempt.status === "completed") void playCue("complete");
    else if (soundEnabled && feedback.attempt.status === "failed") void playCue("failed");
    setAttempt(feedback.attempt);
    setAnswer(null);
    setFeedback(null);
  }

  async function handleRefill() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await refillHearts();
      setAttempt(await startLesson(lessonId));
      setAnswer(null);
      setFeedback(null);
      if (soundEnabled) void playCue("correct");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Refill failed");
    } finally {
      setBusy(false);
    }
  }

  if (!attempt) return (
    <div className="loading-screen capy-loading">
      <CapyMascot />
      <h2>{error || "Preparing your lesson..."}</h2>
      {error === "Out of hearts" && <button className="primary-button" disabled={busy} onClick={handleRefill}>Refill hearts</button>}
      <Link href="/" className="primary-button">Back to learning path</Link>
    </div>
  );

  if (attempt.status === "completed") return (
    <div className="result-screen capy-result">
      <Confetti />
      <div className="result-modal celebration" role="dialog" aria-modal="true" aria-label="Lesson complete">
        <div className="capy-celebration-art">
          <Sparkles className="capy-sparkle sparkle-left" size={34} />
          <CapyMascot />
          <Trophy className="capy-sparkle sparkle-right" size={39} />
        </div>
        <p className="capy-mini-label">ANOTHER LITTLE LEAP!</p>
        <h1>{language === "fr" ? "Fantastique !" : "¡Fantástico!"}</h1>
        <h2>Lesson complete!</h2>
        <p>Capy is proud of you. Keep growing!</p>
        <div className="result-stats">
          <div className="result-stat gold"><Zap size={28} /><strong>+{attempt.xp_earned}</strong><span>XP earned</span></div>
          <div className="result-stat teal"><CheckCircle2 size={28} /><strong>{Math.round(attempt.correct_count / attempt.total_questions * 100)}%</strong><span>Accuracy</span></div>
          <div className="result-stat orange"><Flame size={28} /><strong>Great!</strong><span>Daily activity</span></div>
        </div>
        <Link className="primary-button" href="/">Continue learning</Link>
      </div>
    </div>
  );

  if (attempt.status === "failed") return (
    <div className="result-screen capy-result">
      <div className="result-modal" role="dialog" aria-modal="true" aria-label="Out of hearts">
        <CapyMascot />
        <Heart size={46} className="red" />
        <h1>Out of hearts!</h1>
        <p>Even capybaras need a little break. Refill and try again.</p>
        <button className="primary-button" disabled={busy} onClick={handleRefill}>{busy ? "Restoring..." : "Refill and retry"}</button>
        {error && <p className="error-message">{error}</p>}
        <Link className="back-link" href="/">Return to learning path</Link>
      </div>
    </div>
  );

  const exercise = attempt.exercise;
  if (!exercise) return null;
  const visible = feedback?.attempt ?? attempt;
  const progress = Math.min(100, visible.current_question / Math.max(visible.total_questions, 1) * 100);
  const titles = {
    multiple_choice: "Pick the right meaning",
    word_bank: "Build the translation",
    match_pairs: "Match the pairs",
    fill_blank: "Fill in the blank",
    type_answer: "Type your answer",
  };
  const ready = typeof answer === "string" ? Boolean(answer.trim()) :
    Array.isArray(answer) ? answer.length > 0 :
    answer !== null && exercise.type === "match_pairs" &&
    Object.keys(answer).length === (exercise.options as { left: string[] }).left.length;

  return (
    <div className="lesson-screen capy-lesson">
      <header className="lesson-header">
        <Link href="/" aria-label="Save and exit lesson"><X size={29} /></Link>
        <div className="lesson-progress-track" role="progressbar" aria-label="Lesson progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
          <div className="lesson-progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="stat red" aria-label={`${visible.hearts} hearts remaining`}><Heart size={27} fill="currentColor" /> {visible.hearts}</div>
        <button type="button" className="capy-audio-toggle" aria-pressed={soundEnabled} aria-label={soundEnabled ? "Mute sound effects" : "Enable sound effects"}
          title={soundEnabled ? "Mute sound effects" : "Enable sound effects"}
          onClick={() => { if (!soundEnabled) void prepareAudio(); setSoundEnabled(!soundEnabled); }}>
          {soundEnabled ? <Volume2 size={22} /> : <VolumeX size={22} />}
        </button>
      </header>
      <main className="lesson-content">
        <div className="capy-lesson-kicker"><span className="eyebrow">QUESTION {attempt.current_question + 1} OF {attempt.total_questions}</span>
          <span className="capy-course-chip">{languageName} trail</span></div>
        <h1>{titles[exercise.type]}</h1>
        <div className="question-bubble">
          <CapyMascot className="lesson-mascot" />
          <div className="audio-question">
            <p>{exercise.question}</p>
            <button type="button" className="audio-button" aria-label="Listen to question" title="Listen to question"
              onClick={() => speakExercise(exercise, locale)}><Volume2 size={25} /></button>
          </div>
        </div>
        <button className="capy-voice-setting" type="button" aria-pressed={voiceEnabled}
          onClick={() => { if (voiceEnabled) stopSpeech(); setVoiceEnabled(!voiceEnabled); }}>
          {voiceEnabled ? languageName + " word audio: ON" : languageName + " word audio: OFF"}
        </button>
        <ExerciseInput languageName={languageName} key={exercise.id} exercise={exercise} answer={answer} onChange={setAnswer}
          onWordSpeak={word => { if (voiceEnabled) speakText(word, locale); else if (soundEnabled) void playCue("tap"); }}
          onTap={() => { if (soundEnabled) void playCue("tap"); }}
          disabled={busy || Boolean(feedback)} />
        {error && <p className="error-message" role="alert">{error}</p>}
      </main>
      <footer className={`lesson-footer ${feedback ? feedback.correct ? "feedback-correct" : "feedback-wrong" : ""}`}>
        <div className="lesson-footer-inner">
          {feedback ? (
            <>
              <div className="feedback-content" role="status" aria-live="polite">
                {feedback.correct ? <CheckCircle2 size={40} /> : <XCircle size={40} />}
                <div>
                  <h2>{feedback.correct ? "Wonderful work!" : "Almost there!"}</h2>
                  {feedback.correct ? <p>One more step on your {languageName} trail.</p> : <p>Correct answer: {formatAnswer(feedback.correct_answer)}</p>}
                </div>
              </div>
              <button className="primary-button" onClick={handleContinue}>Continue</button>
            </>
          ) : (
            <>
              <p className="muted">Little lessons. Big leaps.</p>
              <button className="primary-button" disabled={!ready || busy} onClick={handleCheck}>{busy ? "Checking..." : "Check answer"}</button>
            </>
          )}
        </div>
      </footer>
    </div>
  );
}

export default function LessonPage() {
  return <Suspense fallback={<div className="loading-screen">Loading lesson...</div>}><LessonPlayer /></Suspense>;
}
