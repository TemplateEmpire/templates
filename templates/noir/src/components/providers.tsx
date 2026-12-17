"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { MotionConfig } from "motion/react";
import { LenisProvider } from "@/components/providers/lenis-provider";
import { PageTransition } from "@/lib/gsap-toolkit";

type Theme = "dark" | "light";

interface ThemeContextValue {
  resolvedTheme: Theme;
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}

const THEME_STORAGE_KEY = "noir-theme";

const ThemeContext = createContext<ThemeContextValue>({
  resolvedTheme: "dark",
  toggleTheme: () => {},
  setTheme: () => {},
});

function getStoredTheme(): Theme {
  return window.localStorage.getItem(THEME_STORAGE_KEY) === "light" ? "light" : "dark";
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  const update = () => {
    const toRemove = theme === "dark" ? "light" : "dark";
    if (root.classList.contains(toRemove) || !root.classList.contains(theme)) {
      root.classList.remove(toRemove);
      root.classList.add(theme);
    }
  };
  if ("startViewTransition" in document) {
    const transition = (document as unknown as { startViewTransition: (fn: () => void) => { ready: Promise<void> } }).startViewTransition(update);
    /* Circular clip-path reveal radiating from the toggle button position */
    transition.ready.then(() => {
      const x = getComputedStyle(root).getPropertyValue("--vt-x").trim() || "50%";
      const y = getComputedStyle(root).getPropertyValue("--vt-y").trim() || "50%";
      root.animate(
        { clipPath: [`circle(0% at ${x} ${y})`, `circle(150% at ${x} ${y})`] },
        { duration: 600, easing: "cubic-bezier(0.4, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" },
      );
    }).catch(() => { /* transition skipped */ });
  } else {
    update();
  }
}

export function useTheme() {
  return useContext(ThemeContext);
}

export function ThemeScript() {
  const script = `(function(){try{var stored=localStorage.getItem("${THEME_STORAGE_KEY}")||"dark";var theme=stored==="light"?"light":"dark";document.documentElement.classList.remove("light","dark");document.documentElement.classList.add(theme);}catch(error){document.documentElement.classList.add("dark");}})();`;
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}

function ThemeProvider({ children }: { children: ReactNode }) {
  const [resolvedTheme, setResolvedTheme] = useState<Theme>("dark");

  // <ThemeScript> has already set the class on <html>. Read the saved choice
  // after hydration so the first render matches the server markup.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setResolvedTheme(getStoredTheme());
  }, []);

  const setTheme = useCallback((theme: Theme) => {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    applyTheme(theme);
    setResolvedTheme(theme);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  }, [resolvedTheme, setTheme]);

  const value = useMemo(
    () => ({ resolvedTheme, toggleTheme, setTheme }),
    [resolvedTheme, setTheme, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function Providers({ children }: { children: ReactNode }) {
  // MotionConfig is intentionally kept at the root rather than scoped to route
  // layouts via <MotionScope>. Reasoning:
  //
  // • <PageTransition> wraps every route here, and it uses raw `motion.*` for
  //   the crossfade variant. It does call `useReducedMotion()` itself, but
  //   moving MotionConfig per-layout would skip the root transition.
  // • <SiteHeader> uses AnimatePresence for the mobile nav panel mount/unmount
  //   and does NOT internally check `useReducedMotion`, so it relies on this
  //   MotionConfig for reduced-motion safety.
  // • <CartDrawer> (lazy-loaded from SiteHeader) uses AnimatePresence for the
  //   drawer mount/unmount and also relies on this MotionConfig.
  //
  // The bulk of the marketing entry-animation surface has been migrated to CSS
  // keyframes (see globals.css `.animate-*` utilities + `<Reveal>` pure-CSS
  // wrapper), so MotionConfig is only doing real work on routes that actually
  // mount one of the three components above.
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <LenisProvider>
          <PageTransition variant="crossfade" duration={0.45}>
            {children}
          </PageTransition>
        </LenisProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
