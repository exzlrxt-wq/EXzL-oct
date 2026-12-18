"use client";

/**
 * Radar Scroll Cinema — Zero-Lag Hardware-Composited Optical Video Choreography.
 * - Zero `filter: blur()` on video layers, zero `mix-blend-mode`, zero `backdrop-filter` over live video.
 * - Direct Lenis-synced scroll progress (no double-spring rubber-banding).
 * - Resets `clip-path` to `none` outside transition windows so browsers promote the active
 *   `<video>` directly to a zero-copy hardware video overlay plane.
 * - Decodes only the active video (plus incoming neighbor strictly during transition bands).
 */

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { RADAR_CINEMA } from "@/content/site";
import styles from "./RadarScrollCinema.module.css";

const CHAPTER_STOP_FRACTIONS = [0.1, 0.38, 0.64, 0.9];

function resolveChapterIndex(v) {
  if (v < 0.25) return 0;
  if (v < 0.51) return 1;
  if (v < 0.75) return 2;
  return 3;
}

function resolvePlayMask(v) {
  // Bitmask of which of the 4 videos should actively play right now (1 at rest, 2 only mid-transition)
  let mask = 0;
  if (v < 0.31) mask |= 1 << 0;
  if (v >= 0.19 && v < 0.57) mask |= 1 << 1;
  if (v >= 0.46 && v < 0.81) mask |= 1 << 2;
  if (v >= 0.7) mask |= 1 << 3;
  return mask || 1;
}

function CinemaVideo({ src, poster, alt, className, inView, shouldPlay, priority = false }) {
  const videoRef = useRef(null);
  const prevSrcRef = useRef(src);
  const activePlayRef = useRef({ inView, shouldPlay });

  useEffect(() => {
    activePlayRef.current = { inView, shouldPlay };
    const vid = videoRef.current;
    if (!vid) return;
    if (inView && shouldPlay) {
      if (vid.paused) vid.play().catch(() => {});
    } else if (!vid.paused) {
      vid.pause();
    }
  }, [inView, shouldPlay]);

  useEffect(() => {
    if (prevSrcRef.current === src) return;
    prevSrcRef.current = src;
    const vid = videoRef.current;
    if (!vid) return;
    vid.load();
    if (activePlayRef.current.inView && activePlayRef.current.shouldPlay) {
      vid.play().catch(() => {});
    }
  }, [src]);

  return (
    <video
      ref={videoRef}
      src={src}
      poster={poster}
      className={className}
      muted
      loop
      playsInline
      autoPlay={shouldPlay}
      preload={priority ? "auto" : "metadata"}
      disablePictureInPicture
      aria-label={alt}
    />
  );
}

