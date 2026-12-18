"use client";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform, useSpring, useMotionValueEvent, useReducedMotion } from "framer-motion";
import { SHOWCASE } from "@/content/site";
import { useLenis } from "./LenisContext";
import styles from "./Works.module.css";

const POS = [
  { left:"110vw", top:"30vh", width:"36vw" },
  { left:"152vw", top:"8vh",  width:"23vw" },
  { left:"186vw", top:"46vh", width:"32vw" },
  { left:"222vw", top:"10vh", width:"20vw" },
  { left:"250vw", top:"44vh", width:"33vw" },
  { left:"282vw", top:"12vh", width:"27vw" },
];
const DIRS = [1, -1, 1, -1, 1, -1];

/* Real captures of the Radar (sample data only), driven by src/content/site.js */
const works = SHOWCASE.items.map((it, i) => ({ ...it, pos: POS[i], dir: DIRS[i] }));

function Shot({ work, reduced = false }) {
  const vidRef = useRef(null);

  useEffect(() => {
    const vid = vidRef.current;
    if (!vid) return;
    if (reduced) {
      vid.pause();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const p = vid.play();
            if (p && typeof p.catch === "function") p.catch(() => {});
          } else {
            vid.pause();
          }
        }
      },
      { rootMargin: "240px 0px" }
    );
    io.observe(vid);
    return () => io.disconnect();
  }, [reduced]);

  return (
    <>
      {work.video ? (
        <video
          ref={vidRef}
          loading="lazy"
          width={1440}
          height={810}
          poster={work.image}
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={work.alt}
          className={styles.shotVideo}
        >
          <source src={work.video} type="video/mp4" />
        </video>
      ) : (
        <Image
          src={work.image}
          alt={work.alt}
          fill
          sizes="(max-width: 900px) 88vw, 36vw"
          className={styles.shot}
          loading="lazy"
          draggable={false}
        />
      )}
      <span className={styles.captionBar}>
        <span className={styles.caption}>{work.caption}</span>
      </span>
    </>
  );
}

/* Desktop per-card parallax drift — enters from diagonal, floats while visible */
function ProjectCard({ work, index, scrollYProgress, reduced }) {
  const centers = [0.29, 0.38, 0.46, 0.54, 0.60, 0.67];
  const enter = centers[index] || 0.5;
  const startP = Math.max(0, enter - 0.20);
  const endP = Math.min(1, enter + 0.20);

  const rawY = useTransform(scrollYProgress,
    [startP, enter, endP],
    [work.dir * 55, 0, work.dir * -28],
  );
  const cardY = useSpring(rawY, { stiffness: 170, damping: 26, mass: 0.45 });
  const rotate = useTransform(scrollYProgress,
    [startP, enter],
    [work.dir * 2.5, 0],
  );

  return (
    <motion.div
      className={styles.floatCard}
      style={reduced ? { y: 0, rotate: 0 } : { left: work.pos.left, top: work.pos.top, width: work.pos.width, y: cardY, rotate }}
    >
      <div className={styles.vidWrap}>
        <Shot work={work} reduced={reduced} />
      </div>
    </motion.div>
  );
}

