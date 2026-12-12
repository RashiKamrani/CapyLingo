"use client";
import { useEffect, useState } from "react";
import type { Profile } from "../lib/api";

export function GameArt({ name, className = "" }: { name: string; className?: string }) {
  return <span aria-hidden="true" className={`game-art ${className}`} style={{backgroundImage: `url("/capy-art/${name}.svg")`}}/>;
}

export function DailyQuest({profile}: {profile: Profile}) {
  const target = Math.max(1, profile.daily_goal);
  const percent = Math.min(100, profile.daily_xp / target * 100);
  return <div className="vivid-quest"><GameArt name="bolt"/><div><h3>Earn {target} XP today</h3><p>{profile.daily_xp} / {target} XP · {percent === 100 ? "Goal reached!" : "Keep going!"}</p><div className="vivid-quest-track" role="progressbar" aria-label="Daily XP goal" aria-valuenow={Math.min(target,profile.daily_xp)} aria-valuemin={0} aria-valuemax={target}><span style={{width:`${percent}%`}}/></div></div><GameArt name="chest"/></div>;
}

export function QuestsPanel({profile, learn}: {profile: Profile; learn: () => void}) {
  return <div className="vivid-page"><div className="vivid-hero quests-hero"><div><p>DAILY ADVENTURE</p><h1>Small wins, big leaps!</h1><p>Complete your daily target to keep growing.</p></div><GameArt name="sport"/></div><h2>Today's quest</h2><DailyQuest profile={profile}/><button className="primary-button" onClick={learn}>Keep learning</button></div>;
}

export function ShopPanel({profile, busy, refill}: {profile: Profile; busy:boolean; refill:()=>void}) {
  return <div className="vivid-page"><div className="vivid-hero shop-hero"><div><p>CAPY CLUB</p><h1>Adventure together</h1><p>Extra practice and family plans are coming soon.</p></div><GameArt name="celebrate"/></div><h2>Hearts & supplies</h2><div className="vivid-shop-row"><GameArt name="heart"/><div><h3>Refill hearts</h3><p>Restore your five hearts with a free demo refill.</p></div><button className="primary-button" disabled={busy || profile.hearts===5} onClick={refill}>{profile.hearts===5?"Full":busy?"Wait…":"Refill"}</button></div><div className="vivid-shop-row"><GameArt name="gem"/><div><h3>Your gems</h3><p>Mock currency balance</p></div><strong>{profile.gems}</strong></div><div className="vivid-shop-row"><GameArt name="chest"/><div><h3>Capy Club</h3><p>Premium features are not available in this demo.</p></div><span>Coming soon</span></div></div>;
}

const moods = ["wave","read","listen","celebrate","rest"] as const;
export function LearnerMood({id}: {id:number}) {
  const [mood,setMood] = useState<string>("");
  const key = `capy-mood-${id}`;
  useEffect(()=>{try{const value=localStorage.getItem(key); if(value && moods.some(item=>item===value))setMood(value);}catch{}},[key]);
  const choose=(value:string)=>{setMood(value);try{localStorage.setItem(key,value);}catch{}};
  return <div className="vivid-mood"><h3>Set your learning mood</h3><GameArt name={mood || "wave"} className="mood-preview"/><div className="vivid-mood-options">{moods.map(value=><button title={value} aria-label={value + " status"} aria-pressed={mood===value} key={value} onClick={()=>choose(value)}><GameArt name={value}/></button>)}</div><button className="vivid-reset" onClick={()=>choose("")}>Clear status</button><p>This is saved on your device.</p></div>;
}
