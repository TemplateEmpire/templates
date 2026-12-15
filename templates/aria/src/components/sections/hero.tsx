/* DEMO_CONTENT */
/*
 * This section contains sample marketing copy for demonstration.
 * Replace all text and claims with your own before publishing.
 * See DEMO_CONTENT.md for the complete replacement checklist.
 */
"use client";

import { ArrowRight, Pause, Play, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { OrbBg } from "@/components/ui/orb-bg";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { useMotionPreference } from "@/hooks/use-motion-preference";
import { SITE_CONFIG } from "@/lib/site-config";

const STREAMING_PHRASES = [
  "a social launch thread",
  "a product launch email",
  "a landing page copy",
  "a technical proposal",
  "stakeholder pitch slides",
  "user onboarding docs",
];

/* DEMO_CONTENT - fictional brand wordmarks. Designed as monochrome SVG marks
 * inheriting `currentColor` from the ticker (muted-foreground tone). Names
 * are kit-local fictional brands; replace with real customer wordmarks
 * (with permission) before publishing. */
const TRUST_LOGOS: Array<{ name: string; wordmark: React.ReactNode }> = [
  {
    name: "Atlas",
    wordmark: (
      <>
        <circle cx="14" cy="16" r="7" fill="none" opacity="0.32" />
        <path d="M14 9v14M7 16h14" fill="none" opacity="0.32" />
        <text x="28" y="21" stroke="none" fontFamily="Inter, ui-sans-serif, system-ui" fontSize="16" fontWeight="700" letterSpacing="0.3">
          Atlas
        </text>
      </>
    ),
  },
  {
    name: "Cipher",
    wordmark: (
      <>
        <text x="8" y="21" stroke="none" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="13" fontWeight="700" letterSpacing="1.6">
          CIPHER
        </text>
        <path d="M82 12v8M86 12v8M90 12v8" fill="none" opacity="0.38" />
      </>
    ),
  },
  {
    name: "Nimbus",
    wordmark: (
      <>
        <path d="M10 19c0-3 2-5 5-5 1-3 4-5 7-4 3 1 4 4 4 6 2 0 4 1 4 3 0 2-2 3-4 3H12c-1 0-2-1-2-3Z" opacity="0.26" />
        <text x="42" y="21" stroke="none" fontFamily="Inter, ui-sans-serif, system-ui" fontSize="15" fontWeight="650" letterSpacing="0.4">
          nimbus
        </text>
      </>
    ),
  },
  {
    name: "Quanta",
    wordmark: (
      <>
        <circle cx="14" cy="16" r="6" fill="none" opacity="0.34" />
        <circle cx="14" cy="16" r="2.2" opacity="0.55" />
        <text x="26" y="21" stroke="none" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="14" fontWeight="700" letterSpacing="0.8">
          QUANTA
        </text>
      </>
    ),
  },
  {
    name: "Spectra",
    wordmark: (
      <>
        <path d="M8 21c5-12 11-12 16 0" fill="none" opacity="0.42" />
        <text x="30" y="21" stroke="none" fontFamily="Inter, ui-sans-serif, system-ui" fontSize="16" fontWeight="600" fontStyle="italic">
          Spectra
        </text>
      </>
    ),
  },
  {
    name: "Theorem",
    wordmark: (
      <>
        <path d="M9 23 16 7l7 16M11.5 17h9" fill="none" opacity="0.34" />
        <text x="28" y="21" stroke="none" fontFamily="Inter, ui-sans-serif, system-ui" fontSize="14" fontWeight="700" letterSpacing="0.4">
          Theorem
        </text>
      </>
    ),
  },
  {
    name: "Hyphen",
    wordmark: (
      <>
        <path d="M8 16h6M22 16h6" fill="none" strokeWidth="2" opacity="0.55" />
        <text x="34" y="21" stroke="none" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="14" fontWeight="700" letterSpacing="0.6">
          HYPHEN
        </text>
      </>
    ),
  },
  {
    name: "Lattice",
    wordmark: (
      <>
        <path d="M9 9h18v14H9zM9 14h18M9 18h18M15 9v14M21 9v14" fill="none" opacity="0.30" />
        <text x="36" y="21" stroke="none" fontFamily="Inter, ui-sans-serif, system-ui" fontSize="15" fontWeight="700">
          Lattice
        </text>
      </>
    ),
  },
];

// Defer below-the-fold + GSAP/Motion-bound components off the main bundle so
// mobile LCP is not gated by code the headline does not need to paint.
const StreamingText = dynamic(
  () => import("@/components/ui/streaming-text").then((m) => ({ default: m.StreamingText })),
  {
    ssr: false,
    loading: () => <span className="font-medium text-foreground">{STREAMING_PHRASES[0]}</span>,
  },
);

const LogoTicker = dynamic(
  () => import("@/components/ui/logo-ticker").then((m) => ({ default: m.LogoTicker })),
  { ssr: false, loading: () => null },
);

export function Hero() {
  const video = useHeroVideoController();
  const [demoOpen, setDemoOpen] = useState(false);

  return (
    <>
      <section className="relative flex min-h-screen flex-col overflow-hidden px-6 pt-32 pb-24 md:pb-32">
        <OrbBg className="absolute inset-0 z-0 overflow-hidden" />

        <div className="pointer-events-none absolute inset-0 z-[1]" aria-hidden="true">
          <div className="section-grid-overlay absolute inset-0" />
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center">
          <div className="flex w-full flex-col items-center gap-10 md:flex-row md:items-center md:gap-10 lg:gap-12">
            <HeroCopy motionEnabled={video.motionEnabled} onWatchDemo={() => setDemoOpen(true)} />
            <HeroVideoPanel {...video} />
          </div>
        </div>
      </section>
      <DemoLightbox open={demoOpen} onClose={() => setDemoOpen(false)} />
    </>
  );
}

function HeroCopy({ motionEnabled, onWatchDemo }: { motionEnabled: boolean; onWatchDemo: () => void }) {
  return (
    <div className="w-full md:flex-[1.15] md:min-w-0">
      <div className="animate-enter mb-8">
        <Badge className="gap-1.5 px-4 py-1.5 text-xs">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-(--brand-accent) animate-pulse" />
          Introducing {SITE_CONFIG.name} AI - Now in public beta
        </Badge>
      </div>

      {/* Caps at 72px (text-7xl). It ran to 96px, which pushed the three phrases
            into a staccato stack and left little room for the subhead and CTAs
            above the fold. The reference cohort sits at 56-80px. */}
        <h1 className="animate-enter-lcp mb-6 font-display text-5xl font-normal leading-[1.05] tracking-tight sm:text-6xl md:text-7xl">
        Write <span className="hero-accent">faster.</span>{" "}
        Think <span className="hero-accent">deeper.</span>{" "}
        Ship <span className="hero-accent">smarter.</span>
      </h1>

      <p className="mb-10 max-w-xl text-lg text-muted-foreground" style={{ minHeight: "3.5rem" }}>
        The AI assistant that helps you write{" "}
        <StreamingText
          phrases={STREAMING_PHRASES}
          disabled={!motionEnabled}
          className="font-medium text-foreground"
        />
      </p>

      <HeroActions onWatchDemo={onWatchDemo} />
      <HeroTrustTicker />
    </div>
  );
}

function HeroActions({ onWatchDemo }: { onWatchDemo: () => void }) {
  return (
    <div className="animate-enter animate-delay-500 mb-12 flex flex-col items-start gap-3 sm:flex-row">
      <Button asChild size="lg" className="w-full sm:w-auto group shadow-[0_0_30px_var(--brand-glow)]">
        <Link href="/register/" prefetch={false}>
          Start for free
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </Button>
      <Button variant="glass" size="lg" className="w-full sm:w-auto gap-2" onClick={onWatchDemo}>
          <Play className="h-4 w-4" />
          Watch demo
      </Button>
    </div>
  );
}

function DemoLightbox({ open, onClose }: { open: boolean; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement | null>(null);

  useFocusTrap(panelRef, open);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 px-4 py-8 backdrop-blur-xl" role="dialog" aria-modal="true" aria-label="Product demo video">
      <button type="button" className="absolute inset-0 cursor-default" aria-label="Close demo video" onClick={onClose} tabIndex={-1} />
      <div ref={panelRef} tabIndex={-1} className="relative w-full max-w-5xl overflow-hidden rounded-2xl border border-(--glass-15) bg-(--bg-surface) shadow-2xl">
        <div className="flex items-center justify-between border-b border-(--glass-8) px-4 py-3">
          <p className="text-sm font-medium text-(--text-primary)">Product demo</p>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-xl text-(--text-tertiary) transition-colors hover:bg-(--glass-8) hover:text-(--text-primary)"
            aria-label="Close demo video"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <video
          autoPlay
          controls
          loop
          muted
          playsInline
          poster="/assets/product-demo-poster.png"
          className="block w-full max-h-[calc(100vh-9rem)] bg-black object-contain"
        >
          <source src="/assets/product-demo.webm" type="video/webm" />
          <source src="/assets/product-demo.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video>
      </div>
    </div>
  );
}

function HeroTrustTicker() {
  return (
    <div className="animate-enter animate-delay-750 hidden flex-col items-start gap-4 md:flex">
      <p className="text-xs text-foreground uppercase tracking-widest">
        Works alongside the tools teams already use
      </p>
      <LogoTicker logos={TRUST_LOGOS} speed={35} className="w-full max-w-md" />
    </div>
  );
}

type HeroVideoController = ReturnType<typeof useHeroVideoController>;

function HeroVideoPanel({
  isPlaying,
  motionEnabled,
  mountVideo,
  onVideoPause,
  onVideoPlay,
  toggleVideo,
  videoFrameRef,
  videoRef,
}: HeroVideoController) {
  return (
    <div className="animate-enter animate-delay-300 relative hidden md:flex md:flex-[1.1] md:min-w-0 md:items-center md:justify-center">
      <div ref={videoFrameRef} className="hero-video-frame relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-surface)]">
        {mountVideo && (
          <>
            {/* <source> children render beneath a stable <video> parent that
                ITSELF mounts/unmounts as a unit (see useHeroVideoController
                for the viewport gate). <source> is never added/removed
                under a stable <video> parent. That pattern triggered
                "Node.removeChild" errors on resize/zoom because the browser's
                media controller reorders <source> nodes internally and
                React's diff bailed on the unexpected positions. Mounting
                the whole <video> as one tree avoids that hazard entirely. */}
            <video
              ref={videoRef}
              autoPlay={motionEnabled}
              loop
              muted
              playsInline
              preload="none"
              poster="/assets/product-demo-poster.png"
              onPause={onVideoPause}
              onPlay={onVideoPlay}
              className="h-full w-full bg-(--bg-surface)"
            >
              <source src="/assets/product-demo.webm" type="video/webm" />
              <source src="/assets/product-demo.mp4" type="video/mp4" />
              Your browser does not support the video tag.
            </video>
            <button
              type="button"
              onClick={toggleVideo}
              aria-label={isPlaying ? "Pause product demo video" : "Play product demo video"}
              className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full border border-(--glass-15) bg-(--overlay-bg) text-(--overlay-fg) backdrop-blur-md transition-colors hover:bg-(--overlay-bg)/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function useHeroVideoController() {
  const { motionEnabled } = useMotionPreference();
  const videoRef = useRef<HTMLVideoElement>(null);
  const videoFrameRef = useRef<HTMLDivElement>(null);
  const userPausedRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [videoVisible, setVideoVisible] = useState(true);
  /* Gate the <video> mount on hydration AND desktop viewport so:
   * - SSR markup never includes the <video> tag (avoids the muted-autoplay
   *   browser optimisation eagerly fetching the ~1.7 MB demo asset before
   *   useMotionPreference flips autoplay off post-hydration)
   * - Mobile never mounts the asset at all; preload="none" doesn't
   *   guarantee zero bytes (some UAs still fetch poster/metadata even
   *   when the parent is display:none)
   *
   * The whole <video> block, including its <source> children, mounts
   * and unmounts together. <source> nodes are NEVER added/removed under
   * a stable <video> parent, which is what previously caused the
   * Node.removeChild reconciliation errors on resize/zoom (the browser's
   * media controller reorders <source> children internally and React's
   * diff bailed when it saw the unexpected positions). */
  const [mountVideo, setMountVideo] = useState(false);

  const playVideo = useCallback(async (video: HTMLVideoElement) => {
    try {
      await video.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setMountVideo(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const frame = videoFrameRef.current;
    let visibleInViewport = true;
    const updateVisibility = () => {
      setVideoVisible(document.visibilityState === "visible" && visibleInViewport);
    };

    updateVisibility();
    const handleVisibilityChange = () => updateVisibility();
    document.addEventListener("visibilitychange", handleVisibilityChange);

    let observer: IntersectionObserver | null = null;
    if (frame && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        ([entry]) => {
          visibleInViewport = entry?.isIntersecting ?? true;
          updateVisibility();
        },
        { threshold: 0.15 },
      );
      observer.observe(frame);
    }

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const shouldPlay = motionEnabled && videoVisible && !userPausedRef.current;
    if (!shouldPlay) {
      video.pause();
    } else if (video.paused) {
      void playVideo(video);
    }
  }, [motionEnabled, playVideo, videoVisible]);

  const toggleVideo = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      userPausedRef.current = false;
      if (motionEnabled && videoVisible) void playVideo(video);
    } else {
      userPausedRef.current = true;
      video.pause();
    }
  };

  return {
    isPlaying,
    motionEnabled,
    mountVideo,
    onVideoPause: () => setIsPlaying(false),
    onVideoPlay: () => setIsPlaying(true),
    toggleVideo,
    videoFrameRef,
    videoRef,
  };
}
