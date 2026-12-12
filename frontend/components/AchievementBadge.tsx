import { useId } from "react";

const paint: Record<string, [string,string,string]> = {
  "Quick Paws":["#97eb42","#50c600","#319500"],
  "Marathon Master":["#58d8ff","#139ef4","#1668cd"],
  "Speed Star":["#c38aff","#9255f9","#6334c9"],
  "Perfect Run":["#47e7d0","#00b99d","#00847f"],
  "Goal Getter":["#ff937a","#ff525f","#d82d4b"],
  "Trailblazer":["#6de2ff","#3595fc","#2459cf"],
  "XP Legend":["#c98dff","#983cf3","#7820bb"],
  "First Steps":["#b2ef53","#66cc19","#3b9c0b"],
  "Language Explorer":["#4ddfee","#00afcc","#007dab"],
  "XP Champion":["#ffbb43","#ff9022","#ed5e0b"],
  "On Fire":["#ff8761","#ff4144","#d52839"]
};

function Emblem({name}:{name:string}) {
  switch(name) {
    case "Quick Paws": return <g transform="rotate(12 36 35)" fill="white">
      <path d="M20 44Q20 39 29 32Q36 25 43 32Q53 40 52 45Q51 52 42 49Q36 46 30 49Q20 52 20 44"/>
      <ellipse cx="20" cy="30" rx="4.5" ry="6" transform="rotate(-28 20 30)"/>
      <ellipse cx="30" cy="22" rx="5" ry="7"/><ellipse cx="42" cy="22" rx="5" ry="7"/>
      <ellipse cx="52" cy="30" rx="4.5" ry="6" transform="rotate(28 52 30)"/>
      <path fill="#ffd22e" d="M37 32L30 41H36L34 47L43 37H37Z"/>
    </g>;
    case "Marathon Master": return <>
      <path fill="#fff" d="M30 14H42V21H30zM32 20H40V25H32zM47 24L52 19L57 24L51 29Z"/>
      <circle cx="36" cy="37" r="18" fill="white"/><circle cx="36" cy="37" r="13" fill="#1759b3"/>
      <path fill="#48dfff" d="M36 26A11 11 0 0 1 47 37H36Z"/>
      <path d="M36 28V37L43 41" stroke="#fff" strokeWidth="3.5" fill="none"/>
      <circle cx="36" cy="37" r="3" fill="#ffd330"/>
    </>;
    case "Speed Star": return <>
      <path d="M15 28H34M12 36H26M19 44H30" stroke="#fff" strokeWidth="4"/>
      <path fill="#ffb000" d="M39 17L45 29L58 31L48 41L50 54L38 48L26 54L28 41L19 31L33 29Z"/>
      <path fill="#ffe137" d="M39 15L45 27L58 29L48 38L50 50L38 44L26 50L28 38L19 29L33 27Z"/>
      <path fill="#fff8b5" d="M39 15L39 34L19 29L33 27Z"/>
    </>;
    case "Perfect Run": return <>
      <path d="M15 28L24 17H48L57 28L36 53Z" fill="#fff"/>
      <path d="M15 28H57L36 53Z" fill="#97faff"/><path d="M27 28H45L36 53Z" fill="white"/>
      <path d="M24 17L27 28L36 17L45 28L48 17Z" fill="#b3f6fc"/>
      <path stroke="#008f8c" strokeWidth="4" d="M28 31L34 37L45 25" fill="none"/>
    </>;
    case "Goal Getter": return <>
      <circle cx="34" cy="36" r="19" fill="#fff"/><circle cx="34" cy="36" r="14" fill="#ff5861"/>
      <circle cx="34" cy="36" r="9" fill="#fff"/><circle cx="34" cy="36" r="4" fill="#ff5861"/>
      <path stroke="#6a3a67" strokeWidth="4" d="M34 36L51 19"/>
      <path fill="#ffdf35" d="M44 26V19L52 12V19H60L52 26Z"/>
    </>;
    case "Trailblazer": return <>
      <path d="M37 34V13" stroke="#fff" strokeWidth="3"/><path fill="#ffcc14" d="M38 13L54 18L38 23Z"/>
      <path fill="#e1f7ff" d="M11 50L26 28L34 39L42 50Z"/>
      <path fill="#1e58b7" d="M17 51L37 21L58 51Z"/>
      <path fill="#fff" d="M25 39L37 21L49 39L41 35L37 40L33 35Z"/>
      <path fill="#6fcaff" d="M37 40L41 35L49 39L58 51H37Z"/>
    </>;
    case "XP Legend": return <>
      <path fill="#ffbd00" d="M15 21L27 31L36 16L45 31L57 21L52 48H20Z"/>
      <path fill="#ffe444" d="M15 21L27 31L36 16L45 31L57 21L53 41H19Z"/>
      {[15,36,57].map(x=><circle key={x} cx={x} cy={x===36?16:21} r="3.4" fill="#fff5ac"/>)}
      <path d="M21 49H51" stroke="#fff1a8" strokeWidth="5"/>
      <path d="M36 27L42 34L36 41L30 34Z" fill="#ba3aff"/>
    </>;
    case "First Steps": return <>
      <path d="M36 47V30" stroke="#faffca" strokeWidth="5"/>
      <path fill="#fff" d="M35 36Q17 37 16 20Q34 18 35 36"/>
      <path fill="#ebff9c" d="M36 31Q35 12 56 14Q55 32 36 31"/>
      <path fill="#ffb326" d="M21 40H51L47 53H25Z"/><rect x="19" y="37" width="34" height="7" rx="3.5" fill="#ffe853"/>
      <path d="M31 47Q36 52 41 47" stroke="#94542c" fill="none" strokeWidth="2.5"/>
    </>;
    case "Language Explorer": return <>
      <circle cx="36" cy="34" r="20" fill="#fff"/><circle cx="36" cy="34" r="16" fill="#195d92"/>
      <path d="M36 20V23M36 45V48M22 34H25M47 34H50" stroke="#58cffa" strokeWidth="2.5"/>
      <path fill="#ff5757" d="M47 22L41 39L31 29Z"/><path fill="#fff" d="M25 46L31 29L41 39Z"/>
      <circle cx="36" cy="34" r="3" fill="#ffd82a"/>
    </>;
    case "XP Champion": return <>
      <path d="M24 23H14Q14 36 28 36M48 23H58Q58 36 44 36" stroke="#fff1a2" strokeWidth="4" fill="none"/>
      <path fill="#ffce10" d="M20 17H52Q52 39 39 41V47H47V52H25V47H33V41Q20 39 20 17"/>
      <path fill="#ffeb64" d="M20 17H36V41Q20 38 20 17"/>
      <path d="M21 18H51M25 51H47" stroke="#fff5ae" strokeWidth="5"/>
      <path fill="#f48a04" d="M38 22L29 32H35L33 38L43 27H37Z"/>
    </>;
    default: return <>
      <path fill="#ffb000" d="M35 12Q50 21 46 31Q51 29 52 24Q64 49 37 55Q12 54 19 30L25 35Q24 26 35 12"/>
      <path fill="#ffe739" d="M36 22Q36 35 27 39L25 35Q20 51 37 55Q54 52 48 36L44 41Q45 32 36 22"/>
      <path fill="white" d="M37 36Q24 53 37 54Q49 52 37 36"/>
    </>;
  }
}

