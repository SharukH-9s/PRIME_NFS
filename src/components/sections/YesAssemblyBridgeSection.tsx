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
 * - Holds 10 dispersed 3D shards until the heading reaches mid-screen.
 * - Tracks scroll 1:1 into the seamless, thick 3D official Prime YES logo.
 * - Takes a crisp, short pinned glance hold (~360px scroll) once assembled so the viewer
 *   can admire the locked 3D emblem, then releases immediately on continued scroll into #register.
 */
export function YesAssemblyBridgeSection() {
  const { dict } = useLang();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const progressRef = useRef<number>(prefersReducedMotion ? 1 : 0);
  const holdProgressRef = useRef<number>(0);

  const [shouldLoad3D, setShouldLoad3D] = useState(false);

  const copy = dict.yesAssembly;

  // Defer downloading the Three.js chunk until the user approaches this section
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || shouldLoad3D) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldLoad3D(true);
          io.disconnect();
        }
      },
      { rootMargin: '600px 0px' },
    );

    io.observe(el);
    return () => io.disconnect();
  }, [shouldLoad3D]);

  // 1) Assembly ScrollTrigger: waits until heading hits mid-screen, locks 100% right as section reaches top.
  // 2) Glance Hold ScrollTrigger: brief 360px pinned pause once locked, releasing cleanly on continued scroll.
  useEffect(() => {
    const sectionEl = sectionRef.current;
    const headingEl = headingRef.current;
    if (!sectionEl || !headingEl) return;

    const applyAssembly = (rawP: number) => {
      progressRef.current = Math.max(0, Math.min(1, rawP));
    };

    if (prefersReducedMotion) {
      applyAssembly(1);
      holdProgressRef.current = 0;
      return;
    }

    const assemblySt = ScrollTrigger.create({
      trigger: headingEl,
      start: 'center 52%',
      end: 'top 16%',
      scrub: true,
      onUpdate: (self) => applyAssembly(self.progress),
      onRefresh: (self) => applyAssembly(self.progress),
    });

    const holdSt = ScrollTrigger.create({
      trigger: sectionEl,
      start: 'top top',
      end: '+=360',
      pin: true,
      pinSpacing: true,
      scrub: true,
      anticipatePin: 1,
      onUpdate: (self) => {
        holdProgressRef.current = self.progress;
        if (self.progress > 0) {
          applyAssembly(1);
        }
      },
      onLeaveBack: () => {
        holdProgressRef.current = 0;
      },
    });

    applyAssembly(assemblySt.progress);

    return () => {
      holdSt.kill();
      assemblySt.kill();
    };
  }, [prefersReducedMotion]);

  return (
    <section
      id="yes-assembly"
      ref={sectionRef}
      aria-labelledby="yes-assembly-heading"
      className="relative flex min-h-[min(100svh,820px)] flex-col justify-center overflow-hidden border-t border-[#CCEBD2] pt-24 pb-12 text-[#231F20] sm:pt-28 sm:pb-16 lg:pt-28 lg:pb-16"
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
        <line x1="120" y1="610" x2="1380" y2="128" stroke="url(#yes-bridge-axis)" strokeWidth="1.5" />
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

      <div className="relative z-10 mx-auto w-full max-w-5xl px-4 text-center sm:px-6 lg:px-8">
        {/* Clean Two-Tone Editorial Heading (No Eyebrow/Kicker) */}
        <h2
          id="yes-assembly-heading"
          ref={headingRef}
          className="font-display mx-auto max-w-3xl text-balance text-3xl font-bold tracking-tight sm:text-4xl lg:text-[2.75rem]"
        >
          <span className="text-[#1A4621]">{copy.headingLine1}</span>{' '}
          <span className="text-[#106B37]">{copy.headingLine2}</span>
        </h2>

        <p className="prose-measure mx-auto mt-3 text-base text-[#4F4C4D] sm:mt-4 sm:text-lg">
          {copy.subtitle}
        </p>

        {/* Center Monumental 10-Piece 3D Scroll-Assembling Prime YES Stage */}
        <div
          role="img"
          aria-label={copy.stageAriaLabel}
          className="relative mx-auto mt-3 flex h-[290px] w-full max-w-5xl items-center justify-center sm:mt-4 sm:h-[360px] lg:h-[420px]"
        >
          {shouldLoad3D ? (
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center">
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
            <div className="flex h-full w-full items-center justify-center">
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
    </section>
  );
}
