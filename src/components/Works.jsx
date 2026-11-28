"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform, useSpring, useMotionValueEvent, useReducedMotion } from "framer-motion";
import SmartVideo from "./SmartVideo";
import styles from "./Works.module.css";

const works = [
  { id:"01", video:"/videos/video1.mp4", pos:{ left:"110vw", top:"30vh", width:"36vw"  }, dir: 1  },
  { id:"02", video:"/videos/video2.mp4", pos:{ left:"152vw", top:"8vh",  width:"23vw"  }, dir:-1  },
  { id:"03", video:"/videos/video3.mp4", pos:{ left:"186vw", top:"46vh", width:"32vw"  }, dir: 1  },
  { id:"04", video:"/videos/video4.mp4", pos:{ left:"222vw", top:"10vh", width:"20vw"  }, dir:-1  },
  { id:"05", video:"/videos/video6.mp4", pos:{ left:"250vw", top:"44vh", width:"33vw"  }, dir: 1  },
  { id:"06", video:"/videos/video7.mp4", pos:{ left:"282vw", top:"12vh", width:"27vw"  }, dir:-1  },
];

/* Desktop per-card parallax drift — enters from diagonal, floats while visible */
function ProjectCard({ work, index, scrollYProgress, videoActive, reduced }) {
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
        <SmartVideo src={work.video} className={styles.vid} active={videoActive} />
      </div>
    </motion.div>
  );
}

/* Mobile axis-change card — depth scale, diagonal parallax, tilt, and inner window-parallax */
function MobileProjectCard({ work, index, total, mobileProgress, videoActive, reduced }) {
  const center = index / Math.max(1, total - 1);
  const span = 0.25;

  const scale = useTransform(
    mobileProgress,
    [center - span, center, center + span],
    [0.9, 1, 0.9],
  );
  const opacity = useTransform(
    mobileProgress,
    [center - span, center, center + span],
    [0.45, 1, 0.45],
  );
  const y = useTransform(
    mobileProgress,
    [center - span, center, center + span],
    [work.dir * 26, 0, work.dir * -18],
  );
  const rotate = useTransform(
    mobileProgress,
    [center - span, center, center + span],
    [work.dir * 2.2, 0, work.dir * -1.8],
  );
  const innerX = useTransform(
    mobileProgress,
    [center - span, center, center + span],
    ["3.5%", "0%", "-3.5%"],
  );

  return (
    <motion.div
      className={styles.floatCard}
      style={reduced ? undefined : { scale, opacity, y, rotate }}
    >
      <div className={styles.vidWrap}>
        <motion.div
          className={styles.vidParallaxInner}
          style={reduced ? undefined : { x: innerX }}
        >
          <SmartVideo src={work.video} className={styles.vid} active={videoActive} />
        </motion.div>
      </div>
    </motion.div>
  );
}

const CARD_BOUNDS = works.map((w) => ({
  left: parseFloat(w.pos.left),
  width: parseFloat(w.pos.width),
}));

