import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLang } from '../../context/LangContext';

const PrimeYesRibbon3D = lazy(() =>
  import('../three/PrimeYesRibbon3D').then((m) => ({ default: m.PrimeYesRibbon3D })),
);

gsap.registerPlugin(ScrollTrigger);

/**
 * Light-Studio Finale Bridge between Eligibility (#eligibility) and Registration (#register).
 * - Uses compositor-native CSS `position: sticky` inside a dedicated scroll runway (zero GSAP
 *   fixed-pin jump or mobile browser URL-bar jitter on iOS/Android touch scrolling).
 * - Keeps all 10 dispersed 3D shards fully visible while entering the screen.
 * - Once seated at the top of the viewport, scrubs 1:1 into the seamless thick 3D official
 *   Prime YES logo (0..56%) followed by a brief glance pause (56..100%) before releasing into #register.
 */
export function YesAssemblyBridgeSection() {
  const { dict } = useLang();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const sectionRef = useRef<HTMLElement>(null);
  const runwayRef = useRef<HTMLDivElement>(null);
  const headingWrapRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<number>(prefersReducedMotion ? 1 : 0);
  const holdProgressRef = useRef<number>(0);

  const [shouldLoad3D, setShouldLoad3D] = useState(false);

  const copy = dict.yesAssembly;

  // Defer downloading & compiling Three.js WebGL until this section is genuinely near the viewport
  // (tight 120px margin + short post-paint defer prevents main-thread freeze when jumping straight to #register)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || shouldLoad3D) return;

    let deferTimer = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          io.disconnect();
          deferTimer = window.setTimeout(() => {
            setShouldLoad3D(true);
          }, 120);
        }
      },
      { rootMargin: '120px 0px' },
    );

    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(deferTimer);
    };
  }, [shouldLoad3D]);

  // Native-sticky runway ScrollTrigger: zero pin-handoff jump on mobile touch scroll.
  // Progress runs 0 -> 1 strictly across the sticky hold distance (`top top` -> `bottom bottom`).
  useEffect(() => {
    const runwayEl = runwayRef.current;
    if (!runwayEl) return;

    const ASSEMBLY_END = 0.56;

    const applyTimeline = (rawP: number) => {
      const clamped = Math.max(0, Math.min(1, rawP));
      const assemblyP = clamped <= ASSEMBLY_END ? clamped / ASSEMBLY_END : 1;
      progressRef.current = assemblyP;
      holdProgressRef.current =
        clamped <= ASSEMBLY_END ? 0 : (clamped - ASSEMBLY_END) / (1 - ASSEMBLY_END);

      // Smoothly fade the heading away as the 10 shards converge so the locked 3D logo stands alone
      if (headingWrapRef.current) {
        const fadeT = Math.max(0, Math.min(1, (assemblyP - 0.1) / 0.62));
        const easedFade = fadeT * fadeT * (3 - 2 * fadeT);
        const opacity = 1 - easedFade;
        const liftY = -18 * easedFade;
        headingWrapRef.current.style.opacity = opacity.toFixed(3);
        headingWrapRef.current.style.transform = `translate3d(0, ${liftY.toFixed(1)}px, 0)`;
      }
    };

    if (prefersReducedMotion) {
      progressRef.current = 1;
      holdProgressRef.current = 0;
      if (headingWrapRef.current) {
        headingWrapRef.current.style.opacity = '1';
        headingWrapRef.current.style.transform = 'translate3d(0, 0, 0)';
      }
      return;
    }

    const st = ScrollTrigger.create({
      trigger: runwayEl,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => applyTimeline(self.progress),
      onRefresh: (self) => applyTimeline(self.progress),
    });

    applyTimeline(st.progress);

    return () => {
      st.kill();
    };
  }, [prefersReducedMotion]);

  return (
    <section
      id="yes-assembly"
      ref={sectionRef}
      aria-labelledby="yes-assembly-heading"
      className="relative overflow-x-clip border-t border-[#CCEBD2] text-[#231F20]"
    >
      {/* Dedicated Scroll Runway: static single screen for reduced motion; compact sticky runway otherwise */}
      <div
        ref={runwayRef}
        className={
          prefersReducedMotion
            ? 'relative'
            : 'relative h-[calc(100dvh+560px)] lg:h-[calc(100dvh+720px)]'
        }
      >
        <div
          className={`${
            prefersReducedMotion
              ? 'relative min-h-[min(100svh,760px)]'
              : 'sticky top-0 h-[100dvh]'
          } flex w-full flex-col justify-center overflow-hidden pt-20 pb-8 sm:pt-24 sm:pb-10 lg:pt-24 lg:pb-12`}
          style={{
            background:
              'radial-gradient(62% 54% at 50% 52%, #FFFFFF 0%, rgba(235,247,237,0.72) 56%, rgba(220,239,227,0.92) 100%), linear-gradient(180deg, #FFFFFF 0%, #F4FBF6 24%, #EBF7ED 78%, #E1F2E4 100%)',
          }}
        >
          {/* Subtle -21deg architectural studio horizon lines echoing Prime YES geometry */}
          <svg
            viewBox="0 0 1440 640"
            preserveAspectRatio="xMidYMid slice"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
          >
            <defs>
              <linearGradient id="yes-bridge-axis" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#1A4621" stopOpacity="0" />
                <stop offset="40%" stopColor="#106B37" stopOpacity="0.16" />
                <stop offset="72%" stopColor="#34B04A" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#34B04A" stopOpacity="0" />
              </linearGradient>
            </defs>
            <line
              x1="120"
              y1="610"
              x2="1380"
              y2="128"
              stroke="url(#yes-bridge-axis)"
              strokeWidth="1.5"
            />
            <line
              x1="280"
              y1="620"
              x2="1440"
              y2="176"
              stroke="#CCEBD2"
              strokeWidth="1"
              strokeDasharray="6 8"
            />
          </svg>

          <div className="relative z-10 flex w-full flex-col items-center text-center">
            {/* Clean Two-Tone Editorial Heading (Fades smoothly away as the 3D logo assembles) */}
            <div ref={headingWrapRef} className="w-full px-4 will-change-[transform,opacity] sm:px-6 lg:px-8">
              <h2
                id="yes-assembly-heading"
                className="font-display mx-auto max-w-3xl text-balance text-3xl font-bold tracking-tight sm:text-4xl lg:text-[2.75rem]"
              >
                <span className="text-[#1A4621]">{copy.headingLine1}</span>{' '}
                <span className="text-[#106B37]">{copy.headingLine2}</span>
              </h2>
            </div>

            {/* Full-Bleed Borderless 10-Piece 3D Scroll-Assembling Prime YES Stage */}
            <div
              role="img"
              aria-label={copy.stageAriaLabel}
              className="relative mt-2 flex h-[min(54dvh,390px)] w-full items-center justify-center sm:mt-3 sm:h-[min(56dvh,450px)] lg:h-[min(60dvh,500px)]"
            >
              {shouldLoad3D ? (
                <Suspense
                  fallback={
                    <div className="flex h-full w-full items-center justify-center px-6">
                      <img
                        src="/assets/prime-yes-logo.png"
                        alt=""
                        width={1672}
                        height={796}
                        decoding="async"
                        className="w-[min(76%,360px)] object-contain opacity-35"
                      />
                    </div>
                  }
                >
                  <PrimeYesRibbon3D
                    progress={progressRef.current}
                    progressRef={progressRef}
                    holdProgressRef={holdProgressRef}
                    fallbackAlt={copy.stageAriaLabel}
                  />
                </Suspense>
              ) : (
                <div className="flex h-full w-full items-center justify-center px-6">
                  <img
                    src="/assets/prime-yes-logo.png"
                    alt=""
                    width={1672}
                    height={796}
                    loading="lazy"
                    decoding="async"
                    className="w-[min(76%,360px)] object-contain opacity-25"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
