"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TextPlugin } from "gsap/TextPlugin";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, TextPlugin, SplitText);

// Respect prefers-reduced-motion globally — read once and listen for changes.
//
// IMPORTANT: setting globalTimeline.timeScale(0) only freezes tweens that are
// dispatched THROUGH the global timeline. Tweens that are added to their own
// timeline, scoped via useGSAP, or driven by ScrollTrigger may bypass this
// gate. Each new GSAP tween/timeline added in this codebase MUST self-gate
// reduced motion locally — either skip the tween entirely or render the
// final state directly when the user prefers reduced motion. Treat this
// global gate as a belt-and-braces fallback, not the primary mechanism.
if (typeof globalThis !== "undefined") {
  const bridgeState = globalThis as typeof globalThis & {
    __forgeReducedMotionBridgeInitialized?: boolean;
  };
  const mq = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
  if (mq?.matches) gsap.globalTimeline.timeScale(0);
  if (mq && !bridgeState.__forgeReducedMotionBridgeInitialized) {
    bridgeState.__forgeReducedMotionBridgeInitialized = true;
    mq.addEventListener("change", (e) => {
      gsap.globalTimeline.timeScale(e.matches ? 0 : 1);
    });
  }
}

export { gsap, ScrollTrigger, TextPlugin, SplitText };