export default function RadarScrollCinema() {
  const sectionRef = useRef(null);
  const reduced = useReducedMotion();
  const inView = useInView(sectionRef, { margin: "200px 0px" });
  const [chapterIdx, setChapterIdx] = useState(0);
  const [playMask, setPlayMask] = useState(1);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mqMobile = window.matchMedia("(max-width: 767px)");
    const sync = () => setIsMobile(mqMobile.matches);
    sync();
    mqMobile.addEventListener("change", sync);
    return () => mqMobile.removeEventListener("change", sync);
  }, []);

  // Act-0: Hero -> Radar clean aperture scale-in (2D GPU transform + border-radius only)
  const { scrollYProgress: entry } = useScroll({
    target: sectionRef,
    offset: ["start end", "start start"],
  });

  const apertureScale = useTransform(entry, [0, 0.92, 1], [0.92, 1, 1]);
  const apertureRadius = useTransform(entry, [0, 0.92, 1], [24, 0, 0]);
  const apertureBorder = useTransform(
    entry,
    [0, 0.5, 0.94, 1],
    [
      "rgba(0, 200, 150, 0.28)",
      "rgba(0, 200, 150, 0.24)",
      "rgba(0, 200, 150, 0)",
      "rgba(0, 200, 150, 0)",
    ]
  );

  // Main sticky 4-act progress (Lenis already smooths scroll — zero double-spring lag)
  const { scrollYProgress: progress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(progress, "change", (v) => {
    const nextChapter = resolveChapterIndex(v);
    const nextMask = resolvePlayMask(v);
    setChapterIdx((prev) => (prev === nextChapter ? prev : nextChapter));
    setPlayMask((prev) => (prev === nextMask ? prev : nextMask));
  });

  // ── Layer 1: PULSE (01-radar.mp4) · Push-in & dive past camera ──
  const l1Opacity = useTransform(progress, [0, 0.22, 0.3], [1, 1, 0]);
  const l1Scale = useTransform(progress, [0, 0.22, 0.3], [1.02, 1.09, 1.18]);
  const l1Y = useTransform(progress, [0, 0.22, 0.3], ["0.5%", "-1%", "-2.5%"]);

  // ── Layer 2: REFLECTION · Bottom-up radial iris + emerald shockwave (clip-path drops to "none" once open) ──
  const l2Opacity = useTransform(progress, [0.2, 0.215, 0.48, 0.56], [0, 1, 1, 0]);
  const l2Scale = useTransform(progress, [0.21, 0.31, 0.48, 0.56], [1.06, 1, 1.03, 0.96]);
  const l2ClipPath = useTransform(progress, (v) => {
    if (v <= 0.205) return "circle(0% at 50% 88%)";
    if (v >= 0.31) return "none";
    const r = ((v - 0.205) / 0.105) * 140;
    return `circle(${r.toFixed(1)}% at 50% 88%)`;
  });

  const emeraldBloomOpacity = useTransform(progress, [0.21, 0.22, 0.27, 0.33, 0.34], [0, 0.18, 0.6, 0, 0]);
  const emeraldBloomScale = useTransform(progress, [0.22, 0.27, 0.33], [0.55, 1.15, 1.45]);

  // ── Layer 3: MEMORY · Horizontal violet shutter + scanning laser curtain (clip-path drops to "none" once open) ──
  const l3Opacity = useTransform(progress, [0.47, 0.485, 0.73, 0.8], [0, 1, 1, 0]);
  const l3Scale = useTransform(progress, [0.48, 0.57, 0.73, 0.8], [1.01, 1.03, 1.11, 0.96]);
  const l3X = useTransform(progress, [0.48, 0.57, 0.73, 0.8], ["0%", "0%", "2%", "2.5%"]);
  const l3Y = useTransform(progress, [0.48, 0.57, 0.73, 0.8], ["0%", "0%", "2.2%", "2.2%"]);
  const l3ClipPath = useTransform(progress, (v) => {
    if (v <= 0.48) return "inset(0% 100% 0% 0%)";
    if (v >= 0.57) return "none";
    const right = (1 - (v - 0.48) / 0.09) * 100;
    return `inset(0% ${right.toFixed(1)}% 0% 0%)`;
  });

  const violetCurtainX = useTransform(progress, [0.48, 0.57], ["0%", "100%"], { clamp: true });
  const violetCurtainOpacity = useTransform(progress, [0.47, 0.48, 0.53, 0.575, 0.585], [0, 0.6, 0.9, 0, 0]);

  // ── Layer 4: ELIXIR · Central expanding optical iris + amber flare (clip-path drops to "none" once open) ──
  const l4Opacity = useTransform(progress, [0.71, 0.725, 1], [0, 1, 1]);
  const l4Scale = useTransform(progress, [0.72, 0.82, 1], [1.02, 1.03, 1.1]);
  const l4Y = useTransform(progress, [0.72, 0.82, 1], ["0.8%", "0.8%", "-2%"]);
  const l4ClipPath = useTransform(progress, (v) => {
    if (v <= 0.72) return "circle(0% at 50% 50%)";
    if (v >= 0.82) return "none";
    const r = ((v - 0.72) / 0.1) * 140;
    return `circle(${r.toFixed(1)}% at 50% 50%)`;
  });

  const amberFlareOpacity = useTransform(progress, [0.71, 0.72, 0.77, 0.83, 0.84], [0, 0.18, 0.52, 0, 0]);
  const amberFlareScale = useTransform(progress, [0.72, 0.77, 0.83], [0.55, 1.1, 1.45]);

  const jumpToChapter = (idx) => {
    const el = sectionRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const travel = Math.max(0, el.offsetHeight - window.innerHeight);
    const targetFrac = CHAPTER_STOP_FRACTIONS[idx] ?? 0.1;
    window.scrollTo({ top: top + travel * targetFrac, behavior: "smooth" });
  };

  const chapter = RADAR_CINEMA.chapters[chapterIdx];
  const isReflection = chapter.id === "reflection";

  if (reduced) {
    const fallbackShots = [
      "/system/01-radar.jpg?v=2",
      "/system/02-reflection.jpg?v=2",
      "/system/03-memory.jpg?v=2",
      "/system/04-elixir.jpg?v=2",
    ];
    return (
      <section id="radar" className={styles.reducedSection}>
        <span id="work" className={styles.anchorAlias} aria-hidden="true" />
        <div className={styles.reducedGrid}>
          {RADAR_CINEMA.chapters.map((ch, i) => (
            <article key={ch.id} className={styles.reducedCard}>
              <img src={fallbackShots[i]} alt={ch.title} className={styles.reducedImg} loading="lazy" />
              <span className={styles.kickerRow}>
                <span className={styles.specDot} style={{ backgroundColor: ch.accent }} />
                <span>{ch.kicker}</span>
              </span>
              <h2 className={styles.chapterTitle}>{ch.title}</h2>
              <p className={styles.chapterBody}>{ch.body}</p>
            </article>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      id="radar"
      className={styles.scrollTrack}
      aria-label="Interactive EXZLR Radar Walkthrough"
    >
      <span id="work" className={styles.anchorAlias} aria-hidden="true" />

      <div className={styles.stickyStage}>
        <motion.div
          className={styles.cinemaAperture}
          style={{
            scale: apertureScale,
            borderRadius: apertureRadius,
            borderColor: apertureBorder,
          }}
        >
          {/* Act 01: PULSE */}
          <motion.div
            className={styles.layer}
            style={{
              zIndex: 1,
              opacity: l1Opacity,
              scale: l1Scale,
              y: l1Y,
            }}
          >
            <CinemaVideo
              src="/system/01-radar.mp4?v=2"
              poster="/system/01-radar.jpg?v=2"
              alt="EXZLR Radar Pulse lens showing connected business engines"
              className={styles.shotImg}
              inView={inView}
              shouldPlay={Boolean(playMask & (1 << 0))}
              priority
            />
          </motion.div>

          {/* Act 02: REFLECTION */}
          <motion.div
            className={styles.layer}
            style={{
              zIndex: 2,
              opacity: l2Opacity,
              scale: l2Scale,
              clipPath: l2ClipPath,
            }}
          >
            <CinemaVideo
              src={isMobile ? "/system/02-reflection-mobile.mp4?v=2" : "/system/02-reflection.mp4?v=2"}
              poster={isMobile ? "/system/06-mobile.jpg?v=2" : "/system/02-reflection.jpg?v=2"}
              alt="EXZLR Reflection conscious core awake over dimmed Radar graph"
              className={`${styles.shotImg} ${styles.reflectionImg}`}
              inView={inView}
              shouldPlay={Boolean(playMask & (1 << 1))}
            />
          </motion.div>

          {/* Act 03: MEMORY */}
          <motion.div
            className={styles.layer}
            style={{
              zIndex: 3,
              opacity: l3Opacity,
              scale: l3Scale,
              x: l3X,
              y: l3Y,
              clipPath: l3ClipPath,
            }}
          >
            <CinemaVideo
              src="/system/03-memory.mp4?v=2"
              poster="/system/03-memory.jpg?v=2"
              alt="EXZLR Memory lens in violet highlighting dual-AI verification"
              className={styles.shotImg}
              inView={inView}
              shouldPlay={Boolean(playMask & (1 << 2))}
            />
          </motion.div>

          {/* Act 04: ELIXIR */}
          <motion.div
            className={styles.layer}
            style={{
              zIndex: 4,
              opacity: l4Opacity,
              scale: l4Scale,
              y: l4Y,
              clipPath: l4ClipPath,
            }}
          >
            <CinemaVideo
              src="/system/04-elixir.mp4?v=2"
              poster="/system/04-elixir.jpg?v=2"
              alt="EXZLR Elixir lens in amber showing open-book fuel and run cost"
              className={styles.shotImg}
              inView={inView}
              shouldPlay={Boolean(playMask & (1 << 3))}
            />
          </motion.div>

          {/* Pure GPU alpha-composited optical transition bursts (zero mix-blend-mode) */}
          <motion.div
            className={styles.emeraldBloom}
            style={{ opacity: emeraldBloomOpacity, scale: emeraldBloomScale }}
            aria-hidden="true"
          />

          <motion.div
            className={styles.violetCurtainTrack}
            style={{ x: violetCurtainX, opacity: violetCurtainOpacity }}
            aria-hidden="true"
          >
            <div className={styles.violetCurtainBeam} />
          </motion.div>

          <motion.div
            className={styles.amberFlare}
            style={{ opacity: amberFlareOpacity, scale: amberFlareScale }}
            aria-hidden="true"
          />

          {/* Surgical corner dissolve mask removing raw app toolbar & sign-in chrome */}
          <div className={styles.cornerMaskOverlay} aria-hidden="true" />
        </motion.div>

        {/* Edge dissolves into Hero & adjacent sections */}
        <div className={styles.edgeTopFade} aria-hidden="true" />
        <div className={styles.edgeBottomFade} aria-hidden="true" />

        {/* Single vertical right-edge chapter rail */}
        <div className={styles.stepRailWrap} role="group" aria-label="Radar scroll chapters">
          <div className={styles.stepRailLine} aria-hidden="true">
            <motion.div
              className={styles.stepRailFill}
              style={{
                scaleY: progress,
                backgroundColor: chapter.accent,
              }}
            />
          </div>
          <div className={styles.stepPills}>
            {RADAR_CINEMA.chapters.map((ch, idx) => {
              const active = chapterIdx === idx;
              return (
                <button
                  key={ch.id}
                  type="button"
                  aria-pressed={active}
                  aria-label={`Chapter ${idx + 1}: ${ch.lens}`}
                  onClick={() => jumpToChapter(idx)}
                  className={`${styles.stepPill} ${active ? styles.stepPillActive : ""}`}
                  style={
                    active
                      ? {
                          borderColor: ch.accent,
                          color: "#F2EFE9",
                        }
                      : undefined
                  }
                >
                  0{idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom-left Spatial Callout HUD (01, 03, 04) OR unobtrusive single-line pill on 02 Reflection */}
        {isReflection ? (
          <motion.div
            key="reflection-kicker"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className={styles.reflectionKickerPill}
          >
            <span
              className={styles.specDot}
              style={{ backgroundColor: chapter.accent }}
              aria-hidden="true"
            />
            <span>{chapter.kicker}</span>
          </motion.div>
        ) : (
          <motion.div
            key={chapter.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
            className={styles.spatialCard}
          >
            <span
              className={`${styles.reticle} ${styles.reticleTL}`}
              style={{ borderColor: chapter.accent }}
              aria-hidden="true"
            />
            <span
              className={`${styles.reticle} ${styles.reticleBR}`}
              style={{ borderColor: chapter.accent }}
              aria-hidden="true"
            />

            <div className={styles.kickerRow}>
              <span
                className={styles.specDot}
                style={{ backgroundColor: chapter.accent }}
                aria-hidden="true"
              />
              <span>{chapter.kicker}</span>
            </div>
            <h2 className={styles.chapterTitle}>{chapter.title}</h2>
            <p className={styles.chapterBody}>{chapter.body}</p>
            <span className={styles.chapterMeta}>{chapter.meta}</span>
          </motion.div>
        )}
      </div>
    </section>
  );
}
