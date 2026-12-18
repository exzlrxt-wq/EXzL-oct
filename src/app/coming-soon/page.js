"use client";
import { useRef, useEffect } from "react";
import { motion, useInView } from "framer-motion";
import Link from "next/link";

/* ── animation helpers ─────────────────────────────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  show:   { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
};
const stagger = { show: { transition: { staggerChildren: 0.09 } } };
const fadeIn  = {
  hidden: { opacity: 0 },
  show:   { opacity: 1, transition: { duration: 0.6 } },
};

function Reveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.div
      ref={ref}
      className={className}
      variants={fadeUp}
      initial="hidden"
      animate={inView ? "show" : "hidden"}
      transition={{ delay }}
    >
      {children}
    </motion.div>
  );
}

/* ── data ──────────────────────────────────────────────────── */
const workspaces = [
  {
    num: "01",
    name: "Reflection",
    tag: "Layer 01",
    desc: "The brain over everything. It remembers your business rules and past yes or no decisions, asks three or four questions about your day, and puts three options in front of you.",
    detail: "Inputs via text, photos, and files (voice planned) — nothing goes live without your yes or no.",
  },
  {
    num: "02",
    name: "Engines",
    tag: "Layer 02",
    desc: "The systems doing the work: Social Media, Lead & Client Relations, Sales & CRM, Support Desk, Finance & Ops, and HR & Admin — mapped to your Radar.",
    detail: "Modules are switched on one at a time. Anything not yet live is clearly labelled planned.",
  },
  {
    num: "03",
    name: "Automations",
    tag: "Layer 03",
    desc: "Small modular skills inside every engine, added or removed anytime. Every month the system suggests one new automation tailored to your workflow.",
    detail: "Say yes, and we quote, build, and plug it in. Changes are open and straightforward.",
  },
];

const modules = [
  { id: "01", name: "Reflection",       desc: "Asks 3–4 daily questions, remembers rules and past approvals, suggests 3 options.", ws: "Core" },
  { id: "02", name: "Social Media",     desc: "Drafts posts in your brand voice for owner review before publishing.",               ws: "Planned" },
  { id: "03", name: "Lead & Clients",   desc: "Captures enquiries and prepares follow-up drafts for your yes or no.",               ws: "Planned" },
  { id: "04", name: "Sales & CRM",      desc: "Tracks quotes, pipelines, and invoices in one place on your server.",               ws: "Planned" },
  { id: "05", name: "Support Desk",     desc: "Prepares first replies for client channels, gated by your approval.",                ws: "Planned" },
  { id: "06", name: "Finance & Ops",    desc: "Payment reminder drafts and weekly operational summaries.",                         ws: "Planned" },
  { id: "07", name: "HR & Admin",       desc: "Onboarding checklists and routine internal paperwork.",                             ws: "Planned" },
  { id: "08", name: "Decision Memory",  desc: "Logs every yes, no, and edit so future drafts match how you decide.",               ws: "Core" },
  { id: "09", name: "Elixir Synopsis",  desc: "Sunday report of real activity, approvals, and open-book AI & server cost.",        ws: "Core" },
  { id: "10", name: "Safety Switch",    desc: "Tracks module states on the Radar and pauses workflows on error.",                  ws: "Core" },
];

const agentTiers = [
  { tier: "Daily Check-in",   desc: "Reflection asks 3–4 questions and suggests 3 concrete options.",         eg: "Text, photos, and files today; voice planned" },
  { tier: "Owner Approval",   desc: "Every draft waits in your queue until you choose yes, no, or edit.",     eg: "Nothing posts, sends, or runs unapproved" },
  { tier: "Sunday Elixir",    desc: "Weekly synopsis of real counts, run cost, and one new skill idea.",      eg: "Open-book fuel gauge for your system" },
];

const layers = [
  { n: "1", name: "Radar UI",            note: "Graph view of your business modules and live states" },
  { n: "2", name: "Reflection Layer",    note: "Daily questions, three options, brand rule context" },
  { n: "3", name: "Decision Memory",     note: "Stores past yes/no approvals and preferences" },
  { n: "4", name: "Approval Gate",       note: "Human yes/no checkpoint before any external action" },
  { n: "5", name: "Workflow Engine",     note: "Modular n8n automations inside your Engines" },
  { n: "6", name: "Elixir Cost Log",     note: "Tracks AI token spend and server run costs weekly" },
  { n: "7", name: "Client Server",       note: "One server per client, bought in your own name" },
];

