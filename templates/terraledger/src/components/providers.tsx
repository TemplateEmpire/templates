"use client";

import { createContext, useContext, useEffect, useState, startTransition } from "react";
import { LenisProvider } from "@/components/providers/lenis-provider";

type Theme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: (e?: React.MouseEvent<HTMLButtonElement>) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  toggleTheme: () => undefined,
});

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

export function Providers({ children }: { children: React.ReactNode }) {
  // Always initialise to "light" so server and client first render agree (no hydration mismatch).
  // ThemeScript in <head> already applies the stored class before React hydrates.
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    // Sync React state from localStorage after mount without touching classList
    // (ThemeScript already set it correctly). Wrap in try/catch because
    // localStorage throws in privacy mode, sandboxed iframes, and when quota
    // is exceeded — in those cases we fall back to the default light theme.
    let stored: Theme = "light";
    try {
      stored = (localStorage.getItem("theme") as Theme) ?? "light";
    } catch {
      // localStorage unavailable; keep default
    }
    startTransition(() => {
      setTheme(stored);
    });
    document.documentElement.classList.toggle("dark", stored === "dark");
  }, []);

  function applyTheme(next: Theme) {
    setTheme(() => {
      try {
        localStorage.setItem("theme", next);
      } catch {
        // localStorage unavailable; theme still applied to DOM below
      }
      document.documentElement.classList.toggle("dark", next === "dark");
      return next;
    });
  }

  function toggleTheme(e?: React.MouseEvent<HTMLButtonElement>) {
    const next = theme === "light" ? "dark" : "light";
    const prefersReduced = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (!prefersReduced && document.startViewTransition && e) {
      document.documentElement.style.setProperty("--vt-x", `${e.clientX}px`);
      document.documentElement.style.setProperty("--vt-y", `${e.clientY}px`);
      document.startViewTransition(() => applyTheme(next));
    } else {
      applyTheme(next);
    }
  }

  // MotionConfig moved out of the root layout. Marketing surface mostly
  // migrated to CSS keyframes (see `.animate-*` utility classes in
  // globals.css); the dashboard and three auth routes (login, register,
  // forgot-password) still use raw `motion.*`, so they get their own
  // `<MotionScope>` wrapper (hardcoded `reducedMotion="user"`) at their
  // respective route-layout level — see
  // `src/components/layout/motion-scope.tsx`.
  //
  // Marketing components that still use raw motion.* (`about-counters`,
  // `pricing-plans`) gate every motion prop on their own
  // `useReducedMotion()` check, so they remain reduced-motion safe even
  // without a parent `MotionConfig`.
  //
  // Routes that never use motion (legal, contact, pricing, blog,
  // integrations, etc.) ship zero Motion runtime in their initial bundle.
  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <LenisProvider>{children}</LenisProvider>
    </ThemeContext.Provider>
  );
}

/** Injected into <head> — prevents flash of wrong theme on load */
export function ThemeScript({ defaultTheme = "light" }: { defaultTheme?: Theme }) {
  const script = `
(function() {
  try {
    var t = localStorage.getItem('theme') || '${defaultTheme}';
    if (t === 'dark') document.documentElement.classList.add('dark');
  } catch(e) {}
})();
`.trim();
  return (
    <script
      dangerouslySetInnerHTML={{ __html: script }}
      suppressHydrationWarning
    />
  );
}