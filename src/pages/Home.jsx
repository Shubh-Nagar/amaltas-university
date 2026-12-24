import React, { useState, useEffect, useRef, useCallback, Suspense, lazy } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight, ArrowUpRight, Play, Sparkles, Trophy, HeartPulse,
  Award, Quote, ChevronLeft, ChevronRight, ChevronDown,
  Calendar, CheckCircle, Newspaper, Users,
  Check,
} from "lucide-react";
import HelixCanvas from "../components/HelixCanvas.jsx";
import NPFWidget from "../components/NPFWidget.jsx";
import BrochureModal from "../components/BrochureDownload.jsx";
import HomePosterPopup from "../components/HomePosterPopup.jsx";
import Blob from "../components/Blob.jsx";
// MagicBento pulls in GSAP (~70 KB) and sits well below the fold — load it on demand.
const MagicBento = lazy(() => import("../components/MagicBento.jsx"));
import { Reveal, Tilt, StatNum } from "../components/Primitives.jsx";
import { useInView } from "../hooks/useScroll.js";
import { C, iconBtn } from "../theme.js";
import SEO from "../components/SEO.jsx";
import { ORGANIZATION_SCHEMA, WEBSITE_SCHEMA, FAQ_SCHEMA } from "../data/schema.js";
import {
  INSTITUTIONS, WHY, VOICES, STATS, LEADERS,
  EVENTS, NEWS, FAQS, ANNOUNCEMENTS,
  AUDIENCES, ADMISSION_PATHS, LIFE, OUTCOMES, PARTNERS,
  ACCREDITATIONS, ASSURANCE, CONTROLLER_OF_EXAMINATION,
} from "../data/content.js";

const IMGS = {
  purposeMain:  "/assets/images%20of%20university/our%20purpose/university-png.webp",
  campusBanner: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1800&q=80",
  leaderBg:     "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1800&q=70",
  instBanner:   "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1800&q=80",
};

/* Slides listed in HERO_CONTAIN are shown whole (letterboxed) instead of cropped
   to the frame — for posters whose edges carry text. */
const HERO_COURSES_POSTER = "/assets/popup/courses-offered-2026.webp";
const HERO_CONTAIN = new Set([HERO_COURSES_POSTER]);
const HERO_GALLERY = [
  "/assets/images%20of%20university/hero%20section/Screenshot_20260619-130301_Instagram.jpg.webp",
  HERO_COURSES_POSTER,
  "/assets/images%20of%20university/hero%20section/Screenshot_20260619-130315_Instagram.jpg.webp",
  "/assets/images%20of%20university/hero%20section/Screenshot_20260619-130325_Instagram.jpg.webp",
  "/assets/images%20of%20university/hero%20section/Screenshot_20260619-130337_Instagram.jpg.webp",
  "/assets/images%20of%20university/hero%20section/Screenshot_20260619-130355_Instagram.jpg.webp",
  "/assets/images%20of%20university/hero%20section/Screenshot_20260619-130449_Instagram.jpg.webp",
  "/assets/images%20of%20university/hero%20section/Screenshot_20260619-130505_Instagram.jpg.webp",
  "/assets/images%20of%20university/hero%20section/AdobeExpressPhotos_feeb0abe7d45404f8288aed1252dc074_CopyEdited.webp",
];


/* ─── tiny sub-components ─── */

