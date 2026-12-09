import React from "react";
import { Mail, GraduationCap, Briefcase } from "lucide-react";
import { Reveal } from "../components/Primitives.jsx";
import { C } from "../theme.js";
import SEO from "../components/SEO.jsx";

// Unlisted faculty profile — reachable only by direct link. Not linked from
// the menu, footer or sitemap, and marked noindex so search engines skip it.
const PROFILE = {
  name: "Dr. Puneet Maheshwari",
  qualification: "MBBS, MS (Orthopaedics)",
  photo: "/assets/images%20of%20university/profiles/dr-puneet-maheshwari.webp",
  email: "drpuneetmaheshwari@amaltasuniversity.in",
  roles: [
    { title: "Professor", dept: "Department of Orthopaedics", org: "Amaltas Institute of Medical Sciences" },
    { title: "Deputy Director", dept: "Research and Development Cell", org: "Amaltas University, Dewas" },
  ],
};

export default function ProfilePuneetMaheshwari() {
  const p = PROFILE;
  return (
    <>
      <SEO title={p.name} description={`${p.name} — ${p.roles[0].title}, ${p.roles[0].dept}, Amaltas University.`} path="/profile/dr-puneet-maheshwari" noindex />

      <section style={{ background: C.navy, padding: "120px 0 70px" }}>
        <div className="wrap" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 48, alignItems: "center" }}>
          <Reveal>
            <div style={{ maxWidth: 380, margin: "0 auto", borderRadius: 24, overflow: "hidden", background: "#fff", boxShadow: "0 30px 60px -30px rgba(0,0,0,.6)" }}>
              <img src={p.photo} alt={p.name} style={{ width: "100%", display: "block", aspectRatio: "3 / 4", objectFit: "cover", objectPosition: "top" }} />
            </div>
          </Reveal>

          <Reveal delay="d1">
            <span className="eyebrow" style={{ color: C.goldL }}>Faculty Profile</span>
            <h1 style={{ color: C.ivory, marginTop: 12, fontSize: "clamp(32px,5vw,50px)" }}>{p.name}</h1>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 14, color: "rgba(247,245,236,.8)", fontSize: 16 }}>
              <GraduationCap size={18} color={C.goldL} /> {p.qualification}
            </div>

            <div style={{ display: "grid", gap: 14, marginTop: 30 }}>
              {p.roles.map((r) => (
                <div key={r.title} style={{ background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.12)", borderRadius: 16, padding: "18px 22px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, color: C.goldL, fontWeight: 700, fontSize: 17 }}>
                    <Briefcase size={17} /> {r.title}
                  </div>
                  <div style={{ color: C.ivory, marginTop: 6, fontSize: 15 }}>{r.dept}</div>
                  <div style={{ color: "rgba(247,245,236,.65)", fontSize: 14, marginTop: 2 }}>{r.org}</div>
                </div>
              ))}
            </div>

            <a href={`mailto:${p.email}`} className="btn btn-em" style={{ marginTop: 28, display: "inline-flex", alignItems: "center", gap: 8, wordBreak: "break-all" }}>
              <Mail size={16} /> {p.email}
            </a>
          </Reveal>
        </div>
      </section>
    </>
  );
}
