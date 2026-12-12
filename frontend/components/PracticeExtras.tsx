"use client";

import { useEffect, useState, useSyncExternalStore, useRef } from "react";
import type { LanguageCode } from "../lib/course-social-api";
import { GameArt } from "./AdventureExtras";
import { Timer, Moon, Sun } from "lucide-react";

const cards = {
  es: ["hola","agua","pan","perro","casa","amigo","gato","libro","café","madre","leche","gracias"],
  fr: ["bonjour","eau","pain","chien","maison","ami","chat","livre","café","mère","lait","merci"],
};
const meanings = ["hello","water","bread","dog","house","friend","cat","book","coffee","mother","milk","thank you"];

function subscribeTheme(listener: () => void) {
  window.addEventListener("capy-theme",listener);
  return () => window.removeEventListener("capy-theme",listener);
}
export function ThemeSwitch({compact=false}:{compact?:boolean}) {
  const dark = useSyncExternalStore(subscribeTheme,()=>document.documentElement.dataset.theme==="dark",()=>false);
  function toggle() {
    const theme = dark ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    window.dispatchEvent(new Event("capy-theme"));
    try { localStorage.setItem("capy-theme",theme); } catch {}
  }
  return <button role="switch" aria-label="Dark mode" title={dark?"Light mode":"Dark mode"} aria-checked={dark}
    className={compact?"theme-quick":"theme-switch"} onClick={toggle}>
    {dark ? <Sun size={21}/> : <Moon size={21}/>} {compact && <span>{dark?"Light":"Dark"}</span>}{!compact && <>Dark mode <span>{dark?"On":"Off"}</span></>}
  </button>;
}

function question(previous = -1) {
  const choices = meanings.map((_,i)=>i);
  for (let i=choices.length-1;i>0;i--) {
    const j = Math.floor(Math.random()*(i+1));
    [choices[i],choices[j]] = [choices[j],choices[i]];
  }
  const answers = choices.slice(0,4);
  const eligible = answers.filter(i=>i!==previous);
  return {answers, correct: eligible[Math.floor(Math.random()*eligible.length)]};
}

const modes = [
  {time:30, name:"Quick Dash", art:"sport", goal:5, hint:"Pick the English meaning."},
  {time:60, name:"Word Sprint", art:"explore", goal:10, hint:"Translate both ways, one turn at a time."},
  {time:90, name:"Marathon", art:"read", goal:15, hint:"Read the English word and find its translation."},
];
function recordKey(id:number,time:number) {
  return "capy-best-"+id+(time===60?"":"-"+time);
}
export function personalBest(id:number,time=60) {
  try {return Number(localStorage.getItem(recordKey(id,time))) || 0;} catch {return 0;}
}

export function Sprint({language,id}:{language:LanguageCode;id:number}) {
  const [mode,setMode] = useState(1);
  const {time,name,art,goal,hint} = modes[mode];
  const [bests,setBests] = useState(()=>modes.map(m=>personalBest(id,m.time)));
  const [card,setCard] = useState<ReturnType<typeof question>|null>(null);
  const [score,setScore] = useState(0);
  const [round,setRound] = useState(0);
  const [combo,setCombo] = useState(0);
  const [longest,setLongest] = useState(0);
  const [seconds,setSeconds] = useState(60);
  const [deadline,setDeadline] = useState(0);
  const [feedback,setFeedback] = useState("");
  const [record,setRecord] = useState(false);
  const words = cards[language];
  const reverse = mode===2 || (mode===1 && round%2===1);
  const prompts = reverse ? meanings : words;
  const options = reverse ? words : meanings;
  const panel = useRef<HTMLElement>(null);
  const best = bests[mode];

  useEffect(()=>{
    if (!deadline) return;
    const tick = window.setInterval(()=>{
      const left = Math.max(0,Math.ceil((deadline-Date.now())/1000));
      setSeconds(left);
      if(!left) {setDeadline(0); window.clearInterval(tick);}
    },150);
    return ()=>window.clearInterval(tick);
  },[deadline]);

  function start() {
    setCard(question());setScore(0);setRound(0);setFeedback("");
    setCombo(0);setLongest(0);setRecord(false);
    setSeconds(time);setDeadline(Date.now()+time*1000);
    requestAnimationFrame(()=>panel.current?.scrollIntoView({block:"nearest"}));
  }
  function answer(value:number,now:number) {
    if(!card || now>=deadline) return;
    const right = value===card.correct;
    const points = score + Number(right);
    const chain = right ? combo+1 : 0;
    setCombo(chain);setLongest(Math.max(longest,chain));
    setScore(points);setRound(round+1);
    if(points>best) {
      setRecord(true);
      setBests(bests.map((n,i)=>i===mode?points:n));
      try {localStorage.setItem(recordKey(id,time),String(points));} catch {}
    }
    setFeedback((right ? "✓ " : "Review · ")+words[card.correct]+" = "+meanings[card.correct]);
    setCard(question(card.correct));
  }
  return <section className="sprint race" ref={panel} data-mode={mode} aria-label="Timed challenge">
    <div className="race-banner">
      <div><small><Timer size={16}/> TIMED CHALLENGE</small>
        <h3>{deadline ? name : card ? (score>=goal ? "Medal earned!" : seconds ? "Round finished!" : "Time’s up!") : "Race with Capy"}</h3>
        <span>{deadline ? combo>=3 ? "🔥 "+combo+" in a row!" : "Aim for "+goal+" correct" : card ? (record?"New personal best!":"Best combo · "+longest) : "No hearts or XP at stake"}</span>
      </div>
      <GameArt name={card && (!deadline || combo>=3) ? "celebrate" : art}/>
    </div>
    {deadline && card ? <>
      <div className="sprint-score" data-low={seconds<=10}><strong>{seconds}s</strong>
        <progress aria-label="Time left" value={seconds} max={time}/><b>{score} correct</b>
      </div>
      <h2 key={round}>{prompts[card.correct]}</h2>
      <div className="sprint-grid">{card.answers.map(i=><button key={i} onClick={()=>answer(i,Date.now())}>{options[i]}</button>)}</div>
      <p role="status" className="race-feedback">{feedback || hint}</p>
      <button className="sprint-stop" onClick={()=>setDeadline(0)}>End round</button>
    </> : <>
      {card && <div className="race-result" role="status">
        <b>{score}/{round}<small>Correct</small></b>
        <b>{round?Math.round(score/round*100):0}%<small>Accuracy</small></b>
        <b>{longest}<small>Best combo</small></b>
      </div>}
      <div className="race-modes" role="group" aria-label="Challenge length">
        {modes.map((m,i)=><button key={m.time} aria-pressed={mode===i}
          onClick={()=>{setMode(i);setCard(null)}}><b>{m.time}s</b>{m.name}</button>)}
      </div>
      <p>{hint}</p>
      <div className="race-target"><GameArt name={best>=goal?"trophy":"star"}/>
        <div>Best {best} · {goal} for a medal<progress aria-label="Medal progress" value={best} max={goal}/></div>
      </div>
      <button className="primary-button" onClick={start}>{card?"Try again":"Start challenge"}</button>
    </>}
  </section>;
}
