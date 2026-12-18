"use client";

import { useRef, useState, useEffect } from "react";
import Image from "next/image";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValueEvent,
  useReducedMotion,
} from "framer-motion";
import styles from "./StatementSection.module.css";
import { STATEMENT } from "@/content/site";

const SLAT_COUNT = 10;

// ── Animated N — triggers only after text settles ──
function AnimatedN({ active }) {
  return (
    <motion.span
      style={{ display: "inline-block", originX: 0.5, originY: 1, willChange: "transform", position: "relative" }}
      animate={active ? {
        x: ["0em","0em","-1.25em","-1.25em","-1.25em","-0.6em","0em","0em"],
        y: ["0em","0em","0em","0em","0em","-1.4em","0.05em","0em"],
        rotate: [0,0,0,0,0,180,360,360],
        scaleY: [1,1,1,1,0.8,1.1,0.7,1],
      } : { x: "0em", y: "0em", rotate: 0, scaleY: 1 }}
      transition={active ? {
        duration: 4,
        times: [0,0.1,0.3,0.55,0.65,0.75,0.85,1],
        ease: ["linear","easeInOut","linear","easeOut","easeOut","easeIn","easeOut"],
        repeat: Infinity, repeatDelay: 2,
      } : { duration: 0 }}
    >N</motion.span>
  );
}

/**
 * IRIS BLIND REVEAL — B + C combined.
 *
 * Uses scaleY 1→0 (NOT rotateX) so perspective context inside
 * sticky/overflow:hidden is irrelevant. Each slat shrinks upward.
 *
 * Center slats (idx 4-5) open first  →  iris / radial feel (C)
 * All slats scale away               →  venetian blind feel (B)
 *
 * All slats clear by scrollYProgress ≈ 0.16, then text flies in.
 */
function Slat({ index, total, scrollYProgress }) {
  const dist   = Math.abs(index - (total - 1) / 2) / ((total - 1) / 2);
  const startP = 0.01 + dist * 0.06;
  const endP   = startP + 0.09;
  const scaleY = useTransform(scrollYProgress, [startP, endP], [1, 0]);
  // Once fully collapsed, set visibility:hidden so sub-pixel rounding
  // doesn't leave 1px horizontal strip artifacts
  const visibility = useTransform(scaleY, (v) => (v <= 0.01 ? "hidden" : "visible"));

  return (
    <motion.div
      className={styles.slat}
      style={{ scaleY, originY: 0, visibility }}
    />
  );
}

const DASHBOARD_URL = "/coming-soon";

