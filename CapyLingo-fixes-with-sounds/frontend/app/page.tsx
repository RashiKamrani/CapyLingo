"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Heart,
  Settings,
  Lock, ArrowUp, ArrowDown, ChevronsRight, Headphones, BookOpen, Trophy,
  Check,
  Star,
  RefreshCcw,
  MessageCircle,
  UsersRound,
  Utensils,
  PawPrint,
  Plane,
  BookMarked,
} from "lucide-react";

import {
  getProfile,
  getLearningPath,
  getLeaderboard,
  refillHearts,
  type Profile,
  type LearningPath,
  type LeaderboardUser,
  type Unit,
} from "../lib/api";

import "./trail.css";
import ProfilePanel from "../components/ProfilePanel";
import { DailyQuest, GameArt, LearnerMood, QuestsPanel, ShopPanel } from "../components/AdventureExtras";
import "./vivid.css";
import { Sprint, ThemeSwitch } from "../components/PracticeExtras";
import { TopStats } from "../components/TopStats";

import { CourseCatalog, Guidebook } from "../components/CourseTools";
import "./course-polish.css";
import "./smooth-nav.css";
import "./reference.css";
import "./top-stats.css";
import { getCoursePath, type LanguageCode } from "../lib/course-social-api";

const navigation = [
  { name: "Learn", art: "home" },
  { name: "Practice", art: "heart" },
  { name: "Leaderboard", art: "shield" },
  { name: "Quests", art: "chest" },
  { name: "Shop", art: "shop" },
  { name: "Profile", art: "wave" },
  { name: "Settings", art: "compass" },
];

const skillIcons = {
  Greetings: MessageCircle,
  Introductions: UsersRound,
  "Food and Drinks": Utensils,
  "Food & drinks": Utensils,
  Family: Heart,
  Animals: PawPrint,
  Travel: Plane,
};

function LockedSection() {
  const [showLock, setShowLock] = useState(false);
  return (
    <section className="next-section" aria-labelledby="next-title">
      <span>UP NEXT</span>
      <h2 id="next-title"><Lock size={23} fill="currentColor" aria-hidden="true" /> Section 2</h2>
      <p id="section-lock" role="status">{showLock ? "Section 2 is locked. New lessons are coming soon." : "Learn words, phrases, and grammar concepts for basic interactions"}</p>
      <button type="button" aria-expanded={showLock} aria-controls="section-lock"
        onClick={() => setShowLock(value => !value)}>JUMP HERE?</button>

    </section>
  );
}

