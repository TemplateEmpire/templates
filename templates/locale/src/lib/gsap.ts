"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TextPlugin } from "gsap/TextPlugin";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, TextPlugin, SplitText);

// Respect prefers-reduced-motion globally — read once and listen for changes
if (typeof globalThis !== "undefined") {
  const mq = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
  if (mq?.matches) gsap.globalTimeline.timeScale(0);
  mq?.addEventListener("change", (e) => {
    gsap.globalTimeline.timeScale(e.matches ? 0 : 1);
  });
}

export { gsap, ScrollTrigger, TextPlugin, SplitText };
