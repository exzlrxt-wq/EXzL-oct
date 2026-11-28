"use client";

import { useRef } from "react";
import { useInView } from "framer-motion";

/**
 * Renders text with a per-character vertical float animation.
 * Automatically pauses CSS animations while off-screen so GPU isn't animating hidden chars.
 * @param {{ text: string, delay?: number, useGradient?: boolean }} props
 */
export default function BFloatStr({ text, delay = 0, useGradient = false }) {
  const ref = useRef(null);
  const inView = useInView(ref, { amount: 0.05 });

  // Group characters by word so line breaks only occur at spaces, never mid-word on mobile
  const tokens = text.split(/(\s+)/);
  let cursor = 0;

  return (
    <span ref={ref} className={inView ? undefined : "bfloat-paused"} style={{ display: "inline-block" }}>
      {tokens.map((token, tIdx) => {
        const startIdx = cursor;
        cursor += token.length;

        if (!token) return null;
        if (/^\s+$/.test(token)) {
          return (
            <span key={`ws-${tIdx}`} style={{ whiteSpace: "pre-wrap" }}>
              {token}
            </span>
          );
        }

        return (
          <span key={`w-${tIdx}`} style={{ display: "inline-block", whiteSpace: "nowrap" }}>
            {token.split("").map((c, cIdx) => {
              const i = startIdx + cIdx;
              const gradStyles = useGradient ? {
                background: "linear-gradient(135deg, var(--ink) 0%, var(--olive-light) 30%, var(--acid) 65%, var(--moss) 100%)",
                backgroundSize: `${text.length * 100}% 100%`,
                backgroundPosition: `${(i / Math.max(1, text.length - 1)) * 100}% 0`,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              } : {};

              return (
                <span
                  key={`${c}-${i}`}
                  className="bfloat"
                  style={{
                    animationDelay: `${delay + i * 0.08}s`,
                    animationDuration: `${3.6 + (i % 3) * 0.3}s`,
                    whiteSpace: "pre",
                    ...gradStyles
                  }}
                >
                  {c}
                </span>
              );
            })}
          </span>
        );
      })}
    </span>
  );
}
