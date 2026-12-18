"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import styles from "./ProcessTimeline.module.css";

const STEPS = [
  { num: "01", label: "Free Audit",          desc: "We talk through your daily work, find the bottlenecks eating your time, and walk you through a Radar demo — completely free." },
  { num: "02", label: "Open Quote",          desc: "Open pricing, shown before you commit. Written service agreement first, followed by a 50% advance on the build fee." },
  { num: "03", label: "Your Own Server",     desc: "You buy the server, APIs, and tools directly in your own name — one server per client, with zero markup from us." },
  { num: "04", label: "2–3 Week Build",      desc: "Delivered across three meetings: kickoff, midway check-in with balance payment, and final delivery on your own server." },
  { num: "05", label: "Run & Monthly Skill", desc: "Nothing goes live without your yes or no. Every Sunday Elixir reports run cost, and every month we suggest one new automation." },
];

function Step({ step, index, total, scrollYProgress }) {
  const start   = 0.1 + (index / total) * 0.7;
  const end     = start + 0.12;
  const opacity = useTransform(scrollYProgress, [start, end], [0, 1]);
  const y       = useTransform(scrollYProgress, [start, end], [40, 0]);
  const lineScX = useTransform(scrollYProgress, [start, end], [0, 1]);

  return (
    <motion.div className={styles.step} style={{ opacity, y }}>
      <div className={styles.stepHead}>
        <span className={styles.stepNum}>{step.num}</span>
        <h3 className={styles.stepLabel}>{step.label}</h3>
      </div>
      <div className={styles.lineTrack}>
        <motion.div className={styles.lineFill} style={{ scaleX: lineScX, transformOrigin: "left" }} />
      </div>
      <p className={styles.stepDesc}>{step.desc}</p>
    </motion.div>
  );
}

export default function EngagementPipeline() {
  const ref = useRef(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "end 0.3"],
  });

  return (
    <section ref={ref} id="engagement-pipeline" className={styles.section} style={{ position: "relative" }}>
      <div className={`stencil ${styles.stencil}`}>PIPELINE</div>

      <motion.div
        className={styles.header}
        initial={{ y: 60, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      >
        <div>
          <span className="section-label">Engagement Pipeline</span>
          <h2 className={styles.title}>How it <em>actually</em> runs.</h2>
        </div>
      </motion.div>

      <div className={styles.grid}>
        {STEPS.map((s, i) => (
          <Step key={s.num} step={s} index={i} total={STEPS.length} scrollYProgress={scrollYProgress} />
        ))}
      </div>
    </section>
  );
}