/* ── page ──────────────────────────────────────────────────── */
export default function ComingSoon() {
  // Restore normal system cursor on this page — disable the custom cursor
  useEffect(() => {
    const dot  = document.getElementById("cdot");
    const ring = document.getElementById("cring");
    document.body.style.cursor = "default";
    if (dot)  dot.style.display  = "none";
    if (ring) ring.style.display = "none";
    return () => {
      document.body.style.cursor = "none";
      if (dot)  dot.style.display  = "";
      if (ring) ring.style.display = "";
    };
  }, []);

  return (
    <>
      {/* ── 1. HERO — video fullscreen ── */}
      <section className="cs-hero">
        <video
          className="cs-video"
          src="/node-graph-preview.mp4"
          poster="/node-graph-preview.webp"
          preload="metadata"
          autoPlay loop muted playsInline
        />
        <div className="cs-vignette" />

        <div className="cs-hero-content">
          <motion.span
            className="cs-tag"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            EXZLR Radar — Preview
          </motion.span>

          <motion.h1
            className="cs-h1"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            Business,<br />unmanned.
          </motion.h1>

          <motion.p
            className="cs-hero-sub"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9, duration: 0.7 }}
          >
            A digital reflection of your business, with a system of automations running under it.<br />
            24/7, on your own server.
          </motion.p>

          <motion.div
            className="cs-hero-ctas"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, duration: 0.6 }}
          >
            <a href="/#contact" className="cs-btn-primary">Book a Free Audit →</a>
            <a href="#workspaces" className="cs-btn-ghost">See how it works ↓</a>
          </motion.div>
        </div>

        <motion.div
          className="cs-scroll-hint"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.6 }}
        >
          scroll
        </motion.div>
      </section>

      {/* ── 2. WHAT IS IT ── */}
      <section className="cs-section cs-what">
        <Reveal>
          <span className="cs-section-tag">What is EXZLR?</span>
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="cs-h2">
            One Radar.<br />Your own server.
          </h2>
        </Reveal>
        <Reveal delay={0.2}>
          <p className="cs-body-lg">
            EXZLR sets up a digital reflection of your business with a system of automations under it.
            You buy the server, APIs, and tools directly in your own name — and nothing goes live without your yes or no.
          </p>
        </Reveal>

        <motion.div
          className="cs-stat-row"
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
        >
          {[
            { n: "03",  l: "System Layers" },
            { n: "01",  l: "Server per Client" },
            { n: "2–3", l: "Weeks · 3 Meetings" },
            { n: "01",  l: "Monthly New Skill" },
          ].map(s => (
            <motion.div key={s.l} className="cs-stat" variants={fadeUp}>
              <span className="cs-stat-n">{s.n}</span>
              <span className="cs-stat-l">{s.l}</span>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ── 3. THREE WORKSPACES ── */}
      <section className="cs-section" id="workspaces">
        <Reveal><span className="cs-section-tag">System Over System</span></Reveal>
        <Reveal delay={0.1}>
          <h2 className="cs-h2">Three layers, one engine.</h2>
        </Reveal>
        <Reveal delay={0.15}>
          <p className="cs-body">
            Reflection remembers and asks. Engines organize the work.<br />
            Automations are modular skills you add or remove anytime.
          </p>
        </Reveal>

        <div className="cs-ws-grid">
          {workspaces.map((w, i) => (
            <Reveal key={w.num} delay={i * 0.12}>
              <div className="cs-ws-card">
                <div className="cs-ws-header">
                  <span className="cs-ws-num">{w.num}</span>
                  <span className="cs-ws-tag">{w.tag}</span>
                </div>
                <h3 className="cs-ws-name">{w.name}</h3>
                <p className="cs-ws-desc">{w.desc}</p>
                <p className="cs-ws-detail">{w.detail}</p>
                <div className="cs-ws-bar" />
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ── 4. 10 MODULES ── */}
      <section className="cs-section cs-modules-section" id="modules">
        <Reveal><span className="cs-section-tag">Radar Modules</span></Reveal>
        <Reveal delay={0.1}>
          <h2 className="cs-h2">Every node is a business module.</h2>
        </Reveal>
        <Reveal delay={0.15}>
          <p className="cs-body">
            Modules go live one at a time on your server. Anything not yet built or connected is labelled planned on your Radar.
          </p>
        </Reveal>

        <motion.div
          className="cs-module-grid"
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
        >
          {modules.map((m) => (
            <motion.div key={m.id} className="cs-module-card" variants={fadeUp}>
              <div className="cs-module-top">
                <span className="cs-module-id">{m.id}</span>
                <span className="cs-module-ws">{m.ws}</span>
              </div>
              <h4 className="cs-module-name">{m.name}</h4>
              <p className="cs-module-desc">{m.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ── 5. AI AGENTS ── */}
      <section className="cs-section cs-agents-section" id="agents">
        <Reveal><span className="cs-section-tag">The Approval Loop</span></Reveal>
        <Reveal delay={0.1}>
          <h2 className="cs-h2">
            Prepared by AI.<br />Approved by you.
          </h2>
        </Reveal>
        <Reveal delay={0.15}>
          <p className="cs-body">
            Every workflow runs through a strict approval gate. Reflection prepares drafts from your rules, waits for your yes or no,
            and reports everything in your Sunday Elixir synopsis.
          </p>
        </Reveal>

        <div className="cs-agent-anatomy">
          <Reveal delay={0.1}>
            <h3 className="cs-sub-h">How a task moves</h3>
          </Reveal>
          <motion.div
            className="cs-agent-steps"
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
          >
            {[
              { n: "①", l: "Input",          d: "You share notes, photos, or files — or a module triggers on schedule" },
              { n: "②", l: "Memory Read",    d: "Reflection checks your business rules and past yes/no choices" },
              { n: "③", l: "Three Options",  d: "Prepares drafts and puts three clear options in front of you" },
              { n: "④", l: "Owner Yes / No", d: "Nothing posts or sends until you choose yes, edit, or park it" },
              { n: "⑤", l: "Run & Elixir",   d: "Approved skill runs and logs activity and cost to Sunday synopsis" },
            ].map((s) => (
              <motion.div key={s.n} className="cs-agent-step" variants={fadeUp}>
                <span className="cs-step-n">{s.n}</span>
                <div>
                  <span className="cs-step-l">{s.l}</span>
                  <span className="cs-step-d">{s.d}</span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>

        <div className="cs-agent-tiers">
          <Reveal delay={0.1}>
            <h3 className="cs-sub-h">The weekly rhythm</h3>
          </Reveal>
          <motion.div
            className="cs-tier-grid"
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
          >
            {agentTiers.map((t, i) => (
              <motion.div key={t.tier} className="cs-tier-card" variants={fadeUp}>
                <span className="cs-tier-n">Step {i + 1}</span>
                <h4 className="cs-tier-name">{t.tier}</h4>
                <p className="cs-tier-desc">{t.desc}</p>
                <p className="cs-tier-eg">{t.eg}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── 6. ARCHITECTURE ── */}
      <section className="cs-section cs-arch-section" id="architecture">
        <Reveal><span className="cs-section-tag">Client-Owned Stack</span></Reveal>
        <Reveal delay={0.1}>
          <h2 className="cs-h2">7 parts. On your server.</h2>
        </Reveal>
        <Reveal delay={0.15}>
          <p className="cs-body">Built with Next.js, Fastify, Postgres, and n8n on infrastructure you own in your name. One server per client, open-book run cost.</p>
        </Reveal>

        <motion.div
          className="cs-layers"
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
        >
          {layers.map((l) => (
            <motion.div key={l.n} className="cs-layer" variants={fadeIn}>
              <span className="cs-layer-n">L{l.n}</span>
              <span className="cs-layer-name">{l.name}</span>
              <span className="cs-layer-note">{l.note}</span>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ── 7. PRICING ── */}
      <section className="cs-section" id="pricing">
        <Reveal><span className="cs-section-tag">Commercial Model</span></Reveal>
        <Reveal delay={0.1}>
          <h2 className="cs-h2">Open pricing. No lock-in.</h2>
        </Reveal>

        <motion.div
          className="cs-pricing-grid"
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
        >
          {[
            { name: "Audit & Demo",     ws: "Step 01 · Free",        for: "Before you commit",             items: ["Free business audit", "Live Radar walkthrough", "Identify first bottleneck", "Open pricing quote upfront"], cta: "Book free audit" },
            { name: "Build & Delivery", ws: "Step 02 · 2–3 Weeks",   for: "Written agreement + 50% advance", items: ["Client buys server & APIs directly", "Kickoff, midway & delivery meetings", "Reflection + initial Engines", "Balance paid at delivery"], cta: "Start a project", featured: true },
            { name: "Growth & Elixir",  ws: "Step 03 · Monthly",     for: "Ongoing ownership",             items: ["Weekly Sunday Elixir synopsis", "Open-book AI & server run cost", "1 new automation suggested monthly", "Optional hourly changes, quoted first"], cta: "Talk to us" },
          ].map((p) => (
            <motion.div
              key={p.name}
              className={`cs-pricing-card ${p.featured ? "cs-pricing-featured" : ""}`}
              variants={fadeUp}
            >
              {p.featured && <span className="cs-pricing-badge">Core Build</span>}
              <span className="cs-pricing-tier">{p.name}</span>
              <span className="cs-pricing-ws">{p.ws}</span>
              <p className="cs-pricing-for">{p.for}</p>
              <ul className="cs-pricing-list">
                {p.items.map(it => <li key={it}>{it}</li>)}
              </ul>
              <a href="/#contact" className={p.featured ? "cs-btn-primary" : "cs-btn-ghost"}>{p.cta} →</a>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ── 8. FINAL CTA ── */}
      <section className="cs-section cs-cta-section">
        <Reveal>
          <h2 className="cs-h2-lg">
            Business, unmanned.<br />
            <em style={{ color: "#6cd186" }}>Nothing goes live without you.</em>
          </h2>
        </Reveal>
        <Reveal delay={0.15}>
          <p className="cs-body">
            Book a free business audit in Vadodara or online. See the Radar demo and open pricing before you commit.
          </p>
        </Reveal>
        <Reveal delay={0.25}>
          <div className="cs-cta-actions">
            <a href="/#contact" className="cs-btn-primary cs-btn-lg">Book Free Audit →</a>
            <Link href="/" className="cs-btn-ghost">← Back to exzlr.com</Link>
          </div>
        </Reveal>
      </section>

      {/* ── STYLES ── */}
      <style>{`
        .cs-hero {
          position: relative;
          width: 100%;
          height: 100vh;
          min-height: 640px;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          background: #030405;
        }
        .cs-video {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          opacity: 0.58;
          z-index: 0;
          pointer-events: none;
          cursor: none;
        }
        .cs-vignette {
          position: absolute;
          inset: 0;
          z-index: 1;
          background:
            radial-gradient(ellipse 80% 70% at 50% 50%, rgba(3,4,5,0.35) 0%, rgba(3,4,5,0.82) 100%),
            linear-gradient(to bottom, rgba(3,4,5,0.7) 0%, rgba(3,4,5,0) 25%, rgba(3,4,5,0) 70%, rgba(3,4,5,0.9) 100%);
        }
        .cs-hero-content {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 24px;
          padding: 0 24px;
          max-width: 760px;
        }
        .cs-tag {
          font-family: var(--font-mono), 'JetBrains Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: #6cd186;
          border: 1px solid rgba(108,209,134,0.3);
          padding: 5px 14px;
          border-radius: 2px;
        }
        .cs-h1 {
          font-family: var(--font-cormorant), 'Cormorant Garamond', Georgia, serif;
          font-size: clamp(52px, 9vw, 100px);
          font-weight: 600;
          font-style: italic;
          line-height: 1.0;
          color: #e8e3d8;
          letter-spacing: -0.025em;
        }
        .cs-hero-sub {
          font-size: clamp(14px, 1.8vw, 17px);
          color: rgba(232,227,216,0.55);
          line-height: 1.7;
          max-width: 500px;
        }
        .cs-hero-ctas {
          display: flex;
          gap: 16px;
          flex-wrap: wrap;
          justify-content: center;
          margin-top: 8px;
        }
        .cs-btn-primary {
          display: inline-block;
          padding: 14px 32px;
          background: #6cd186;
          color: #030405;
          font-family: var(--font-mono), 'JetBrains Mono', monospace;
          font-size: 12px;
          font-weight: 500;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          text-decoration: none;
          border-radius: 2px;
          border: 1px solid #6cd186;
          transition: background 0.2s, color 0.2s, transform 0.2s;
        }
        .cs-btn-primary:hover { background: #86e09e; transform: translateY(-2px); }
        .cs-btn-ghost {
          display: inline-block;
          padding: 14px 32px;
          background: transparent;
          color: rgba(232,227,216,0.6);
          font-family: var(--font-mono), 'JetBrains Mono', monospace;
          font-size: 12px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          text-decoration: none;
          border-radius: 2px;
          border: 1px solid rgba(232,227,216,0.15);
          transition: color 0.2s, border-color 0.2s, transform 0.2s;
        }
        .cs-btn-ghost:hover { color: #e8e3d8; border-color: rgba(232,227,216,0.35); transform: translateY(-2px); }
        .cs-btn-lg { padding: 17px 40px; font-size: 13px; }
        .cs-scroll-hint {
          position: absolute;
          bottom: 32px;
          left: 50%;
          transform: translateX(-50%);
          z-index: 2;
          font-family: var(--font-mono), 'JetBrains Mono', monospace;
          font-size: 9px;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: rgba(232,227,216,0.25);
          animation: cs-bounce 2s ease-in-out infinite;
        }
        @keyframes cs-bounce {
          0%,100% { transform: translateX(-50%) translateY(0); }
          50%      { transform: translateX(-50%) translateY(6px); }
        }

        /* ── SECTIONS ── */
        .cs-section {
          background: #030405;
          padding: clamp(80px, 10vw, 140px) clamp(24px, 8vw, 120px);
          border-top: 1px solid rgba(232,227,216,0.06);
        }
        .cs-what {
          background: #07090c;
        }
        .cs-section-tag {
          display: inline-block;
          font-family: var(--font-mono), 'JetBrains Mono', monospace;
          font-size: 9px;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: #6cd186;
          margin-bottom: 20px;
        }
        .cs-h2 {
          font-family: var(--font-cormorant), 'Cormorant Garamond', Georgia, serif;
          font-size: clamp(38px, 5.5vw, 72px);
          font-weight: 600;
          font-style: italic;
          line-height: 1.08;
          color: #e8e3d8;
          letter-spacing: -0.02em;
          margin-bottom: 20px;
          max-width: 700px;
        }
        .cs-h2-lg {
          font-family: var(--font-cormorant), 'Cormorant Garamond', Georgia, serif;
          font-size: clamp(44px, 7vw, 88px);
          font-weight: 600;
          font-style: italic;
          line-height: 1.05;
          color: #e8e3d8;
          letter-spacing: -0.02em;
          margin-bottom: 24px;
        }
        .cs-sub-h {
          font-family: var(--font-mono), 'JetBrains Mono', monospace;
          font-size: 11px;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: rgba(232,227,216,0.4);
          margin-bottom: 24px;
          margin-top: 56px;
        }
        .cs-body-lg {
          font-size: clamp(16px, 2vw, 19px);
          color: rgba(232,227,216,0.55);
          line-height: 1.75;
          max-width: 620px;
          margin-bottom: 56px;
        }
        .cs-body {
          font-size: clamp(14px, 1.6vw, 16px);
          color: rgba(232,227,216,0.5);
          line-height: 1.75;
          max-width: 560px;
          margin-bottom: 48px;
        }

        /* STATS */
        .cs-stat-row {
          display: flex;
          gap: 48px;
          flex-wrap: wrap;
          margin-top: 8px;
        }
        .cs-stat { display: flex; flex-direction: column; gap: 4px; }
        .cs-stat-n {
          font-family: var(--font-cormorant), 'Cormorant Garamond', Georgia, serif;
          font-size: clamp(36px, 4vw, 52px);
          font-weight: 600;
          color: #6cd186;
          line-height: 1;
        }
        .cs-stat-l {
          font-family: var(--font-mono), 'JetBrains Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: rgba(232,227,216,0.35);
        }

        /* WORKSPACES */
        .cs-ws-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 2px;
          margin-top: 40px;
        }
        .cs-ws-card {
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(232,227,216,0.07);
          padding: 36px 32px;
          position: relative;
          overflow: hidden;
          transition: border-color 0.3s, background 0.3s;
        }
        .cs-ws-card:hover {
          border-color: rgba(108,209,134,0.2);
          background: rgba(108,209,134,0.03);
        }
        .cs-ws-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }
        .cs-ws-num {
          font-family: var(--font-mono), 'JetBrains Mono', monospace;
          font-size: 11px;
          color: #6cd186;
          letter-spacing: 0.1em;
        }
        .cs-ws-tag {
          font-family: var(--font-mono), 'JetBrains Mono', monospace;
          font-size: 9px;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          color: rgba(232,227,216,0.25);
          border: 1px solid rgba(232,227,216,0.1);
          padding: 3px 8px;
          border-radius: 1px;
        }
        .cs-ws-name {
          font-family: var(--font-cormorant), 'Cormorant Garamond', Georgia, serif;
          font-size: 28px;
          font-weight: 600;
          font-style: italic;
          color: #e8e3d8;
          margin-bottom: 14px;
        }
        .cs-ws-desc {
          font-size: 14px;
          color: rgba(232,227,216,0.55);
          line-height: 1.7;
          margin-bottom: 14px;
        }
        .cs-ws-detail {
          font-family: var(--font-mono), 'JetBrains Mono', monospace;
          font-size: 11px;
          color: rgba(108,209,134,0.6);
          line-height: 1.6;
        }
        .cs-ws-bar {
          position: absolute;
          bottom: 0; left: 0;
          width: 0; height: 2px;
          background: #6cd186;
          transition: width 0.4s ease;
        }
        .cs-ws-card:hover .cs-ws-bar { width: 100%; }

        /* MODULES */
        .cs-modules-section { background: #07090c; }
        .cs-module-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
          gap: 1px;
          margin-top: 40px;
          border: 1px solid rgba(232,227,216,0.06);
        }
        .cs-module-card {
          background: #030405;
          padding: 28px 24px;
          border-right: 1px solid rgba(232,227,216,0.06);
          border-bottom: 1px solid rgba(232,227,216,0.06);
          transition: background 0.2s;
        }
        .cs-module-card:hover { background: rgba(108,209,134,0.03); }
        .cs-module-top {
          display: flex;
          justify-content: space-between;
          margin-bottom: 12px;
        }
        .cs-module-id {
          font-family: var(--font-mono), 'JetBrains Mono', monospace;
          font-size: 10px;
          color: #6cd186;
          letter-spacing: 0.1em;
        }
        .cs-module-ws {
          font-family: var(--font-mono), 'JetBrains Mono', monospace;
          font-size: 9px;
          color: rgba(232,227,216,0.2);
          letter-spacing: 0.08em;
        }
        .cs-module-name {
          font-family: var(--font-cormorant), 'Cormorant Garamond', Georgia, serif;
          font-size: 22px;
          font-weight: 600;
          font-style: italic;
          color: #e8e3d8;
          margin-bottom: 10px;
        }
        .cs-module-desc {
          font-size: 12px;
          color: rgba(232,227,216,0.42);
          line-height: 1.65;
        }

        /* AGENTS */
        .cs-agents-section { background: #030405; }
        .cs-agent-anatomy { margin-top: 48px; }
        .cs-agent-steps {
          display: flex;
          flex-direction: column;
          gap: 0;
          max-width: 640px;
        }
        .cs-agent-step {
          display: flex;
          align-items: flex-start;
          gap: 20px;
          padding: 18px 0;
          border-bottom: 1px solid rgba(232,227,216,0.07);
        }
        .cs-step-n {
          font-family: var(--font-mono), 'JetBrains Mono', monospace;
          font-size: 16px;
          color: #6cd186;
          min-width: 28px;
          margin-top: 1px;
        }
        .cs-step-l {
          display: block;
          font-family: var(--font-mono), 'JetBrains Mono', monospace;
          font-size: 11px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #e8e3d8;
          margin-bottom: 4px;
        }
        .cs-step-d {
          display: block;
          font-size: 13px;
          color: rgba(232,227,216,0.45);
          line-height: 1.5;
        }
        .cs-agent-tiers { margin-top: 56px; }
        .cs-tier-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 2px;
          margin-top: 24px;
        }
        .cs-tier-card {
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(232,227,216,0.07);
          padding: 28px 24px;
          transition: border-color 0.3s;
        }
        .cs-tier-card:hover { border-color: rgba(108,209,134,0.2); }
        .cs-tier-n {
          font-family: var(--font-mono), 'JetBrains Mono', monospace;
          font-size: 9px;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          color: #6cd186;
          display: block;
          margin-bottom: 10px;
        }
        .cs-tier-name {
          font-family: var(--font-cormorant), 'Cormorant Garamond', Georgia, serif;
          font-size: 24px;
          font-weight: 600;
          font-style: italic;
          color: #e8e3d8;
          margin-bottom: 10px;
        }
        .cs-tier-desc {
          font-size: 13px;
          color: rgba(232,227,216,0.5);
          line-height: 1.65;
          margin-bottom: 12px;
        }
        .cs-tier-eg {
          font-family: var(--font-mono), 'JetBrains Mono', monospace;
          font-size: 10px;
          color: rgba(108,209,134,0.55);
          line-height: 1.5;
        }

        /* ARCHITECTURE */
        .cs-arch-section { background: #07090c; }
        .cs-layers {
          display: flex;
          flex-direction: column;
          gap: 1px;
          margin-top: 40px;
          max-width: 800px;
        }
        .cs-layer {
          display: grid;
          grid-template-columns: 40px 200px 1fr;
          align-items: center;
          gap: 24px;
          padding: 18px 20px;
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(232,227,216,0.06);
          transition: background 0.2s, border-color 0.2s;
        }
        .cs-layer:hover {
          background: rgba(108,209,134,0.03);
          border-color: rgba(108,209,134,0.15);
        }
        .cs-layer-n {
          font-family: var(--font-mono), 'JetBrains Mono', monospace;
          font-size: 11px;
          color: #6cd186;
          letter-spacing: 0.08em;
        }
        .cs-layer-name {
          font-family: var(--font-mono), 'JetBrains Mono', monospace;
          font-size: 12px;
          color: #e8e3d8;
          letter-spacing: 0.04em;
        }
        .cs-layer-note {
          font-size: 13px;
          color: rgba(232,227,216,0.35);
        }

        /* PRICING */
        .cs-pricing-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 2px;
          margin-top: 40px;
        }
        .cs-pricing-card {
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(232,227,216,0.07);
          padding: 36px 28px;
          display: flex;
          flex-direction: column;
          gap: 14px;
          position: relative;
          transition: border-color 0.3s;
        }
        .cs-pricing-card:hover { border-color: rgba(232,227,216,0.15); }
        .cs-pricing-featured {
          border-color: rgba(108,209,134,0.3) !important;
          background: rgba(108,209,134,0.04);
        }
        .cs-pricing-badge {
          position: absolute;
          top: -1px; right: 20px;
          font-family: var(--font-mono), 'JetBrains Mono', monospace;
          font-size: 8px;
          letter-spacing: 0.16em;
          text-transform: uppercase;
          background: #6cd186;
          color: #030405;
          padding: 4px 10px;
          border-radius: 0 0 3px 3px;
        }
        .cs-pricing-tier {
          font-family: var(--font-cormorant), 'Cormorant Garamond', Georgia, serif;
          font-size: 28px;
          font-weight: 600;
          font-style: italic;
          color: #e8e3d8;
        }
        .cs-pricing-ws {
          font-family: var(--font-mono), 'JetBrains Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.12em;
          color: #6cd186;
          text-transform: uppercase;
        }
        .cs-pricing-for {
          font-size: 12px;
          color: rgba(232,227,216,0.38);
        }
        .cs-pricing-list {
          list-style: none;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 9px;
          margin: 8px 0;
          flex: 1;
        }
        .cs-pricing-list li {
          font-size: 13px;
          color: rgba(232,227,216,0.55);
          padding-left: 16px;
          position: relative;
        }
        .cs-pricing-list li::before {
          content: '→';
          position: absolute;
          left: 0;
          color: #6cd186;
          font-size: 10px;
        }

        /* FINAL CTA */
        .cs-cta-section {
          text-align: center;
          background: #07090c;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .cs-cta-actions {
          display: flex;
          gap: 16px;
          flex-wrap: wrap;
          justify-content: center;
          margin-top: 8px;
        }

        @media (max-width: 600px) {
          .cs-layer { grid-template-columns: 32px 1fr; }
          .cs-layer-note { display: none; }
          .cs-stat-row { gap: 28px; }
        }
      `}</style>
    </>
  );
}
