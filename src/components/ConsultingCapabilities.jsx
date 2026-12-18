"use client";

import styles from "./Consulting.module.css";

const STEPS = [
  { label: "Reflection (the brain)", desc: "Talks with you through text, photos, and files (voice is planned). It remembers your business rules and past yes/no decisions, asks 3–4 questions about your day, and suggests three options.", proof: "Nothing goes live without your yes or no approval." },
  { label: "Your own server setup", desc: "You buy the server, APIs, and tools directly in your own name — one server per client. We set up the workflow engine, database, and Radar interface on your infrastructure.", proof: "You own the server, the accounts, and all of your business data." },
  { label: "Social Media Engine", desc: "Prepares content ideas and social post drafts matching your brand rules, queued for review on the Radar. Publishing connectors are added only when built and approved.", proof: "Planned module — drafts wait for your approval before publishing." },
  { label: "Leads, Client Relations & Sales", desc: "Captures enquiries, organizes follow-up queues, and tracks quotes and CRM stages in one place so routine outreach is ready for a quick yes or no.", proof: "Planned module — labelled planned on the Radar until connected." },
  { label: "Free business audit", desc: "Every engagement starts with a free audit of your daily workflow. We look at what eats your time, walk through a Radar demo, and share open pricing before you commit.", proof: "Free standalone conversation — open pricing, nothing hidden." },
  { label: "Support, Finance, Ops & HR", desc: "First-reply support drafts, payment reminders, weekly summaries, and onboarding checklists built as modular skills inside your Engines.", proof: "Planned modules — switched on one at a time as needed." },
  { label: "Monthly skills & Elixir synopsis", desc: "Every Sunday, Elixir reports what ran and your open-book AI and server run cost. Every month, the system suggests one new automation — say yes, and we build and plug it in.", proof: "The system is the car; Elixir is the fuel." },
];

export default function ConsultingCapabilities() {
  return (
    <section className={styles.section} id="capabilities">
      <div className={styles.row}>
        <div className={styles.rowLeftFixed}>
          <div className={styles.rowLabel}>What I do for you</div>
          <div className={styles.pillsContainer}>
            <span className={styles.pill}>Reflection Layer</span>
            <span className={styles.pill}>Radar Interface</span>
            <span className={styles.pill}>Own Server</span>
            <span className={styles.pill}>Social Media</span>
            <span className={styles.pill}>Leads &amp; Clients</span>
            <span className={styles.pill}>Sales &amp; CRM</span>
            <span className={styles.pill}>Support Desk</span>
            <span className={styles.pill}>Finance &amp; Ops</span>
            <span className={styles.pill}>HR &amp; Admin</span>
            <span className={styles.pill}>Modular Automations</span>
            <span className={styles.pill}>Free Business Audit</span>
            <span className={styles.pill}>Weekly Elixir Synopsis</span>
            <span className={styles.pill}>Yes / No Approvals</span>
          </div>
        </div>
        <div>
          {STEPS.map((s, i) => (
            <div key={i} className={styles.capItem}>
              <h3 className={styles.capTitle}>{s.label}</h3>
              <p className={styles.capBody}>{s.desc}</p>
              <p className={styles.capProof}>{s.proof}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