function AnnouncementTicker() {
  return (
    <div className="announcement-bar">
      <div className="announcement-label">NOTICE</div>
      <div className="announcement-track">
        <div className="announcement-scroll">
          {[...ANNOUNCEMENTS, ...ANNOUNCEMENTS].map((a, i) => (
            <span key={i} className="announcement-item">
              {typeof a === "string" ? a : (
                <>
                  {a.text}
                  <a href={a.href} target="_blank" rel="noreferrer" className="announcement-link">
                    {a.linkText}
                  </a>
                </>
              )}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatsBand() {
  const [ref, seen] = useInView({ threshold: 0.4, repeat: false });
  return (
    <div ref={ref} className="wrap" style={{ marginTop: -60, position: "relative", zIndex: 5 }}>
      <div className="statgrid" style={{ background: "#fff", borderRadius: 24, boxShadow: "0 40px 90px -50px rgba(11,44,24,.5)", border: "1px solid rgba(11,44,24,.06)" }}>
        {STATS.map((s, i) => (
          <div className="stat" key={i}>
            <StatNum v={s.v} suf={s.suf} run={seen} />
            <div style={{ color: C.slate, marginTop: 10, fontSize: 14.5, fontWeight: 500 }}>{s.l}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`faq-item ${open ? "open" : ""}`}>
      <button className="faq-q" onClick={() => setOpen(!open)}>
        <span>{q}</span>
        <ChevronDown size={18} style={{ flexShrink: 0, transform: open ? "rotate(180deg)" : "none", transition: "transform .3s" }} />
      </button>
      {open && <div className="faq-a">{a}</div>}
    </div>
  );
}


function LifeGrid() {
  const half = Math.ceil(LIFE.length / 2);
  const life1 = LIFE.slice(0, half);
  const life2 = LIFE.slice(half);
  const row1 = [...life1, ...life1, ...life1];
  const row2 = [...[...life2].reverse(), ...[...life2].reverse(), ...[...life2].reverse()];
  const sectionRef = useRef(null);
  const track1Ref  = useRef(null);
  const track2Ref  = useRef(null);
  const burstRef   = useRef(false);
  const burstTimeRef = useRef(null);

  // one-shot intersection observer — triggers burst on first entry
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        burstRef.current = true;
        burstTimeRef.current = null;
        io.disconnect();
      }
    }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // rAF-driven marquee with smooth speed deceleration via smoothstep
  useEffect(() => {
    const t1 = track1Ref.current;
    const t2 = track2Ref.current;
    if (!t1 || !t2) return;
    const NORMAL = 0.45;   // px per frame at ~60 fps
    const BURST  = 6.0;
    const DECEL  = 2200;   // ms to decelerate
    let p = 0, speed = NORMAL, raf = 0, w = t1.scrollWidth / 3;
    // Reading scrollWidth right after writing transform forced a synchronous
    // layout every frame; measure once and on resize instead.
    const measure = () => { w = t1.scrollWidth / 3; };
    const ro = new ResizeObserver(measure);
    ro.observe(t1);

    const tick = (ts) => {
      if (burstRef.current) {
        if (!burstTimeRef.current) burstTimeRef.current = ts;
        const el = ts - burstTimeRef.current;
        if (el < DECEL) {
          const prog = el / DECEL;
          const eased = prog * prog * (3 - 2 * prog); // smoothstep
          speed = BURST + (NORMAL - BURST) * eased;
        } else {
          speed = NORMAL;
          burstRef.current = false;
        }
      }
      if (w > 0) p = (p + speed) % w;
      t1.style.transform = `translateX(${p - w}px)`;
      t2.style.transform = `translateX(${-p}px)`;
      raf = requestAnimationFrame(tick);
    };

    // Only animate while the section is on screen.
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !raf) raf = requestAnimationFrame(tick);
      else if (!e.isIntersecting && raf) { cancelAnimationFrame(raf); raf = 0; }
    });
    io.observe(sectionRef.current);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); };
  }, []);

  return (
    <section ref={sectionRef} className="life-mq-section">
      <div className="wrap" style={{ position: "relative", zIndex: 1, paddingTop: 90, paddingBottom: 48 }}>
        <Reveal>
          <div style={{ textAlign: "center" }}>
            <span className="eyebrow" style={{ justifyContent: "center" }}>Life at Amaltas</span>
            <h2 style={{ maxWidth: 760, margin: "12px auto 0", fontSize: "clamp(2rem,4.5vw,3.2rem)" }}>More than a campus, a community that grows together.</h2>
            <p className="lead" style={{ margin: "16px auto 0", textAlign: "center" }}>
              From the yoga ground that set a world record to festivals, sport, and service — student life here is vivid, safe, and full of belonging.
            </p>
          </div>
        </Reveal>
      </div>

      <div className="life-mq-row">
        <div ref={track1Ref} className="life-mq-track">
          {row1.map((it, i) => (
            <div key={i} className="life-mq-img">
              <img src={it.img} alt={it.label} loading="lazy" />
              <div className="life-mq-label">{it.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="life-mq-row">
        <div ref={track2Ref} className="life-mq-track">
          {row2.map((it, i) => (
            <div key={i} className="life-mq-img">
              <img src={it.img} alt={it.label} loading="lazy" />
              <div className="life-mq-label">{it.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Six Worlds — Magic Bento grid ─── */
function SevenWorldsPanel() {
  const navigate = useNavigate();

  return (
    <section className="sec inst-grid-section" style={{ position: "relative", overflow: "hidden", background: "#fff" }}>
      {/* diagonal DNA helix — decorative background */}
      <div style={{
        position: "absolute",
        width: "150%",
        height: "150%",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%) rotate(40deg)",
        opacity: 0.35,
        pointerEvents: "none",
        zIndex: 0,
      }}>
        <HelixCanvas />
      </div>

      <div className="wrap" style={{ position: "relative", zIndex: 1 }}>
        <Reveal>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <span className="eyebrow" style={{ justifyContent: "center" }}>Six worlds, one campus</span>
            <h2 style={{ marginTop: 14 }}>Find your calling in healthcare.</h2>
            <p className="lead" style={{ maxWidth: 560, margin: "14px auto 0" }}>
              Every discipline of modern and traditional healthcare — all under one campus, beside a working hospital.
            </p>
          </div>
        </Reveal>
      </div>

      <div style={{ position: "relative", zIndex: 1, padding: "0 28px" }}>
        <Suspense fallback={<div style={{ minHeight: 560 }} />}>
        <MagicBento
          items={INSTITUTIONS}
          onCardClick={() => window.open("https://admission.amaltasuniversity.in/", "_blank", "noopener,noreferrer")}
          enableStars={true}
          enableSpotlight={true}
          enableBorderGlow={true}
          enableTilt={true}
          enableMagnetism={true}
          clickEffect={true}
          textAutoHide={false}
          spotlightRadius={320}
          particleCount={10}
          glowColor="246, 197, 30"
        />
        </Suspense>
      </div>

      <div className="wrap" style={{ position: "relative", zIndex: 1 }}>
        <div style={{ textAlign: "center", marginTop: 44 }}>
          <Link to="/institutions" className="btn btn-gold">
            Explore all programmes <ArrowUpRight size={18} />
          </Link>

        </div>
      </div>
    </section>
  );
}

/* ─── Assurance — answers the questions families actually worry about ─── */
function AssuranceSection() {
  return (
    <section className="sec assurance-sec" style={{ position: "relative", overflow: "hidden" }}>
      <Blob color="rgba(18,134,63,.10)" size={520} blur={115} variant="a" delay={8}
        style={{ left: "-8%", top: "0%" }} />
      <Blob color="rgba(246,224,5,.10)" size={400} blur={100} variant="c" delay={21}
        style={{ right: "-6%", bottom: "0%" }} />

      <div className="wrap" style={{ position: "relative", zIndex: 1 }}>
        <Reveal>
          <div style={{ textAlign: "center" }}>
            <span className="eyebrow" style={{ justifyContent: "center" }}>Peace of mind for families</span>
            <h2 style={{ maxWidth: 720, margin: "12px auto 0" }}>Everything you need to feel sure before you say yes.</h2>
            <p className="lead" style={{ maxWidth: 580, margin: "16px auto 0" }}>
              Scholarships, safe living, and real clinical training — the things that matter most, answered up front.
            </p>
          </div>
        </Reveal>

        <div className="assurance-grid">
          {ASSURANCE.map((a, i) => {
            const Icon = a.icon;
            return (
              <Reveal key={i} delay={`d${(i % 3) + 1}`} variant="zoom">
                <div className="assurance-card">
                  <span className="assurance-icon"><Icon size={20} /></span>
                  <h3 className="assurance-title">{a.t}</h3>
                  <p className="assurance-desc">{a.d}</p>
                </div>
              </Reveal>
            );
          })}
        </div>

        <div style={{ textAlign: "center", marginTop: 44 }}>
          <Link to="/admissions" className="btn btn-gold">Explore scholarships & fees <ArrowRight size={18} /></Link>
        </div>
      </div>
    </section>
  );
}

/* ─── News & Press — auto-rotating feature (left) + latest list (right) ─── */
function NewsSection() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setActive((n) => (n + 1) % NEWS.length), 5000);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="sec" style={{ background: C.ivory, position: "relative", overflow: "hidden" }}>
      <Blob color="rgba(18,134,63,.09)" size={450} blur={110} variant="a" delay={13}
        style={{ right: "-6%", top: "10%" }} />

      <div className="wrap" style={{ position: "relative", zIndex: 1 }}>
        <Reveal>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 20 }}>
            <div>
              <span className="eyebrow">Stay informed</span>
              <h2 style={{ marginTop: 12 }}>News & Press Releases</h2>
            </div>
            <Link to="/happenings/news" className="btn btn-dark" style={{ marginBottom: 10 }}>All News <ArrowUpRight size={17} /></Link>
          </div>
        </Reveal>

        <div className="news-feature-layout">
          {/* ── LEFT: big auto-rotating highlight ── */}
          <Reveal variant="left">
            <div className="news-feature">
              {NEWS.map((n, i) => (
                <a
                  key={i}
                  href="#"
                  onClick={(e) => e.preventDefault()}
                  className={`news-feature-slide ${i === active ? "on" : ""}`}
                >
                  <img src={n.img} alt={n.title} loading="lazy" />
                  <div className="news-feature-overlay" />
                  <div className="news-feature-body">
                    <div className="news-feature-meta">
                      <span className="news-feature-tag">{n.tag}</span>
                      <span className="news-feature-date"><Newspaper size={13} /> {n.date}</span>
                    </div>
                    <h3 className="news-feature-title">{n.title}</h3>
                    <p className="news-feature-desc">{n.desc}</p>
                    <span className="news-link" style={{ color: C.goldL }}>Read more <ArrowRight size={14} /></span>
                  </div>
                </a>
              ))}
              <div className="news-feature-dots">
                {NEWS.map((_, i) => (
                  <button
                    key={i}
                    className={i === active ? "on" : ""}
                    onClick={() => setActive(i)}
                    aria-label={`Show highlight ${i + 1}`}
                  />
                ))}
              </div>
            </div>
          </Reveal>

          {/* ── RIGHT: latest news list ── */}
          <Reveal variant="right">
            <div className="news-list">
              {NEWS.map((n, i) => (
                <button
                  key={i}
                  className={`news-list-card ${i === active ? "on" : ""}`}
                  onClick={() => setActive(i)}
                  onMouseEnter={() => setActive(i)}
                >
                  <div className="news-list-thumb">
                    <img src={n.img} alt={n.title} loading="lazy" />
                  </div>
                  <div className="news-list-body">
                    <div className="news-card-top">
                      <span className="news-tag">{n.tag}</span>
                      <span className="news-date"><Newspaper size={11} /> {n.date}</span>
                    </div>
                    <h3 className="news-list-title">{n.title}</h3>
                  </div>
                </button>
              ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ─── Events & Activities — expanding filmstrip panels ─── */
function EventsSection() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setActive((n) => (n + 1) % EVENTS.length), 3500);
    return () => clearInterval(id);
  }, [paused]);

  return (
    <section className="sec" style={{ paddingTop: 110, position: "relative", overflow: "hidden" }}>
      {/* ambient blobs — gold warmth behind panels */}
      <Blob color="rgba(246,224,5,.13)" size={500} blur={110} variant="a" delay={5}
        style={{ right: "-8%", top: "10%" }} />
      <Blob color="rgba(18,134,63,.1)"  size={380} blur={100} variant="d" delay={19}
        style={{ left: "-6%", bottom: "5%" }} />

      <div className="wrap" style={{ position: "relative", zIndex: 1 }}>
        <Reveal>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 20 }}>
            <div>
              <span className="eyebrow">Campus life</span>
              <h2 style={{ marginTop: 12 }}>Events & Activities</h2>
              <p className="lead" style={{ maxWidth: 520 }}>
                From world records to lamp-lighting ceremonies, campus life at Amaltas is vibrant and meaningful.
              </p>
            </div>
            <Link to="/happenings/events" className="btn btn-dark" style={{ marginBottom: 10 }}>
              All Events <ArrowUpRight size={17} />
            </Link>
          </div>
        </Reveal>

        <Reveal>
          <div
            className="events-strip"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            {EVENTS.map((ev, i) => (
              <article
                key={i}
                className={`events-panel ${i === active ? "on" : ""}`}
                style={{ "--accent": ev.tagColor }}
                onMouseEnter={() => setActive(i)}
                onClick={() => setActive(i)}
              >
                <img className="events-panel-img" src={ev.img} alt={ev.title} loading="lazy" />
                <div className="events-panel-overlay" />

                {/* collapsed sliver label */}
                <div className="events-panel-rail">
                  <span className="events-panel-rail-tag">{ev.tag}</span>
                  <span className="events-panel-rail-date">{ev.date}</span>
                </div>

                {/* expanded content */}
                <div className="events-panel-content">
                  <div className="events-panel-meta">
                    <span className="ep-tag" style={{ background: ev.tagColor }}>{ev.tag}</span>
                    <span className="ep-date"><Calendar size={11} /> {ev.date}</span>
                  </div>
                  <h3 className="events-panel-title">{ev.title}</h3>
                  {ev.desc && <p className="events-panel-desc">{ev.desc}</p>}
                  <Link to="/happenings/events" className="event-link">View details <ArrowRight size={14} /></Link>
                </div>
              </article>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ─── World Record stacking cards data ─── */
const WR_CARDS = [
  {
    bg: "linear-gradient(135deg,#0B2C18 0%,#1a5c35 100%)",
    img: "/assets/images%20of%20university/yoga-hall-1.webp",
    eyebrow: "Dewas · Madhya Pradesh · Est. 2016",
    stat: "6",
    statLabel: "Health-Science Institutions",
    body: "One campus uniting medicine, Ayurveda, homoeopathy, nursing, pharmacy and physiotherapy — every discipline of modern and traditional healthcare under a single roof.",
  },
  {
    bg: "linear-gradient(135deg,#103A22 0%,#0B2C18 100%)",
    img: "/assets/images%20of%20university/The%20Amaltas%20difference/hospital.webp",
    eyebrow: "Teaching Hospital · On Campus",
    stat: "1,500+",
    statLabel: "Hospital Beds",
    body: "A fully-functional superspeciality hospital where students step into real wards from year one — not after graduation. The distance between learning and healing, measured in footsteps.",
  },
  {
    bg: "linear-gradient(135deg,#1e3a1a 0%,#0B2C18 100%)",
    img: "/assets/images%20of%20university/event%20and%20activites/yoga.webp",
    eyebrow: "विश्व कीर्तिमान · 2024",
    stat: "35,000+",
    statLabel: "Participants · Mass Yoga",
    body: "The Amaltas group brought together more than thirty-five thousand participants in a single collective yoga gathering — a record-setting testament to community, wellness, and what we build together.",
  },
  {
    bg: "linear-gradient(135deg,#3a1208 0%,#872822 100%)",
    img: "/assets/images%20of%20university/yoga-hall-jpeg.webp",
    eyebrow: "A world record, in one breath.",
    stat: null,
    statLabel: "Where healing grows.",
    body: "A university measured not in degrees alone but in lives transformed — and records set, together. This is Amaltas.",
  },
];

/* ─── Scroll-driven two-column milestone section ─── */
function WorldRecordStack() {
  const sectionRef = useRef(null);
  const [activeCard, setActiveCard] = useState(0);
  const N = WR_CARDS.length;

  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = el.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const p = Math.max(0, Math.min(0.9999, -rect.top / scrollable));
      setActiveCard(Math.min(Math.floor(p * N), N - 1));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [N]);

  return (
    <div ref={sectionRef} style={{ height: `${N * 100}vh`, position: "relative" }}>
      <div style={{
        position: "sticky", top: 0, height: "100vh",
        display: "flex", overflow: "hidden",
      }}>

        {/* ── LEFT: text panel ── */}
        <div style={{
          width: "50%",
          background: `linear-gradient(160deg,${C.emerald} 0%,${C.emeraldL} 100%)`,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 64px",
          position: "relative",
        }}>
          {/* decorative background layer: drifting blobs + a giant watermark of the active stat */}
          <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }} aria-hidden="true">
            <Blob color="rgba(246,224,5,.15)" size={440} blur={100} variant="a" delay={4} style={{ top: "-14%", left: "-10%" }} />
            <Blob color="rgba(11,44,24,.32)" size={360} blur={90} variant="c" delay={10} style={{ bottom: "-16%", left: "20%" }} />
            <Blob color="rgba(255,255,255,.10)" size={280} blur={80} variant="b" delay={2} style={{ top: "18%", right: "-12%" }} />
            {WR_CARDS.map((card, i) => (
              <div key={i} style={{
                position: "absolute", top: "50%", left: 56, transform: "translateY(-50%)",
                fontFamily: "'Fraunces',serif", fontWeight: 300,
                fontSize: "clamp(9rem,23vw,21rem)", lineHeight: 1,
                color: "rgba(255,255,255,.08)",
                opacity: i === activeCard ? 1 : 0,
                transition: "opacity 0.7s ease",
                userSelect: "none", whiteSpace: "nowrap",
              }}>
                {card.stat || "♥"}
              </div>
            ))}
          </div>

          {/* fixed section label */}
          <div style={{ position: "absolute", top: 52, left: 64 }}>
            <span className="eyebrow" style={{ color: C.goldL }}>Our milestones</span>
          </div>

          {/* card content — fades + slides on scroll */}
          <div style={{ position: "relative", minHeight: 340 }}>
            {WR_CARDS.map((card, i) => (
              <div key={i} style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                opacity: i === activeCard ? 1 : 0,
                transform: i === activeCard
                  ? "translateY(0)"
                  : i < activeCard ? "translateY(-32px)" : "translateY(32px)",
                transition: "opacity 0.55s ease, transform 0.55s ease",
                pointerEvents: i === activeCard ? "auto" : "none",
              }}>
                <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase", color: C.goldL, marginBottom: 16, opacity: 0.88 }}>
                  {card.eyebrow}
                </div>
                {card.stat && (
                  <div style={{ fontFamily: "'Fraunces',serif", fontSize: "clamp(3rem,7vw,5.5rem)", fontWeight: 300, lineHeight: 1, color: "#fff", marginBottom: 8 }}>
                    {card.stat}
                  </div>
                )}
                <div style={{ fontFamily: "'Fraunces',serif", fontSize: card.stat ? "clamp(1rem,1.8vw,1.3rem)" : "clamp(1.8rem,3.5vw,2.6rem)", color: C.goldL, marginBottom: 18, lineHeight: 1.25 }}>
                  {card.statLabel}
                </div>
                <p style={{ color: "rgba(247,244,236,.8)", fontSize: 15.5, lineHeight: 1.75, margin: 0, maxWidth: 440 }}>
                  {card.body}
                </p>
              </div>
            ))}
          </div>

          {/* progress dots */}
          <div style={{ position: "absolute", bottom: 48, left: 64, display: "flex", alignItems: "center", gap: 8 }}>
            {WR_CARDS.map((_, i) => (
              <div key={i} style={{
                width: i === activeCard ? 24 : 8, height: 8, borderRadius: 4,
                background: i === activeCard ? C.goldL : "rgba(247,244,236,.2)",
                transition: "all .4s ease",
              }} />
            ))}
          </div>

          {/* scroll cue */}
          <div style={{ position: "absolute", bottom: 44, right: 32, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, opacity: 0.35, pointerEvents: "none" }}>
            <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: ".16em", textTransform: "uppercase", color: C.ivory, writingMode: "vertical-lr" }}>Scroll</span>
            <div style={{ width: 1, height: 32, background: `linear-gradient(to bottom, ${C.ivory}, transparent)` }} />
          </div>
        </div>

        {/* ── RIGHT: image panel ── */}
        <div style={{ width: "50%", position: "relative", overflow: "hidden" }}>
          {WR_CARDS.map((card, i) => (
            <React.Fragment key={i}>
              <div style={{
                position: "absolute", inset: 0,
                background: card.bg,
                opacity: i === activeCard ? 1 : 0,
                transition: "opacity 0.6s ease",
              }} />
              {card.img && (
                <img src={card.img} alt="" aria-hidden="true" style={{
                  position: "absolute", inset: 0,
                  width: "100%", height: "100%",
                  objectFit: "cover",
                  opacity: i === activeCard ? 1 : 0,
                  transition: "opacity 0.6s ease",
                }}
                loading="lazy"
                decoding="async"
              />
              )}
            </React.Fragment>
          ))}
        </div>

      </div>
    </div>
  );
}

function HeroPhotoScroller() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setActive((n) => (n + 1) % HERO_GALLERY.length), 3000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="hero-photo-scroller">
      {HERO_GALLERY.map((src, i) => (
        <img
          key={src}
          src={src}
          alt={src === HERO_COURSES_POSTER ? "Amaltas University — courses offered, admissions open" : "Life at Amaltas University"}
          className={`hero-photo-slide ${i === active ? "on" : ""} ${HERO_CONTAIN.has(src) ? "contain" : ""}`}
          width={1080}
          height={1336}
          loading={i === 0 ? "eager" : "lazy"}
          fetchpriority={i === 0 ? "high" : "low"}
          decoding="async"
        />
      ))}
      <div className="hero-photo-dots">
        {HERO_GALLERY.map((_, i) => (
          <span key={i} className={i === active ? "on" : ""} />
        ))}
      </div>
    </div>
  );
}

