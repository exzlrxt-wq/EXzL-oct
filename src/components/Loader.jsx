"use client";

import { useEffect, useState, useRef } from "react";

const GLYPHS = ["✧", "✦", "⟡", "◈", "⏣", "⎔", "⌑", "⍟", "⎈", "⎊", "⌖", "⍚", "🜁", "🜄", "🜂", "🜃", "🜔", "🜍"];

export default function Loader() {
  const [phase, setPhase] = useState(-2); // -2 = opaque SSR blocker (first visit only), 3 = skip entirely
  const canvasRef = useRef(null);
  const [scan, setScan] = useState(0);
  const scanRef = useRef(null);
  const scanStart = useRef(null);
  const SCAN_DUR = 650;

  const rafRef = useRef(null);
  const videoTimers = useRef(null);
  const particlesInit = useRef(false);

  // Mount logic: check played state and handle cleanup
  useEffect(() => {
    const played = sessionStorage.getItem("exzlr_loader_played") === "true";
    if (!played) {
      setPhase(0); // Auto-start animation directly
    } else {
      // Already played — skip the Loader entirely.
      // GlobalTransition handles the page-change overlay; we don't need another one.
      setPhase(3);
    }

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (scanRef.current) cancelAnimationFrame(scanRef.current);
      if (videoTimers.current) {
        clearTimeout(videoTimers.current.tPart);
        clearTimeout(videoTimers.current.tScan);
      }
    };
  }, []);

  // Write to sessionStorage when loader finishes
  useEffect(() => {
    if (phase === 3) {
      sessionStorage.setItem("exzlr_loader_played", "true");
    }
  }, [phase]);


  // Particles animation frame loop (active during phase 1 & 2)
  useEffect(() => {
    if (phase !== 1 && phase !== 2) return;
    if (particlesInit.current) return;
    particlesInit.current = true;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });

    const W = window.innerWidth;
    const H = window.innerHeight;
    const isMobile = W < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width  = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const run = async () => {
      const serifFont = getComputedStyle(document.documentElement).getPropertyValue("--font-cormorant").trim() || "'Cormorant Garamond', serif";
      const fontSize = isMobile ? Math.min(W * 0.22, 92) : Math.min(W * 0.18, 180);

      if (document.fonts && document.fonts.ready) {
        await Promise.race([
          document.fonts.load(`700 ${fontSize}px ${serifFont}`).then(() => document.fonts.ready),
          new Promise((resolve) => setTimeout(resolve, 350)),
        ]);
      }
      if (!particlesInit.current) return;

      const off   = document.createElement("canvas");
      off.width   = W;
      off.height  = H;
      const oCtx  = off.getContext("2d", { willReadFrequently: true });

      oCtx.fillStyle = "black";
      oCtx.fillRect(0, 0, W, H);
      oCtx.fillStyle = "white";

      oCtx.font          = `700 ${fontSize}px ${serifFont}`;
      oCtx.textAlign     = "center";
      oCtx.textBaseline  = "middle";
      oCtx.letterSpacing = "-0.04em";
      oCtx.fillText("EXZLR", W / 2, H / 2);

      const imgData   = oCtx.getImageData(0, 0, W, H).data;
      const particles = [];

      const step     = isMobile ? 3 : 4;

      for (let y = 0; y < H; y += step) {
        for (let x = 0; x < W; x += step) {
          const i = (y * W + x) * 4;
          if (imgData[i] > 100) {
            particles.push({
              tx: x,
              ty: y,
              angle:     Math.random() * Math.PI * 2,
              radius:    Math.max(W, H) * (isMobile ? 0.5 + Math.random() * 0.3 : 0.8 + Math.random() * 0.5),
              spinSpeed: 0.024 + Math.random() * 0.03,
              speed:     isMobile ? 0.032 + Math.random() * 0.022 : 0.020 + Math.random() * 0.018,
              progress:  0,
              delay:     Math.random() * (isMobile ? 12 : 24),
              glyphIdx:  Math.floor(Math.random() * GLYPHS.length),
              isZ:       x > W * 0.42 && x < W * 0.58,
            });
          }
        }
      }

      // Pre-render each glyph once per color onto tiny offscreen sprites so draw() uses fast drawImage blits instead of per-frame fillText
      const glyphPx = isMobile ? 8 : 9;
      const spriteBox = 16;
      const spriteHalf = spriteBox / 2;
      const palette = [
        "rgba(96, 117, 84, 0.55)",  // 0: swirling moss
        "rgba(95, 138, 107, 0.95)", // 1: settled Z accent
        "rgba(240, 237, 230, 0.95)",// 2: settled ivory
      ];
      const sprites = palette.map((color) =>
        GLYPHS.map((g) => {
          const sc = document.createElement("canvas");
          sc.width = spriteBox * dpr;
          sc.height = spriteBox * dpr;
          const sctx = sc.getContext("2d");
          sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          sctx.font = `${glyphPx}px ${serifFont}`;
          sctx.textAlign = "center";
          sctx.textBaseline = "middle";
          sctx.fillStyle = color;
          sctx.fillText(g, spriteHalf, spriteHalf);
          return sc;
        })
      );

      let frame = 0;

      const draw = () => {
        if (!particlesInit.current) return;
        ctx.fillStyle = "#0b0a09";
        ctx.fillRect(0, 0, W, H);

        const cx = W / 2;
        const cy = H / 2;

        for (let k = 0; k < particles.length; k++) {
          const p = particles[k];
          if (frame > p.delay) {
            p.progress += p.speed;
            if (p.progress > 1) p.progress = 1;
          }
          const inv           = 1 - p.progress;
          const ease          = 1 - inv * inv * inv;
          p.angle            += p.spinSpeed * (1 - ease * 0.8);
          const currentRadius = p.radius * (1 - ease);
          const swirlX        = cx + Math.cos(p.angle) * currentRadius;
          const swirlY        = cy + Math.sin(p.angle) * currentRadius;
          let currentX        = swirlX * (1 - ease) + p.tx * ease;
          let currentY        = swirlY * (1 - ease) + p.ty * ease;

          let colorIdx = 0;
          if (ease === 1) {
            colorIdx = p.isZ ? 1 : 2;
            currentX += Math.sin(frame * 0.05 + p.tx) * 0.5;
            currentY += Math.cos(frame * 0.05 + p.ty) * 0.5;
          }

          ctx.drawImage(
            sprites[colorIdx][p.glyphIdx],
            currentX - spriteHalf,
            currentY - spriteHalf,
            spriteBox,
            spriteBox
          );
        }
        frame++;
        rafRef.current = requestAnimationFrame(draw);
      };

      draw();
    };

    run();
  }, [phase]);

  // Global unmount cleanup for particles
  useEffect(() => {
    return () => {
      particlesInit.current = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  // Trigger animation timeline directly (no video)
  useEffect(() => {
    if (phase === 0) {
      setPhase(1);
      const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
      const waitTime = isMobile ? 1300 : 2400;
      const scanDur  = isMobile ? 480 : SCAN_DUR;

      const tScan = setTimeout(() => {
        setPhase(2);
        scanStart.current = performance.now();
        function animScan(now) {
          const p = Math.min((now - scanStart.current) / scanDur, 1);
          setScan(p);
          if (p < 1) {
            scanRef.current = requestAnimationFrame(animScan);
          } else {
            setPhase(3);
          }
        }
        scanRef.current = requestAnimationFrame(animScan);
      }, waitTime);
      videoTimers.current = { tScan };
    }
  }, [phase]);

  if (phase === 3) return null;

  const scanLine = `${scan * 100}%`;

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 99990, pointerEvents: phase === 2 ? "none" : "auto" }}>
      {/* Phase -2: Opaque blocker for SSR to prevent glimpse */}
      {phase === -2 && (
        <div style={{ position: "absolute", inset: 0, background: "#0b0a09", zIndex: 10 }} />
      )}

      {/* Phase 0, 1 & 2: Canvas overlay */}
      {(phase === 0 || phase === 1 || phase === 2) && (
        <div style={{
          position: "absolute", inset: 0,
          background: "#0b0a09",
          clipPath: phase === 2 ? `inset(${scanLine} 0 0 0)` : "inset(0 0 0 0)",
          transition: "none",
          zIndex: 1,
        }}>
          <canvas
            ref={canvasRef}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              zIndex: 2,
              pointerEvents: "none",
              opacity: (phase === 1 || phase === 2) ? 1 : 0,
              transition: "opacity 0.5s ease",
            }}
          />
        </div>
      )}

      {/* Scan line overlay */}
      {phase === 2 && (
        <div style={{
          position: "absolute", left: 0, right: 0, top: scanLine, height: "2px",
          background: "linear-gradient(to right, transparent 0%, var(--vine) 15%, var(--ink) 50%, var(--vine) 85%, transparent 100%)",
          boxShadow: "0 0 24px 4px rgba(95, 138, 107, .55), 0 0 60px 8px rgba(95, 138, 107, .18)",
          zIndex: 10, transform: "translateY(-1px)",
        }} />
      )}
    </div>
  );
}
