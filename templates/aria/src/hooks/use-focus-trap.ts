"use client";

import { useEffect, useRef, type RefObject } from "react";

/**
 * Focus trap hook for overlay components (dialogs, popovers, menus).
 *
 * When `isOpen` becomes true:
 *  - Stores the previously focused element (typically the trigger)
 *  - Moves focus to the first focusable element inside the ref'd container
 *  - Traps Tab / Shift+Tab cycling within the container
 *
 * When `isOpen` becomes false (or the component unmounts while open):
 *  - Returns focus to the previously focused trigger element
 *
 * The consumer is responsible for Escape / click-outside handling.
 */
export function useFocusTrap(
  ref: RefObject<HTMLElement | null>,
  isOpen: boolean,
) {
  const triggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen || !ref.current) return;

    const container = ref.current;

    // Store currently focused element (the trigger) so we can restore it on close.
    triggerRef.current = document.activeElement as HTMLElement | null;

    function getFocusable(): HTMLElement[] {
      return Array.from(
        container.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => {
        // Exclude elements explicitly hidden from AT. Per ARIA, only
        // `aria-hidden="true"` removes the element from the accessibility
        // tree. `aria-hidden="false"` is visible to AT, and the absence of
        // the attribute is also visible. Also exclude elements whose
        // computed `display` is `none` (e.g. mobile-only items on desktop
        // viewport via `md:hidden`).
        if (el.getAttribute("aria-hidden") === "true") return false;
        if (el.closest('[aria-hidden="true"]')) return false;
        if (window.getComputedStyle(el).display === "none") return false;
        return true;
      });
    }

    // Move focus into the panel. If there are no tabbable children, focus the
    // container itself (it should have tabIndex={-1}).
    const initial = getFocusable();
    if (initial.length > 0) {
      initial[0]?.focus();
    } else if (container.tabIndex >= -1) {
      container.focus();
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key !== "Tab") return;
      const focusable = getFocusable();
      if (focusable.length === 0) {
        e.preventDefault();
        return;
      }
      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      const active = document.activeElement as HTMLElement | null;

      if (e.shiftKey) {
        if (active === first || !container.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (active === last || !container.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      // Return focus to the trigger that opened the overlay.
      const trigger = triggerRef.current;
      if (trigger && typeof trigger.focus === "function") {
        trigger.focus();
      }
    };
  }, [isOpen, ref]);
}
