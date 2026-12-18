"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, useSpring, useReducedMotion } from "framer-motion";
import SmartVideo from "./SmartVideo";
import styles from "./ConsultingProjects.module.css";

// Parallax wrapper for vertical scroll (disabled on mobile <=768px and reduced motion to prevent card overlap)
function ParallaxCard({ children, speed = 50, className = "", disableParallax = false, reduced = false }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });

  // As user scrolls, the card drifts directly on Lenis's smooth scroll with a light suspension spring
  const rawY = useTransform(scrollYProgress, [0, 1], [speed, -speed]);
  const driftY = useSpring(rawY, { stiffness: 160, damping: 26, mass: 0.45 });

  return (
    <motion.div ref={ref} style={disableParallax ? undefined : { y: driftY }} className={className}>
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.75, ease: "easeOut" }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

export default function ConsultingProjects() {
  const reduced = useReducedMotion();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const disableParallax = Boolean(reduced || isMobile);
  return (
    <section id="projects" className={styles.section}>
      <div className={styles.container}>
        <div className={styles.row}>
          <div className={styles.rowLabel}>
            Proof of<br />
            <em>Work.</em>
          </div>

          <div className={styles.content}>
            {/* FLAGSHIP */}
            <ParallaxCard speed={50} disableParallax={disableParallax} reduced={Boolean(reduced)}>
              <div className={styles.flagship}>
                <div className={styles.flagshipTop} />
                <div className={styles.flagshipBody}>
                  <div className={styles.flagshipSub}>EXZLR Radar — Reflection, Engines, and modular Automations</div>
                  <div className={styles.flagshipDesc}>
                    A visual Radar interface where an owner sees their business modules in one place — Reflection, Social Media, Leads, Sales, Support, Finance, and HR — running on their own server.
                  </div>
                  <div className={styles.flagshipTech}>
                    Next.js · Fastify · Postgres · n8n · Radar Graph UI
                  </div>
                  <div className={styles.flagshipInsight}>
                    One codebase adapts to each client through configuration alone — modules rename and relabel themselves on the Radar as your system grows, with anything unbuilt marked planned.
                  </div>
                  <div className={styles.mediaWrap}>
                    <SmartVideo src="/videos/radar-hero-desktop.mp4" poster="/videos/radar-hero-desktop.webp" className={styles.vid} />
                  </div>
                </div>
              </div>
            </ParallaxCard>

            {/* VIDEO PROJECTS — full cards */}
            <div className={styles.proofPair}>
              <ParallaxCard speed={80} disableParallax={disableParallax} reduced={Boolean(reduced)}>
                <div className={styles.proofCard}>
                  <div className={styles.proofCardCat}>Reflection Layer</div>
                  <div className={styles.proofCardDesc}>
                    Remembers your business rules and past yes or no decisions, asks three or four daily questions, and prepares three clear options for your approval.
                  </div>
                  <div className={styles.mediaWrap}>
                    <SmartVideo src="/system/02-reflection.mp4" poster="/system/02-reflection.jpg" className={styles.vid} />
                  </div>
                </div>
              </ParallaxCard>
              <ParallaxCard speed={120} disableParallax={disableParallax} reduced={Boolean(reduced)}>
                <div className={styles.proofCard}>
                  <div className={styles.proofCardCat}>Radar Interface</div>
                  <div className={styles.proofCardDesc}>
                    Graph view showing module states — idle, running, awaiting approval, success, or failed — with unbuilt modules clearly marked planned.
                  </div>
                  <div className={styles.mediaWrap}>
                    <SmartVideo src="/system/01-radar.mp4" poster="/system/01-radar.jpg" className={styles.vid} />
                  </div>
                </div>
              </ParallaxCard>
            </div>

            <div className={styles.proofPair}>
              <ParallaxCard speed={80} disableParallax={disableParallax} reduced={Boolean(reduced)}>
                <div className={styles.proofCard}>
                  <div className={styles.proofCardCat}>Lead &amp; Sales Workflows (Planned)</div>
                  <div className={styles.proofCardDesc}>
                    Captures enquiries and prepares follow-up drafts for owner approval, keeping quotes and stages organized in one place on your server.
                  </div>
                  <div className={styles.mediaWrap}>
                    <SmartVideo src="/system/05-node.mp4" poster="/system/05-node.jpg" className={styles.vid} />
                  </div>
                </div>
              </ParallaxCard>
              <ParallaxCard speed={120} disableParallax={disableParallax} reduced={Boolean(reduced)}>
                <div className={styles.proofCard}>
                  <div className={styles.proofCardCat}>Content &amp; News Pipelines (Planned)</div>
                  <div className={styles.proofCardDesc}>
                    Pulls updates, drafts posts aligned with your brand rules, and queues them for your yes or no before anything is published.
                  </div>
                  <div className={styles.mediaWrap}>
                    <SmartVideo src="/system/03-memory.mp4" poster="/system/03-memory.jpg" className={styles.vid} />
                  </div>
                </div>
              </ParallaxCard>
            </div>

            <div className={styles.proofPair}>
              <ParallaxCard speed={80} disableParallax={disableParallax} reduced={Boolean(reduced)}>
                <div className={styles.proofCard}>
                  <div className={styles.proofCardCat}>Elixir Weekly Synopsis</div>
                  <div className={styles.proofCardDesc}>
                    Sunday report showing real engine activity, approval patterns, and open-book server and AI run cost so nothing is hidden.
                  </div>
                  <div className={styles.mediaWrap}>
                    <SmartVideo src="/system/04-elixir.mp4" poster="/system/04-elixir.jpg" className={styles.vid} />
                  </div>
                </div>
              </ParallaxCard>
            </div>

            {/* RECTANGULAR APPS GRID */}
            <ParallaxCard speed={40} disableParallax={disableParallax} reduced={Boolean(reduced)}>
              <div className={styles.nameTileGrid}>
                {[
                  { cat: '01 · Reflection',      desc: 'Remembers rules and past decisions; prepares three options for your yes or no.' },
                  { cat: '02 · Engines',         desc: 'Social, Leads, Sales, Support, Finance, and HR — enabled module by module.' },
                  { cat: '03 · Automations',     desc: 'Modular skills you can add or remove anytime, with one new suggestion monthly.' },
                  { cat: 'Approval Gate',        desc: 'Nothing goes live without your approval. Pause or review any module on the Radar.' },
                  { cat: 'Elixir Cost View',     desc: 'Open-book tracking of server, API, and AI token spend every Sunday.' },
                ].map((p) => (
                  <div key={p.cat} className={styles.nameTile}>
                    <div className={styles.nameTileCat}>{p.cat}</div>
                    <div className={styles.nameTileDesc}>{p.desc}</div>
                  </div>
                ))}
              </div>
            </ParallaxCard>

            {/* OTHER BUILDS */}
            <ParallaxCard speed={50} disableParallax={disableParallax} reduced={Boolean(reduced)}>
              <div className={styles.otherBuildsTitle}>Included Setup</div>
              <div className={styles.buildList}>
                <span className={styles.buildTag}>Own-Server Setup</span>
                <span className={styles.buildTag}>n8n Workflows</span>
                <span className={styles.buildTag}>Radar Configuration</span>
                <span className={styles.buildTag}>Sunday Elixir Report</span>
                <span className={styles.buildTag}>Yes / No Approval Queue</span>
              </div>
              <div className={styles.buildNote}>
                + one new modular automation suggested every month.
              </div>
            </ParallaxCard>

          </div>
        </div>
      </div>
    </section>
  );
}