/* Laptop & iPad (> 900px) — preserved verbatim */
function DesktopWorks({ reduced }) {
  const ref = useRef(null);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const SP = { stiffness: 165, damping: 26, mass: 0.45 };

  const rawX = useTransform(scrollYProgress, [0, 0.28, 0.82], [0, 0, -380]);
  const panX = useSpring(rawX, SP);
  const x    = useTransform(panX, v => `${v}vw`);

  const rawLabelX = useTransform(scrollYProgress, [0, 0.28, 0.82], ["-10vw", "10vw", "-150vw"]);
  const labelX = useSpring(rawLabelX, SP);

  const rawBgX = useTransform(scrollYProgress, [0, 0.28, 0.55, 0.82], ["-15vw", "0vw", "0vw", "-100vw"]);
  const bgX = useSpring(rawBgX, SP);

  const rawStencilX = useTransform(scrollYProgress, [0, 0.28, 0.55, 0.82], ["-30vw", "0vw", "0vw", "-120vw"]);
  const stencilX = useSpring(rawStencilX, SP);

  const rawContainerY = useTransform(scrollYProgress, [0.82, 1.0], ["0vh", "-110vh"]);
  const containerY = useSpring(rawContainerY, SP);

  const vineY = useTransform(scrollYProgress, [0.75, 1], [50, -150]);

  return (
    <section ref={ref} id="work" className={styles.scrollSection}>
      <motion.div className={styles.stickyContainer} style={reduced ? undefined : { y: containerY }}>

        <motion.div
          className={styles.forestBg}
          style={reduced ? { position: "absolute" } : { position: "absolute", x: bgX }}
          aria-hidden="true"
        >
          <Image
            src="/forest-3.webp"
            alt=""
            aria-hidden="true"
            fill
            sizes="100vw"
            style={{ objectFit: "cover", objectPosition: "left top" }}
            loading="lazy"
          />
        </motion.div>

        <motion.div
          className={styles.introStencil}
          aria-hidden="true"
          style={reduced ? undefined : { x: stencilX }}
        >
          {SHOWCASE.stencil}
        </motion.div>

        <motion.div
          className={styles.ambientLabel}
          style={reduced ? undefined : { x: labelX }}
        >
          <span className="section-label" style={{ marginBottom: 12 }}>{SHOWCASE.label}</span>
          <div className={styles.introTitle}>{SHOWCASE.title}<br /><em>{SHOWCASE.titleEm}</em></div>
          <p className={styles.introHint}>{SHOWCASE.hintDesktop}</p>
        </motion.div>

        <motion.div className={styles.track} style={reduced ? undefined : { x }}>
          {works.map((w, idx) => (
            <ProjectCard
              key={w.id}
              work={w}
              index={idx}
              scrollYProgress={scrollYProgress}
              reduced={Boolean(reduced)}
            />
          ))}

          <motion.div
            className={styles.desktopVine}
            style={{ position: "absolute", left: "330vw", top: "35vh", width: "40vw", opacity: 0.12, y: vineY }}
            aria-hidden="true"
          >
            <Image
              src="/vine_nobg.webp"
              alt=""
              aria-hidden="true"
              width={1024}
              height={1024}
              sizes="40vw"
              style={{ width: "100%", height: "auto", display: "block" }}
              loading="lazy"
            />
          </motion.div>
        </motion.div>

      </motion.div>
    </section>
  );
}

function lerpVal(a, b, t) {
  return a + (b - a) * t;
}

/* Clamp card transform breakpoints strictly into [0, 1] so WAAPI ScrollTimeline never receives out-of-range offsets */
function buildClampedCurve(center, span, vBefore, vCenter, vAfter) {
  const eps = 1e-4;
  const inputs = [];
  const outputs = [];
  const lo = center - span;
  const hi = center + span;

  if (center <= eps) {
    inputs.push(0);
    outputs.push(vCenter);
  } else if (lo <= eps) {
    const t = -lo / span;
    inputs.push(0, center);
    outputs.push(lerpVal(vBefore, vCenter, t), vCenter);
  } else {
    inputs.push(0, lo, center);
    outputs.push(vBefore, vBefore, vCenter);
  }

  if (center < 1 - eps) {
    if (hi >= 1 - eps) {
      const t = (1 - center) / span;
      inputs.push(1);
      outputs.push(lerpVal(vCenter, vAfter, t));
    } else {
      inputs.push(hi, 1);
      outputs.push(vAfter, vAfter);
    }
  }
  return [inputs, outputs];
}