export default function Works() {
  const ref     = useRef(null);
  const reduced = useReducedMotion();

  // 'start end' → 'end start' tracks full section journey through viewport
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });

  // Light air-suspension spring: Lenis already smooths scroll, so keep mass light for responsive glide
  const SP = { stiffness: 165, damping: 26, mass: 0.45 };

  /* horizontal pan — fills most of the scroll window */
  const rawX = useTransform(scrollYProgress, [0, 0.28, 0.82], [0, 0, -380]);
  const panX = useSpring(rawX, SP);
  const x    = useTransform(panX, v => `${v}vw`);

  /* label enters, settles, then parallaxes out */
  const rawLabelX = useTransform(scrollYProgress, [0, 0.28, 0.82], ["-10vw", "10vw", "-150vw"]);
  const labelX = useSpring(rawLabelX, SP);

  /* forestBg enters from left, stays, then scrolls out to the left as vine approaches */
  const rawBgX = useTransform(scrollYProgress, [0, 0.28, 0.55, 0.82], ["-15vw", "0vw", "0vw", "-100vw"]);
  const bgX = useSpring(rawBgX, SP);

  /* WORK stencil enters from deeper left, stays, then scrolls out with the vine */
  const rawStencilX = useTransform(scrollYProgress, [0, 0.28, 0.55, 0.82], ["-30vw", "0vw", "0vw", "-120vw"]);
  const stencilX = useSpring(rawStencilX, SP);

  /* Diagonal exit — vertical slide starts at 0.82 while still sticky */
  const rawContainerY = useTransform(scrollYProgress, [0.82, 1.0], ["0vh", "-110vh"]);
  const containerY = useSpring(rawContainerY, SP);

  const vineY = useTransform(scrollYProgress, [0.75, 1], [50, -150]);

  // Mobile vertical-to-horizontal axis-change scroll (active when viewport <= 900px)
  const { scrollYProgress: mobileRawP } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const mobileP = useSpring(mobileRawP, { stiffness: 185, damping: 28, mass: 0.4 });
  const isPhoneRef = useRef(true);
  const [mobileActiveIdx, setMobileActiveIdx] = useState(0);
  const prevMobileIdxRef = useRef(0);

  const mobileX = useTransform(mobileP, (p) => `${p * (isPhoneRef.current ? -450 : -390)}vw`);
  const mobileBgX = useTransform(mobileP, [0, 1], ["0vw", "-18vw"]);
  const mobileStencilX = useTransform(mobileP, [0, 1], ["12vw", "-42vw"]);
  const mobileLabelY = useTransform(mobileP, [0, 0.15, 1], [0, -6, -12]);

  // Single coordinator computes which cards are active/buffered instead of per-card listeners
  const [activeMask, setActiveMask] = useState(0);
  const [isDesktop, setIsDesktop] = useState(true);
  const isDesktopRef = useRef(true);
  const prevMaskRef = useRef(0);

  const evaluateVisibleCards = () => {
    const w = typeof window !== "undefined" ? window.innerWidth : 1200;
    const nextIsDesktop = w > 900 && !reduced;
    isPhoneRef.current = w <= 640;
    if (isDesktopRef.current !== nextIsDesktop) {
      isDesktopRef.current = nextIsDesktop;
      setIsDesktop(nextIsDesktop);
    }

    let mask = 0;
    if (nextIsDesktop) {
      const p = scrollYProgress.get();
      const trackX = panX.get();
      if (p >= 0.08 && p <= 0.92) {
        for (let i = 0; i < CARD_BOUNDS.length; i++) {
          const screenLeft = CARD_BOUNDS[i].left + trackX;
          const screenRight = screenLeft + CARD_BOUNDS[i].width;
          if (screenRight > -35 && screenLeft < 145) {
            mask |= 1 << i;
          }
        }
      }
    } else {
      const mp = mobileP.get();
      const activeIdx = Math.min(works.length - 1, Math.max(0, Math.round(mp * (works.length - 1))));
      if (activeIdx !== prevMobileIdxRef.current) {
        prevMobileIdxRef.current = activeIdx;
        setMobileActiveIdx(activeIdx);
      }
      // Keep current card and immediate neighbors buffered for instant glide
      for (let i = Math.max(0, activeIdx - 1); i <= Math.min(works.length - 1, activeIdx + 1); i++) {
        mask |= 1 << i;
      }
    }
    if (mask !== prevMaskRef.current) {
      prevMaskRef.current = mask;
      setActiveMask(mask);
    }
  };

  useEffect(() => {
    evaluateVisibleCards();
    window.addEventListener("resize", evaluateVisibleCards, { passive: true });
    return () => window.removeEventListener("resize", evaluateVisibleCards);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  useMotionValueEvent(scrollYProgress, "change", evaluateVisibleCards);
  useMotionValueEvent(panX, "change", evaluateVisibleCards);
  useMotionValueEvent(mobileP, "change", evaluateVisibleCards);

  const staticDesktop = reduced || !isDesktop;

  return (
    <section ref={ref} id="work" className={styles.scrollSection}>
      <motion.div className={styles.stickyContainer} style={staticDesktop ? undefined : { y: containerY }}>

        {/* forest background */}
        <motion.div
          className={styles.forestBg}
          style={reduced ? { position: "absolute" } : { position: "absolute", x: isDesktop ? bgX : mobileBgX }}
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

        {/* WORK stencil */}
        <motion.div 
          className={styles.introStencil} 
          aria-hidden="true"
          style={reduced ? undefined : (isDesktop ? { x: stencilX } : { x: mobileStencilX, y: "-50%" })}
        >
          DEPLOY
        </motion.div>

        {/* archive label */}
        <motion.div
          className={styles.ambientLabel}
          style={reduced ? undefined : (isDesktop ? { x: labelX } : { y: mobileLabelY })}
        >
          <span className="section-label" style={{ marginBottom: 12 }}>Live Deployments · 2020—Present</span>
          <div className={styles.introTitle}>The<br /><em>Stack.</em></div>
          <p className={styles.introHint}>Scroll to explore →</p>
        </motion.div>

        {/* panning track — horizontal scroll on both desktop & mobile axis-change stage */}
        <motion.div className={styles.track} style={reduced ? undefined : { x: isDesktop ? x : mobileX }}>
          {works.map((w, idx) => (
            isDesktop ? (
              <ProjectCard
                key={w.id}
                work={w}
                index={idx}
                scrollYProgress={scrollYProgress}
                videoActive={Boolean(activeMask & (1 << idx))}
                reduced={Boolean(reduced)}
              />
            ) : (
              <MobileProjectCard
                key={w.id}
                work={w}
                index={idx}
                total={works.length}
                mobileProgress={mobileP}
                videoActive={Boolean(activeMask & (1 << idx))}
                reduced={Boolean(reduced)}
              />
            )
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

        {/* Mobile bottom axis-progress rail */}
        {!isDesktop && (
          <div className={styles.mobileProgressWrap} aria-hidden="true">
            <span className={styles.mobileCounter}>{String(mobileActiveIdx + 1).padStart(2, "0")}</span>
            <div className={styles.mobileProgressTrack}>
              <motion.div
                className={styles.mobileProgressFill}
                style={{ scaleX: reduced ? 1 : mobileP }}
              />
            </div>
            <span className={styles.mobileCounterTotal}>0{works.length}</span>
          </div>
        )}

      </motion.div>
    </section>
  );
}
