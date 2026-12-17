"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

const ProductStage3DInner = dynamic(
  () =>
    import("@/components/visual/product-stage-3d").then((m) => ({
      default: m.ProductStage3D,
    })),
  {
    ssr: false,
    /* Dimension-matched placeholder: a full-bleed, transparent box that fills
       the same absolute inset-0 container. The AtelierStage poster behind the
       Canvas already supplies the static hero visual, so reserving the box here
       keeps the layout fixed (no CLS) while the heavy Three.js chunk loads. */
    loading: () => <div className="absolute inset-0" aria-hidden="true" />,
  },
);

interface Props {
  tone?: string;
  className?: string;
}

export function ProductStage3DLoader({ className, ...props }: Props) {
  /* Defer mounting the R3F scene until the browser is idle (or after first
     paint), so importing/compiling/hydrating the Three.js bundle never lands
     on the initial critical-path long task. The poster (AtelierStage) renders
     immediately; the gem scene fades in on top once mounted. */
  const [mounted, setMounted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    const mount = () => {
      if (!cancelled) setMounted(true);
    };

    const ric =
      typeof window !== "undefined" &&
      "requestIdleCallback" in window
        ? window.requestIdleCallback
        : null;

    const handle = ric
      ? ric(mount, { timeout: 1500 })
      : window.setTimeout(mount, 200);

    return () => {
      cancelled = true;
      if (ric && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(handle as number);
      } else {
        window.clearTimeout(handle as number);
      }
    };
  }, []);

  return (
    <div ref={ref} className={className} aria-hidden="true">
      {mounted ? (
        <ProductStage3DInner {...props} className="absolute inset-0" />
      ) : (
        <div className="absolute inset-0" aria-hidden="true" />
      )}
    </div>
  );
}
