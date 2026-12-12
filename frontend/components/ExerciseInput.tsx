"use client";

import { useState } from "react";
import { Volume2 } from "lucide-react";
import type { Answer, Exercise } from "../lib/api";

interface Props {
  languageName: string;
  exercise: Exercise;
  answer: Answer | null;
  onChange: (answer: Answer) => void;
  onWordSpeak?: (word: string) => void;
  onTap?: () => void;
  disabled: boolean;
}

export default function ExerciseInput({
  languageName, exercise, answer, onChange, onWordSpeak, onTap, disabled,
}: Props) {
  const [selectedWords, setSelectedWords] = useState<number[]>([]);
  const [selectedLeft, setSelectedLeft] = useState("");

  if (exercise.type === "multiple_choice") {
    const options = exercise.options as string[];
    return (
      <div className="choice-grid">
        {options.map((option, index) => (
          <button type="button" key={index} disabled={disabled}
            aria-pressed={answer === option}
            className={`choice ${answer === option ? "selected" : ""}`}
            onClick={() => { onTap?.(); onChange(option); }}>
            <span className="choice-number">{index + 1}</span>
            {option}
          </button>
        ))}
      </div>
    );
  }

  if (exercise.type === "word_bank") {
    const options = exercise.options as string[];
    function updateWords(indices: number[]) {
      setSelectedWords(indices);
      onChange(indices.map(index => options[index]));
    }
    return (
      <div>
        <div className="answer-area" aria-label="Your translation">
          {selectedWords.length === 0 && <span className="muted">Tap the words to build your answer</span>}
          {selectedWords.map(index => (
            <button type="button" key={index} disabled={disabled} className="word-chip"
              onClick={() => { onTap?.(); updateWords(selectedWords.filter(item => item !== index)); }}>
              {options[index]}
            </button>
          ))}
        </div>
        <div className="word-bank" aria-label={languageName+" word bank"}>
          {options.map((word, index) => (
            <button type="button" key={index} className="word-chip"
              disabled={disabled || selectedWords.includes(index)}
              onClick={() => { onWordSpeak?.(word); updateWords([...selectedWords, index]); }}>
              <Volume2 size={15} aria-hidden="true" /> {word}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (exercise.type === "match_pairs") {
    const options = exercise.options as { left: string[]; right: string[] };
    const pairs = (answer as Record<string, string>) || {};
    const entries = Object.entries(pairs);
    const badge = (index: number) => <span className="pair-badge">{index + 1}</span>;
    return (
      <div>
        <div className="matching-grid">
          <div className="matching-column">
            <h3>{languageName}</h3>
            {options.left.map(word => (
              <button type="button" key={word} disabled={disabled || Boolean(pairs[word])}
                aria-pressed={selectedLeft === word}
                className={`choice ${pairs[word] ? "matched" : selectedLeft === word ? "selected" : ""}`}
                onClick={() => { setSelectedLeft(word); onWordSpeak?.(word); }}>
                <Volume2 size={16} aria-hidden="true" /> {word}
                {pairs[word] && badge(entries.findIndex(([left]) => left === word))}
              </button>
            ))}
          </div>
          <div className="matching-column">
            <h3>English</h3>
            {options.right.map(word => (
              <button type="button" key={word}
                disabled={disabled || !selectedLeft || Object.values(pairs).includes(word)}
                className={`choice ${Object.values(pairs).includes(word) ? "matched" : ""}`}
                onClick={() => {
                  onTap?.();
                  onChange({ ...pairs, [selectedLeft]: word });
                  setSelectedLeft("");
                }}>
                {word}
                {Object.values(pairs).includes(word) && badge(entries.findIndex(([, right]) => right === word))}
              </button>
            ))}
          </div>
        </div>
        <p className="muted pair-count">{entries.length} / {options.left.length} pairs connected</p>
        <button type="button" className="reset-button" disabled={disabled}
          onClick={() => { onChange({}); setSelectedLeft(""); }}>Reset pairs</button>
      </div>
    );
  }

  return (
    <input className="text-answer" type="text" value={typeof answer === "string" ? answer : ""}
      disabled={disabled} onChange={event => onChange(event.target.value)}
      placeholder={exercise.type === "fill_blank" ? "Enter the missing letter..." : "Type your answer..."}
      autoComplete="off" aria-label="Your answer" />
  );
}
