"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { LenisProvider } from "@/components/providers/lenis-provider";

type Theme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: (e?: React.MouseEvent<HTMLButtonElement>) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "dark",
  toggleTheme: () => undefined,
});

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

function applyTheme(next: Theme) {
  const root = document.documentElement;
  root.classList.toggle("dark", next === "dark");
  root.classList.toggle("light", next === "light");
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const stored = localStorage.getItem("theme") as Theme | null;
    const resolved = stored ?? "dark";
    applyTheme(resolved);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTheme(resolved);
  }, []);

  function toggleTheme(e?: React.MouseEvent<HTMLButtonElement>) {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const supportsVT = typeof document.startViewTransition === "function";

    const apply = () => {
      setTheme((prev) => {
        const next = prev === "light" ? "dark" : "light";
        localStorage.setItem("theme", next);
        applyTheme(next);
        return next;
      });
    };

    if (!prefersReduced && supportsVT && e) {
      const x = e.clientX;
      const y = e.clientY;
      document.documentElement.style.setProperty("--vt-x", `${x}px`);
      document.documentElement.style.setProperty("--vt-y", `${y}px`);
      document.startViewTransition(apply);
    } else {
      apply();
    }
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <LenisProvider>{children}</LenisProvider>
    </ThemeContext.Provider>
  );
}

/** Injected into <head> — prevents flash of wrong theme on load */
export function ThemeScript({ defaultTheme = "dark" }: { defaultTheme?: Theme }) {
  const script = `
(function() {
  try {
    var t = localStorage.getItem('theme') || '${defaultTheme}';
    document.documentElement.classList.toggle('dark', t === 'dark');
    document.documentElement.classList.toggle('light', t === 'light');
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
