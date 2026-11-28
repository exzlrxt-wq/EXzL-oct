"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Viewport-aware video player that avoids downloading/decoding all 6 portfolio
 * videos concurrently on initial page load while still pre-buffering ahead of entry.
 * On desktop (`releaseWhenIdle=false`), preserves buffer once loaded and pauses off-screen.
 * On mobile (`releaseWhenIdle=true`), keeps at most one hardware video decoder open by
 * showing the crisp WebP poster image until the card enters center focus.
 */
export default function SmartVideo({ src, poster, className, active, releaseWhenIdle = false, eagerPoster = false }) {
  const videoRef = useRef(null);
  const [ioActive, setIoActive] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  const useIo = active === undefined;
  const isActive = useIo ? ioActive : active;
  const resolvedPoster = poster || (src && src.endsWith(".mp4") ? src.replace(/\.mp4$/, ".webp") : undefined);

  useEffect(() => {
    if (!useIo) return;
    const el = videoRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setIoActive(true);
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => setIoActive(entry.isIntersecting),
      { rootMargin: "450px 450px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [useIo]);

  useEffect(() => {
    if (releaseWhenIdle) {
      if (!isActive) setVideoReady(false);
      return;
    }
    const el = videoRef.current;
    if (!el) return;

    if (isActive) {
      if (!hasLoaded) setHasLoaded(true);
      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
    } else if (hasLoaded) {
      el.pause();
    }
  }, [isActive, hasLoaded, releaseWhenIdle]);

  if (releaseWhenIdle) {
    return (
      <>
        {resolvedPoster && (
          <img
            src={resolvedPoster}
            alt=""
            aria-hidden="true"
            className={className}
            loading={eagerPoster ? "eager" : "lazy"}
            decoding="async"
          />
        )}
        {isActive && (
          <video
            ref={videoRef}
            src={src}
            poster={resolvedPoster}
            className={className}
            autoPlay
            muted
            loop
            playsInline
            disablePictureInPicture
            disableRemotePlayback
            preload="auto"
            onPlaying={() => setVideoReady(true)}
            style={{
              opacity: videoReady ? 1 : 0,
              transition: "opacity 0.22s ease",
              zIndex: 1,
            }}
          />
        )}
      </>
    );
  }

  const shouldAttachSrc = hasLoaded || isActive;

  return (
    <video
      ref={videoRef}
      src={shouldAttachSrc ? src : undefined}
      poster={resolvedPoster}
      className={className}
      muted
      loop
      playsInline
      disablePictureInPicture
      disableRemotePlayback
      preload={isActive ? "auto" : shouldAttachSrc ? "metadata" : "none"}
    />
  );
}