function HeroForm() {
  return (
    <div className="hero-form-box">
      <div className="eyebrow" style={{ marginBottom: 6 }}>Admissions 2026–27 Open</div>
      <h2 style={{ color: C.ink, fontSize: "clamp(1.4rem,2vw,1.8rem)", fontWeight: 300, marginBottom: 16, lineHeight: 1.2 }}>
        Begin Your <span className="grad-gold">Journey</span>
      </h2>
      <NPFWidget />
    </div>
  );
}

/* ═══════════════════════════════════════════════════
   HOME PAGE
═══════════════════════════════════════════════════ */
/**
 * Hero background video, deferred.
 *
 * The original file was ~26 MB (now re-encoded to ~2 MB at 720p/30fps as
 * hero-video-web.mp4). Attaching it directly to <video autoPlay> made
 * the browser start pulling it immediately, competing with the CSS and JS
 * needed for first paint — the likely cause of the 2.84 s desktop load time
 * in the 2026-08-14 audit. Now a lightweight poster paints instantly and the
 * video is only attached once the page has finished loading, so it never
 * blocks the critical path. Users who prefer reduced motion keep the poster.
 */
const HERO_POSTER = "/assets/images%20of%20university/our%20purpose/university-jpg.webp";

function HeroVideo() {
  const [src, setSrc] = useState(null);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const start = () => {
      const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 200));
      idle(() => setSrc("/assets/images%20of%20university/hero%20section/hero-video-web.mp4"));
    };

    if (document.readyState === "complete") {
      start();
      return;
    }
    window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, []);

  return (
    <video
      autoPlay
      muted
      loop
      playsInline
      preload="none"
      poster={HERO_POSTER}
      style={{ width: "100%", height: "100%", objectFit: "cover" }}
    >
      {src && <source src={src} type="video/mp4" />}
    </video>
  );
}

