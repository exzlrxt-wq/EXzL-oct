"use client";

/**
 * Radar Scroll Cinema — Real Live EXZLR Radar Engine (Zero Video Compression).
 * Runs the exact WebGL2 ConsciousFieldEngine + GraphRenderer (/node-icon.webp 14KB)
 * + WebGL2 LivingOrbSlot from apps/web directly inside the landing page, driven by
 * Lenis-synced scroll progress across all 4 acts using the live 6-engine, 16-skill tree.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "framer-motion";
import { RADAR_CINEMA } from "@/content/site";
import {
  ROOT_ID,
  TREE,
  buildConstellationLayout,
} from "./radar-engine/data";
import { ConsciousFieldEngine } from "./radar-engine/ConsciousFieldEngine";
import { GraphRenderer } from "./radar-engine/GraphRenderer";
import { LivingOrbSlot } from "./radar-engine/LivingOrbSlot";
import styles from "./RadarScrollCinema.module.css";

const CHAPTER_STOP_FRACTIONS = [0.08, 0.37, 0.64, 0.91];

const ACT_SPECS = [
  {
    layout: "A",
    accent: "#00C896",
    orbMood: "awaiting_approval",
    coreAwake: false,
    listening: false,
    hasPending: true,
    selectedId: null,
    focused: null,
    dimAlpha: 1,
    centerStage: false,
  },
  {
    layout: "A",
    accent: "#00C896",
    orbMood: "greeting",
    coreAwake: true,
    listening: true,
    hasPending: true,
    selectedId: null,
    focused: new Set(["brand", "mod:content", "content.draft", "content.approval"]),
    dimAlpha: 0.1,
    centerStage: true,
  },
  {
    layout: "B",
    accent: "#9D7BFF",
    orbMood: "learning",
    coreAwake: false,
    listening: false,
    hasPending: true,
    selectedId: "content.check",
    focused: new Set([
      "brand",
      "mod:content",
      "content.draft",
      "content.check",
      "content.approval",
      "content.publish",
      "content.ads_watchdog",
    ]),
    dimAlpha: 0.1,
    centerStage: false,
  },
  {
    layout: "C",
    accent: "#E5A93C",
    orbMood: "idle",
    coreAwake: false,
    listening: false,
    hasPending: true,
    selectedId: "owner.weekly",
    focused: new Set([
      "brand",
      "mod:owner",
      "owner.pill",
      "owner.weekly",
      "mod:money",
      "money.bill",
      "money.retain",
    ]),
    dimAlpha: 0.12,
    centerStage: false,
  },
];

// Precompute A/B/C layouts once at module scope (zero per-frame allocations)
const LAYOUTS = {
  A: buildConstellationLayout("A"),
  B: buildConstellationLayout("B"),
  C: buildConstellationLayout("C"),
};

function resolveChapterIndex(v) {
  if (v < 0.25) return 0;
  if (v < 0.51) return 1;
  if (v < 0.76) return 2;
  return 3;
}

function fitCamera(layoutObj, targetIds, w, h, centerStage) {
  const isMobile = w < 768;
  const pts =
    targetIds && targetIds.size > 0
      ? layoutObj.nodes.filter((n) => targetIds.has(n.id))
      : layoutObj.nodes;
  const list = pts.length > 0 ? pts : layoutObj.nodes;

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const p of list) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.y > maxY) maxY = p.y;
  }

  const padX = isMobile ? 76 : 92;
  const padY = isMobile ? 64 : 74;
  minX -= padX;
  maxX += padX;
  minY -= padY;
  maxY += padY;

  const spanW = Math.max(220, maxX - minX);
  const spanH = Math.max(220, maxY - minY);

  const leftSafe = isMobile ? 16 : centerStage ? 56 : Math.min(350, w * 0.28);
  const rightSafe = isMobile ? 16 : 48;
  const topSafe = isMobile ? 104 : 96;
  const bottomSafe = isMobile ? (centerStage ? 275 : 250) : centerStage ? 265 : 156;

  const availW = Math.max(220, w - leftSafe - rightSafe);
  const availH = Math.max(200, h - topSafe - bottomSafe);
  const maxScale = isMobile ? 0.92 : targetIds ? 1.18 : 0.98;
  const scale = Math.min(maxScale, availW / spanW, availH / spanH);

  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const targetScreenX = leftSafe + availW / 2;
  const targetScreenY = topSafe + availH / 2;

  return {
    tx: targetScreenX - cx * scale,
    ty: targetScreenY - cy * scale,
    scale,
  };
}

export default function RadarScrollCinema() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const bgCanvasRef = useRef(null);
  const fgCanvasRef = useRef(null);

  const reduced = useReducedMotion();
  const inView = useInView(sectionRef, { margin: "200px 0px" });
  const [chapterIdx, setChapterIdx] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  const chapterIdxRef = useRef(0);
  const inViewRef = useRef(inView);
  const pointerRef = useRef({ nx: 0.5, ny: 0.5, px: -1000, py: -1000, active: false });

  useEffect(() => {
    inViewRef.current = inView;
  }, [inView]);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const { scrollYProgress: progress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(progress, "change", (v) => {
    const next = resolveChapterIndex(v);
    if (next !== chapterIdxRef.current) {
      chapterIdxRef.current = next;
      setChapterIdx(next);
    }
  });

  const handlePointerMove = useCallback((e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    pointerRef.current = {
      nx: px / rect.width,
      ny: py / rect.height,
      px,
      py,
      active: true,
    };
  }, []);

  const handlePointerLeave = useCallback(() => {
    pointerRef.current.active = false;
  }, []);

  // Main real-time WebGL2 + Optical Silk Canvas Loop
  useEffect(() => {
    if (reduced) return;
    const stage = stageRef.current;
    const bgCanvas = bgCanvasRef.current;
    const fgCanvas = fgCanvasRef.current;
    if (!stage || !bgCanvas || !fgCanvas) return;

    const field = new ConsciousFieldEngine(bgCanvas);
    const renderer = new GraphRenderer(fgCanvas);
    const baseLayout = LAYOUTS.A;

    renderer.setEdges(
      baseLayout.edges.map((e) => ({
        id: e.id,
        from: e.from,
        to: e.to,
        idx: e.idx,
        preview: e.preview,
        opacity: 1,
      }))
    );

    const liveNodes = new Map();
    for (const n of baseLayout.nodes) {
      liveNodes.set(n.id, {
        id: n.id,
        x: n.x,
        y: n.y,
        kind: n.kind,
        opacity: 1,
        visible: true,
        focusVal: 1,
        preview: n.preview,
      });
    }

    let width = stage.clientWidth || 1280;
    let height = stage.clientHeight || 720;
    const resizeAll = () => {
      width = Math.max(1, stage.clientWidth || window.innerWidth);
      height = Math.max(1, stage.clientHeight || window.innerHeight);
      field.resize(width, height);
      renderer.resize(width, height);
    };
    resizeAll();

    const ro = new ResizeObserver(resizeAll);
    ro.observe(stage);

    const initCam = fitCamera(baseLayout, null, width, height, false);
    const cam = { tx: initCam.tx, ty: initCam.ty, scale: initCam.scale };

    const EMPTY_STATES = {};
    const EMPTY_FOCUS = new Set();
    let hoveredId = null;
    let pulsePhase = 0;
    let lastTs = performance.now();
    let rafId = 0;

    const frame = (now) => {
      rafId = requestAnimationFrame(frame);
      if (!inViewRef.current || (typeof document !== "undefined" && document.hidden)) {
        lastTs = now;
        return;
      }

      const dt = Math.min((now - lastTs) / 1000, 0.06);
      lastTs = now;
      pulsePhase = (pulsePhase + dt * 1.15) % 628.318;

      const idx = chapterIdxRef.current;
      const spec = ACT_SPECS[idx] || ACT_SPECS[0];
      const targetLayout = LAYOUTS[spec.layout];
      const coreBottomOffset = width < 768 ? 60 : 72;

      renderer.setGraphConfig(TREE, spec.accent);

      const camTarget = fitCamera(
        targetLayout,
        spec.focused,
        width,
        height,
        spec.centerStage
      );

      const kPos = 1 - Math.exp(-dt * 5.2);
      const kCam = 1 - Math.exp(-dt * 4.8);
      const kFocus = 1 - Math.exp(-dt * 6.0);

      cam.tx += (camTarget.tx - cam.tx) * kCam;
      cam.ty += (camTarget.ty - cam.ty) * kCam;
      cam.scale += (camTarget.scale - cam.scale) * kCam;

      // Hit-test pointer for subtle hover feedback without React re-renders
      hoveredId = null;
      const ptr = pointerRef.current;
      if (ptr.active && width >= 768) {
        const wx = (ptr.px - cam.tx) / cam.scale;
        const wy = (ptr.py - cam.ty) / cam.scale;
        let bestDist = 42;
        liveNodes.forEach((ln) => {
          const d = Math.hypot(ln.x - wx, ln.y - wy);
          if (d < bestDist) {
            bestDist = d;
            hoveredId = ln.id;
          }
        });
      }

      liveNodes.forEach((ln, id) => {
        const tgt = targetLayout.map.get(id);
        if (!tgt) return;
        ln.x += (tgt.x - ln.x) * kPos;
        ln.y += (tgt.y - ln.y) * kPos;

        const targetFocus =
          spec.focused && spec.focused.size > 0
            ? spec.focused.has(id)
              ? 1
              : spec.dimAlpha
            : 1;
        ln.focusVal += (targetFocus - ln.focusVal) * kFocus;
      });

      field.drawFrame({
        width,
        height,
        dtSeconds: dt,
        calm: false,
        rootId: ROOT_ID,
        tree: TREE,
        nodeMap: liveNodes,
        camera: cam,
        selectedId: spec.selectedId,
        hoveredId,
        focusedIds: spec.focused || EMPTY_FOCUS,
        cursorNormX: ptr.nx,
        cursorNormY: ptr.ny,
        cursorActive: ptr.active,
        accentHex: spec.accent,
        coreAwake: spec.coreAwake,
        hasPending: spec.hasPending,
        listening: spec.listening,
        coreBottomOffset,
      });

      renderer.drawFrame(
        liveNodes,
        cam,
        spec.selectedId,
        hoveredId,
        EMPTY_STATES,
        pulsePhase,
        spec.focused || undefined,
        {
          awake: spec.coreAwake,
          hasPending: spec.hasPending,
          pendingNodeId: "content.approval",
          rootId: ROOT_ID,
          calm: false,
          listening: spec.listening,
          lens: spec.layout,
          coreBottomOffset,
        },
        field.isSupported()
      );
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      field.destroy();
      renderer.destroy();
    };
  }, [reduced]);

  const jumpToChapter = (idx) => {
    const el = sectionRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const travel = Math.max(0, el.offsetHeight - window.innerHeight);
    const targetFrac = CHAPTER_STOP_FRACTIONS[idx] ?? 0.08;
    window.scrollTo({ top: top + travel * targetFrac, behavior: "smooth" });
  };

  const chapter = RADAR_CINEMA.chapters[chapterIdx];
  const actSpec = ACT_SPECS[chapterIdx] || ACT_SPECS[0];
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

      <div
        ref={stageRef}
        className={styles.stickyStage}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        {/* True WebGL2 Deep Starfield & Optical Caustic Conscious Field */}
        <canvas ref={bgCanvasRef} className={styles.bgCanvas} aria-hidden="true" />

        {/* True Retina Crystal Constellation, Stardust Leaves & Silk Filaments */}
        <canvas ref={fgCanvasRef} className={styles.fgCanvas} aria-hidden="true" />

        {/* Seamless #030405 -> #000000 -> #030405 dissolve edges */}
        <div className={styles.edgeTopFade} aria-hidden="true" />
        <div className={styles.edgeBottomFade} aria-hidden="true" />

        {/* Subtle centered lens tabs below site Nav (zero overlap) */}
        <div className={styles.lensBar} role="tablist" aria-label="Radar optical lenses">
          {RADAR_CINEMA.lenses.map((lens) => {
            const active = chapter.lens === lens.name;
            return (
              <button
                key={lens.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => jumpToChapter(lens.chapters[0])}
                className={`${styles.lensTab} ${active ? styles.lensTabActive : ""}`}
                style={
                  active
                    ? { color: "#F2EFE9", borderBottomColor: lens.color }
                    : { color: "rgba(242, 239, 233, 0.42)", borderBottomColor: "transparent" }
                }
              >
                {lens.name}
              </button>
            );
          })}
        </div>

        {/* Borderless Floating Left Telemetry Text on Diffused Glass Veil (Acts 01, 03, 04) */}
        {!isReflection && (
          <motion.div
            key={chapter.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            className={styles.openProjection}
            style={{ "--proj-accent": chapter.accent }}
          >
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

        {/* Borderless Conscious Reflection Wake UI (Act 02) */}
        {isReflection && (
          <motion.div
            key="reflection-wake"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className={styles.reflectionDock}
          >
            <div className={styles.dockStatusRow}>
              <span
                className={styles.specDot}
                style={{ backgroundColor: chapter.accent }}
                aria-hidden="true"
              />
              <span>PULSE · 1 AWAITING YES / NO</span>
            </div>
            <h2 className={styles.dockPrompt}>{chapter.dockPrompt}</h2>
            <div className={styles.dockPillsRow}>
              {chapter.dockPills.map((pill, i) => (
                <span
                  key={pill}
                  className={`${styles.dockPill} ${i === 0 ? styles.dockPillPrimary : ""}`}
                >
                  • {pill}
                </span>
              ))}
            </div>
            <div className={styles.dockInputLine}>Ask or tell Reflection anything…</div>
          </motion.div>
        )}

        {/* Whisper label above dormant plasma orb */}
        {!isReflection && (
          <span
            className={styles.orbWhisper}
            style={{ color: chapter.accent }}
            aria-hidden="true"
          >
            1 DECISION WAITING · SCROLL
          </span>
        )}

        {/* Real WebGL2 3D Gyroid Hopf-Filament Conscious Energy Core */}
        <div className={styles.orbAnchor} aria-hidden="true">
          <LivingOrbSlot
            mood={actSpec.orbMood}
            sizePx={isMobile ? 92 : 112}
            accent={chapter.accent}
            paused={!inView}
          />
        </div>
      </div>
    </section>
  );
}
