import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { useLang } from '../../context/LangContext';
import { useRouter } from '../../context/RouterContext';
import type { BenefitCardItem } from '../../data/i18n/types';
import { scrollToY } from '../../utils/scrollEngine';
import { BenefitMicroScene } from './BenefitMicroScene';

gsap.registerPlugin(ScrollTrigger);

export interface BenefitStackingDeckProps {
  cards: BenefitCardItem[];
  reducedMotion: boolean;
}

const INDEX_NUMS_BN = ['০১', '০২', '০৩', '০৪', '০৫', '০৬', '০৭'] as const;
const INDEX_NUMS_EN = ['01', '02', '03', '04', '05', '06', '07'] as const;

/** Normalized scroll window [START_P .. END_P] during which cards 02..07 stack (leaves crisp settle & exit beats) */
const STACK_START_P = 0.06;
const STACK_END_P = 0.94;
const STEP_LIP_PX = 14;
const WAIT_GAP_PX = 260;

function getIsDesktop(): boolean {
  if (typeof window === 'undefined') return true;
  return window.matchMedia('(min-width: 1024px)').matches;
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/** Blended fluid glide for touch scrolling: responsive start, silky middle, gentle seat */
function fluidMobileRise(t: number): number {
  const c = clamp01(t);
  const sine = 0.5 - 0.5 * Math.cos(Math.PI * c);
  return c * 0.3 + sine * 0.7;
}

function getStackBounds(isDesktop: boolean): { startP: number; endP: number } {
  return isDesktop
    ? { startP: STACK_START_P, endP: STACK_END_P }
    : { startP: 0.02, endP: 0.92 };
}

/** Magnetic pull-in S-curve: calm release -> brisk upward pull -> crisp magnetic lock-in */
function magneticRise(t: number): number {
  const c = clamp01(t);
  return c < 0.5
    ? 4 * c * c * c
    : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function BenefitStackingDeck({
  cards,
  reducedMotion,
}: BenefitStackingDeckProps) {
  const { lang, dict } = useLang();
  const { navigate } = useRouter();

  const [isDesktop, setIsDesktop] = useState<boolean>(getIsDesktop);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const stageSectionRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const folioRefs = useRef<(HTMLElement | null)[]>([]);
  const veilRefs = useRef<(HTMLDivElement | null)[]>([]);
  const railFillRef = useRef<HTMLDivElement>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const suppressSnapUntilRef = useRef<number>(0);

  const indexNums = lang === 'bn' ? INDEX_NUMS_BN : INDEX_NUMS_EN;
  const usePinnedStage = !reducedMotion;

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Jump cleanly to any folio's exact ScrollTrigger progress (zero scroll-trapping)
  const jumpToFolio = useCallback(
    (idx: number) => {
      if (usePinnedStage && scrollTriggerRef.current) {
        const st = scrollTriggerRef.current;
        const totalSteps = Math.max(1, cards.length - 1);
        const { startP, endP } = getStackBounds(isDesktop);
        const targetP =
          idx === 0
            ? startP * 0.45
            : startP + (idx / totalSteps) * (endP - startP);
        const targetY = st.start + (st.end - st.start) * targetP;
        suppressSnapUntilRef.current = performance.now() + 850;
        scrollToY(targetY, { duration: 0.68 });
        return;
      }

      const folioEl = folioRefs.current[idx];
      if (folioEl) {
        const top = Math.max(0, folioEl.getBoundingClientRect().top + window.scrollY - 104);
        scrollToY(top, { duration: 0.6 });
      }
    },
    [cards.length, isDesktop, usePinnedStage],
  );

  // Unified Pinned Stage (Desktop + Phone): header holds under navbar while cards 02 -> 07 slide upward
  useEffect(() => {
    if (!usePinnedStage) {
      scrollTriggerRef.current = null;
      folioRefs.current.forEach((el) => {
        if (el) {
          el.style.transform = '';
          el.style.opacity = '';
          el.style.visibility = '';
          el.style.pointerEvents = '';
        }
      });
      veilRefs.current.forEach((el) => {
        if (el) el.style.opacity = '0';
      });
      if (railFillRef.current) {
        railFillRef.current.style.transform = 'scaleY(1)';
      }
      return;
    }

    const container = stageSectionRef.current;
    const pinEl = pinRef.current;
    if (!container || !pinEl) return;

    const total = cards.length;
    const totalSteps = Math.max(1, total - 1);
    const stepLipPx = isDesktop ? STEP_LIP_PX : 8;
    const waitGapPx = isDesktop ? WAIT_GAP_PX : 284;
    const maxWaitY = isDesktop ? 324 : 326;
    const entryExtraY = isDesktop ? 190 : 276;
    const { startP, endP } = getStackBounds(isDesktop);

    const lastVisible: boolean[] = Array.from({ length: total }, () => true);
    const lastPointer: boolean[] = Array.from({ length: total }, () => true);

    const applyProgress = (rawP: number) => {
      const p = clamp01(rawP);
      const norm = clamp01((p - startP) / (endP - startP));
      const deckProgress = norm * totalSteps; // 0 .. 6

      // Rise progress [0..1] for each card k=1..total-1
      const rises: number[] = Array.from({ length: total }, () => 0);
      let nextActive = 0;

      for (let k = 1; k < total; k += 1) {
        const r = clamp01(deckProgress - (k - 1));
        rises[k] = r;
        if (r >= 0.5) {
          nextActive = k;
        }
      }

      for (let i = 0; i < total; i += 1) {
        const folioEl = folioRefs.current[i];
        const veilEl = veilRefs.current[i];
        if (!folioEl) continue;

        // Cumulative tuck depth from all newer cards rising above folio i
        let depth = 0;
        for (let k = i + 1; k < total; k += 1) {
          depth += rises[k];
        }

        const clampedDepth = Math.min(depth, 5);
        const tuckScale = 1 - clampedDepth * (isDesktop ? 0.022 : 0.015);
        // Subtle magnetic cushion recoil as the incoming folio above seats into place
        const nextRise = i + 1 < total ? rises[i + 1] : 0;
        const seatPulse =
          nextRise > 0.74
            ? Math.sin(clamp01((nextRise - 0.74) / 0.26) * Math.PI) * (isDesktop ? 3.5 : 1.5)
            : 0;
        const tuckShiftY = -clampedDepth * (isDesktop ? 3 : 2) + seatPulse;
        const tuckTiltX = isDesktop ? -clampedDepth * 0.9 : 0;
        const stackY = i * stepLipPx;

        let isVisible = true;
        let isInteractive = true;

        if (i === 0) {
          folioEl.style.transform = isDesktop
            ? `translate3d(0, ${(stackY + tuckShiftY).toFixed(2)}px, 0) scale(${tuckScale.toFixed(4)}) rotateX(${tuckTiltX.toFixed(2)}deg)`
            : `translate3d(0, ${(stackY + tuckShiftY).toFixed(2)}px, 0) scale(${tuckScale.toFixed(4)})`;
          folioEl.style.opacity = '1';
        } else {
          const waitY = Math.min(maxWaitY, (i - 1) * stepLipPx + waitGapPx);
          const rise = rises[i];
          const riseMag = isDesktop ? magneticRise(rise) : fluidMobileRise(rise);
          const incomingScale = (isDesktop ? 0.95 : 0.97) + (isDesktop ? 0.05 : 0.03) * riseMag;
          const incomingPitch = isDesktop ? (1 - riseMag) * 8.5 : 0;
          const combinedScale = incomingScale * tuckScale;
          const combinedPitch = incomingPitch + tuckTiltX;

          if (i === 1) {
            // Card 02 rests completely still below Card 01 until scrolling passes startP
            const y = waitY + (stackY - waitY) * riseMag + tuckShiftY;
            const scaleVal = rise > 0 ? combinedScale : 1;
            const pitchVal = rise > 0 ? combinedPitch : 0;
            folioEl.style.transform = isDesktop
              ? `translate3d(0, ${y.toFixed(2)}px, 0) scale(${scaleVal.toFixed(4)}) rotateX(${pitchVal.toFixed(2)}deg)`
              : `translate3d(0, ${y.toFixed(2)}px, 0) scale(${scaleVal.toFixed(4)})`;
            folioEl.style.opacity = '1';
          } else if (!isDesktop) {
            // Mobile continuous upward queue: full next card + peeking card below fill the lower viewport
            const prevRiseMag = fluidMobileRise(rises[i - 1]);
            const queueDepth = i - 1 - deckProgress; // 0 = waiting slot, 1 = peeking below waiting slot

            if (rise > 0) {
              const y = waitY + (stackY - waitY) * riseMag + tuckShiftY;
              folioEl.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) scale(${combinedScale.toFixed(4)})`;
              folioEl.style.opacity = '1';
            } else if (queueDepth <= 1.65) {
              // Follow directly beneath card i-1 with a constant gap as card i-1 rises onto the stack
              const belowWaiting =
                queueDepth <= 1
                  ? (1 - prevRiseMag) * entryExtraY
                  : entryExtraY + (queueDepth - 1) * entryExtraY;
              const y = waitY + belowWaiting;
              const fade = queueDepth <= 1 ? 1 : clamp01(1 - (queueDepth - 1) / 0.65);
              isVisible = fade > 0.005;
              isInteractive = fade > 0.45;
              if (isVisible) {
                const scaleVal = 0.96 + 0.04 * (1 - clamp01(queueDepth));
                folioEl.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) scale(${scaleVal.toFixed(4)})`;
                folioEl.style.opacity = fade.toFixed(3);
              } else {
                folioEl.style.opacity = '0';
              }
            } else {
              isVisible = false;
              isInteractive = false;
              folioEl.style.opacity = '0';
            }
          } else {
            // Desktop: Cards 03..07 smoothly enter the waiting slot as the preceding card rises onto the stack
            const appear = clamp01(deckProgress - (i - 2));
            const appearEased = easeOutCubic(appear);
            const entryStartY = waitY + entryExtraY;
            const currentWaitY = entryStartY + (waitY - entryStartY) * appearEased;
            const y =
              rise > 0
                ? waitY + (stackY - waitY) * riseMag + tuckShiftY
                : currentWaitY;
            const opacity = rise > 0 ? 1 : appearEased;
            isVisible = opacity > 0.002;
            isInteractive = opacity > 0.35;

            if (isVisible) {
              const scaleVal = rise > 0 ? combinedScale : 0.95 + 0.05 * appearEased;
              const pitchVal = rise > 0 ? combinedPitch : (1 - appearEased) * 6;

              folioEl.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) scale(${scaleVal.toFixed(4)}) rotateX(${pitchVal.toFixed(2)}deg)`;
              folioEl.style.opacity = opacity.toFixed(3);
            } else {
              folioEl.style.opacity = '0';
            }
          }
        }

        if (lastVisible[i] !== isVisible) {
          lastVisible[i] = isVisible;
          folioEl.style.visibility = isVisible ? 'visible' : 'hidden';
        }

        if (lastPointer[i] !== isInteractive) {
          lastPointer[i] = isInteractive;
          folioEl.style.pointerEvents = isInteractive ? 'auto' : 'none';
        }

        if (veilEl) {
          const veilOpacity = Math.min(depth, 4) * 0.068;
          veilEl.style.opacity = veilOpacity.toFixed(3);
        }
      }

      if (railFillRef.current) {
        const fillScale = 0.12 + norm * 0.88;
        railFillRef.current.style.transform = `scaleY(${fillScale.toFixed(4)})`;
      }

      setActiveIndex((prev) => (prev === nextActive ? prev : nextActive));
    };

    // Explicit fromTo(0 -> 1) + isRefreshing guard prevents GSAP refresh from ever rewinding to p = 0
    let isRefreshing = false;
    const scrubProxy = { p: 0 };
    const scrubTween = gsap.fromTo(
      scrubProxy,
      { p: 0 },
      {
        p: 1,
        ease: 'none',
        paused: true,
        onUpdate: () => {
          if (isRefreshing) return;
          applyProgress(scrubProxy.p);
        },
      },
    );

    // Lenis-native directional upward magnetic lock-in on scroll rest (never fights active wheel/drag)
    let snapTimer = 0;
    let lastRawP = 0;
    let scrollDir: 1 | -1 = 1;
    let isPointerDown = false;

    const onPointerDown = () => {
      isPointerDown = true;
      window.clearTimeout(snapTimer);
    };
    const onPointerUp = () => {
      isPointerDown = false;
    };

    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });

    const st = ScrollTrigger.create({
      trigger: container,
      start: 'top top',
      end: () => `+=${Math.max(1, container.offsetHeight - pinEl.offsetHeight)}`,
      scrub: isDesktop ? 0.14 : 0.12,
      animation: scrubTween,
      refreshPriority: 0,
      onRefreshInit: () => {
        isRefreshing = true;
      },
      onLeave: () => {
        scrubProxy.p = 1;
        applyProgress(1);
      },
      onRefresh: (self) => {
        isRefreshing = false;
        scrubProxy.p = self.progress;
        applyProgress(self.progress);
      },
      onUpdate: (self) => {
        const rawP = self.progress;
        const delta = rawP - lastRawP;
        if (Math.abs(delta) > 0.0004) {
          scrollDir = delta > 0 ? 1 : -1;
        }
        lastRawP = rawP;

        window.clearTimeout(snapTimer);

        // Only magnet-lock on desktop mouse-wheel rest (let mobile touch momentum glide naturally)
        if (
          !isDesktop ||
          isPointerDown ||
          performance.now() < suppressSnapUntilRef.current ||
          rawP <= STACK_START_P + 0.008 ||
          rawP >= STACK_END_P - 0.008
        ) {
          return;
        }

        snapTimer = window.setTimeout(() => {
          if (isPointerDown || performance.now() < suppressSnapUntilRef.current) return;
          const liveP = self.progress;
          if (liveP <= STACK_START_P + 0.008 || liveP >= STACK_END_P - 0.008) return;

          const deckFloat =
            ((liveP - STACK_START_P) / (STACK_END_P - STACK_START_P)) * totalSteps;
          const baseIdx = Math.floor(deckFloat);
          const frac = deckFloat - baseIdx;

          if (frac <= 0.04 || frac >= 0.96) return;

          // Calm upward magnetic settle: only advances once past 34% so users never get yanked past a card
          const targetIdx =
            scrollDir > 0
              ? frac >= 0.34
                ? Math.min(totalSteps, baseIdx + 1)
                : baseIdx
              : frac <= 0.66
                ? baseIdx
                : Math.min(totalSteps, baseIdx + 1);

          const targetP =
            targetIdx === 0
              ? STACK_START_P * 0.5
              : STACK_START_P + (targetIdx / totalSteps) * (STACK_END_P - STACK_START_P);
          const targetY = self.start + (self.end - self.start) * targetP;

          suppressSnapUntilRef.current = performance.now() + 640;
          scrollToY(targetY, { duration: 0.52 });
        }, 190);
      },
    });

    scrollTriggerRef.current = st;

    // Keep ScrollTrigger synced only when pinRef height meaningfully changes (e.g., BN <-> EN switch)
    let refreshRaf = 0;
    let lastPinHeight = pinEl.offsetHeight;
    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            const nextHeight = pinEl.offsetHeight;
            if (Math.abs(nextHeight - lastPinHeight) < 4) return;
            lastPinHeight = nextHeight;
            if (refreshRaf) return;
            refreshRaf = window.requestAnimationFrame(() => {
              refreshRaf = 0;
              ScrollTrigger.refresh();
            });
          })
        : null;
    resizeObserver?.observe(pinEl);

    ScrollTrigger.refresh();
    scrubProxy.p = st.progress;
    scrubTween.progress(st.progress);
    applyProgress(st.progress);

    return () => {
      if (refreshRaf) window.cancelAnimationFrame(refreshRaf);
      resizeObserver?.disconnect();
      window.clearTimeout(snapTimer);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      st.kill();
      scrubTween.kill();
      if (scrollTriggerRef.current === st) {
        scrollTriggerRef.current = null;
      }
    };
  }, [cards.length, isDesktop, usePinnedStage]);

  return (
    <>
      <div
        ref={stageSectionRef}
        className="relative"
        style={
          usePinnedStage && isDesktop
            ? { height: 'calc(max(100dvh, 720px) + 3300px)' }
            : undefined
        }
      >
        <div
          ref={pinRef}
          className={
            usePinnedStage
              ? 'sticky top-0 z-10 flex flex-col justify-start pb-1 pt-[70px] sm:pt-28 lg:h-[max(100dvh,720px)] lg:justify-center lg:pb-10 lg:pt-24'
              : 'pb-2 pt-10 sm:pb-4 sm:pt-16'
          }
        >
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 items-start gap-3.5 sm:gap-6 lg:grid-cols-12 lg:items-center lg:gap-12">
              {/* Left / Top Editorial Header (Held cleanly beneath floating navbar on phone & desktop) */}
              <div className="lg:col-span-5">
                <h2
                  id="benefits-heading"
                  className="font-display text-[1.6rem] font-bold leading-[1.18] tracking-tight sm:text-4xl lg:text-[2.65rem]"
                >
                  <span className="block text-[#1A4621]">{dict.benefits.headingLine1}</span>
                  <span className="block text-[#106B37]">{dict.benefits.headingLine2}</span>
                </h2>

                <p className="prose-measure mt-1.5 text-[13.5px] leading-snug text-[#4F4C4D] sm:mt-3.5 sm:text-base">
                  {dict.benefits.summaryLine}
                </p>

                {/* Compact Mobile 1-7 Clickable Progress Strip (lg:hidden) */}
                {usePinnedStage && (
                  <div
                    role="tablist"
                    aria-label={lang === 'bn' ? 'সুবিধা সূচী' : 'Benefits index'}
                    className="mt-3 flex items-center gap-1.5 lg:hidden"
                  >
                    {cards.map((card, idx) => {
                      const isCurrent = activeIndex === idx;
                      return (
                        <button
                          key={card.id}
                          type="button"
                          role="tab"
                          aria-selected={isCurrent}
                          aria-label={`${indexNums[idx]} ${card.title}`}
                          onClick={() => jumpToFolio(idx)}
                          className={`flex h-7 flex-1 cursor-pointer items-center justify-center rounded-full text-[11px] font-extrabold tabular-nums transition-colors duration-200 ${
                            isCurrent
                              ? 'bg-[#1A4621] text-[#34B04A] shadow-[0_4px_12px_-6px_rgba(14,43,20,0.45)]'
                              : idx < activeIndex
                                ? 'bg-[#CCEBD2] text-[#1A4621]'
                                : 'bg-white/80 text-[#4F4C4D] ring-1 ring-[#CCEBD2]'
                          }`}
                        >
                          {indexNums[idx]}
                        </button>
                      );
                    })}
                  </div>
                )}

              {/* Desktop 1-7 Clickable Index Rail with Scroll-Drawn Emerald Spine */}
              <nav
                aria-label={lang === 'bn' ? 'সুবিধা সূচী' : 'Benefits index'}
                className="relative mt-6 hidden pl-5 lg:block"
              >
                <div
                  className="pointer-events-none absolute bottom-2 left-0 top-2 w-[2px] overflow-hidden rounded-full bg-[#CCEBD2]"
                  aria-hidden="true"
                >
                  <div
                    ref={railFillRef}
                    className="h-full w-full origin-top rounded-full bg-[#34B04A] will-change-transform"
                    style={{ transform: reducedMotion ? 'scaleY(1)' : 'scaleY(0.12)' }}
                  />
                </div>

                <ol className="space-y-1">
                  {cards.map((card, idx) => {
                    const isCurrent = activeIndex === idx;
                    return (
                      <li key={card.id}>
                        <button
                          type="button"
                          onClick={() => jumpToFolio(idx)}
                          aria-current={isCurrent ? 'step' : undefined}
                          className={`group flex min-h-10 w-full cursor-pointer items-center justify-between gap-3 rounded-[10px] px-3 py-1.5 text-left transition-colors duration-200 ${
                            isCurrent
                              ? 'bg-white/90 text-[#1A4621] shadow-[0_6px_16px_-12px_rgba(14,43,20,0.28)]'
                              : 'text-[#4F4C4D] hover:bg-white/55 hover:text-[#1A4621]'
                          }`}
                        >
                          <span className="flex items-center gap-3">
                            <span
                              className={`text-xs font-bold tabular-nums transition-colors ${
                                isCurrent ? 'text-[#34B04A]' : 'text-[#106B37]/70'
                              }`}
                            >
                              {indexNums[idx]}
                            </span>
                            <span
                              className={`text-sm transition-colors ${
                                isCurrent ? 'font-bold text-[#1A4621]' : 'font-medium'
                              }`}
                            >
                              {card.title}
                            </span>
                          </span>

                          <span
                            aria-hidden="true"
                            className={`h-[2px] w-3.5 shrink-0 origin-right rounded-full bg-[#34B04A] transition-transform duration-300 ${
                              isCurrent ? 'scale-x-100' : 'scale-x-0'
                            }`}
                          />
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </nav>

              {/* Desktop Footnote & Direct /about Account Specification CTA */}
              <div className="mt-6 hidden flex-col items-start gap-3.5 border-t border-[#CCEBD2] pt-5 lg:flex">
                <p className="text-sm text-[#4F4C4D]">{dict.benefits.footnote}</p>
                <button
                  type="button"
                  onClick={() => navigate('/about', { hash: 'account-features' })}
                  className="inline-flex min-h-11 min-w-fit cursor-pointer items-center gap-2 rounded-full border border-[#106B37]/35 bg-white px-5 py-2.5 text-sm font-bold text-[#106B37] transition-colors hover:border-[#1A4621] hover:text-[#1A4621]"
                >
                  <span>{dict.benefits.fullAccountCta.replace(/\s*→$/, '')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Right / Lower Column: Pinned 3D Stacking Stage (Phone + Desktop) / Reduced-Motion Static Stack */}
            <div className="lg:col-span-7">
              <div
                style={usePinnedStage && isDesktop ? { perspective: '1400px' } : undefined}
                className={
                  usePinnedStage
                    ? 'relative h-[338px] w-full overflow-visible sm:h-[420px] lg:h-[564px] lg:overflow-x-visible lg:overflow-y-clip'
                    : 'relative space-y-3.5 sm:space-y-5'
                }
              >
                {cards.map((card, idx) => {
                  const isAnchorDark = card.id === 'annual-interest';
                  const isMintSurface = !isAnchorDark && idx % 2 === 0;
                  const isFront = activeIndex === idx;
                  const isSceneActive = usePinnedStage
                    ? isFront || hoveredIndex === idx
                    : true;

                  const surfaceClass = isAnchorDark
                    ? 'border-[#106B37] bg-[#1A4621] text-white shadow-[0_24px_48px_-24px_rgba(14,43,20,0.68)]'
                    : isMintSurface
                      ? 'border-[#CCEBD2] bg-[#F6FCF7] text-[#231F20] shadow-[0_18px_38px_-24px_rgba(14,43,20,0.28)]'
                      : 'border-[#CCEBD2] bg-white text-[#231F20] shadow-[0_18px_38px_-24px_rgba(14,43,20,0.28)]';

                  return (
                    <article
                      key={card.id}
                      ref={(el) => {
                        folioRefs.current[idx] = el;
                      }}
                      onMouseEnter={() => setHoveredIndex(idx)}
                      onMouseLeave={() => setHoveredIndex(null)}
                      style={
                        usePinnedStage
                          ? {
                              zIndex: idx + 1,
                            }
                          : undefined
                      }
                      className={`origin-top overflow-hidden rounded-[20px] border transition-[border-color] duration-300 will-change-transform ${surfaceClass} ${
                        usePinnedStage
                          ? 'absolute inset-x-0 top-0'
                          : 'relative'
                      } ${
                        !isAnchorDark && isFront && usePinnedStage
                          ? 'border-[#34B04A]/80'
                          : !isAnchorDark && hoveredIndex === idx
                            ? 'hover:border-[#34B04A]/75'
                            : ''
                      }`}
                    >
                      {/* One-Shot Signature -21deg Specular Sheen Sweep on Active Lock-In */}
                      {isFront && !reducedMotion && (
                        <div
                          key={`sheen-${card.id}-${activeIndex}`}
                          aria-hidden="true"
                          className={`yes-folio-sheen pointer-events-none absolute inset-y-0 left-0 z-20 w-40 ${
                            isAnchorDark
                              ? 'bg-[linear-gradient(90deg,transparent,rgba(52,176,74,0.22),transparent)]'
                              : 'bg-[linear-gradient(90deg,transparent,rgba(52,176,74,0.16),transparent)]'
                          }`}
                        />
                      )}

                      {/* Subtle Depth Recession Veil Applied While Tucked Behind Newer Folios */}
                      <div
                        ref={(el) => {
                          veilRefs.current[idx] = el;
                        }}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-20 rounded-[20px] bg-[#0E2B14]"
                        style={{ opacity: 0 }}
                      />

                      <div className="relative z-10 grid min-h-[256px] grid-cols-1 items-center gap-3.5 p-4 sm:min-h-[228px] sm:grid-cols-12 sm:gap-6 sm:p-7">
                        {/* Left ~58%: Folio Index, Title & Copy */}
                        <div className="flex flex-col justify-center sm:col-span-7">
                          <div className="flex items-start gap-3">
                            <span
                              className={`mt-1 inline-flex h-7 min-w-7 shrink-0 items-center justify-center rounded-full px-2 text-xs font-extrabold tabular-nums ${
                                isAnchorDark
                                  ? 'bg-[#34B04A] text-[#231F20]'
                                  : 'bg-[#EBF7ED] text-[#106B37]'
                              }`}
                            >
                              {indexNums[idx]}
                            </span>
                            <div className="min-w-0">
                              <h3
                                className={`font-display text-lg font-bold sm:text-2xl ${
                                  isAnchorDark ? 'text-white' : 'text-[#1A4621]'
                                }`}
                              >
                                {card.title}
                              </h3>

                              <p
                                className={`mt-1 text-sm sm:mt-2.5 sm:text-base ${
                                  isAnchorDark ? 'text-[#EBF7ED]' : 'text-[#231F20]'
                                }`}
                              >
                                {card.description}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Right ~42%: Bespoke Living Vector Micro-Stage */}
                        <div
                          className={`flex min-h-[106px] items-center justify-center rounded-[14px] p-2.5 sm:col-span-5 sm:min-h-[126px] sm:p-3.5 ${
                            isAnchorDark ? 'bg-[#0E2B14]' : 'bg-[#EBF7ED]/55'
                          }`}
                        >
                          <BenefitMicroScene
                            id={card.id}
                            active={isSceneActive}
                            lang={lang}
                            reducedMotion={reducedMotion}
                          />
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* In-flow sticky runway spacer inside content box (NOT paddingBottom) so mobile position:sticky actually pins */}
      {usePinnedStage && !isDesktop && (
        <div aria-hidden="true" className="pointer-events-none h-[1800px] sm:h-[2100px]" />
      )}
    </div>

    {/* Mobile / Tablet Footnote & Direct /about CTA (Tightly seated right under Card 07) */}
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:hidden">
      <div className="mt-1 flex flex-col items-start justify-between gap-3 border-t border-[#CCEBD2] pt-3.5 sm:mt-4 sm:flex-row sm:items-center sm:gap-4 sm:pt-5">
        <p className="text-sm text-[#4F4C4D]">{dict.benefits.footnote}</p>
        <button
          type="button"
          onClick={() => navigate('/about', { hash: 'account-features' })}
          className="inline-flex min-h-11 min-w-fit cursor-pointer items-center gap-2 rounded-full border border-[#106B37]/35 bg-white px-5 py-2.5 text-sm font-bold text-[#106B37] transition-colors hover:border-[#1A4621] hover:text-[#1A4621]"
        >
          <span>{dict.benefits.fullAccountCta.replace(/\s*→$/, '')}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
    </>
  );
}