export default function StatementSection() {
  const ref     = useRef(null);
  const reduced = useReducedMotion();
  const [nActive, setNActive] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Disable ±1100px x-fly-in on mobile — it overflows the collapsed sticky container
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= 600);
    check();
    window.addEventListener("resize", check, { passive: true });
    return () => window.removeEventListener("resize", check);
  }, []);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.6", "end start"],  /* start tracking while section still entering — iris opens sooner */
  });

  // N animation triggers only while text is settled and section is still active
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const active = p >= 0.38 && p <= 0.92;
    if (active !== nActive) setNActive(active);
  });

  // ── "Signal." from LEFT (light air-suspension spring — Lenis already smooths scroll) ──
  const rawSigX = useTransform(scrollYProgress, [0.06, 0.22], [-1100, 0]);
  const rawSigR = useTransform(scrollYProgress, [0.06, 0.22], [-5, 0]);
  const sigXspg = useSpring(rawSigX, { stiffness: 150, damping: 26, mass: 0.5 });

  // ── "No Noise." from RIGHT ──
  const rawNnX = useTransform(scrollYProgress, [0.06, 0.22], [1100, 0]);
  const rawNnR = useTransform(scrollYProgress, [0.06, 0.22], [5, 0]);
  const nnXspg = useSpring(rawNnX, { stiffness: 140, damping: 26, mass: 0.5 });

  // ── Parallax drift once settled ──
  const sigParY = useTransform(scrollYProgress, [0.24, 0.65], [0, -24]);
  const nnParY  = useTransform(scrollYProgress, [0.24, 0.65], [0,  24]);

  // ── Scan line ──
  const lineScaleX = useTransform(scrollYProgress, [0.20, 0.32], [0, 1]);

  // ── Tagline ──
  const tagOp = useTransform(scrollYProgress, [0.26, 0.36], [0, 1]);
  const tagY  = useTransform(scrollYProgress, [0.26, 0.36], [30, 0]);

  // ── Stats + CTA ──
  const statOp = useTransform(scrollYProgress, [0.34, 0.46], [0, 1]);
  const statY  = useTransform(scrollYProgress, [0.34, 0.46], [22, 0]);

  // ── Botanical parallax ──
  const monParY  = useTransform(scrollYProgress, [0, 1], [20, -40]);
  const fernParY = useTransform(scrollYProgress, [0, 1], [-40, 100]);
  const markR    = useTransform(scrollYProgress, [0, 1], [0, 45]);
  const markOp   = useTransform(scrollYProgress, [0.10, 0.24], [0, 0.055]);

  // ── Content lift + light suspension handoff to next section ──
  const rawContentY = useTransform(scrollYProgress, [0.72, 1.0], [0, -120]);
  const contentY = useSpring(rawContentY, { stiffness: 170, damping: 28, mass: 0.45 });

  // ── Forest PNG — direct transform, no spring (Lenis smooths it already) ──
  const forestBottomOp = useTransform(scrollYProgress, [0.35, 0.55], [0, 0.14]);


  return (
    <section ref={ref} id="statement" className={styles.section}>
      <div className={styles.stickyWrap}>
        <div className={styles.sticky}>

          {/* ── Ambient signal mark (stationary bottom-fade mask around rotating wheel) ── */}
          <div className={styles.mark} aria-hidden="true">
            <motion.div style={reduced ? {} : { opacity: isMobile ? 0.065 : markOp, rotate: markR }}>
              <Image src="/signal_mark_nobg.webp" alt="" width={1024} height={1024} sizes="(max-width: 600px) 65vw, 52vw" style={{ width: "100%", height: "auto", display: "block" }} loading="lazy" />
            </motion.div>
          </div>

          {/* ── Monstera: bottom-left (extends over next section with progressive fade) ── */}
          <motion.div className={styles.monstera} style={reduced || isMobile ? { y: 0 } : { y: monParY }} aria-hidden="true">
            <Image src="/monstera_nobg.webp" alt="" width={1024} height={819} sizes="(max-width: 600px) 52vw, 38vw" style={{ width: "100%", height: "auto", display: "block" }} loading="lazy" />
          </motion.div>

          {/* ── Fern: top-right ── */}
          <motion.div className={styles.fern} style={reduced ? {} : { y: fernParY }} aria-hidden="true">
            <Image src="/fern_nobg.webp" alt="" width={1024} height={1024} sizes="28vw" style={{ width: "100%", height: "auto", display: "block" }} loading="lazy" />
          </motion.div>

          {/* Main content — scroll-driven y lift only, no conflicting whileInView */}
          <motion.div className={styles.inner} style={reduced || isMobile ? { y: 0 } : { y: contentY }}>

            <div className={styles.collision}>
              <motion.span className={styles.signal}
                style={reduced || isMobile ? { x: 0, rotate: 0, y: 0 } : { x: sigXspg, rotate: rawSigR, y: sigParY }}>
                Signal.
              </motion.span>
              <motion.span className={styles.noNoise}
                style={reduced || isMobile ? { x: 0, rotate: 0, y: 0 } : { x: nnXspg, rotate: rawNnR, y: nnParY }}>
                {isMobile ? (
                  "No Noise."
                ) : (
                  <>
                    <span style={{ opacity: 0 }}>N</span>o{" "}
                    <AnimatedN active={nActive} />
                    <motion.span style={{ display: "inline-block", transformOrigin: "left center", willChange: "transform" }}
                      animate={nActive ? { scaleX: [1, 1.055, 1] } : { scaleX: 1 }}
                      transition={nActive ? { duration: 4, ease: "easeInOut", repeat: Infinity } : { duration: 0.3 }}>
                      oise.
                    </motion.span>
                  </>
                )}
              </motion.span>
            </div>

            {/* Scan line */}
            <div className={styles.lineWrap}>
              <motion.div className={styles.scanLine}
                style={reduced || isMobile ? { scaleX: 1 } : { scaleX: lineScaleX }} />
            </div>

            <motion.p className={styles.tagline}
              style={reduced || isMobile ? { opacity: 1, y: 0 } : { opacity: tagOp, y: tagY }}>
              {STATEMENT.tagline}
              <br />
              {STATEMENT.sub}
            </motion.p>

            <motion.div className={styles.statsRow}
              style={reduced || isMobile ? { opacity: 1, y: 0 } : { opacity: statOp, y: statY }}>
              <div className={styles.stats}>
                <div className={styles.stat}>
                  <span className={styles.statN}>{STATEMENT.stats[0].value}</span>
                  <span className={styles.statL}>{STATEMENT.stats[0].label}</span>
                </div>
                <div className={styles.statDiv} />
                <div className={styles.stat}>
                  <span className={styles.statN}>{STATEMENT.stats[1].value}</span>
                  <span className={styles.statL}>{STATEMENT.stats[1].label}</span>
                </div>
                <div className={styles.statDiv} />
                <div className={styles.stat}>
                  <span className={styles.statN}>{STATEMENT.stats[2].value}</span>
                  <span className={styles.statL}>{STATEMENT.stats[2].label}</span>
                </div>
              </div>
              <a href={"#contact"} className={`${styles.cta} sp-cta`}>
                Get In Touch →
              </a>
            </motion.div>
          </motion.div>


          {/* Book-match PNG — inside sticky, spring-faded opacity so it never pops */}
          <motion.div
            className={styles.forestBottom}
            style={reduced || isMobile ? { opacity: 0.14, position: "absolute" } : { opacity: forestBottomOp, position: "absolute" }}
          >
            <Image
              src="/forest-top.webp"
              alt=""
              aria-hidden="true"
              fill
              sizes="100vw"
              style={{ objectFit: "cover", objectPosition: "center top" }}
              loading="lazy"
            />
          </motion.div>

        </div>
      </div>
    </section>
  );
}
