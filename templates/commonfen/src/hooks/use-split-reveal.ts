'use client';

import { useRef, useEffect } from 'react';
import gsap from 'gsap';
import { DURATION, STAGGER } from '@/lib/motion-tokens';

interface SplitRevealOptions {
  type?: 'words' | 'chars';
  stagger?: number;
  rotateX?: number;
  duration?: number;
  delay?: number;
}

export function useSplitReveal(options: SplitRevealOptions = {}) {
  const ref = useRef<HTMLElement>(null);

  const {
    type = 'words',
    stagger = STAGGER.relaxed,
    rotateX = 15,
    duration = DURATION.smooth,
    delay = 0.1,
  } = options;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (prefersReducedMotion) return;

    const text = el.textContent || '';
    const parts = type === 'words' ? text.split(/(\s+)/) : text.split('');

    while (el.firstChild) el.removeChild(el.firstChild);
    el.style.perspective = '600px';

    const spans: HTMLSpanElement[] = [];
    parts.forEach((part) => {
      if (/^\s+$/.test(part)) {
        el.appendChild(document.createTextNode(part));
        return;
      }
      const span = document.createElement('span');
      span.textContent = part;
      span.style.display = 'inline-block';
      span.style.willChange = 'transform, opacity';
      el.appendChild(span);
      spans.push(span);
    });

    gsap.set(spans, { opacity: 0, y: 30, rotateX });
    gsap.to(spans, {
      opacity: 1,
      y: 0,
      rotateX: 0,
      duration,
      stagger,
      delay,
      ease: 'power3.out',
    });

    return () => {
      gsap.killTweensOf(spans);
    };
  }, [type, stagger, rotateX, duration, delay]);

  return ref;
}
