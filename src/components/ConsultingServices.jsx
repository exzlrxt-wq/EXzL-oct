"use client";

import Image from "next/image";
import styles from "./Consulting.module.css";

const services = [
  { name: "Free Business Audit", time: "Before you commit", desc: "We talk through your daily work, pinpoint the routine bottleneck costing you time, and show you the Radar demo with open pricing before anything is agreed." },
  { name: "Core Reflection & Server Setup", time: "2–3 weeks · 3 meetings", desc: "One server per client, bought in your name. Delivered across kickoff, midway, and delivery meetings after a written agreement and 50% advance." },
  { name: "Engine Modules", time: "Added one at a time", desc: "Social Media, Lead & Client Relations, Sales & CRM, Support Desk, Finance & Ops, and HR & Admin. Unbuilt modules stay clearly labelled planned on your Radar." },
  { name: "Monthly Automation & Changes", time: "Monthly cadence", desc: "Every month the system suggests one new automation. Say yes, and we quote, build, and plug it in. Small changes are handled openly on an hourly basis." },
];

const automations = [
  {
    tier: "Reflection & Daily Flow",
    items: [
      "Daily 3–4 question check-in (planned)",
      "Three yes/no draft options per task",
      "Business rules & decision memory",
      "Enquiry capture & intake logging",
      "Payment reminder drafts for approval",
      "Weekly Sunday Elixir synopsis"
    ]
  },
  {
    tier: "Core Engines",
    items: [
      "Social Media · brand-voice post drafts",
      "Lead & Client Relations · follow-up queues",
      "Sales & CRM · quote to invoice tracking",
      "Support Desk · first-reply drafts",
      "Finance & Ops · overdue payment alerts",
      "HR & Admin · onboarding checklists",
      "Radar state view (idle, running, approval)",
      "Unbuilt modules marked planned"
    ]
  },
  {
    tier: "Modular Skills (Planned)",
    items: [
      "News & trade digest summaries",
      "Photo & file intake to draft options",
      "Multi-language draft preparation",
      "Weekly activity & approval breakdown",
      "Error alerts & pause switch on Radar",
      "One new monthly automation slot"
    ]
  }
];

export default function ConsultingServices() {
  return (
    <section className={styles.section} id="services" style={{ paddingTop: "80px" }}>
      {/* Background Leaves */}
      <Image src="/palm_nobg.webp" alt="" width={1024} height={1024} sizes="400px" className={styles.botPalm} style={{ opacity: 0.05, height: 'auto' }} loading="lazy" />

      <div className={styles.row}>
        <div className={styles.rowLabel}>Services</div>
        <div>
          <div className={styles.auditHook}>
            <div className={styles.auditText}>
              <strong>How every engagement works.</strong><br/>
              We start with a free business audit and a Radar demo. You see open pricing before you commit.
            </div>
          </div>

          <div className={styles.tierStack} style={{ marginTop: "40px" }}>
            <div className={styles.tier}>
              <div>
                <h3 className={styles.tierName}>Free Business Audit</h3>
                <p className={styles.tierDesc}>We talk through your daily work, identify the routine bottleneck to tackle first, and walk you through the Radar with sample data. Free, with zero obligation.</p>
              </div>
              <div>
                <div className={styles.tierTime}>Free</div>
              </div>
            </div>
            <div className={styles.tier}>
              <div>
                <h3 className={styles.tierName}>Your Server &amp; APIs</h3>
                <p className={styles.tierDesc}>You buy the server, APIs, and tools directly in your own name — one server per client. Zero markup, no lock-in, and open-book run costs tracked weekly in Elixir.</p>
              </div>
              <div>
                <div className={styles.tierTime}>In your name</div>
              </div>
            </div>
            <div className={styles.tier}>
              <div>
                <h3 className={styles.tierName}>Build &amp; Delivery</h3>
                <p className={styles.tierDesc}>Written agreement, then a 50% advance on the build fee. Delivered over three meetings (kickoff, midway with balance payment, delivery) in 2–3 weeks.</p>
              </div>
            </div>
          </div>

          <hr className={styles.divider} style={{ marginTop: "48px", marginBottom: "32px" }} />
          <div className={styles.rowLabel} style={{ marginBottom: "24px", fontSize: "11px" }}>How It Fits Together</div>
          <div className={styles.tierStack}>
            {services.map((s, i) => (
              <div key={i} className={styles.tier}>
                <div>
                  <h3 className={styles.tierName}>{s.name}</h3>
                  <p className={styles.tierDesc}>{s.desc}</p>
                </div>
                <div>
                  <div className={styles.tierTime}>{s.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <hr className={styles.divider} style={{ marginTop: "100px" }} />

      <div className={styles.row}>
        <div className={styles.rowLabel}>Automation Menu</div>
        <div>
          <p style={{ color: "var(--text-2)", marginBottom: "40px", fontSize: "15px" }}>
            Modular skills inside your Engines, added one at a time. Any module not yet built for your server is labelled planned on your Radar.
          </p>
          <div className={styles.autoMenu} style={{ marginTop: 0 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "40px" }}>
              {automations.map((a, i) => (
                <div key={i} className={styles.autoTier}>
                  <div className={styles.autoLabel}>{a.tier}</div>
                  <div className={styles.autoList}>
                    {a.items.map((item, j) => (
                      <div key={j} className={styles.autoItem}>{item}</div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginTop: "80px" }}>
            <a href="/#contact" className={styles.btnPrimary}>Book a Call</a>
          </div>
        </div>
      </div>
    </section>
  );
}
