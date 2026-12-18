"use client";

import styles from "./Consulting.module.css";

const CAL_URL = process.env.NEXT_PUBLIC_CAL_URL || "https://cal.com/exzlr.corp/30min";

export default function ConsultingClosing() {
  return (
    <section className={styles.closing}>
      <h2 className={styles.closingLine}>
        A digital reflection of your business.<br />
        <span style={{ color: "var(--accent)", fontStyle: "italic" }}>With automations you approve.</span>
      </h2>
      <p className={styles.closingSub}>
        Start with a free business audit. See the Radar demo and open pricing before you commit.
      </p>
      <div className={styles.ctaRow} style={{ justifyContent: "center", gap: "16px", flexWrap: "wrap" }}>
        <a href="/#contact" className={styles.btnPrimary}>Start with a free audit &rarr;</a>
        <a href="/#contact" className={styles.btnGhost}>Book a Call &rarr;</a>
        <a href="/services" className={styles.btnGhost}>Explore services &rarr;</a>
      </div>
    </section>
  );
}

