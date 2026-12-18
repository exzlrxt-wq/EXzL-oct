"use client";

import styles from "./Consulting.module.css";

const experiences = [
  { role: "Founder", company: "EXZLR · Vadodara, India", date: "Present", desc: "Setting up digital reflections and modular automation systems on each client's own server." },
  { role: "Weekly Synopsis — Elixir", company: "Open-Book Run Cost", date: "Every Sunday", desc: "Audits real activity, approval patterns, and AI token spend so nothing is hidden." },
  { role: "Client-Owned Delivery", company: "One Server Per Client", date: "2–3 Weeks", desc: "Three meetings — kickoff, midway, delivery — after a written agreement and 50% advance." },
];

export default function ConsultingBackground() {
  return (
    <section className={styles.section} id="background">
      <div className={styles.row}>
        <div className={styles.rowLabel}>Background</div>
        <div>
          <div style={{ marginBottom: "64px" }}>
            {experiences.map((exp, i) => (
              <div key={i} className={styles.expItem}>
                <div>
                  <h3 className={styles.expRole}>{exp.role}</h3>
                  <p className={styles.expLine}>@ {exp.company}</p>
                  <p className={styles.expLine} style={{ marginTop: "8px" }}>{exp.desc}</p>
                </div>
                <div className={styles.expDate}>{exp.date}</div>
              </div>
            ))}
          </div>

          <div style={{ padding: "32px", border: "1px solid var(--border)", borderRadius: "4px", background: "var(--surface)" }}>
            <h3 className={styles.expRole} style={{ marginBottom: "16px", color: "var(--accent)" }}>What You Own</h3>
            <div className={styles.buildList} style={{ marginTop: 0, marginBottom: "24px" }}>
              <span className={styles.buildTag}>Your own server &amp; domain</span>
              <span className={styles.buildTag}>Your own API &amp; tool accounts</span>
              <span className={styles.buildTag}>Weekly Sunday Elixir synopsis</span>
              <span className={styles.buildTag}>Yes / No approval before anything runs</span>
            </div>
            <div className={styles.buildList} style={{ marginTop: 0 }}>
              <a href="/services" className={styles.buildTag} style={{ color: "var(--text)", textDecoration: "none" }}>Services &rarr;</a>
              <a href="/#contact" className={styles.buildTag} style={{ color: "var(--text)", textDecoration: "none" }}>Free audit &rarr;</a>
              <a href="mailto:admin@exzlr.com" className={styles.buildTag} style={{ color: "var(--text)", textDecoration: "none" }}>admin@exzlr.com &nearr;</a>
            </div>
          </div>
        </div>
      </div>
      <hr className={styles.divider} style={{ marginTop: "100px" }} />
    </section>
  );
}
