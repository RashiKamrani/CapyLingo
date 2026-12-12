"use client";
import { useEffect, useRef, useState } from "react";
import { Check, Flame, Heart, Plus } from "lucide-react";
import type { Profile } from "../lib/api";
import type { LanguageCode } from "../lib/course-social-api";
import { GameArt } from "./AdventureExtras";
import { ThemeSwitch } from "./PracticeExtras";
import { CourseFlag } from "./CourseTools";

type Props = {
  profile: Profile;
  language: LanguageCode;
  choose: (language: LanguageCode) => void;
  navigate: (page:string) => void;
  refill: () => void;
  busy: boolean;
};
type Panel = "Courses" | "Streak" | "XP" | "Gems" | "Hearts";

function Week({ profile }: { profile: Profile }) {
  const today = (new Date().getDay() + 6) % 7;
  const last = today - (profile.daily_xp > 0 ? 0 : 1);
  return <div className="week-strip">
    {["M","T","W","T","F","S","S"].map((day,i) => {
      const done = i <= last && i > last - profile.streak;
      return <span key={i} aria-current={i===today ? "date":undefined}>{day}
        <i className={done ? "day-done":""}>{done && <Check size={16}/>}</i>
      </span>;
    })}
  </div>;
}

export function TopStats({profile, language, choose, navigate, refill, busy}: Props) {
  const [open, setOpen] = useState<Panel | null>(null);
  const bar = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const cancel = () => clearTimeout(timer.current);
  useEffect(() => {
    const outside = (e:PointerEvent) => {
      if (!bar.current?.contains(e.target as Node)) setOpen(null);
    };
    const escape = (e:KeyboardEvent) => {
      if (e.key === "Escape") {
        bar.current?.querySelector<HTMLButtonElement>('[aria-expanded="true"]')?.focus();
        setOpen(null);
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      cancel();
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, []);
  const go = (name:string) => { setOpen(null); navigate(name); };
  const items = [
    ["Courses","flag","",1],["Streak","orange","flame",profile.streak],
    ["XP","gold","bolt",profile.xp],["Gems","blue","gem",profile.gems],
    ["Hearts","red","heart",profile.hearts]
  ] as const;
  return <header className="topbar capy-stats" ref={bar}
    onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setOpen(null)}}>
    {items.map(([name,color,art,value]) => (
      <div className={"stat-slot slot-"+color} key={name}
        onPointerEnter={e=>{cancel();if(e.pointerType==="mouse")setOpen(name)}}
        onPointerLeave={e=>{if(e.pointerType==="mouse"){cancel();timer.current=setTimeout(()=>setOpen(null),140)}}}>
        <button className={"stat "+color} aria-label={name==="Courses" ? (language==="es"?"Spanish":"French")+" courses" : name+" "+value}
          aria-expanded={open===name} onClick={e=>{
            cancel();
            if(e.detail && window.matchMedia("(hover: hover)").matches) setOpen(name);
            else setOpen(open===name?null:name);
          }}>
          {art ? <GameArt name={art}/> : <CourseFlag code={language}/>}<span>{value}</span>
        </button>
        {open===name && <div className="stat-flyout" onPointerEnter={cancel}>
          {name==="Courses" && <>
            <h3>MY COURSES</h3>
            {(["es","fr"] as const).map(code=><button key={code} className="course-choice" aria-pressed={language===code}
              onClick={()=>{setOpen(null);choose(code)}}><CourseFlag code={code}/>{code==="es"?"Spanish":"French"}</button>)}
            <button className="course-choice" onClick={()=>go("Courses")}><Plus/>Add a new course</button>
          </>}
          {name==="Streak" && <>
            <Flame size={66} fill="currentColor"/>
            <h3>{profile.streak} day streak</h3>
            <p>{profile.daily_xp ? "You practiced today! Come back tomorrow." : profile.streak ? "Complete a lesson to keep your streak!" : "Do a lesson today to start a new streak!"}</p>
            <Week profile={profile}/>
          </>}
          {name==="XP" && <>
            <h3>{profile.xp} total XP</h3>
            <p>Today’s goal · {profile.daily_xp} / {profile.daily_goal} XP</p>
            <progress max={profile.daily_goal || 1} value={profile.daily_xp} aria-label="Daily XP"/>
            <button className="stat-action" onClick={()=>go("Quests")}>VIEW QUESTS</button>
          </>}
          {name==="Gems" && <>
            <GameArt name="chest"/><h3>Gems</h3><p>You have {profile.gems} gems</p>
            <button className="stat-action" onClick={()=>go("Shop")}>GO TO SHOP</button>
          </>}
          {name==="Hearts" && <>
            <h3>Hearts</h3>
            <div className="heart-row">{[1,2,3,4,5].map(n=><Heart key={n} size={25} strokeWidth={0} fill={n<=profile.hearts?"#ff4b4b":"#e5e5e5"}/>)}</div>
            <strong>{profile.hearts===5?"You have full hearts":profile.hearts+" of 5 hearts left"}</strong>
            <p>{profile.hearts===5?"Keep on learning":"Refill to keep practicing"}</p>
            {profile.hearts<5 && <button className="refill-row" disabled={busy} onClick={refill}>{busy?"REFILLING…":"REFILL HEARTS"}<b>FREE</b></button>}
            <button className="refill-row" onClick={()=>go("Shop")}>UNLIMITED HEARTS <b>FREE TRIAL</b></button>
          </>}
        </div>}
      </div>
    ))}
    <ThemeSwitch compact/>
  </header>;
}