function PathHeader({ units, onGuide }: {
  units: Unit[];
  onGuide: (unit: Unit) => void;
}) {
  const banner = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<"up" | "down" | null>(null);
  function returnToLesson() {
    const target = banner.current?.parentElement?.querySelector(".trail-available");
    target?.scrollIntoView({
      block: "center",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  useEffect(() => {
    const header = banner.current;
    const bar = document.querySelector<HTMLElement>(".capy-trail-dashboard .topbar");
    if (!header || !bar) return;
    const sections = Array.from(header.parentElement!.querySelectorAll<HTMLElement>(".trail-unit"));
    const current = header.parentElement?.querySelector(".trail-available");
    let frame = 0;
    let previous = -1;
    function measure() {
      frame = 0;
      const boundary = header!.getBoundingClientRect().bottom + 36;
      const rect = current?.getBoundingClientRect();
      const endCard = header!.parentElement?.querySelector(".next-section");
      const atEnd = endCard && endCard.getBoundingClientRect().top < window.innerHeight - 100;
      setDirection(!rect || atEnd ? null : rect.top < boundary ? "up" : rect.bottom > window.innerHeight - 30 ? "down" : null);
      let next = 0;
      for (let i = 1; i < sections.length; i++) {
        if (sections[i].getBoundingClientRect().top > boundary) break;
        next = i;
      }
      if (next !== previous) {
        previous = next;
        setIndex(next);
      }
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(measure);
    }
    const resize = new ResizeObserver(() => {
      header.style.top = (window.innerWidth > 910 ? 18 : bar.offsetHeight) + "px";
      schedule();
    });
    resize.observe(bar);
    resize.observe(header);
    window.addEventListener("scroll", schedule, { passive: true, capture: true });
    schedule();
    return () => {
      resize.disconnect();
      window.removeEventListener("scroll", schedule, true);
      cancelAnimationFrame(frame);
    };
  }, [units]);

  const unit = units[index] ?? units[0];
  if (!unit) return null;
  const lessons = unit.skills.flatMap(skill => skill.lessons);
  const completed = lessons.filter(lesson => lesson.status === "completed").length;
  return (
    <div ref={banner} className={`trail-unit-banner path-header vivid-unit-${index % 10}`}>
      {direction && <button type="button" className="back-to-lesson" onClick={returnToLesson} aria-label="Return to current lesson">
        {direction === "up" ? <ArrowUp/> : <ArrowDown/>}
      </button>}
      <div key={unit.id} className="unit-caption">
        <span className="trail-unit-label">← SECTION 1, {unit.title.toUpperCase()}</span>
        <h2>{unit.description}</h2>
        <p>{completed} of {lessons.length} lessons completed</p>
      </div>
      <button type="button" className="trail-guide-button" aria-label={`Open ${unit.title} guidebook`} onClick={() => onGuide(unit)}>
        <BookMarked size={20} /> <span>Guidebook</span>
      </button>
    </div>
  );
}

export default function Home() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [path, setPath] = useState<LearningPath | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [language, setLanguage] = useState<LanguageCode>("es");
  const [courseBusy, setCourseBusy] = useState(false);
  const [activePage, setActivePage] = useState("Learn");

  const [guideUnit, setGuideUnit] = useState<Unit | null>(null);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [busy, setBusy] = useState(false);
  const [more, setMore] = useState(false);
  function preview() {
    setToast("Coming soon");
    setTimeout(() => setToast(""), 2200);
  }
  const trailScroll = useRef(0);

  useEffect(() => {
    Promise.all([
      getProfile(),
      getLearningPath(),
      getLeaderboard(),
    ])
      .then(([profileData, pathData, leaderboardData]) => {
        setProfile(profileData);
        setPath(pathData);
        setLeaderboard(leaderboardData);
        try { if (localStorage.getItem("capy-course") === "fr") {getCoursePath("fr").then(fr=>{if(fr.course.toLowerCase()==="french"){setPath(fr);setLanguage("fr");}}).catch(()=>{});} } catch {}
      })
      .catch((err) => setError(err.message));
  }, []);

  function scrollPage(top = 0) {
    const behavior: ScrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    requestAnimationFrame(() => {
      window.scrollTo({top, behavior});
      const main = document.querySelector(".main-area");
      if (main && main.scrollHeight > main.clientHeight) main.scrollTo({top,behavior});
    });
  }

  function navigate(name: string) {
    setMore(false);
    if (name === activePage && !guideUnit) return;
    const returningToTrail = name === "Learn" && guideUnit !== null;
    setGuideUnit(null);

    setActivePage(name);
    scrollPage(returningToTrail ? trailScroll.current : 0);
  }

  function openGuide(unit: Unit) {
    trailScroll.current = Math.max(window.scrollY, document.querySelector(".main-area")?.scrollTop || 0);
    setGuideUnit(unit);
    setActivePage("Learn");
    scrollPage();
  }

  async function chooseCourse(code: LanguageCode) {
    if (courseBusy) return;
    if (code === language) {navigate("Learn");return;}
    setCourseBusy(true);
    try {
      const next = code === "es" ? await getLearningPath() : await getCoursePath("fr");
      if (code === "fr" && next.course.toLowerCase() !== "french") throw new Error("French needs the backend upgrade.");
      setPath(next);
      setLanguage(code);
      try {localStorage.setItem("capy-course",code);} catch {}
      setGuideUnit(null);
      setActivePage("Learn");
      scrollPage();
    } catch (err) {
      setToast(err instanceof Error ? err.message : "Course couldn't load.");
      setTimeout(()=>setToast(""),4000);
    } finally {setCourseBusy(false);}
  }

  async function handleRefill() {
    setBusy(true);

    try {
      const result = await refillHearts();
      setProfile(result.profile);
      setToast(result.message);
      setTimeout(() => setToast(""), 3000);
    } catch (err) {
      setToast(err instanceof Error ? err.message : "Refill failed");
    } finally {
      setBusy(false);
    }
  }

  if (error) {
    return (
      <div className="loading-screen">
        <h2>Unable to connect to the backend</h2>
        <p>{error}</p>
        <button
          className="primary-button"
          onClick={() => window.location.reload()}
        >
          Try again
        </button>
      </div>
    );
  }

  if (!profile || !path) {
    return (
      <div className="loading-screen">
        <div className="mascot" role="img" aria-label="CapyLingo capybara mascot" />
        <h2>Loading your learning trail...</h2>
      </div>
    );
  }

  return (
    <div className="app-shell capy-trail-dashboard" data-page={activePage} onKeyDown={event => {if(event.key==="Escape")setMore(false)}}>
      <aside className="sidebar">
        <div className="brand-lockup">
          <div className="brand">
            <span className="brand-mascot" aria-hidden="true" />
            CapyLingo
          </div>
          <p className="brand-tagline">Learn a little. Speak a lot.</p>
        </div>

        <nav>
          {navigation.map(({ name, art }) => (
            <button
              key={name}
              aria-current={activePage === name ? "page" : undefined} aria-label={name==="Settings" ? "More" : name} onClick={() => name === "Settings" ? setMore(!more) : navigate(name)}
              className={`nav-item ${
                activePage === name ? "nav-active" : ""
              }`}
            >
              <span className={`nav-icon ${name.toLowerCase()}`}><GameArt name={art} /></span>
              <span>{name==="Settings" ? "More" : name==="Leaderboard" ? "Leaderboards" : name}</span>
            </button>
          ))}
        </nav>
        <div className="chess"><i/>Want to learn chess?<p>CapyLingo makes it easy!</p><button onClick={preview}>Try chess</button></div>
        {more && <><button className="dismiss-menu" aria-label="Close menu" onClick={()=>setMore(false)}/><div className="more-menu">
          {["CapyLingo English Test","Podcast","Settings","Help","Log out"].map(label=><button key={label} onClick={()=>{setMore(false);if(label==="Settings") navigate(label); else preview()}}>{label}</button>)}
        </div></>}


      </aside>

      <main className="main-area">
        <TopStats profile={profile} language={language} choose={chooseCourse}
          navigate={navigate} refill={handleRefill} busy={busy} />

          <div className="dashboard-grid">
          <section aria-busy={courseBusy} className="content-area capy-page-enter" key={language + activePage + (guideUnit ? "-guide-" + guideUnit.id : "")}>

            {activePage === "Courses" && <CourseCatalog language={language} onSelect={chooseCourse} onBack={()=>navigate("Learn")}/>}
            {activePage === "Learn" && guideUnit && <Guidebook language={language} unit={guideUnit} onBack={()=>navigate("Learn")}/>}
            {activePage === "Learn" && !guideUnit && (
              <>
                <div className="phone-brand"><strong>CapyLingo</strong><span>Learn a little. Speak a lot.</span></div>
                <div className="welcome trail-welcome">
                  <p className="eyebrow">YOUR {language === "fr" ? "FRENCH" : "SPANISH"} ADVENTURE</p>
                  <h1>{language === "fr" ? "Bonjour" : "¡Hola"}, {profile.username}!</h1>
                  <p>Follow the trail, one little leap at a time.</p>
                </div>

                <PathHeader units={path.units} onGuide={openGuide} />
                {path.units.map((unit, unitIndex) => {
                  const steps = unit.skills.flatMap(skill =>
                    skill.lessons.map((lesson, i) => ({ skill, lesson, number: i + 1 }))
                  );
                  const completed = steps.filter(step => step.lesson.status === "completed").length;
                  const finished = completed === steps.length;
                  return (
                    <section className={`unit trail-unit vivid-unit-${unitIndex % 10}`} key={unit.id}>
                      
                      <div className={`trail-walk ${unitIndex % 2 ? "bend-right" : ""}`}>
                        <div className="unit-divider">{unit.description}</div>
                        <div className="trail-track" aria-hidden="true" />
                        {steps.map(({ skill, lesson, number }, index) => {
                          const jump = index === 0 && unitIndex > 0 && lesson.status === "available";
                          const Icon = lesson.status === "completed" ? Check : jump ? ChevronsRight :
                            lesson.status === "locked" ? [Star, BookOpen, Headphones, Star][index % 4] :
                            index === 1 ? Star : skillIcons[skill.title as keyof typeof skillIcons] || Star;
                          const ringColor = lesson.status === "completed" ? "#efbd44" : "var(--unit)";
                          const node = <span className="trail-node-face"><Icon size={32} strokeWidth={2.8} /></span>;
                          const info = <>
                            <span className="trail-step-topic">{skill.title} · {skill.completed}/{skill.total_lessons}</span>
                            <strong>Lesson {number}</strong>
                            <span className="trail-step-small">{lesson.status === "completed" ? "Completed · Replay" : lesson.status === "available" ? "Ready to learn" : "Locked"}</span>
                          </>;
                          return (
                            <div className={`trail-step trail-phase-${index % 4} trail-${lesson.status}`} key={lesson.id}>
                              <div className="trail-node-wrap" title={lesson.title}>
                                
                                {lesson.status === "locked" ? (
                                  <button type="button" disabled className="trail-node" aria-label={`${lesson.title}, locked`}>{node}</button>
                                ) : (
                                  <Link href={`/lesson/${lesson.id}?lang=${language}`} className="trail-node"
                                    aria-label={`${lesson.title}, ${lesson.status === "completed" ? "completed, replay" : "start"}, skill progress ${skill.progress}%`}
                                    style={{ background: `conic-gradient(${ringColor} ${skill.progress}%, var(--ring-track, #e2eadc) 0)` }}>
                                    {lesson.status === "available" && <span className={jump ? "trail-start-label jump-label" : "trail-start-label"}>{jump ? "JUMP HERE?" : "START"}</span>}
                                    {node}
                                  </Link>
                                )}
                              </div>
                              <div className="trail-step-info">{info}</div>
                              {index === 1 && <span className="bonus-chest" aria-hidden="true"/>}
                              {index === 1 && <GameArt name={["wave","cafe","explore"][unitIndex % 3]} className="vivid-path-character"/>}
                              {index === 2 && <GameArt name={["listen","sport","read"][unitIndex % 3]} className="vivid-path-character vivid-alt-character"/>}
                            </div>
                          );
                        })}
                        <div className="trail-milestone" title={finished ? "Unit mastered" : "Finish every lesson to earn the trophy"}>
                          <div className={`trail-milestone-icon ${finished ? "earned" : ""}`}><Trophy size={33} fill="currentColor"/></div>
                          <div><strong>{finished ? "Unit mastered!" : "Unit milestone"}</strong><p>{finished ? "Wonderful progress!" : "Finish the lessons to complete this milestone."}</p></div>
                          <GameArt name={finished ? "celebrate" : "rest"} className="vivid-milestone-capy"/>
                        </div>
                      </div>
                    </section>
                  );
                })}
                  <LockedSection />
              </>
            )}

            {activePage === "Leaderboard" && (
              <div className="section-panel">
                <GameArt name="shield" className="vivid-league-emblem"/>
                <h1>Bronze League</h1>
                <p>Rankings based on total XP</p>
                <div className="mobile-status"><LearnerMood id={profile.id}/></div>

                <div className="ranking-list">
                  {leaderboard.map((user) => (
                    <div
                      key={user.username}
                      className={`ranking-row ${
                        user.is_current_user ? "current-user" : ""
                      }`}
                    >
                      <strong>#{user.rank}</strong>

                      <div className="avatar"><GameArt name={["wave","read","listen","celebrate","rest"][user.rank % 5]}/></div>

                      <strong>
                        {user.username}
                        {user.is_current_user && " (You)"}
                      </strong>

                      <span>{user.xp} XP</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activePage === "Practice" && (
              <div className="section-panel">
                <h2>Today’s Review</h2>
                <Sprint language={language} id={profile.id}/>
                <div className="rewind"><i className="super-badge"/><h2>Unit Rewind</h2><p>Keep your memory fresh with this review of Unit 1.</p>
                  <Link className="review-button" href={`/lesson/${path.units[0].skills[0].lessons[0].id}?lang=${language}`}>Review</Link></div>
                <h2>Conversation</h2>
                <button className="conversation" onClick={preview}>Speak <i className="super-badge"/><p>Improve your speaking skills with these phrases</p></button>
                <button className="conversation listen" onClick={preview}>Listen <i className="super-badge"/><p>Boost your listening skills with an audio-only session</p></button>
                <h1>Practice and recharge</h1>
                <p>Restore your hearts and keep learning.</p>

                <div className="heart-display">
                  {Array.from({ length: 5 }, (_, index) => (
                    <Heart
                      key={index}
                      size={42}
                      fill={
                        index < profile.hearts
                          ? "#eb6377"
                          : "#dce3e7"
                      }
                      color={
                        index < profile.hearts
                          ? "#eb6377"
                          : "#dce3e7"
                      }
                    />
                  ))}
                </div>

                <button
                  className="primary-button"
                  onClick={handleRefill}
                  disabled={busy || profile.hearts === 5}
                >
                  <RefreshCcw size={20} />
                  {profile.hearts === 5
                    ? "Hearts are full"
                    : busy
                    ? "Restoring..."
                    : "Refill hearts"}
                </button>

                <p className="muted">Demo practice refill</p>
              </div>
            )}

            {activePage === "Quests" && <QuestsPanel profile={profile} learn={()=>navigate("Learn")}/>}
            {activePage === "Shop" && <ShopPanel profile={profile} busy={busy} refill={handleRefill}/>}
            {activePage === "Profile" && (
              <ProfilePanel onPractice={()=>navigate("Practice")} onLearn={()=>navigate("Learn")}
                profile={profile}
                leaderboard={leaderboard}
                onLeaderboard={() => navigate("Leaderboard")}
                language={language === "fr" ? "French" : "Spanish"}
              />
            )}

            {activePage === "Settings" && (
              <div className="section-panel">
                <Settings size={48} />
                <h1>Settings</h1>
                <ThemeSwitch/>

                {[
                  ["Account", profile.username],
                  ["Learning language", language === "fr" ? "French" : "Spanish"],
                  ["Daily goal", `${profile.daily_goal} XP`],
                  ["Sound preferences", "Coming soon"],
                  ["Notifications", "Coming soon"],
                  ["Subscription", "Coming soon"],
                  ["Friends", "Coming soon"],
                ].map(([name, value]) => (
                  <div className="setting-row" key={name}>
                    <strong>{name}</strong>
                    <span>{value}</span>
                  </div>
                ))}
              </div>
            )}

          </section>

          <aside className="right-panel">
            {activePage==="Leaderboard" ? <LearnerMood id={profile.id}/> : activePage==="Profile" ? <div className="info-card friends-card"><h3>Following　　 Followers</h3><i/>Learning is more fun and effective when you connect with others.<button onClick={()=>document.querySelector(".capy-community")?.scrollIntoView({behavior:"smooth"})}>Add friends</button></div> : <>
              {activePage!=="Shop" && <div className="info-card upgrade"><i className="super-badge"/><h3>Try Capy Plus for free</h3><p>No ads, personalized practice, and unlimited Legendary!</p><button onClick={()=>navigate("Shop")}>Start my free month</button></div>}
              <div className="info-card"><button onClick={()=>navigate("Leaderboard")}>View league</button><h3>Bronze League</h3>
                <div className="league-summary">Your current position<strong>#{leaderboard.find(user=>user.is_current_user)?.rank ?? "–"} · {profile.xp} XP</strong></div>
              </div>
              <div className="info-card"><button onClick={()=>navigate("Quests")}>View all</button><h3>Daily Quests</h3><DailyQuest profile={profile}/></div>
            </>}
          </aside>
        </div>
      </main>

      <style>{`
        .brand-lockup {
          margin-bottom: 35px;
          text-align: center;
        }
        .brand-lockup .brand {
          justify-content: center;
          margin: 0 0 8px;
          font-family: var(--font-dynapuff, var(--font-fredoka, sans-serif));
          font-size: 25px;
          font-weight: 700;
          color: #438c32;
          letter-spacing: -1px;
        }
        .brand-lockup .brand-mascot,
        .mascot {
          background-image: url("/capybara.svg");
          background-repeat: no-repeat;
          background-position: center;
          background-size: contain;
        }
        .brand-lockup .brand-mascot {
          display: inline-block;
          width: 48px;
          height: 48px;
          flex-shrink: 0;
          animation: capy-bounce 3s ease-in-out infinite;
        }
        .brand-tagline {
          font-family: var(--font-nunito, sans-serif);
          font-size: 12px;
          font-weight: 800;
          color: #627e40;
          white-space: nowrap;
          letter-spacing: 0.2px;
          animation: tagline-appear 0.9s ease-out both;
        }
        @keyframes capy-bounce {
          0%, 100% { transform: translateY(0) rotate(0); }
          50% { transform: translateY(-5px) rotate(-5deg); }
        }
        @keyframes tagline-appear {
          from { opacity: 0; transform: translateY(7px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @media (max-width: 700px) {
          .brand-lockup { display: none; }
        }
        @media (prefers-reduced-motion: reduce) {
          .brand-mascot, .brand-tagline { animation: none !important; }
        }
      `}</style>

      {toast && (
        <div className="toast">
          <Check size={20} />
          {toast}
        </div>
      )}
    </div>
  );
}