"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { forwardRef, useCallback } from "react";
import type { ComponentPropsWithoutRef, MouseEvent } from "react";

/*
 * TransitionLink
 *
 * Wraps `next/link` and routes navigation through the View Transitions API,
 * so the radial-expand + blur keyframes in globals.css can animate the swap.
 * The transition is scoped via `view-transition-name: site-main` (assigned
 * in site-shell.tsx), so the fixed header stays static through the wipe.
 *
 * Falls back to a plain `<Link>` click when:
 *   - the browser lacks `startViewTransition`
 *   - the user prefers reduced motion
 *   - the click has a modifier (⌘, ctrl, shift, middle-click) so the user's
 *     native open-in-new-tab behaviour is preserved
 *
 * API is a 1:1 of `next/link`, so it is a drop-in replacement wherever a
 * named nav element benefits from the page transition.
 */

type TransitionLinkProps = ComponentPropsWithoutRef<typeof Link>;

export const TransitionLink = forwardRef<HTMLAnchorElement, TransitionLinkProps>(
  function TransitionLink({ href, onClick, replace, scroll, ...rest }, ref) {
    const router = useRouter();

    const handleClick = useCallback(
      (event: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(event);
        if (event.defaultPrevented) return;

        // Preserve native modifier behaviour (new tab, etc.)
        if (
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          event.button !== 0
        ) {
          return;
        }

        const target = String(href);

        const supportsVT =
          typeof document !== "undefined" &&
          typeof (document as Document & {
            startViewTransition?: (cb: () => void) => unknown;
          }).startViewTransition === "function";

        const prefersReduced =
          typeof globalThis !== "undefined" &&
          globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

        if (!supportsVT || prefersReduced) return;

        event.preventDefault();

        const root = document.documentElement;
        root.dataset.pageTransition = "true";

        const transition = (
          document as Document & {
            startViewTransition: (cb: () => void | Promise<void>) => {
              finished: Promise<void>;
            };
          }
        ).startViewTransition(() => {
          if (replace) router.replace(target, { scroll: scroll ?? true });
          else router.push(target, { scroll: scroll ?? true });
        });

        transition.finished.finally(() => {
          delete root.dataset.pageTransition;
        });
      },
      [href, onClick, replace, scroll, router],
    );

    return (
      <Link
        ref={ref}
        href={href}
        onClick={handleClick}
        replace={replace}
        scroll={scroll}
        {...rest}
      />
    );
  },
);
