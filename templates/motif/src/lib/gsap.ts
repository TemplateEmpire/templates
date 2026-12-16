"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TextPlugin } from "gsap/TextPlugin";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, TextPlugin, SplitText);

// Respect prefers-reduced-motion globally
if (typeof globalThis !== "undefined") {
  const mq = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
  if (mq?.matches) {
    gsap.globalTimeline.timeScale(0);
  }
}

export { gsap, ScrollTrigger, TextPlugin, SplitText };