/* Mobile 3D perspective card — pure compositor transforms directly driven by touch scroll */
const MobileProjectCard = memo(function MobileProjectCard({
  work,
  index,
  total,
  scrollYProgress,
  isFocused,
  reduced,
}) {
  const center = index / Math.max(1, total - 1);
  const span = 0.24;

  const [scaleIn, scaleOut] = buildClampedCurve(center, span, 0.80, 1, 0.80);
  const [opIn, opOut] = buildClampedCurve(center, span, 0.52, 1, 0.52);
  const [yIn, yOut] = buildClampedCurve(center, span, work.dir * -54, work.dir * 10, work.dir * 62);
  const [ryIn, ryOut] = buildClampedCurve(center, span, 22, 0, -22);
  const [rzIn, rzOut] = buildClampedCurve(center, span, work.dir * -4, 0, work.dir * 4.5);
  const [bxIn, bxOut] = buildClampedCurve(center, span, -8, 0, 8);

  const scale = useTransform(scrollYProgress, scaleIn, scaleOut);
  const opacity = useTransform(scrollYProgress, opIn, opOut);
  const y = useTransform(scrollYProgress, yIn, yOut);
  const rotateY = useTransform(scrollYProgress, ryIn, ryOut);
  const rotateZ = useTransform(scrollYProgress, rzIn, rzOut);
  const badgeX = useTransform(scrollYProgress, bxIn, bxOut);

  return (
    <motion.div
      className={`${styles.floatCard} ${isFocused ? styles.floatCardFocused : ""}`}
      style={reduced ? undefined : { scale, opacity, y, rotateY, rotateZ }}
    >
      <div className={styles.mobileCardChrome}>
        <motion.span
          className={styles.mobileCardIndex}
          style={reduced ? undefined : { x: badgeX }}
        >
          {work.id} <span className={styles.mobileCardSlash}>/ 0{total}</span>
        </motion.span>
        <span className={`${styles.mobileCardDot} ${isFocused ? styles.mobileCardDotLive : ""}`} />
      </div>
      <div className={styles.vidWrap}>
        <Shot work={work} reduced={reduced} />
      </div>
    </motion.div>
  );
});

/* Isolated progress bar + tap-to-jump pills — updates active pill without re-rendering video deck */
function MobileProgressRail({ scrollYProgress, activeIdx, total, onSelectCard, reduced }) {
  return (
    <div className={styles.mobileProgressWrap}>
      <div className={styles.mobileProgressSegments} role="tablist" aria-label="Deployment showcase slides">
        {works.map((w, i) => (
          <button
            key={w.id}
            type="button"
            role="tab"
            aria-selected={i === activeIdx}
            aria-label={`Jump to showcase ${w.id}`}
            onClick={() => onSelectCard(i)}
            className={`${styles.mobileSegmentBtn} ${i === activeIdx ? styles.mobileSegmentActive : ""}`}
          >
            <span className={styles.mobileSegmentPill} />
          </button>
        ))}
      </div>
      <div className={styles.mobileProgressTrackWrap} aria-hidden="true">
        <span className={styles.mobileCounter}>{String(activeIdx + 1).padStart(2, "0")}</span>
        <div className={styles.mobileProgressTrack}>
          <motion.div
            className={styles.mobileProgressFill}
            style={{ scaleX: reduced ? 1 : scrollYProgress }}
          />
        </div>
        <span className={styles.mobileCounterTotal}>0{total}</span>
      </div>
    </div>
  );
}

