import React, { useState, useEffect, useCallback } from "react";
import { X } from "lucide-react";

/* Full-screen announcement poster shown every time the homepage loads
   (fresh visit or refresh). To change the poster, swap the files below;
   to retire it, remove <HomePosterPopup /> from pages/Home.jsx.

   While it is open, window.__homePosterOpen is true and the Priya assistant
   holds its auto-open until the "home-poster-closed" event fires, so the
   two never pop up on top of each other. */
const POSTER_WEBP = "/assets/popup/courses-offered-2026.webp";
const POSTER_JPG = "/assets/popup/courses-offered-2026.jpg";
const SHOW_DELAY = 600; // ms — let the hero paint first

export default function HomePosterPopup() {
  const [open, setOpen] = useState(false);

  const close = useCallback(() => {
    setOpen(false);
    window.__homePosterOpen = false;
    window.dispatchEvent(new Event("home-poster-closed"));
  }, []);

  useEffect(() => {
    window.__homePosterOpen = true; // claim the slot before the assistant's timer runs
    const t = setTimeout(() => setOpen(true), SHOW_DELAY);
    return () => {
      clearTimeout(t);
      if (window.__homePosterOpen) {
        window.__homePosterOpen = false;
        window.dispatchEvent(new Event("home-poster-closed"));
      }
    };
  }, []);

  // body-scroll lock + Escape to close while open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  if (!open) return null;

  return (
    <div className="home-poster" role="dialog" aria-modal="true" aria-label="Courses offered — admissions open" onClick={close}>
      <div className="home-poster-frame" onClick={(e) => e.stopPropagation()}>
        <button className="home-poster-close" onClick={close} aria-label="Close" autoFocus>
          <X size={20} />
        </button>
        <picture>
          <source srcSet={POSTER_WEBP} type="image/webp" />
          <img
            className="home-poster-img"
            src={POSTER_JPG}
            width="1200"
            height="1695"
            alt="Amaltas University — Courses offered, admissions open: BBA, MBA, B.Com, M.Com, B.Des, M.Des, B.Lib, M.Lib, BSW, MSW, B.Sc & M.Sc Agriculture, B.Sc & M.Sc (Chemistry, Physics, Mathematics, Animation Science, Computer Science, Biotechnology, Microbiology), B.A. & M.A. Home Sciences. Call 99775-44111."
            decoding="async"
          />
        </picture>
      </div>
    </div>
  );
}