export default function AchievementBadge({name,earned}:{name:string;earned:boolean}) {
  const id=useId().replace(/[^a-zA-Z0-9]/g,"");
  const [light,base,shadow]=paint[name] ?? paint["On Fire"];
  const shape="M36 2L60 9Q67 11 67 19V38Q67 55 41 68Q36 71 31 68Q5 55 5 38V19Q5 11 12 9Z";
  return <svg className="medal-art" viewBox="0 0 72 76" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2=".35" y2="1">
        <stop stopColor={light}/><stop offset="1" stopColor={base}/>
      </linearGradient>
    </defs>
    <path d={shape} transform="translate(0 4)" fill={shadow}/>
    <path d={shape} fill={`url(#${id})`} stroke={earned?"#ffca22":base} strokeWidth="2"/>
    <path d="M11 31V19Q11 15 15 14L35 8" fill="none" stroke="#fff" opacity=".42" strokeWidth="4"/>
    <path d="M13 52L56 9L62 11L18 57Z" fill="#fff" opacity=".09"/>
    <g className="medal-symbol"><Emblem name={name}/></g>
    <path d="M53 44L55 49L60 51L55 53L53 58L51 53L46 51L51 49Z" fill="#fff" opacity=".9"/>
    {earned && <g><circle cx="57" cy="59" r="12" fill="#ffca18" stroke="#fff" strokeWidth="3"/>
      <path d="M52 59L56 63L63 55" stroke="#975500" strokeWidth="3.5" fill="none"/></g>}
  </svg>;
}
