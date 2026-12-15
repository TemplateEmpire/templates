"use client";

import { useId, useRef, useState, useCallback } from "react";

interface ComparisonSliderProps {
  beforeContent: React.ReactNode;
  afterContent: React.ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
  className?: string;
  initialPosition?: number; // 0-100, default 50
}

export function ComparisonSlider({
  beforeContent,
  afterContent,
  beforeLabel = "Before",
  afterLabel = "After",
  className = "",
  initialPosition = 50,
}: ComparisonSliderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(initialPosition);
  const [dragging, setDragging] = useState(false);
  // Unique id so multiple ComparisonSlider instances on the same page
  // don't collide on the help-text reference (aria-describedby).
  const helpId = `comparison-slider-help-${useId()}`;

  const updatePosition = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    setPosition((x / rect.width) * 100);
  }, []);

  const handleMouseDown = useCallback(() => setDragging(true), []);
  const handleMouseUp = useCallback(() => setDragging(false), []);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (dragging) updatePosition(e.clientX);
    },
    [dragging, updatePosition],
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      const touch = e.touches[0];
      if (touch) updatePosition(touch.clientX);
    },
    [updatePosition],
  );

  const handleTouchStart = useCallback(() => setDragging(true), []);

  return (
    <div
      ref={containerRef}
      role="none"
      className={`relative select-none overflow-hidden rounded-2xl border border-[var(--border-primary)] ${className}`}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleMouseUp}
    >
      {/* After (full width behind) */}
      <div className="relative w-full">
        {afterContent}
        {/* After label */}
        <div className="absolute top-4 right-4 rounded-full bg-[var(--brand-accent)] px-3 py-1 text-xs font-semibold text-brand-accent-foreground">
          {afterLabel}
        </div>
      </div>

      {/* Before (clipped to position) */}
      <div
        className="absolute inset-0"
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      >
        {beforeContent}
        {/* Before label */}
        <div className="absolute top-4 left-4 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/40 px-3 py-1 text-xs font-semibold text-[var(--text-primary)] backdrop-blur-sm">
          {beforeLabel}
        </div>
      </div>

      {/* Slider handle */}
      <div
        className="absolute top-0 bottom-0 z-10 cursor-col-resize outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--focus-ring)]/50"
        style={{ left: `${position}%`, transform: "translateX(-50%)" }}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 10 : 1;
          if (e.key === "ArrowLeft") { setPosition((p) => Math.max(0, p - step)); e.preventDefault(); }
          else if (e.key === "ArrowRight") { setPosition((p) => Math.min(100, p + step)); e.preventDefault(); }
          else if (e.key === "Home") { setPosition(0); e.preventDefault(); }
          else if (e.key === "End") { setPosition(100); e.preventDefault(); }
          else if (e.key === "PageUp") { setPosition((p) => Math.min(100, p + 10)); e.preventDefault(); }
          else if (e.key === "PageDown") { setPosition((p) => Math.max(0, p - 10)); e.preventDefault(); }
        }}
        role="slider"
        aria-valuenow={Math.round(position)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Before/after comparison"
        aria-describedby={helpId}
        tabIndex={0}
      >
        <div className="h-full w-0.5 bg-[var(--text-primary)]/60" />
        <div className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--border-primary)] bg-[var(--bg-surface)]/80 shadow-lg backdrop-blur-sm">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
              d="M5 3L2 8L5 13"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-[var(--text-secondary)]"
            />
            <path
              d="M11 3L14 8L11 13"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-[var(--text-secondary)]"
            />
          </svg>
        </div>
      </div>
      {/* Visually hidden help text consumed by aria-describedby on the slider handle. */}
      <span id={helpId} className="sr-only">
        Use arrow keys to adjust by 1 percent. Hold Shift with arrow keys for 10 percent steps. Press Home to set to 0 percent and End to set to 100 percent.
      </span>
    </div>
  );
}
