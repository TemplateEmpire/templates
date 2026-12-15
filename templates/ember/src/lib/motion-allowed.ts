/**
 * Synchronous check: is motion allowed on this device?
 * Returns false on mobile (<768px) or when prefers-reduced-motion is set.
 *
 * Use inside useGSAP/useLayoutEffect callbacks where hooks haven't resolved yet.
 * This runs synchronously at call time — no hook dependency needed.
 */
export function isMotionAllowed(): boolean {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (window.innerWidth < 768) return false;
  return true;
}
