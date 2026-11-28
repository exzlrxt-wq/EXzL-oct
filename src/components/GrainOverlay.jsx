"use client";

import { useEffect, useRef, useState } from "react";

// Pre-bake a tiny 128x128 film-grain tile once on mount instead of running
// a full-viewport SVG feTurbulence filter over every composited frame.
// Skip on mobile/coarse-pointer viewports so fullscreen soft-light blending never slows touch scroll or 60fps video.
export default function GrainOverlay() {
  const ref = useRef(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const isMobileOrCoarse =
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 900px), (pointer: coarse)").matches;
    if (!isMobileOrCoarse) {
      setEnabled(true);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const el = ref.current;
    if (!el) return;

    const size = 128;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = ctx.createImageData(size, size);
    const data = img.data;
    for (let i = 0; i < data.length; i += 4) {
      const v = (Math.random() * 255) | 0;
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    el.style.backgroundImage = `url("${canvas.toDataURL("image/png")}")`;
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={ref}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999999,
        pointerEvents: "none",
        backgroundRepeat: "repeat",
        backgroundSize: "128px 128px",
        // Soft-light prevents lifting deep black levels on dark UI videos while keeping film grain on midtones
        mixBlendMode: "soft-light",
        opacity: 0.028,
      }}
    />
  );
}
