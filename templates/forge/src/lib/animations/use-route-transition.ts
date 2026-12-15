"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getNavigationAnchor, normalizeRoute, shouldSkipTransition } from "./transition-utils";

interface RouteTransitionOptions {
  coverDelayMs: number;
  revealDelayMs: number;
  hideDelayMs: number;
  shouldHandleHref: (href: string, currentPathname: string) => boolean;
  scrollSameRoute: (prefersReduced: boolean) => void;
  onRouteChange?: () => void;
}

export function useRouteTransition({
  coverDelayMs,
  revealDelayMs,
  hideDelayMs,
  shouldHandleHref,
  scrollSameRoute,
  onRouteChange,
}: RouteTransitionOptions): { visible: boolean; opacity: number } {
  const pathname = usePathname();
  const router = useRouter();
  const [visible, setVisible] = useState(false);
  const [opacity, setOpacity] = useState(0);
  const prevPathname = useRef(pathname);
  const isFirst = useRef(true);
  const timeoutIds = useRef<number[]>([]);
  const frameId = useRef<number | null>(null);

  const setManagedTimeout = useCallback((callback: () => void, delay: number) => {
    const id = window.setTimeout(() => {
      timeoutIds.current = timeoutIds.current.filter((timerId) => timerId !== id);
      callback();
    }, delay);
    timeoutIds.current.push(id);
  }, []);

  const [prefersReduced, setPrefersReduced] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : false,
  );

  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e: MediaQueryListEvent) => setPrefersReduced(e.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  const navigate = useCallback(
    (href: string) => {
      if (prefersReduced || href === pathname) {
        router.push(href);
        return;
      }

      setVisible(true);
      frameId.current = requestAnimationFrame(() => {
        frameId.current = null;
        setOpacity(1);
      });

      setManagedTimeout(() => router.push(href), coverDelayMs);
    },
    [coverDelayMs, pathname, prefersReduced, router, setManagedTimeout],
  );

  useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }

    if (pathname !== prevPathname.current) {
      prevPathname.current = pathname;
      onRouteChange?.();
      setManagedTimeout(() => {
        setOpacity(0);
        setManagedTimeout(() => setVisible(false), hideDelayMs);
      }, revealDelayMs);
    }
  }, [hideDelayMs, onRouteChange, pathname, revealDelayMs, setManagedTimeout]);

  useEffect(() => {
    return () => {
      timeoutIds.current.forEach((id) => clearTimeout(id));
      timeoutIds.current = [];
      if (frameId.current !== null) cancelAnimationFrame(frameId.current);
    };
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (window.innerWidth < 768) return;

      const anchor = getNavigationAnchor(e);
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (!href) return;
      if (!shouldHandleHref(href, prevPathname.current)) return;
      if (shouldSkipTransition(e, anchor, href)) return;

      const normalised = normalizeRoute(href);
      const current = normalizeRoute(prevPathname.current);
      if (normalised === current) {
        e.preventDefault();
        e.stopPropagation();
        scrollSameRoute(prefersReduced);
        return;
      }

      e.preventDefault();
      e.stopPropagation();
      navigate(href);
    };

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, [navigate, prefersReduced, scrollSameRoute, shouldHandleHref]);

  return { visible, opacity };
}
