"use client";
import AchievementBadge from "./AchievementBadge";
import { personalBest } from "./PracticeExtras";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronRight, Pencil, Search, UserPlus, X } from "lucide-react";
import type { Profile, LeaderboardUser } from "../lib/api";
import "../app/profile-polish.css";
import { getSocial, toggleSocial } from "../lib/course-social-api";

const poses = ["wave", "read", "listen", "celebrate", "rest"] as const;
const colors = ["#e7f4d9", "#dceeff", "#ffe3cc", "#efe0fa", "#fff1bc"];
type Avatar = { pose: typeof poses[number]; color: string };
const defaultAvatar: Avatar = { pose: "wave", color: colors[0] };

function Art({ name, className = "" }: { name: string; className?: string }) {
  return <span aria-hidden="true" className={`capy-art ${className}`} style={{ backgroundImage: `url("/capy-art/${name}.svg")` }} />;
}

export default function ProfilePanel({ profile, leaderboard, onLeaderboard, onPractice, onLearn, language = "Spanish" }: {
  profile: Profile; leaderboard: LeaderboardUser[]; onLeaderboard: () => void; onPractice:()=>void; onLearn:()=>void; language?: string;
}) {
  const key = `capy-profile-${profile.id}`;
  const [saved] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key) || "{}") ?? {}; }
    catch { return {}; }
  });
  const [avatar, setAvatar] = useState<Avatar>(() =>
    saved.avatar && poses.includes(saved.avatar.pose) && colors.includes(saved.avatar.color) ? saved.avatar : defaultAvatar
  );
  const [draft, setDraft] = useState<Avatar>(defaultAvatar);
  const [editing, setEditing] = useState(false);
  const [following, setFollowing] = useState<string[]>(()=>Array.isArray(saved.following) ? saved.following.filter((item: unknown)=>typeof item==="string") : []);
  const [followers, setFollowers] = useState<string[]>([]);
  const [socialReady, setSocialReady] = useState(false);
  const [socialBusy, setSocialBusy] = useState(false);
  const socialRef = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<"following" | "followers">("following");
  const [finding, setFinding] = useState(false);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState("");
  useEffect(() => {
    let active = true;
    getSocial().then(data => {if(active){setFollowing(data.following);setFollowers(data.followers);setSocialReady(true);}}).catch(()=>{});
    return () => {active=false;};
  }, [key]);
  function persist(nextAvatar: Avatar, nextFollowing: string[]) {
    try { localStorage.setItem(key, JSON.stringify({ avatar: nextAvatar, following: nextFollowing })); }
    catch { setMessage("Browser storage is unavailable. Changes will last until refresh."); }
  }
  async function toggleFollow(name: string) {
    if (socialBusy) return;
    const next = following.includes(name) ? following.filter(n => n !== name) : [...following, name];
    if (!socialReady) {setFollowing(next);persist(avatar,next);return;}
    setSocialBusy(true);
    try {const result=await toggleSocial(name,!following.includes(name));setFollowing(result.following);setFollowers(result.followers);persist(avatar,result.following);}
    catch {setMessage("Could not update friends. Please try again.");}
    finally {setSocialBusy(false);}
  }
  function showSocial(next:"following"|"followers"){
    setTab(next);
    requestAnimationFrame(()=>socialRef.current?.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth",block:"start"}));
  }
  async function invite() {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setMessage("Learning link copied! Share it with a friend.");
    } catch { setMessage("Share this address with a friend: " + window.location.origin); }
  }
  const rank = leaderboard.find(user => user.is_current_user)?.rank;
  const peers = leaderboard.filter(user => !user.is_current_user);
  const stats = [
    { label: "Day streak", value: profile.streak, art: "flame", tone: "peach" },
    { label: "Total XP", value: profile.xp, art: "bolt", tone: "gold" },
    { label: "Lessons completed", value: profile.completed_lessons, art: "book", tone: "green" },
    { label: "Leaderboard rank", value: rank ? `#${rank}` : "—", art: "trophy", tone: "purple" },
  ];
  const [best] = useState(() => personalBest(profile.id));
  const [dash] = useState(()=>personalBest(profile.id,30));
  const [marathon] = useState(()=>personalBest(profile.id,90));
  const [filter,setFilter] = useState("All");
  const badges = [
    { name: "Quick Paws", text: "Get 5 correct in a 30-second dash", value: dash, target: 5, tone: "green" },
    { name: "Marathon Master", text: "Get 15 correct in a 90-second marathon", value: marathon, target: 15, tone: "blue" },
    { name: "Speed Star", text: "Get 10 correct in one 60-second sprint", value: best, target: 10, tone: "gold" },
    { name: "Perfect Run", text: "Finish three lessons without mistakes", value: profile.perfect_lessons ?? 0, target: 3, tone: "green" },
    { name: "Goal Getter", text: "Reach your daily XP goal on five days", value: profile.goal_days ?? 0, target: 5, tone: "peach" },
    { name: "Trailblazer", text: "Complete 20 different lessons", value: profile.completed_lessons, target: 20, tone: "blue" },
    { name: "XP Legend", text: "Collect 500 XP", value: profile.xp, target: 500, tone: "gold" },
    { name: "First Steps", text: "Finish your first lesson", value: profile.completed_lessons, target: 1, tone: "green" },
    { name: "Language Explorer", text: "Complete five lessons", value: profile.completed_lessons, target: 5, tone: "blue" },
    { name: "XP Champion", text: "Collect 100 XP", value: profile.xp, target: 100, tone: "gold" },
    { name: "On Fire", text: "Reach a three-day streak", value: profile.streak, target: 3, tone: "peach" },
  ];
  const earned = badges.filter(b => b.value >= b.target || profile.achievements.includes(b.name)).length;
  const nextBadge = badges.filter(b=>b.value<b.target && !profile.achievements.includes(b.name))
    .sort((a,b)=>b.value/b.target-a.value/a.target)[0];
  const visibleBadges = badges.filter(b=>filter==="All" || (filter==="Earned") === (b.value>=b.target || profile.achievements.includes(b.name)));
  return (
    <section className="capy-profile" aria-label="Learner profile">
      <div className="capy-profile-cover" style={{ background: avatar.color }}>
        <div className="capy-cover-decoration" aria-hidden="true"/>
        <div className="capy-cover-content">
          <span className="capy-profile-kicker">MY LANGUAGE ADVENTURE</span>
          <h1>{profile.username}</h1>
          <p>Little lessons. Big leaps.</p>
          <div className="capy-cover-tags"><span>{language === "French" ? "🇫🇷" : "🇪🇸"} {language} learner</span><span><Art name="gem" className="profile-mini-gem"/>{profile.gems} gems</span></div>
        </div>
        <Art name={avatar.pose} className="capy-profile-mascot"/>
        <button className="capy-avatar-edit" onClick={() => { setDraft(avatar); setEditing(true); }} aria-label="Create or edit avatar"><Pencil size={17}/> Edit avatar</button>
      </div>
      <div className="capy-profile-identity">
        <div><strong>{profile.username}</strong><p>@{profile.username.toLowerCase().replace(/\s+/g, "")}</p></div>
        <div><button onClick={() => showSocial("following")}>{following.length} Following</button><button onClick={() => showSocial("followers")}>{followers.length} Followers</button></div>
      </div>
      <div className="capy-profile-section">
        <div className="capy-profile-heading"><h2>Your statistics</h2><span>Keep growing!</span></div>
        <div className="capy-stat-grid">{stats.map(({ label, value, art, tone }) => (
          <div key={label} className="capy-stat-tile"><div className={`capy-badge-icon ${tone}`}><Art name={art}/></div><div><strong>{value}</strong><p>{label}</p></div></div>
        ))}</div>
      </div>
      <div className="capy-profile-section">
        <div className="capy-profile-heading"><h2>Achievement collection</h2><span>{earned}/{badges.length} earned</span></div>
        <div className="badge-spotlight">
            <Art name={nextBadge ? "explore" : "celebrate"}/>
            <div><small>{nextBadge ? "NEXT MILESTONE" : "ALL MEDALS EARNED"}</small>
            <h3>{nextBadge?.name ?? "You did it!"}</h3>
            {nextBadge && <p>{nextBadge.text} · {nextBadge.target-nextBadge.value} to go</p>}
            <button onClick={nextBadge && ["Quick Paws","Speed Star","Marathon Master"].includes(nextBadge.name) ? onPractice : onLearn}>
              {nextBadge && ["Quick Paws","Speed Star","Marathon Master"].includes(nextBadge.name) ? "Go to Practice" : "Go to Learn"} →
            </button></div>
          </div>
          <div className="badge-filters">{["All","Earned","In progress"].map(label=><button key={label} aria-pressed={filter===label} onClick={()=>setFilter(label)}>{label}</button>)}</div>
          {!visibleBadges.length && <p>{filter==="Earned"?"Finish your first lesson to earn a badge.":"All badges earned!"}</p>}
          <div className="capy-achievement-list">{visibleBadges.map(({ name, text, value, target, tone }) => {
          const complete = value >= target || profile.achievements.includes(name);
          const progress = complete ? target : Math.min(value, target);
          return <article key={name} className={`capy-achievement-row ${complete ? "capy-earned" : ""}`}>
            <AchievementBadge name={name} earned={complete}/>
            <div className="capy-achievement-meta"><div className="capy-achievement-title"><h3>{name}</h3><span>{complete ? <><Check size={14}/> Earned</> : `${progress}/${target}`}</span></div><p>{text}</p>
              <div className="capy-achievement-track" role="progressbar" aria-label={name + " progress"} aria-valuemin={0} aria-valuemax={target} aria-valuenow={progress}><div className={`capy-badge-progress ${tone}`} style={{width:`${progress / target * 100}%`}}/></div></div>
          </article>;
        })}</div>
      </div>
      <div className="capy-profile-section capy-community" ref={socialRef}>
        <div className="capy-social-tabs" role="group" aria-label="Social list">
          <button aria-pressed={tab === "following"} onClick={() => setTab("following")}>Following · {following.length}</button>
          <button aria-pressed={tab === "followers"} onClick={() => setTab("followers")}>Followers · {followers.length}</button>
        </div>
        {(tab === "following" ? following : followers).length > 0 ? <div className="capy-friend-list">{(tab === "following" ? following : followers).map((name,i) => <div className="capy-friend" key={name}><Art name={poses[i % poses.length]}/><strong>{name}</strong><button disabled={socialBusy} onClick={() => toggleFollow(name)}>{following.includes(name) ? "Unfollow" : "Follow back"}</button></div>)}</div> : <>
          <div className="capy-social-art"><Art name="read"/><Art name="wave"/><Art name="listen"/></div>
          <p>{tab === "following" ? "Learning is more fun together! Find a fellow learner." : "No followers yet."}</p>
        </>}
        <div className="capy-profile-heading capy-add-friends"><h2>Add friends</h2></div>
        <button className="capy-community-button" onClick={() => setFinding(!finding)}><Search size={20}/> Find friends <ChevronRight size={18}/></button>
        {finding && <div className="capy-friend-list">
          <input aria-label="Search learners" placeholder="Search by username" value={query} onChange={e => setQuery(e.target.value)}/>
          {peers.filter(user => user.username.toLowerCase().includes(query.toLowerCase())).map((user,i) => <div className="capy-friend" key={user.username}><Art name={poses[i % poses.length]}/><strong>{user.username}</strong><button disabled={socialBusy} onClick={() => toggleFollow(user.username)}>{following.includes(user.username) ? "Unfollow" : "Follow"}</button></div>)}
          {!peers.some(user => user.username.toLowerCase().includes(query.toLowerCase())) && <p>No matching learners.</p>}
        </div>}
        <button className="capy-community-button" onClick={invite}><UserPlus size={20}/> Invite friends <ChevronRight size={18}/></button>
        <button className="capy-community-button" onClick={onLeaderboard}>View leaderboard <ChevronRight size={18}/></button>
        {message && <p role="status" className="capy-community-note">{message}</p>}
        <p className="capy-community-note">{socialReady ? "Social connections use seeded learner accounts and are saved in the database. Avatar preferences are saved in this browser." : "Demo follows and avatar preferences are saved in this browser. Server social connections are not available."}</p>
      </div>
      {editing && <div className="capy-avatar-overlay" onClick={() => setEditing(false)}>
        <section role="dialog" aria-modal="true" aria-label="Avatar creator" className="capy-avatar-dialog" onClick={event => event.stopPropagation()} onKeyDown={event => { if (event.key === "Escape") setEditing(false); }}>
          <button autoFocus className="capy-avatar-close" aria-label="Close avatar creator" onClick={() => setEditing(false)}><X size={22}/></button>
          <h2>Create your avatar</h2><p>Pick a capybara pose and your favourite background.</p>
          <div className="capy-avatar-preview" style={{background: draft.color}}><Art name={draft.pose}/></div>
          <h3>Choose a pose</h3><div className="capy-pose-grid">{poses.map(pose => <button key={pose} aria-pressed={draft.pose === pose} onClick={() => setDraft({...draft, pose})}><Art name={pose}/><span>{pose}</span></button>)}</div>
          <h3>Background colour</h3><div className="capy-color-grid">{colors.map(color => <button key={color} style={{background: color}} aria-label={`Background ${color}`} aria-pressed={draft.color === color} onClick={() => setDraft({...draft,color})}>{draft.color === color && <Check size={20}/>}</button>)}</div>
          <button className="primary-button capy-save-avatar" onClick={() => { setAvatar(draft); persist(draft, following); setEditing(false); }}>Save avatar</button>
        </section>
      </div>}
    </section>
  );
}
