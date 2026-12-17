"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { cartItems } from "@/lib/catalog";
import { Button } from "@/components/ui/button";
import { AtelierStage } from "@/components/visual/atelier-stage";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CartDrawer({ open, onClose }: CartDrawerProps) {
  useEffect(() => {
    if (!open) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, open]);

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.button
            type="button"
            aria-label="Close cart"
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            initial={false}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            className="fixed right-0 top-0 z-50 flex h-dvh w-full max-w-md flex-col border-l border-border bg-[color:var(--bg-deep)]/95 px-6 py-6"
            initial={false}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', bounce: 0, duration: 0.6 }}
          >
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <p className="eyebrow">Your bag</p>
                <h2 className="font-display text-3xl">Selected pieces</h2>
              </div>
              <button
                type="button"
                aria-label="Close cart"
                className="inline-flex h-11 w-11 items-center justify-center border border-border"
                onClick={onClose}
              >
                <X size={16} />
              </button>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto py-6">
              {cartItems.map((item) => (
                <article key={item.name} className="cut-panel p-4">
                  <AtelierStage tone={item.tone} compact className="mb-4 min-h-[13rem]" />
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.32em] text-muted-foreground">{item.size}</p>
                      <h3 className="mt-2 font-display text-2xl">{item.name}</h3>
                    </div>
                    <p className="text-sm uppercase tracking-[0.24em] text-primary">{item.price}</p>
                  </div>
                </article>
              ))}
              <div className="cut-panel p-4">
                <p className="eyebrow mb-2">Delivery</p>
                <p className="text-sm leading-6 text-muted-foreground">
                  Tracked delivery and a gift box are included with this order.
                </p>
              </div>
            </div>
            <div className="border-t border-border pt-5">
              <div className="mb-5 flex items-center justify-between text-sm uppercase tracking-[0.28em] text-muted-foreground">
                <span>Estimated total</span>
                <span className="text-primary">$2,260</span>
              </div>
              <div className="grid gap-3">
                <Button asChild size="lg">
                  <Link href="/cart/" onClick={onClose}>View bag</Link>
                </Button>
                <Button asChild size="lg" variant="secondary">
                  <Link href="/checkout/" onClick={onClose}>Continue to checkout</Link>
                </Button>
              </div>
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}
