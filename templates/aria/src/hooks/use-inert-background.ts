"use client";

import { useEffect } from "react";
import type { RefObject } from "react";

/**
 * When `active` is true, walks up from `dialogRef.current` to `document.body`
 * and at every level marks every SIBLING (not ancestor) with the HTML5
 * `inert` attribute and `aria-hidden="true"`. Restores previous values on
 * cleanup.
 *
 * Why: WCAG 2.2 SC 2.4.3 (Focus Order) and SC 4.1.2 (Name, Role, Value)
 * both apply. When a modal/drawer is open, the rest of the page must be inert so
 * screen readers and keyboard focus do not leak into the background.
 *
 * Why this walks up rather than iterating body children: in Next.js the
 * App Router renders the entire app inside a single body-level wrapper
 * (e.g. `<body><div id="…"><Layout/></div></body>`). A naive
 * "iterate body.children, skip the one containing the dialog" approach
 * skips the only wrapper there is and leaves everything focusable. Walking
 * up the dialog's ancestor chain and marking siblings at each level
 * handles arbitrary nesting depth.
 *
 * **Don't pass a ref to the dialog if its dismiss controls are siblings
 * of it.** A trigger button or click-to-close backdrop that is a sibling
 * of the dialog will get inert + aria-hidden applied to it, which makes
 * the close target non-interactive, trapping touch / mobile users.
 * Two options:
 *
 *   1. Pass a ref to a *wrapper* that contains BOTH the dialog AND its
 *      dismiss controls (preferred: `navRef` containing both
 *      hamburger trigger + mobile menu, or a dashboard wrapper containing
 *      both backdrop + sidebar).
 *
 *   2. Pass `exemptRefs` listing the elements that must remain interactive
 *      (escape hatch when restructuring refs is more invasive).
 *
 * Usage:
 *   // Option 1 (wrap trigger + dialog in a ref):
 *   const wrapperRef = useRef<HTMLDivElement>(null);
 *   useInertBackground(wrapperRef, isOpen);
 *
 *   // Option 2 (keep dialogRef but exempt the trigger):
 *   useInertBackground(dialogRef, isOpen, [triggerRef]);
 */
export function useInertBackground(
  dialogRef: RefObject<HTMLElement | null>,
  active: boolean,
  exemptRefs: ReadonlyArray<RefObject<HTMLElement | null>> = [],
) {
  useEffect(() => {
    if (!active) return;

    const dialog = dialogRef.current;
    if (!dialog) return;

    const exempt = exemptRefs
      .map((r) => r.current)
      .filter((el): el is HTMLElement => el !== null);

    const previousState: Array<{
      el: HTMLElement;
      hadInert: boolean;
      hadAriaHidden: string | null;
    }> = [];

    const skip = (el: Element): boolean => {
      const tag = el.tagName;
      if (tag === "SCRIPT" || tag === "STYLE" || tag === "NEXT-ROUTE-ANNOUNCER") {
        return true;
      }
      // Exempt: any element that IS or CONTAINS a registered exempt ref
      // (so a wrapper like the click-to-close backdrop that itself is the
      // exempt ref, AND a wrapper whose subtree includes the trigger
      // button, both stay interactive).
      return exempt.some((ex) => el === ex || el.contains(ex));
    };

    // Walk from the dialog up to <body>, marking siblings at each level.
    let current: Element | null = dialog;
    while (current && current.parentElement) {
      const parent: Element = current.parentElement;
      Array.from(parent.children).forEach((sibling) => {
        if (sibling === current || skip(sibling)) return;
        const el = sibling as HTMLElement;
        previousState.push({
          el,
          hadInert: el.inert,
          hadAriaHidden: el.getAttribute("aria-hidden"),
        });
        el.inert = true;
        el.setAttribute("aria-hidden", "true");
      });
      if (parent === document.body) break;
      current = parent;
    }

    return () => {
      previousState.forEach(({ el, hadInert, hadAriaHidden }) => {
        el.inert = hadInert;
        if (hadAriaHidden === null) {
          el.removeAttribute("aria-hidden");
        } else {
          el.setAttribute("aria-hidden", hadAriaHidden);
        }
      });
    };
    // exemptRefs is intentionally excluded: they're refs whose .current
    // can change during a render cycle without us needing to re-run.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, dialogRef]);
}
