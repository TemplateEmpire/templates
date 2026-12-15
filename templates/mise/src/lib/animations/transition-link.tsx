"use client";

import { useCallback, useEffect, useRef, type MouseEvent, type AnchorHTMLAttributes } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";

interface TransitionLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href: string;
  children: React.ReactNode;
  scroll?: boolean;
}

const MASK_DURATION = 300;

/**
 * Drop-in replacement for next/link that triggers a full-screen mask wipe
 * before navigating. Used on marketing pages only.
 *
 * The mask panel is injected as a portal-free fixed overlay.
 */
export function TransitionLink({ href, children, scroll, ...props }: TransitionLinkProps) {
  const router = useRouter();
  const pathname = usePathname();
  const isAnimating = useRef(false);
  const phaseOneTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const phaseTwoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* Clear pending transition timers on unmount */
  useEffect(() => {
    return () => {
      if (phaseOneTimerRef.current) clearTimeout(phaseOneTimerRef.current);
      if (phaseTwoTimerRef.current) clearTimeout(phaseTwoTimerRef.current);
    };
  }, []);

  const handleClick = useCallback(
    (e: MouseEvent<HTMLAnchorElement>) => {
      // Skip for same page, external links, or modifier keys
      if (
        href === pathname ||
        href.startsWith("http") ||
        href.startsWith("mailto:") ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        isAnimating.current
      ) {
        return;
      }

      e.preventDefault();
      isAnimating.current = true;

      // Find or create the mask element
      let mask = document.getElementById("page-transition-mask");
      if (!mask) {
        mask = document.createElement("div");
        mask.id = "page-transition-mask";
        mask.style.cssText = `
          position: fixed; inset: 0; z-index: 9999;
          background: var(--bg-deep);
          transform: translateX(-100%);
          will-change: transform;
        `;
        document.body.appendChild(mask);
      }

      // Phase 1: mask slides in
      mask.style.transition = `transform ${MASK_DURATION}ms cubic-bezier(0.4, 0, 0.2, 1)`;
      mask.style.transform = "translateX(-100%)";

      // Force reflow then animate in
      mask.getBoundingClientRect();
      mask.style.transform = "translateX(0%)";

      // Phase 2: navigate at midpoint, then mask slides out.
      // Capture mask in a const so TS narrowing survives the nested rAF
      // closures (otherwise non-null assertions are required because the
      // closures lose the if-guard above).
      const maskEl = mask;
      phaseOneTimerRef.current = setTimeout(() => {
        router.push(href, { scroll: scroll ?? true });

        // Allow a frame for the new content to paint
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            maskEl.style.transition = `transform ${MASK_DURATION}ms cubic-bezier(0, 0, 0.2, 1)`;
            maskEl.style.transform = "translateX(100%)";

            phaseTwoTimerRef.current = setTimeout(() => {
              isAnimating.current = false;
              // Reset for next use
              maskEl.style.transition = "none";
              maskEl.style.transform = "translateX(-100%)";
            }, MASK_DURATION);
          });
        });
      }, MASK_DURATION);
    },
    [href, pathname, router, scroll]
  );

  return (
    <Link href={href} scroll={scroll} onClick={handleClick} {...props}>
      {children}
    </Link>
  );
}
