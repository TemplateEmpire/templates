"use client";

export function getNavigationAnchor(event: MouseEvent): HTMLAnchorElement | null {
  const target = event.target;

  if (!(target instanceof Element)) return null;

  return target.closest("a");
}

export function shouldSkipTransition(event: MouseEvent, anchor: HTMLAnchorElement, href: string): boolean {
  return (
    href.startsWith("http") ||
    href.startsWith("#") ||
    href.startsWith("mailto:") ||
    anchor.target === "_blank" ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    anchor.getAttribute("role") === "button"
  );
}

export function normalizeRoute(href: string): string {
  return href.replace(/\/+$/, "") || "/";
}
