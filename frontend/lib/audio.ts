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

const melodies: Record<AudioCue, { notes: number[]; length: number; volume: number }> = {
  tap: { notes: [660], length: .075, volume: .035 },
  correct: { notes: [587, 740, 880], length: .125, volume: .12 },
  wrong: { notes: [349, 294], length: .19, volume: .10 },
  complete: { notes: [587, 740, 880, 988, 1175], length: .16, volume: .13 },
  failed: { notes: [440, 349, 294], length: .22, volume: .10 },
};

export async function playCue(cue: AudioCue) {
  try {
    const audio = await prepareAudio();
    if (!audio) return;
    const { notes, length, volume } = melodies[cue];
    const now = audio.currentTime + .015;
    notes.forEach((frequency, index) => {
      const tone = audio.createOscillator();
      const gain = audio.createGain();
      const start = now + index * length;
      tone.type = "sine";
      tone.frequency.value = frequency;
      gain.gain.setValueAtTime(.001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + .015);
      gain.gain.exponentialRampToValueAtTime(.001, start + length);
      tone.connect(gain);
      gain.connect(audio.destination);
      tone.start(start);
      tone.stop(start + length + .015);
      tone.onended = () => { tone.disconnect(); gain.disconnect(); };
    });
  } catch {
    // A browser without audio support must still be able to play lessons.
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