export default function Home() {
  const [voice, setVoice] = useState(0);
  const [tourNotice, setTourNotice] = useState(false);
  // null when closed, otherwise the entry point that opened it ("hero button" / "scroll popup")
  const [brochure, setBrochure] = useState(null);
  const closeBrochure = useCallback(() => setBrochure(null), []);

  // Offer the brochure every time the visitor lands on the homepage and scrolls
  // halfway down — even if they downloaded it before (unless the form is already open).
  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const progress = (window.scrollY + window.innerHeight) / doc.scrollHeight;
      if (progress < 0.5) return;
      window.removeEventListener("scroll", onScroll);
      setBrochure((b) => b || "scroll popup");
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const id = setInterval(() => setVoice((v) => (v + 1) % VOICES.length), 6000);
    return () => clearInterval(id);
  }, []);

  return (
    <>
      <SEO
        title="Amaltas University, Dewas · MBBS, BAMS, BHMS, Nursing & Pharmacy Admissions"
        description="Amaltas University, Dewas (Madhya Pradesh) — a UGC-recognised health-sciences university with 6 institutions offering MBBS, BAMS, BHMS, B.Sc Nursing, B.Pharm and paramedical programmes, anchored by a 1500+ bed teaching hospital. Admissions open for 2026-27."
        path="/"
        keywords="Amaltas University, Amaltas University Dewas, MBBS admission Dewas, BAMS college Madhya Pradesh, BHMS college Dewas, B.Sc Nursing admission Madhya Pradesh, B.Pharm college Dewas, best medical university Madhya Pradesh"
        jsonLd={[ORGANIZATION_SCHEMA, WEBSITE_SCHEMA, FAQ_SCHEMA]}
      />
      <HomePosterPopup />
      {/* ════════════════════════════════════════
          HERO
      ════════════════════════════════════════ */}
      <header className="hero">
        {/* video background */}
        <div className="hero-bg-photo" aria-hidden="true">
          
          <HeroVideo />
        </div>

        <Blob color="rgba(18,134,63,.32)" size={420} blur={100} variant="a" delay={4}
          style={{ right: "12%", top: "22%", zIndex: 1 }} />
        <Blob color="rgba(246,224,5,.22)" size={300} blur={85}  variant="c" delay={11}
          style={{ left: "16%", bottom: "18%", zIndex: 1 }} />
        <Blob color="rgba(135,40,34,.18)" size={200} blur={80}  variant="b" delay={7}
          style={{ left: "42%", top: "12%", zIndex: 1 }} />

        <HelixCanvas />

        <div className="hero-glow" style={{ width: 460, height: 460, background: "rgba(18,134,63,.06)", left: "-120px", top: "10%" }} />
        <div className="hero-glow" style={{ width: 380, height: 380, background: "rgba(246,224,5,.18)", right: "8%", bottom: "6%" }} />

        {/* ── two-column layout: admissions pitch (left) + enquiry form (right) ── */}
        <div className="wrap hero-inner" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 48, alignItems: "center", paddingTop: 170, paddingBottom: 80 }}>

          {/* LEFT — admissions pitch. Not wrapped in <Reveal>: it is above the
              fold, and starting it at opacity:0 until JS ran delayed LCP. */}
          <div>
            <h1 style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0,0,0,0)" }}>
              Amaltas University — Admissions 2026–27
            </h1>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <HeroPhotoScroller />
            </div>

            {/* quick admission pathways */}
            <div className="admit-paths">
              {ADMISSION_PATHS.map((p, i) => {
                const Icon = p.icon;
                const inner = (
                  <>
                    <span className="admit-path-icon"><Icon size={18} /></span>
                    <span className="admit-path-text">
                      <span className="admit-path-label">{p.label}</span>
                      <span className="admit-path-desc">{p.desc}</span>
                    </span>
                    <ArrowUpRight size={16} className="admit-path-arrow" />
                  </>
                );
                return p.action === "brochure" ? (
                  <button key={i} type="button" className="admit-path admit-path-pulse" onClick={() => setBrochure("hero button")}>{inner}</button>
                ) : (
                  <Link key={i} to={p.to} className="admit-path">{inner}</Link>
                );
              })}
            </div>
          </div>

          {/* RIGHT — static enquiry form */}
          <HeroForm />
        </div>

        <div className="scrollcue">SCROLL<span className="dot" /></div>
      </header>
      {brochure && <BrochureModal trigger={brochure} onClose={closeBrochure} />}

      {/* ── STATS ── */}
      <StatsBand />

      {/* ── ANNOUNCEMENT TICKER ── */}
      <AnnouncementTicker />

      {/* ════════════════════════════════════════
          CAMPUS SHOWCASE  — video strip + blobs
      ════════════════════════════════════════ */}
      {/* Hidden — campus-tour section ("We Innovate. We Inspire. We Empower.") temporarily unlisted.
      <section className="campus-showcase">
        <div className="campus-showcase-bg" aria-hidden="true">
          <img src={IMGS.campusBanner} alt="" loading="lazy" />
          <div className="campus-showcase-overlay" />
        </div>

        [blobs drift over the overlay layer]
        <Blob color="rgba(255,255,255,.06)" size={480} blur={90} variant="a" delay={6}
          style={{ left: "8%", top: "10%", zIndex: 3 }} />
        <Blob color="rgba(246,224,5,.14)" size={360} blur={85} variant="c" delay={17}
          style={{ right: "6%", bottom: "20%", zIndex: 3 }} />
        <Blob color="rgba(18,134,63,.18)" size={260} blur={75} variant="b" delay={30}
          style={{ left: "50%", top: "55%", zIndex: 3 }} />

        <div className="campus-strip" aria-hidden="true">
          {["https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=420&q=70",
            "https://images.unsplash.com/photo-1582719471384-894fbb16e074?auto=format&fit=crop&w=420&q=70",
            "https://images.unsplash.com/photo-1585435557343-3b092031a831?auto=format&fit=crop&w=420&q=70",
            "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=420&q=70",
          ].map((src, i) => (
            <div key={i} className="campus-strip-panel"><img src={src} alt="" loading="lazy" /></div>
          ))}
        </div>

        <div className="wrap campus-showcase-inner">
          <Reveal>
            <span className="eyebrow" style={{ color: C.goldL, justifyContent: "center" }}>Campus life</span>
            <h2 style={{ color: C.ivory, textAlign: "center", fontSize: "clamp(2.4rem,5vw,3.8rem)", marginTop: 14 }}>
              We Innovate.<br />We Inspire. We Empower.
            </h2>
            <p style={{ color: "rgba(247,244,236,.72)", textAlign: "center", maxWidth: 500, margin: "18px auto 40px", fontSize: 17 }}>
              A full campus tour across all departments, research facilities, and student life — welcome to Amaltas University.
            </p>
            <div style={{ textAlign: "center" }}>
              <button
                className="play-btn"
                aria-label="Watch campus tour video"
                onClick={() => {
                  setTourNotice(true);
                  setTimeout(() => setTourNotice(false), 4000);
                }}
              >
                <Play size={28} fill="currentColor" />
              </button>
              <div style={{
                color: tourNotice ? C.goldL : "rgba(247,244,236,.5)",
                fontSize: 12.5, marginTop: 14, letterSpacing: ".12em", textTransform: "uppercase",
                transition: "color .2s",
              }}>
                {tourNotice ? "The virtual tour of the campus will be available shortly" : "Watch the campus tour"}
              </div>
            </div>
          </Reveal>
        </div>
      </section> */}

      {/* ════════════════════════════════════════
          LIFE AT AMALTAS  — campus-life image grid
      ════════════════════════════════════════ */}
      <LifeGrid />

      {/* ── MARQUEE ── */}
      <div style={{ padding: "70px 0 30px", overflow: "hidden" }}>
        <div className="wrap" style={{ textAlign: "center", marginBottom: 36 }}>
          <span className="eyebrow" style={{ justifyContent: "center" }}>Recognised across disciplines</span>
        </div>
        <div style={{ position: "relative", maskImage: "linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent)", WebkitMaskImage: "linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent)" }}>
          <div className="marquee marquee-logos">
            {[...ACCREDITATIONS, ...ACCREDITATIONS].map((a, i) => (
              <div className="mq-logo-card" key={i}>
                {a.logo
                  ? <img src={a.logo} alt={a.short} className="mq-logo-img" loading="lazy" decoding="async" />
                  : <div className="mq-seal" style={{ background: a.color }}>
                      <span className="mq-seal-abbr">{a.short}</span>
                    </div>
                }
                <div className="mq-logo-name">{a.name}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════
          OUR PURPOSE  — two-column split
      ════════════════════════════════════════ */}
      <section className="purpose-section">
        <Blob color="rgba(18,134,63,.11)" size={620} blur={120} variant="d" delay={2}
          style={{ left: "-14%", top: "0%", zIndex: 0 }} />
        <Blob color="rgba(246,224,5,.09)" size={500} blur={110} variant="b" delay={14}
          style={{ right: "-10%", bottom: "-5%", zIndex: 0 }} />

        <div className="purpose-split">
          <div className="purpose-split-left">
            <Reveal variant="left">
              <span className="eyebrow">Our purpose</span>
              <h2 style={{ fontSize: "clamp(2.2rem,5vw,3.4rem)", lineHeight: 1.1 }}>A university that began with a promise to a community.</h2>
              <p className="lead">
                Founded by the Amaltas Educational Welfare Society in 2016, we set out to bring
                world-class medical education to the heart of Madhya Pradesh — close to the
                families who need care, and the students who dream of giving it.
              </p>
              <p style={{ color: C.slate, marginTop: 16, fontSize: 16.5 }}>
                Today that promise lives across six institutions and a living superspeciality
                hospital, where the distance between learning and healing is measured in footsteps.
              </p>
              <Link to="/why" className="btn btn-em" style={{ marginTop: 28 }}>Why students choose us <ArrowRight size={18} /></Link>
            </Reveal>
          </div>

          <div className="purpose-split-right">
            <img src={IMGS.purposeMain} alt="Medical students in class at Amaltas" loading="lazy" />
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          WHY AMALTAS  — blobs drift behind cards
      ════════════════════════════════════════ */}
      <section className="sec" style={{ paddingTop: 30, position: "relative", overflow: "hidden" }}>
        {/* degree.JPG background */}
        <div style={{ position: "absolute", inset: 0, zIndex: 0 }}>
          <img
            src="/assets/images%20of%20university/campus%20life/degree.webp"
            alt=""
            aria-hidden="true"
            style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 30%", opacity: 0.28, filter: "grayscale(15%)" }}
            loading="lazy"
            decoding="async"
          />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #FBFAF3 0%, rgba(251,250,243,.6) 40%, rgba(251,250,243,.6) 60%, #FBFAF3 100%)" }} />
        </div>

        <Blob color="rgba(18,134,63,.13)" size={500} blur={115} variant="a" delay={10}
          style={{ right: "-8%", top: "5%" }} />
        <Blob color="rgba(246,224,5,.11)" size={420} blur={100} variant="d" delay={24}
          style={{ left: "-7%", bottom: "0%" }} />
        <Blob color="rgba(35,166,83,.09)" size={260} blur={85}  variant="c" delay={38}
          style={{ left: "40%", top: "55%" }} />

        <div className="wrap" style={{ position: "relative", zIndex: 1 }}>
          <Reveal>
            <div style={{ textAlign: "center" }}>
              <span className="eyebrow" style={{ justifyContent: "center" }}>The Amaltas difference</span>
              <h2 style={{ maxWidth: 720, margin: "12px auto 0" }}>Reasons students trust us with their most ambitious dreams.</h2>
            </div>
          </Reveal>
        </div>
        <div style={{ position: "relative", zIndex: 1, maxWidth: 1600, margin: "0 auto", padding: "0 28px" }}>
          <div className="why-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 22, marginTop: 56 }}>
            {WHY.map((w, i) => {
              const Icon = w.icon;
              return (
                <Reveal key={i} delay={`d${(i % 4) + 1}`} variant="zoom">
                  <div className="card-lift why-card">
                    {w.img
                      ? <img src={w.img} alt={w.t} className="why-card-img" loading="lazy" decoding="async" />
                      : <div className="why-card-gradient" />
                    }
                    <div style={{ padding: "26px 26px 28px" }}>
                      <h3 style={{ fontSize: 18, margin: "0 0 8px" }}>{w.t}</h3>
                      <p style={{ color: C.slate, fontSize: 14.5 }}>{w.d}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          SEVEN WORLDS — scroll chapters
      ════════════════════════════════════════ */}
      <SevenWorldsPanel />

      {/* ════════════════════════════════════════
          EVENTS  — expanding filmstrip panels
      ════════════════════════════════════════ */}
      <EventsSection />

      {/* ════════════════════════════════════════
          WORLD RECORD  — stacking scroll cards (Our milestones) — commented out
      ════════════════════════════════════════ */}
      {/* <WorldRecordStack /> */}

      {/* ════════════════════════════════════════
          OUTCOMES & CLINICAL NETWORK — commented out
      ════════════════════════════════════════ */}
      {/* <section className="sec outcomes-section" style={{ paddingTop: 30, position: "relative", overflow: "hidden" }}>
        <div className="wrap">
          <div className="outcomes-card">
            <Blob color="rgba(246,224,5,.16)" size={320} blur={90} variant="c" delay={4}
              style={{ right: "4%", top: "-25%", zIndex: 0 }} />
            <Blob color="rgba(35,166,83,.18)" size={260} blur={80} variant="a" delay={18}
              style={{ left: "2%", bottom: "-30%", zIndex: 0 }} />

            <Reveal>
              <div className="outcomes-head">
                <span className="eyebrow" style={{ color: C.goldL }}>Where learning leads</span>
                <h2 style={{ color: C.ivory, marginTop: 12, fontSize: "clamp(1.9rem,4vw,2.8rem)" }}>
                  A profession, not just a degree.
                </h2>
                <p style={{ color: "rgba(247,244,236,.72)", marginTop: 12, fontSize: 16.5, maxWidth: 560 }}>
                  Every Amaltas student trains inside a living healthcare system — wards, clinics,
                  labs and community outreach — so graduation is the beginning of a career, not the search for one.
                </p>
              </div>
            </Reveal>

            <Reveal delay="d1">
              <div className="outcomes-stats">
                {OUTCOMES.map((o, i) => (
                  <div className="outcomes-stat" key={i}>
                    <div className="outcomes-stat-v">{o.v}</div>
                    <div className="outcomes-stat-l">{o.l}</div>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal delay="d2">
              <div className="outcomes-partners">
                <div className="outcomes-partners-label">Train across the Amaltas care network</div>
                <div className="outcomes-partner-grid">
                  {PARTNERS.map((p, i) => (
                    <span className="outcomes-partner" key={i}><HeartPulse size={14} /> {p}</span>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section> */}

      {/* ════════════════════════════════════════
          LEADERSHIP  — dark photo section + blobs
      ════════════════════════════════════════ */}
      <section className="sec leadership-sec">
        <div className="leadership-bg-wrap" aria-hidden="true">
          <img src={IMGS.leaderBg} alt="" loading="lazy" />
          <div className="leadership-bg-overlay" />
          <svg className="leadership-grid-svg" preserveAspectRatio="none" viewBox="0 0 100 100">
            {Array.from({ length: 6 }).map((_, i) => (
              <line key={i} x1={i * 20} y1="0" x2={i * 20} y2="100" stroke="rgba(246,224,5,.06)" strokeWidth=".3" vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
        </div>

        <Blob color="rgba(18,134,63,.07)"  size={500} blur={110} variant="c" delay={6}
          style={{ right: "3%",  top: "8%",    zIndex: 0 }} />
        <Blob color="rgba(246,224,5,.08)"  size={400} blur={100} variant="a" delay={20}
          style={{ left: "5%",  bottom: "5%",  zIndex: 0 }} />

        <div className="wrap" style={{ position: "relative", zIndex: 1 }}>
          <Reveal>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 20 }}>
              <div>
                <span className="eyebrow">Governance</span>
                <h2 style={{ marginTop: 12 }}>Visionary Leadership</h2>
                <p style={{ color: C.slate, fontSize: 17, maxWidth: 500, marginTop: 12 }}>
                  The minds and hearts steering Amaltas toward its founding promise.
                </p>
              </div>
              <Link to="/leadership" className="btn btn-em" style={{ marginBottom: 10 }}>
                Meet all leaders <ArrowUpRight size={17} />
              </Link>
            </div>
          </Reveal>

          {/* Row 1: three leaders. Row 2: three leaders + the Controller of
              Examination, whose card links to that office's page. */}
          <div className="leader-photo-grid">
            {[...LEADERS.slice(0, 6), CONTROLLER_OF_EXAMINATION].map((l, i) => {
              const Card = l.path ? Link : "div";
              return (
              <div key={i} className={i < 3 ? "lpc-row1" : "lpc-row2"}>
              <Reveal delay={`d${(i % 6) + 1}`} variant="zoom">
                <Card
                  className="leader-photo-card"
                  {...(l.path && { to: l.path, style: { textDecoration: "none" } })}
                >
                  <div className="lpc-photo-area">
                    {l.photo
                      ? <img src={l.photo} alt={l.nm} loading="lazy" decoding="async" />
                      : <div className="lpc-photo-initials">{l.nm.split(" ").filter(Boolean).map((w) => w[0]).join("").slice(0, 2)}</div>}
                  </div>
                  <div className="lpc-info">
                    <div className="lpc-role">{l.role}</div>
                    <div className="lpc-name">{l.nm}</div>
                    <p className="lpc-bio">{l.bio}</p>
                  </div>
                </Card>
              </Reveal>
              </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          VOICES  — two-panel full-width layout
      ════════════════════════════════════════ */}
      <section style={{ background: "linear-gradient(150deg,#0d3520 0%,#1e6b40 45%,#0d3520 100%)", padding: "100px 0", position: "relative", overflow: "hidden" }}>
        {/* decorative blobs */}
        <Blob color="rgba(246,224,5,.07)"  size={460} blur={110} variant="d" delay={7}  style={{ left: "-6%",  top: "10%" }} />
        <Blob color="rgba(35,166,83,.12)"  size={340} blur={95}  variant="b" delay={22} style={{ right: "-4%", bottom: "5%" }} />
        {/* giant background quote mark */}
        <div style={{ position: "absolute", top: "-40px", left: "3%", fontFamily: "Fraunces,serif", fontSize: 320, color: C.gold, opacity: 0.04, lineHeight: 1, pointerEvents: "none", userSelect: "none" }}>"</div>

        <div className="wrap" style={{ position: "relative", zIndex: 1 }}>
          {/* section label */}
          <Reveal>
            <span className="eyebrow" style={{ color: C.goldL, marginBottom: 48, display: "block" }}>Voices of Amaltas</span>
          </Reveal>

          <div className="voices-split" style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 56, alignItems: "start" }}>

            {/* ── LEFT: featured quote ── */}
            <Reveal variant="left">
              <div style={{ position: "relative" }}>
                {/* decorative inline quote mark */}
                <Quote size={44} color={C.gold} style={{ opacity: 0.7, marginBottom: 28 }} />

                {/* quote text */}
                <p style={{ fontFamily: "Fraunces,serif", fontStyle: "italic", fontSize: "clamp(1.25rem,2.4vw,1.75rem)", lineHeight: 1.65, color: C.ivory, margin: "0 0 36px", minHeight: 140, transition: "opacity .35s" }}>
                  "{VOICES[voice].q}"
                </p>

                {/* author row */}
                <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 36 }}>
                  <div style={{ width: 110, height: 110, borderRadius: "50%", overflow: "hidden", flexShrink: 0, border: `3px solid ${C.gold}55`, boxShadow: `0 0 0 6px rgba(246,224,5,.1)` }}>
                    {VOICES[voice].photo
                      ? <img src={VOICES[voice].photo} alt={VOICES[voice].n} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} loading="lazy" decoding="async" />
                      : <div style={{ width: "100%", height: "100%", background: `linear-gradient(135deg,${C.navy},${C.emerald})`, display: "grid", placeItems: "center", color: C.goldL, fontFamily: "Fraunces,serif", fontSize: 36 }}>{VOICES[voice].n[0]}</div>}
                  </div>
                  <div>
                    <div style={{ color: C.ivory, fontWeight: 700, fontSize: 16 }}>{VOICES[voice].n}</div>
                    <div style={{ color: C.goldL, fontSize: 13, marginTop: 3, opacity: 0.85 }}>{VOICES[voice].r}</div>
                  </div>
                </div>

                {/* navigation */}
                <div style={{ display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
                  <div className="dotnav" style={{ gap: 10 }}>
                    {VOICES.map((_, i) => <button key={i} className={voice === i ? "on" : ""} onClick={() => setVoice(i)} style={{ background: voice === i ? C.gold : "rgba(255,255,255,.25)", borderColor: "transparent" }} />)}
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <button onClick={() => setVoice((voice - 1 + VOICES.length) % VOICES.length)} style={{ ...iconBtn, background: "rgba(255,255,255,.08)", border: "1px solid rgba(255,255,255,.15)", color: C.ivory }}><ChevronLeft size={18} /></button>
                    <button onClick={() => setVoice((voice + 1) % VOICES.length)} style={{ ...iconBtn, background: "rgba(255,255,255,.08)", border: "1px solid rgba(255,255,255,.15)", color: C.ivory }}><ChevronRight size={18} /></button>
                  </div>
                  <Link to="/voices" className="btn btn-gold" style={{ marginLeft: "auto" }}>All stories <ArrowRight size={16} /></Link>
                </div>
              </div>
            </Reveal>

            {/* ── RIGHT: all-voices navigator ── */}
            <Reveal variant="right">
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase", color: C.goldL, marginBottom: 16, opacity: 0.8 }}>All Voices</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {VOICES.map((v, i) => (
                  <button
                    key={i}
                    onClick={() => setVoice(i)}
                    style={{
                      background: voice === i ? "rgba(246,224,5,.10)" : "rgba(255,255,255,.04)",
                      border: `1px solid ${voice === i ? `${C.gold}55` : "rgba(255,255,255,.09)"}`,
                      borderRadius: 16,
                      padding: "14px 16px",
                      cursor: "pointer",
                      textAlign: "left",
                      transition: "all .25s",
                      outline: "none",
                    }}
                  >
                    <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 8 }}>
                      <div style={{ width: 38, height: 38, borderRadius: "50%", overflow: "hidden", flexShrink: 0, border: `2px solid ${voice === i ? `${C.gold}66` : "rgba(255,255,255,.15)"}` }}>
                        {v.photo
                          ? <img src={v.photo} alt={v.n} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} loading="lazy" decoding="async" />
                          : <div style={{ width: "100%", height: "100%", background: `linear-gradient(135deg,${C.navy},${C.emerald})`, display: "grid", placeItems: "center", color: C.goldL, fontFamily: "Fraunces,serif", fontSize: 14 }}>{v.n[0]}</div>}
                      </div>
                      <div>
                        <div style={{ color: voice === i ? C.ivory : "rgba(247,244,236,.75)", fontWeight: 700, fontSize: 13 }}>{v.n}</div>
                        <div style={{ color: voice === i ? C.goldL : "rgba(247,244,236,.4)", fontSize: 11.5, marginTop: 2 }}>{v.r}</div>
                      </div>
                    </div>
                    <p style={{ color: "rgba(247,244,236,.55)", fontSize: 12.5, lineHeight: 1.55, margin: 0, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                      {v.q}
                    </p>
                  </button>
                ))}
              </div>
            </Reveal>

          </div>
        </div>
      </section>

      {/* ── NEWS & PRESS ── */}
      <NewsSection />

      {/* ════════════════════════════════════════
          ASSURANCE — overcoming objections — commented out
      ════════════════════════════════════════ */}
      {/* <AssuranceSection /> */}

      {/* ── FAQ — clean, no blobs ── */}
      <section className="sec wrap">
        <Reveal>
          <div style={{ textAlign: "center" }}>
            <span className="eyebrow" style={{ justifyContent: "center" }}>Common questions</span>
            <h2 style={{ maxWidth: 560, margin: "12px auto 0" }}>Answers to what you want to know.</h2>
          </div>
        </Reveal>
        <div style={{ maxWidth: 780, margin: "54px auto 0" }}>
          {FAQS.map((faq, i) => (
            <Reveal key={i} delay={`d${(i % 3) + 1}`}>
              <FaqItem q={faq.q} a={faq.a} />
            </Reveal>
          ))}
        </div>
      </section>


    </>
  );
}
