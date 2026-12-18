"use client";

import Image from "next/image";
import styles from "./Consulting.module.css";

export default function ConsultingHero() {
  return (
    <section className={styles.hero}>
      <Image src="/palm_nobg.webp" alt="" width={1024} height={1024} sizes="400px" style={{ opacity: 0.1, maxWidth: '400px', height: 'auto', position: 'absolute', top: 0, right: '-10vw', pointerEvents: 'none' }} className={styles.botPalm} loading="lazy" />
      <Image src="/vine_nobg.webp" alt="" width={1024} height={1024} sizes="600px" style={{ opacity: 0.08, maxWidth: '600px', height: 'auto', position: 'absolute', top: '40%', left: '-20vw', pointerEvents: 'none' }} className={styles.botVine} loading="lazy" />

      <div className={styles.heroEyebrow}>Ojas / EXZLR · Vadodara, India</div>
      <h1 className={styles.heroClaim}>
        A digital reflection of your business, running on <em>your own server.</em>
      </h1>
      <p className={styles.heroSub}>
        Reflection, Engines, and modular Automations.<br />
        <strong>Built in Vadodara by Ojas</strong> &mdash; nothing goes live without your yes or no.
      </p>
      
      <p className={styles.heroMusic}>
        One server per client. You buy the server, APIs, and tools in your own name.<br />
        Open pricing, shown before you commit.
      </p>

      <div className={styles.ctaRow}>
        <a href="/#contact" className={styles.btnPrimary}>Start with a free audit &rarr;</a>
        <a href="/#contact" className={styles.btnGhost}>Reach out directly</a>
      </div>
    </section>
  );
}
