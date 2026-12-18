"use client";

import { useEffect, useRef, useState } from "react";

// Pre-bake a tiny 128x128 monochrome alpha grain tile once on mount.
// Uses pure source-over alpha compositing (NO mix-blend-mode) so laptops and
// Retina displays never pay full-viewport framebuffer readback cost over 60fps video.
export default function GrainOverlay() {
  const ref = useRef(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const skip =
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 900px), (pointer: coarse), (prefers-reduced-motion: reduce)").matches;
    if (!skip) {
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
      const bright = Math.random() > 0.5 ? 255 : 0;
      data[i] = bright;
      data[i + 1] = bright;
      data[i + 2] = bright;
      data[i + 3] = (Math.random() * 14) | 0;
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
        opacity: 0.55,
      }}
    />
  );
}
