import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Check } from 'lucide-react';
import { useLang } from '../../context/LangContext';
import { useRouter } from '../../context/RouterContext';
import { scrollToY } from '../../utils/scrollEngine';
import {
  PrimeYesStudioStage,
  type PrimeYesStudioStageHandle,
} from '../studio/PrimeYesStudioStage';
import { CoBrandBridgeSection } from './CoBrandBridgeSection';

gsap.registerPlugin(ScrollTrigger);

/** Target scroll progress coordinates centered inside equal 28% stage spans */
const BEAT_SCROLL_TARGETS: readonly [number, number, number] = [0.14, 0.42, 0.70];
const MARKED_PERCH_PROGRESS = 0.76;

function progressToBeat(p: number): 0 | 1 | 2 | 3 {
  if (p < 0.28) return 0;
  if (p < 0.56) return 1;
  if (p < 0.84) return 2;
  return 3;
}

function getIsDesktopViewport(): boolean {
  if (typeof window === 'undefined') return true;
  return window.matchMedia('(min-width: 1024px)').matches;
}

export function StoryJourneySection() {
  const { lang, dict } = useLang();
  const { navigate } = useRouter();
  const prefersReducedMotion = useReducedMotion();

  const [isDesktop, setIsDesktop] = useState<boolean>(getIsDesktopViewport);
  const [activeBeat, setActiveBeat] = useState<0 | 1 | 2 | 3>(0);

  const sectionRef = useRef<HTMLElement>(null);
  const pinTriggerRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<PrimeYesStudioStageHandle>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);

  const stages = dict.what.stages;
  const usePinnedStage = !prefersReducedMotion;

  // Keep desktop vs mobile layout cleanly synced without duplicate DOM trees
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Scroll smoothly to exact ScrollTrigger progress for any clicked stage beat (no scroll-trapping)
  const jumpToStage = useCallback(
    (stageIdx: 0 | 1 | 2) => {
      if (usePinnedStage && scrollTriggerRef.current) {
        const st = scrollTriggerRef.current;
        const targetProgress = BEAT_SCROLL_TARGETS[stageIdx];
        const targetY = st.start + (st.end - st.start) * targetProgress;
        scrollToY(targetY, { duration: 0.75 });
        return;
      }

      const cardEl = document.getElementById(`what-stage-${stageIdx}`);
      if (cardEl) {
        const top = Math.max(0, cardEl.getBoundingClientRect().top + window.scrollY - 96);
        scrollToY(top, { duration: 0.6 });
      }
    },
    [usePinnedStage],
  );

  // Listen for stage jump events dispatched from Hero / navigation triggers
  useEffect(() => {
    const onSelectStageEvent = (event: Event) => {
      const custom = event as CustomEvent<{ stageIndex?: 0 | 1 | 2 }>;
      const stageIndex = custom.detail?.stageIndex;
      if (stageIndex === 0 || stageIndex === 1 || stageIndex === 2) {
        jumpToStage(stageIndex);
      }
    };

    window.addEventListener('prime-yes:select-stage', onSelectStageEvent);
    return () => window.removeEventListener('prime-yes:select-stage', onSelectStageEvent);
  }, [jumpToStage]);

  // Unified Borderless Full-Viewport Pinned Studio Choreography (Desktop + Phone)
  useEffect(() => {
    if (!usePinnedStage) {
      scrollTriggerRef.current = null;
      return;
    }

    const container = pinTriggerRef.current;
    const pinEl = pinRef.current;
    if (!container || !pinEl) return;

    let lastRawP = 0;
    let anchorRawP = 0;
    let anchorStageP = 0;
    let lastStageP = 0;
    let lastDir: -1 | 0 | 1 = 0;
    let isParkedAtMark = false;

    const applyStageFrame = (stageP: number, barP: number) => {
      const clampedStage = Math.max(0, Math.min(1, stageP));
      const clampedBar = Math.max(0, Math.min(1, barP));
      lastStageP = clampedStage;
      stageRef.current?.applyProgress(clampedStage);

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.05, clampedBar).toFixed(4)})`;
        const barWrap = progressBarRef.current.parentElement;
        if (barWrap) {
          const barOpacity =
            clampedBar > 0.92 ? Math.max(0, 1 - (clampedBar - 0.92) / 0.08) : 1;
          barWrap.style.opacity = barOpacity.toFixed(3);
        }
      }

      const nextBeat = progressToBeat(clampedStage);
      setActiveBeat((prev) => (prev === nextBeat ? prev : nextBeat));
    };

    const resolveVirtualProgress = (rawP: number): number => {
      const p = Math.max(0, Math.min(1, rawP));
      const delta = p - lastRawP;

      if (Math.abs(delta) > 0.0002) {
        const dir: -1 | 1 = delta < 0 ? -1 : 1;

        if (isParkedAtMark) {
          anchorRawP = lastRawP;
          anchorStageP = lastStageP;
          isParkedAtMark = false;
          lastDir = dir;
        } else if (lastDir !== 0 && dir !== lastDir) {
          anchorRawP = lastRawP;
          anchorStageP = lastStageP;
          lastDir = dir;
        } else {
          lastDir = dir;
        }
      }

      lastRawP = p;

      if (p <= 0.001) {
        anchorRawP = 0;
        anchorStageP = 0;
        return 0;
      }

      if (isParkedAtMark) {
        return MARKED_PERCH_PROGRESS;
      }

      if (anchorRawP === 0 && anchorStageP === 0) {
        return p;
      }

      if (p <= anchorRawP) {
        return anchorRawP > 0.001 ? anchorStageP * (p / anchorRawP) : p;
      }
      const span = 1 - anchorRawP;
      return span > 0.001
        ? anchorStageP + (1 - anchorStageP) * ((p - anchorRawP) / span)
        : 1;
    };

    // Initialize clean establishing frame at p = 0
    applyStageFrame(0, 0);

    // Drive studio progress through a scrubbed GSAP proxy tween for slow, weighted slide
    const scrubProxy = { p: 0 };
    const scrubTween = gsap.to(scrubProxy, {
      p: 1,
      ease: 'none',
      paused: true,
      onUpdate: () => {
        const virtualP = resolveVirtualProgress(scrubProxy.p);
        applyStageFrame(virtualP, scrubProxy.p);
      },
    });

    const st = ScrollTrigger.create({
      trigger: container,
      start: 'top top',
      end: () => `+=${Math.max(1, container.offsetHeight - pinEl.offsetHeight)}`,
      scrub: isDesktop ? 0.65 : 0.22,
      animation: scrubTween,
      invalidateOnRefresh: true,
      refreshPriority: 1,
    });

    // Keep ScrollTrigger & studio scale synced on viewport/font/language resize
    let refreshRaf = 0;
    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            if (refreshRaf) return;
            refreshRaf = window.requestAnimationFrame(() => {
              refreshRaf = 0;
              applyStageFrame(lastStageP, scrubProxy.p);
              ScrollTrigger.refresh();
            });
          })
        : null;
    resizeObserver?.observe(pinEl);

    // When scrolling down past #what so the bottom 3px bar leaves viewport, automatically park
    // the coin at the marked position on YES so scrolling back up reverses from there and
    // scrolling down slides it down the diagonal line again.
    let barExitCheckRaf = 0;
    const onWindowScroll = () => {
      if (barExitCheckRaf) return;
      barExitCheckRaf = window.requestAnimationFrame(() => {
        barExitCheckRaf = 0;
        const rect = pinEl.getBoundingClientRect();
        if (window.scrollY > st.end && rect.bottom <= 4) {
          if (!isParkedAtMark) {
            st.getTween()?.progress(1);
            isParkedAtMark = true;
            anchorRawP = 1;
            anchorStageP = MARKED_PERCH_PROGRESS;
            lastRawP = 1;
            lastDir = 0;
            applyStageFrame(MARKED_PERCH_PROGRESS, 1);
          }
        }
      });
    };

    window.addEventListener('scroll', onWindowScroll, { passive: true });
    scrollTriggerRef.current = st;
    ScrollTrigger.refresh();

    return () => {
      if (refreshRaf) window.cancelAnimationFrame(refreshRaf);
      resizeObserver?.disconnect();
      if (barExitCheckRaf) window.cancelAnimationFrame(barExitCheckRaf);
      window.removeEventListener('scroll', onWindowScroll);
      st.kill();
      scrubTween.kill();
      if (scrollTriggerRef.current === st) {
        scrollTriggerRef.current = null;
      }
    };
  }, [isDesktop, usePinnedStage]);

  const activeStageIndex: 0 | 1 | 2 = activeBeat === 3 ? 2 : activeBeat;
  const activeStage = stages[activeStageIndex] ?? stages[0];

  // =========================================================================
  // REDUCED MOTION ONLY: Unpinned Static Editorial Showcase
  // =========================================================================
  if (!usePinnedStage) {
    return (
      <section
        id="what"
        ref={sectionRef}
        aria-labelledby="what-heading"
        className="relative text-[#231F20]"
        style={{
          background:
            'radial-gradient(78% 42% at 88% 24%, rgba(52,176,74,0.12) 0%, rgba(204,235,210,0.32) 48%, rgba(235,247,237,0) 82%), radial-gradient(82% 46% at 14% 78%, rgba(52,176,74,0.14) 0%, rgba(204,235,210,0.38) 52%, rgba(235,247,237,0) 84%), linear-gradient(180deg, #FFFFFF 0%, #F2FAF4 24%, #E4F5E7 68%, #DCF1E0 100%)',
        }}
      >
        <CoBrandBridgeSection />

        <div className="mx-auto max-w-6xl px-4 pt-3 pb-10 sm:px-6 sm:pt-5 sm:pb-14 lg:px-8 lg:pb-20">
          {/* 3 Unpinned Editorial Studio Showcase Strips (Compact Mobile Spacing + Scroll-Triggered Choreography) */}
          <div className="space-y-7 sm:space-y-10 lg:space-y-14">
            {stages.map((stage) => (
              <motion.article
                key={stage.index}
                id={`what-stage-${stage.index}`}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-1 items-center gap-4 border-t border-[#CCEBD2] pt-7 sm:gap-7 sm:pt-10 lg:grid-cols-12 lg:gap-12 lg:pt-12"
              >
                {/* Transparent Studio Cutout Composition with Stage-Specific Mobile Motion */}
                <div className="relative flex min-h-[188px] items-center justify-center sm:min-h-[250px] lg:col-span-6">
                  {stage.index === 0 && (
                    <div className="relative flex items-center justify-center">
                      <motion.img
                        src="/assets/studio/prop-license-folio.webp"
                        alt=""
                        width={545}
                        height={760}
                        loading="lazy"
                        decoding="async"
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 22, scale: 0.94 }}
                        whileInView={{ opacity: 1, y: 0, scale: 1 }}
                        viewport={{ once: true, amount: 0.35 }}
                        transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
                        className="h-44 w-auto object-contain drop-shadow-[0_18px_28px_rgba(26,70,33,0.16)] sm:h-60"
                      />
                      <motion.img
                        src="/assets/studio/prop-emboss-stamp.webp"
                        alt=""
                        width={447}
                        height={640}
                        loading="lazy"
                        decoding="async"
                        initial={prefersReducedMotion ? false : { opacity: 0, y: -26, rotate: -7 }}
                        whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                        viewport={{ once: true, amount: 0.35 }}
                        transition={{ type: 'spring', stiffness: 220, damping: 20, delay: 0.16 }}
                        className="-ml-9 -mt-10 h-28 w-auto object-contain drop-shadow-[0_16px_22px_rgba(26,70,33,0.2)] sm:-ml-10 sm:-mt-12 sm:h-38"
                      />
                      <motion.img
                        src="/assets/studio/prop-seal-token.webp"
                        alt=""
                        width={560}
                        height={560}
                        loading="lazy"
                        decoding="async"
                        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.65, rotate: -18 }}
                        whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
                        viewport={{ once: true, amount: 0.35 }}
                        transition={{ type: 'spring', stiffness: 250, damping: 18, delay: 0.28 }}
                        className="absolute right-2 bottom-1 h-14 w-14 object-contain drop-shadow-[0_10px_18px_rgba(26,70,33,0.22)] sm:right-4 sm:bottom-2 sm:h-20 sm:w-20"
                      />
                    </div>
                  )}

                  {stage.index === 1 && (
                    <div className="relative flex items-center justify-center">
                      <motion.img
                        src="/assets/studio/prop-qr-standee.webp"
                        alt=""
                        width={740}
                        height={652}
                        loading="lazy"
                        decoding="async"
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 20, scale: 0.94 }}
                        whileInView={{ opacity: 1, y: 0, scale: 1 }}
                        viewport={{ once: true, amount: 0.35 }}
                        transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
                        className="h-44 w-auto object-contain drop-shadow-[0_18px_28px_rgba(26,70,33,0.16)] sm:h-60"
                      />
                      <motion.img
                        src="/assets/studio/prop-taka-token.webp"
                        alt=""
                        width={560}
                        height={560}
                        loading="lazy"
                        decoding="async"
                        initial={prefersReducedMotion ? false : { opacity: 0, x: -24, rotate: -32 }}
                        whileInView={{ opacity: 1, x: 0, rotate: 0 }}
                        viewport={{ once: true, amount: 0.35 }}
                        transition={{ type: 'spring', stiffness: 210, damping: 19, delay: 0.16 }}
                        className="absolute -left-2 bottom-2 h-16 w-16 object-contain drop-shadow-[0_12px_20px_rgba(26,70,33,0.24)] sm:bottom-4 sm:h-24 sm:w-24"
                      />
                    </div>
                  )}

                  {stage.index === 2 && (
                    <div className="relative flex w-full items-center justify-center py-3 sm:py-6">
                      <motion.img
                        src="/assets/studio/prop-yes-sculpture.webp"
                        alt=""
                        width={840}
                        height={311}
                        loading="lazy"
                        decoding="async"
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.9 }}
                        whileInView={{ opacity: 1, y: 0, scale: 1 }}
                        viewport={{ once: true, amount: 0.35 }}
                        transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
                        className="relative z-10 w-[min(82%,320px)] object-contain drop-shadow-[0_18px_28px_rgba(26,70,33,0.18)] sm:w-[min(86%,380px)]"
                      />
                    </div>
                  )}
                </div>

                {/* Verbatim Stage Editorial Copy (Same Headings & Hierarchy as PC) */}
                <div className="lg:col-span-6">
                  <span className="yes-slant rounded-md bg-[#34B04A] px-3 py-1 text-xs font-extrabold text-[#231F20] sm:px-3.5 sm:text-sm">
                    <span>{stage.badge}</span>
                  </span>

                  <h3 className="font-display mt-3 text-2xl font-bold text-[#1A4621] sm:mt-4 sm:text-3xl">
                    {stage.title}
                  </h3>

                  <p className="prose-measure mt-2 text-base text-[#231F20] sm:mt-3 sm:text-lg">
                    {stage.description}
                  </p>

                  {/* Technical Reticle Chip */}
                  <div className="mt-3.5 inline-flex min-w-fit items-center gap-2 rounded-full border border-[#CCEBD2] bg-white px-3 py-1.5 text-xs font-bold text-[#1A4621] sm:mt-4 sm:gap-2.5 sm:px-3.5 sm:text-sm">
                    <svg
                      viewBox="0 0 16 16"
                      fill="none"
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    >
                      <circle cx="8" cy="8" r="6" stroke="#106B37" strokeOpacity="0.45" strokeWidth="1.25" />
                      <circle cx="8" cy="8" r="2.75" fill="#34B04A" />
                    </svg>
                    <span>{stage.reticleLabel}</span>
                  </div>

                  {stage.actionLabel && (
                    <div className="mt-4 sm:mt-5">
                      <button
                        type="button"
                        onClick={() => navigate('/nfs')}
                        className="inline-flex min-h-11 min-w-fit cursor-pointer items-center gap-2 rounded-full border border-[#106B37] bg-white px-5 py-2.5 text-sm font-bold text-[#106B37] transition-colors hover:bg-[#1A4621] hover:text-white"
                      >
                        <span>{stage.actionLabel.replace(/\s*→$/, '')}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              </motion.article>
            ))}
          </div>

          {/* Resolution Milestones Bullet Points (Matching PC) */}
          <div className="mt-9 border-t border-[#CCEBD2] pt-7 sm:mt-14 sm:pt-10">
            <h3 className="font-display text-xl font-bold text-[#1A4621] sm:text-2xl">
              {dict.what.resolutionHeading}
            </h3>
            <ul className="mt-4 space-y-3 sm:mt-5">
              {dict.what.resolutionMilestones.map((milestone) => (
                <li
                  key={milestone}
                  className="flex items-start gap-3 text-base font-semibold text-[#231F20]"
                >
                  <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#34B04A] text-[#231F20]">
                    <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                  </span>
                  <span>{milestone}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    );
  }

  // =========================================================================
  // UNIFIED PINNED LIGHT STUDIO (Desktop lg+ Side-by-Side | Mobile Stacked)
  // =========================================================================
  return (
    <section
      id="what"
      ref={sectionRef}
      aria-labelledby="what-heading"
      className="relative overflow-x-clip bg-white text-[#231F20]"
    >
      <CoBrandBridgeSection />

      <div
        ref={pinTriggerRef}
        className="relative"
        style={isDesktop ? { height: 'calc(100dvh + 5800px)' } : undefined}
      >
        <div
          ref={pinRef}
          className="sticky top-0 flex h-[100dvh] w-full flex-col overflow-hidden lg:block"
          style={{
            background:
              'linear-gradient(180deg, #FFFFFF 0%, rgba(255,255,255,0) 14%), radial-gradient(54% 52% at 68% 48%, rgba(255,255,255,0.92) 0%, rgba(235,247,237,0.45) 56%, rgba(235,247,237,0) 100%), radial-gradient(58% 64% at 12% 86%, rgba(52,176,74,0.14) 0%, rgba(204,235,210,0.42) 48%, rgba(235,247,237,0) 82%), radial-gradient(52% 58% at 92% 18%, rgba(52,176,74,0.11) 0%, rgba(204,235,210,0.34) 46%, rgba(235,247,237,0) 80%), linear-gradient(155deg, #FFFFFF 0%, #F2FAF4 38%, #E4F5E7 72%, #D7EEDC 100%)',
          }}
        >
          {/* Desktop Full-Viewport Borderless 2.5D Photorealistic Studio Stage */}
          {isDesktop && (
            <PrimeYesStudioStage
              ref={stageRef}
              activeBeat={activeBeat}
              reticleLabel={activeStage.reticleLabel}
              langKey={lang}
            />
          )}

          {/* Narrative Column (Top Pinned Header on Mobile/Tablet | Left Vertically Centered on Desktop) */}
          <div className="relative z-20 mx-auto w-full max-w-7xl shrink-0 px-4 pt-[68px] pb-1 sm:px-6 sm:pt-28 lg:flex lg:h-full lg:flex-col lg:justify-center lg:px-8 lg:pt-20 lg:pb-8">
            {/* Compact Clickable 1-2-3 Stage Pill Bar on Phone / Tablet */}
            {!isDesktop && (
              <div
                role="tablist"
                aria-label={dict.what.chapterBarLabel}
                className="mb-3 flex items-center gap-1.5"
              >
                {stages.map((stage) => {
                  const isCurrent = activeBeat === stage.index;
                  const isCompleted = activeBeat > stage.index;
                  return (
                    <button
                      key={stage.index}
                      type="button"
                      role="tab"
                      aria-selected={isCurrent}
                      onClick={() => jumpToStage(stage.index)}
                      className={`flex min-h-8 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full px-2.5 text-xs font-bold transition-colors duration-200 ${
                        isCurrent
                          ? 'bg-[#1A4621] text-white shadow-[0_4px_12px_-6px_rgba(14,43,20,0.45)]'
                          : isCompleted
                            ? 'bg-[#CCEBD2] text-[#1A4621]'
                            : 'bg-white/85 text-[#4F4C4D] ring-1 ring-[#CCEBD2]'
                      }`}
                    >
                      <span
                        className={`tabular-nums ${
                          isCurrent ? 'text-[#34B04A]' : 'text-[#106B37]'
                        }`}
                      >
                        {stage.stepNum}
                      </span>
                      <span className="truncate">{stage.title}</span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="min-h-[144px] sm:min-h-[158px] lg:min-h-0 lg:max-w-[440px]">
              <AnimatePresence mode="wait" initial={false}>
                {activeBeat === 3 ? (
                  <motion.div
                    key={`${lang}-resolution`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: isDesktop ? 0.34 : 0.2, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <h3 className="font-display text-[1.35rem] font-bold leading-snug text-[#1A4621] sm:text-2xl lg:text-[clamp(1.6rem,2.3vw,2.1rem)]">
                      {dict.what.resolutionHeading}
                    </h3>
                    <ul className="mt-3 space-y-2 sm:mt-4 sm:space-y-2.5 lg:mt-5 lg:space-y-3">
                      {dict.what.resolutionMilestones.map((milestone) => (
                        <li
                          key={milestone}
                          className="flex items-start gap-2.5 text-sm font-semibold text-[#231F20] sm:text-base lg:gap-3"
                        >
                          <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#34B04A] text-[#231F20] sm:mt-1 sm:h-5 sm:w-5">
                            <Check className="h-3 w-3 stroke-[2.6] sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                          </span>
                          <span>{milestone}</span>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                ) : (
                  <motion.div
                    key={`${lang}-beat-${activeStage.index}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: isDesktop ? 0.32 : 0.2, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <span className="yes-slant rounded-md bg-[#34B04A] px-3 py-0.5 text-xs font-extrabold text-[#231F20] sm:px-3.5 sm:py-1 sm:text-sm">
                      <span>{activeStage.badge}</span>
                    </span>

                    <h3 className="font-display mt-2.5 text-[1.55rem] font-bold leading-tight text-[#1A4621] sm:mt-3.5 sm:text-3xl lg:mt-4 lg:text-[clamp(1.75rem,2.6vw,2.35rem)]">
                      {activeStage.title}
                    </h3>

                    <p className="prose-measure mt-1.5 text-[14.5px] leading-relaxed text-[#231F20] sm:mt-2.5 sm:text-base lg:mt-3 lg:text-[17px]">
                      {activeStage.description}
                    </p>

                    {activeStage.actionLabel && (
                      <div className="mt-4 lg:mt-6">
                        <button
                          type="button"
                          onClick={() => navigate('/nfs')}
                          className="inline-flex min-h-11 min-w-fit cursor-pointer items-center gap-2 rounded-full border border-[#106B37] bg-white px-5 py-2.5 text-sm font-bold text-[#106B37] shadow-[0_8px_20px_-10px_rgba(26,70,33,0.28)] transition-colors hover:bg-[#1A4621] hover:text-white"
                        >
                          <span>{activeStage.actionLabel.replace(/\s*→$/, '')}</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Mobile / Tablet Dedicated Lower 2.5D Photorealistic Studio Stage (Zero Overlap with Copy) */}
          {!isDesktop && (
            <div className="relative min-h-[260px] w-full flex-1">
              <PrimeYesStudioStage
                ref={stageRef}
                activeBeat={activeBeat}
                reticleLabel={activeStage.reticleLabel}
                langKey={lang}
                isMobile
              />
            </div>
          )}

          {/* Bottom 3px Deep-Green Hairline Progress Bar */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[3px] bg-[#1A4621]/14"
            aria-hidden="true"
          >
            <div
              ref={progressBarRef}
              className="h-full w-full origin-left bg-[#1A4621] will-change-transform"
              style={{ transform: 'scaleX(0.05)' }}
            />
          </div>
        </div>

        {/* In-flow sticky runway spacer inside content box on mobile/tablet so position:sticky pins reliably */}
        {!isDesktop && (
          <div aria-hidden="true" className="pointer-events-none h-[2600px] sm:h-[3200px]" />
        )}
      </div>
    </section>
  );
}
