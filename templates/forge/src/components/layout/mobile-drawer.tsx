"use client";

import { useCallback, useEffect, useRef } from "react";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { useInertBackground } from "@/hooks/use-inert-background";

interface MobileDrawerProps {
  open: boolean;
  onClose?: () => void;
  children: React.ReactNode;
}

/** Mobile drawer with backdrop overlay, outside-click close, Escape close, and focus trap. */
export function MobileDrawer({ open, onClose, children }: Readonly<MobileDrawerProps>) {
  const drawerRef = useRef<HTMLElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  useFocusTrap(drawerRef, open);
  // Inert siblings of the drawer panel while open. Exempt the backdrop
  // so the click-to-close gesture keeps firing on mobile.
  useInertBackground(drawerRef, open, [backdropRef]);

  const handleClose = useCallback(() => {
    onClose?.();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") handleClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, handleClose]);

  if (!open) return null;

  return (
    <>
      <div
        ref={backdropRef}
        role="presentation"
        className="fixed inset-0 z-[60] bg-[var(--bg-deep)]/80 lg:hidden"
        onPointerDown={handleClose}
      />
      <aside
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
        tabIndex={-1}
        className="fixed bottom-0 left-0 top-0 z-[70] flex w-60 flex-col border-r border-[var(--border-primary)] bg-[var(--bg-surface)] lg:hidden"
      >
        {children}
      </aside>
    </>
  );
}