/* Mobile (< 900px) — 0-spring sticky vertical-to-horizontal 3D parallax showcase */
function MobileWorks({ reduced }) {
  const ref = useRef(null);
  const lenis = useLenis();
  const isPhoneRef = useRef(true);
  const [activeIdx, setActiveIdx] = useState(0);
  const prevIdxRef = useRef(0);

  // Sticky pan window (`start start` -> `end end`) + pre-lock entrance (`start end` -> `start start`)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const { scrollYProgress: enterP } = useScroll({ target: ref, offset: ["start end", "start start"] });

  // Magnetic dwell stops: brisk glide between cards + subtle settle at each card center (strictly monotonic)
  const panVw = useTransform(
    scrollYProgress,
    [0, 0.03, 0.17, 0.23, 0.37, 0.43, 0.57, 0.63, 0.77, 0.83, 0.97, 1],
    [0, 0.015, 0.185, 0.215, 0.385, 0.415, 0.585, 0.615, 0.785, 0.815, 0.985, 1],
  );

  // Combined entrance axis-handoff + horizontal pan — instant direct scroll tracking (zero spring lag)
  const trackX = useTransform([panVw, enterP], ([norm, ep]) => {
    const maxPan = isPhoneRef.current ? -460 : -390;
    const enterDriftVw = (1 - Math.min(1, Math.max(0, ep))) * 14;
    return `${norm * maxPan + enterDriftVw}vw`;
  });
  const trackEnterY = useTransform(enterP, [0, 1], [34, 0]);

  const bgX = useTransform(scrollYProgress, [0, 1], ["-2vw", "-18vw"]);
  const stencilX = useTransform(scrollYProgress, [0, 1], ["16vw", "-54vw"]);
  const rulerX = useTransform(scrollYProgress, [0, 1], ["0vw", "-110vw"]);
  const headerY = useTransform(enterP, [0, 1], [18, 0]);

  const syncViewport = useCallback(() => {
    const w = typeof window !== "undefined" ? window.innerWidth : 390;
    isPhoneRef.current = w <= 640;
  }, []);

  useEffect(() => {
    syncViewport();
    window.addEventListener("resize", syncViewport, { passive: true });
    return () => window.removeEventListener("resize", syncViewport);
  }, [syncViewport]);

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const nextIdx = Math.min(works.length - 1, Math.max(0, Math.round(p * (works.length - 1))));
    if (nextIdx !== prevIdxRef.current) {
      prevIdxRef.current = nextIdx;
      setActiveIdx(nextIdx);
    }
  });

  const handleSelectCard = useMemo(
    () => (idx) => {
      const el = ref.current;
      if (!el || typeof window === "undefined") return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      const maxScroll = Math.max(1, el.offsetHeight - window.innerHeight);
      const targetY = top + (idx / Math.max(1, works.length - 1)) * maxScroll;
      if (lenis) {
        lenis.scrollTo(targetY, { force: true, immediate: Boolean(reduced) });
      } else {
        window.scrollTo({ top: targetY, behavior: reduced ? "auto" : "smooth" });
      }
    },
    [lenis, reduced],
  );

  return (
    <section ref={ref} id="work" className={styles.scrollSection}>
      <div className={styles.stickyContainer}>

        {/* Ambient emerald depth glow */}
        <div className={styles.mobileAura} aria-hidden="true" />

        {/* Parallax botanical forest layer (extra width avoids edge seam) */}
        <motion.div
          className={styles.forestBg}
          style={reduced ? { position: "absolute" } : { position: "absolute", x: bgX }}
          aria-hidden="true"
        >
          <Image
            src="/forest-3.webp"
            alt=""
            aria-hidden="true"
            fill
            sizes="125vw"
            style={{ objectFit: "cover", objectPosition: "left top" }}
            loading="lazy"
          />
        </motion.div>

        {/* Parallax DEPLOY stencil */}
        <motion.div
          className={styles.introStencil}
          aria-hidden="true"
          style={reduced ? undefined : { x: stencilX, y: "-50%" }}
        >
          {SHOWCASE.stencil}
        </motion.div>

        {/* Top header with vertical entrance lift */}
        <motion.div
          className={styles.ambientLabel}
          style={reduced ? undefined : { y: headerY }}
        >
          <span className="section-label" style={{ marginBottom: 8 }}>{SHOWCASE.label}</span>
          <div className={styles.introTitle}>{SHOWCASE.title} <em>{SHOWCASE.titleEm}</em></div>
          <p className={styles.introHint}>{SHOWCASE.hintMobile}</p>
        </motion.div>

        {/* 3D Perspective Axis-Change Stage */}
        <div className={styles.mobileStage}>
          <motion.div
            className={styles.track}
            style={reduced ? undefined : { x: trackX, y: trackEnterY }}
          >
            {works.map((w, idx) => (
              <MobileProjectCard
                key={w.id}
                work={w}
                index={idx}
                total={works.length}
                scrollYProgress={scrollYProgress}
                isFocused={idx === activeIdx}
                reduced={Boolean(reduced)}
              />
            ))}
          </motion.div>
        </div>

        {/* High-speed architectural horizon calibration tick ruler */}
        <div className={styles.mobileRulerWrap} aria-hidden="true">
          <motion.div
            className={styles.mobileRulerTrack}
            style={reduced ? undefined : { x: rulerX }}
          />
        </div>

        {/* Interactive segmented 01..06 scrubber rail */}
        <MobileProgressRail
          scrollYProgress={scrollYProgress}
          activeIdx={activeIdx}
          total={works.length}
          onSelectCard={handleSelectCard}
          reduced={Boolean(reduced)}
        />

      </div>
    </section>
  );
}

export default function Works() {
  const reduced = useReducedMotion();
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth > 900);
    check();
    window.addEventListener("resize", check, { passive: true });
    return () => window.removeEventListener("resize", check);
  }, []);

  return isDesktop ? (
    <DesktopWorks reduced={Boolean(reduced)} />
  ) : (
    <MobileWorks reduced={Boolean(reduced)} />
  );
}
