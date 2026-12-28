import { useEffect, type RefObject } from 'react';

/**
 * Adds seamless, physical GPU rubber-band resistance at top and bottom page edges:
 * - Top edge (scrollY <= 0): gently tugs the floating pill header (+8px max) while
 *   keeping <main> and GSAP position:fixed pins locked to y=0 so ZERO top gap can open.
 * - Bottom edge (scrollY >= maxScroll): smoothly lifts <main> (-18px max) over the
 *   matching #231F20 charcoal backdrop.
 * Automatically disabled under prefers-reduced-motion.
 */
export function usePageRubberBand(targetRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const el = targetRef.current;
    if (!el) return;

    let rawPull = 0;
    let resetTimer = 0;
    let touchStartY: number | null = null;
    const MAX_PULL_BOTTOM = 18;
    const MAX_HEADER_DIP = 8;
    const STIFFNESS = 150;

    const getHeaderPill = () =>
      document.querySelector<HTMLElement>('[data-rubber-header]');

    const applyElastic = (raw: number, springingBack: boolean) => {
      const transition = springingBack
        ? 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1)'
        : 'transform 70ms linear';
      const headerPill = getHeaderPill();

      if (raw === 0) {
        el.style.transition = transition;
        el.style.transform = '';
        if (headerPill) {
          headerPill.style.transition = transition;
          headerPill.style.transform = '';
        }
        return;
      }

      const factor = 1 - Math.exp(-Math.abs(raw) / STIFFNESS);

      if (raw > 0) {
        // Keep <main> locked to y=0 (zero exposed gap); dip only the floating header pill subtly
        el.style.transform = '';
        if (headerPill) {
          headerPill.style.transition = transition;
          const dip = Math.round(MAX_HEADER_DIP * factor);
          headerPill.style.transform = `translate3d(0, ${dip}px, 0)`;
        }
      } else {
        // Bottom overscroll: integer pixel lift prevents fractional subpixel seams above Trust Strip
        if (headerPill) {
          headerPill.style.transform = '';
        }
        el.style.transition = transition;
        const lift = Math.round(-MAX_PULL_BOTTOM * factor);
        el.style.transform = `translate3d(0, ${lift}px, 0)`;
      }
    };

    const scheduleSpringBack = () => {
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        rawPull = 0;
        applyElastic(0, true);
      }, 110);
    };

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 2) return;
      const scrollY = window.scrollY;
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );

      const atTopPullingDown = scrollY <= 1 && e.deltaY < 0;
      const atBottomPullingUp = scrollY >= maxScroll - 2 && e.deltaY > 0;

      if (atTopPullingDown || atBottomPullingUp) {
        rawPull = Math.max(-280, Math.min(280, rawPull - e.deltaY * 0.42));
        applyElastic(rawPull, false);
        scheduleSpringBack();
      } else if (rawPull !== 0) {
        rawPull = 0;
        applyElastic(0, true);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        touchStartY = e.touches[0].clientY;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (touchStartY === null || e.touches.length !== 1) return;
      const delta = e.touches[0].clientY - touchStartY;
      const scrollY = window.scrollY;
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );

      const atTopPullingDown = scrollY <= 1 && delta > 0;
      const atBottomPullingUp = scrollY >= maxScroll - 2 && delta < 0;

      if (atTopPullingDown || atBottomPullingUp) {
        rawPull = Math.max(-260, Math.min(260, delta * 0.55));
        applyElastic(rawPull, false);
      }
    };

    const onTouchEnd = () => {
      touchStartY = null;
      if (rawPull !== 0) {
        rawPull = 0;
        applyElastic(0, true);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });

    return () => {
      window.clearTimeout(resetTimer);
      el.style.transition = '';
      el.style.transform = '';
      const headerPill = getHeaderPill();
      if (headerPill) {
        headerPill.style.transition = '';
        headerPill.style.transform = '';
      }
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [targetRef]);
}
