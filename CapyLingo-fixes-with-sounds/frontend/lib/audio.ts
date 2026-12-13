/** Original synthesized game sounds and browser pronunciation. */
import type { Exercise } from "./api";

export type AudioCue = "tap" | "correct" | "wrong" | "complete" | "failed";
let context: AudioContext | null = null;

export async function prepareAudio() {
  if (typeof window === "undefined" || !window.AudioContext) return null;
  try {
    context ??= new AudioContext();
    if (context.state === "suspended") await context.resume();
    return context;
  } catch {
    return null;
  }
}

// Short original chimes, synthesized locally (no downloads or audio assets).
type Note = { hz: number; at: number; duration: number; level: number; type?: OscillatorType; endHz?: number };
const note = (hz: number, at: number, duration: number, level: number, type: OscillatorType = "sine", endHz?: number): Note => ({ hz, at, duration, level, type, endHz });
const melodies: Record<AudioCue, Note[]> = {
  tap: [note(880, 0, .065, .045, "sine", 620)],
  correct: [note(659, 0, .16, .10), note(880, .075, .19, .10), note(1319, .15, .28, .075), note(1760, .15, .16, .025, "triangle")],
  wrong: [note(392, 0, .16, .085, "triangle", 330), note(262, .12, .24, .09, "sine", 220)],
  complete: [note(523, 0, .18, .09), note(659, .10, .18, .09), note(784, .20, .18, .09), note(1047, .30, .48, .10), note(659, .30, .42, .055), note(784, .30, .42, .055), note(1568, .42, .30, .035, "triangle")],
  failed: [note(440, 0, .23, .075), note(349, .16, .25, .075), note(262, .32, .38, .085)],
};

export async function playCue(cue: AudioCue) {
  try {
    const audio = await prepareAudio();
    if (!audio) return;
    const now = audio.currentTime + .015;
    for (const n of melodies[cue]) {
      const tone = audio.createOscillator();
      const gain = audio.createGain();
      const start = now + n.at;
      tone.type = n.type ?? "sine";
      tone.frequency.setValueAtTime(n.hz, start);
      if (n.endHz) tone.frequency.exponentialRampToValueAtTime(n.endHz, start + n.duration);
      gain.gain.setValueAtTime(.001, start);
      gain.gain.exponentialRampToValueAtTime(n.level, start + .008);
      gain.gain.exponentialRampToValueAtTime(.001, start + n.duration);
      tone.connect(gain);
      gain.connect(audio.destination);
      tone.start(start);
      tone.stop(start + n.duration + .015);
      tone.onended = () => { tone.disconnect(); gain.disconnect(); };
    }
  } catch {
    // Audio is optional; lessons must remain usable without it.
  }
}

export const playFeedbackSound = (correct: boolean) => playCue(correct ? "correct" : "wrong");
export const playCompletionSound = () => playCue("complete");

export function speakText(text: string, language = "es-ES") {
  if (typeof window === "undefined" || !("speechSynthesis" in window) || !text.trim()) return;
  try {
    window.speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = language;
    speech.rate = .83;
    speech.pitch = 1.05;
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(v => v.lang === language) ??
      voices.find(v => v.lang.toLowerCase().startsWith(language.split("-")[0].toLowerCase()));
    if (voice) speech.voice = voice;
    window.speechSynthesis.speak(speech);
  } catch {
    // Text instructions are always available as a fallback.
  }
}

export function speakExercise(exercise: Exercise, locale = "es-ES") {
  if (exercise.type === "multiple_choice") {
    const word = exercise.question.match(/['‘“]([^'’”]+)['’”]/)?.[1];
    if (word) { speakText(word,locale); return; }
  }
  speakText(exercise.question, "en-US");
}

export function stopSpeech() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}
