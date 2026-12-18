"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import RevealClip from "./RevealClip";
import BFloatStr from "./BFloatStr";
import { ENGINES, SITE } from "@/content/site";
import styles from "./Workspace3.module.css";

const ICONS = [
  (
    <svg className={styles.cardIcon} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" strokeDasharray="3 3" />
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
    </svg>
  ),
  (
    <svg className={styles.cardIcon} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="6" height="6" rx="1" />
      <rect x="15" y="3" width="6" height="6" rx="1" />
      <rect x="9" y="15" width="6" height="6" rx="1" />
      <path d="M9 6h6M12 6v9" />
    </svg>
  ),
  (
    <svg className={styles.cardIcon} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="16" rx="1" />
      <path d="M7 8h10M7 12h10M7 16h6" />
    </svg>
  ),
  (
    <svg className={styles.cardIcon} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
      <line x1="2" y1="20" x2="22" y2="20" />
    </svg>
  ),
  (
    <svg className={styles.cardIcon} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="16 18 22 12 16 6" />
      <polyline points="8 6 2 12 8 18" />
      <line x1="12" y1="4" x2="12" y2="20" />
    </svg>
  ),
  (
    <svg className={styles.cardIcon} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="6" r="3" />
      <path d="M6 18a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4" />
      <line x1="6" y1="18" x2="18" y2="18" />
    </svg>
  ),
];

const ROLES = ENGINES.items.map((item, i) => ({
  tag: `[ENG.${String(i + 1).padStart(2, "0")}]`,
  title: item.name,
  desc: item.line,
  icon: ICONS[i % ICONS.length],
}));

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      delay: 0.08 * i,
      ease: [0.16, 1, 0.3, 1],
    },
  }),
};

const DASHBOARD_URL = "/coming-soon";

export default function Workspace3() {
  const sectionRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  /* Subtle parallax nudge on the stencil */
  const stencilY = useTransform(scrollYProgress, [0, 1], [60, -60]);

  return (
    <section ref={sectionRef} id="workspace3" className={styles.section}>

      {/* Background stencil */}
      <motion.div className={`stencil ${styles.stencil}`} style={{ y: stencilY }} aria-hidden="true">
        {ENGINES.label.toUpperCase()}
      </motion.div>

      {/* Header */}
      <motion.div
        className={styles.header}
        initial={{ y: 50, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      >
        <RevealClip>
          <h2 className={styles.heading}>
            <BFloatStr text={ENGINES.label} /><br />
            <em><BFloatStr text={ENGINES.title} /></em>
          </h2>
        </RevealClip>
        <p className={styles.body}>
          {ENGINES.note}
        </p>
      </motion.div>

      {/* Role Grid */}
      <div className={styles.grid}>
        {ROLES.map((role, i) => (
          <motion.div
            key={role.title}
            className={styles.card}
            custom={i}
            variants={cardVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.05 }}
          >
            <div className={styles.cardHeader}>
              <span className={styles.cardTag}>{role.tag}</span>
              {role.icon}
            </div>
            <h3 className={styles.cardTitle}>{role.title}</h3>
            <p className={styles.cardDesc}>{role.desc}</p>
          </motion.div>
        ))}
      </div>

      {/* CTA */}
      <div className={styles.cta}>
        <a href={"/#contact"} className={`${styles.ctaBtn} mag-btn`}>Get In Touch ✦</a>
        <span className={styles.footnote}>{SITE.city}</span>
      </div>
    </section>
  );
}
