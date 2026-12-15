"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TextPlugin } from "gsap/TextPlugin";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, TextPlugin, SplitText);

// Respect prefers-reduced-motion globally — skip new tweens to their end state
// rather than freezing the global timeline (a frozen timeline can strand a
// pre-registered tween at its start). Each gsap-toolkit hook also short-
// circuits before creating tweens, so this is belt-and-braces.
const DEFAULT_DURATION = 0.5;
if (typeof globalThis !== "undefined") {
  const mq = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
  if (mq?.matches) {
    gsap.config({ autoSleep: 60 });
    gsap.defaults({ duration: 0 });
    ScrollTrigger.config({ ignoreMobileResize: true });
  }
  mq?.addEventListener("change", (e) => {
    if (e.matches) {
      gsap.defaults({ duration: 0 });
    } else {
      gsap.defaults({ duration: DEFAULT_DURATION });
    }
  });
}

export { gsap, ScrollTrigger, TextPlugin, SplitText };
