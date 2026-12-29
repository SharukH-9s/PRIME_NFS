import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { useLang } from '../../context/LangContext';
import { scrollToTarget } from '../../utils/scrollEngine';
import { HeroMnemonicVideo } from '../hero/HeroMnemonicVideo';

gsap.registerPlugin(ScrollTrigger);

export function HeroSection() {
  const { dict } = useLang();
  const prefersReducedMotion = useReducedMotion();

  const [shouldAnimateEntry] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const hash = window.location.hash.replace(/^#/, '');
    return window.scrollY < 40 && (!hash || hash === 'hero');
  });

  const runEntryPop = shouldAnimateEntry && !prefersReducedMotion;

  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const stageScaleRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const sashRef = useRef<HTMLDivElement>(null);
  const sashCrispRef = useRef<HTMLDivElement>(null);
  const mnemonicStageRef = useRef<HTMLDivElement>(null);
  const heroProgressRef = useRef<HTMLDivElement>(null);

  const progressRef = useRef<number>(0);
  const lastAppliedRef = useRef<number>(-1);

  // 1:1 GPU-composited scroll choreography synced directly with Lenis (zero CSS filter/mask re-rasterization)
  useEffect(() => {
    const sectionEl = sectionRef.current;
    const pinEl = pinRef.current;
    if (!sectionEl || !pinEl) return;

    const applyVisualState = (
      rawProgress: number,
      isDesktop: boolean,
      staticEnd = false,
      force = false,
    ) => {
      const clamped = Math.max(0, Math.min(1, rawProgress));
      if (!force && !staticEnd && Math.abs(clamped - lastAppliedRef.current) < 0.0005) {
        return;
      }
      lastAppliedRef.current = clamped;
      progressRef.current = clamped;

      const easeOut = (v: number) => 1 - Math.pow(1 - v, 3);
      const revealT = easeOut(Math.min(1, clamped / 0.72));
      const glideT = easeOut(Math.min(1, clamped / 0.58));

      // Subtle atmospheric mood veil on the background layer -> clears cleanly to pure sunlit photography
      if (veilRef.current) {
        const startOpacity = isDesktop ? 0.14 : 0.16;
        const endOpacity = isDesktop ? 0 : 0.04;
        const veilOpacity = startOpacity - (startOpacity - endOpacity) * revealT;
        veilRef.current.style.opacity = veilOpacity.toFixed(3);
      }

      // Single unified GPU dolly across Background KV + Middle Helix + Foreground Cutout (zero drift, 1 compositor layer)
      if (stageScaleRef.current) {
        const startScale = isDesktop ? 1.055 : 1.0;
        const endScale = isDesktop ? 1.012 : 1.0;
        const scale = staticEnd ? endScale : startScale - (startScale - endScale) * revealT;
        stageScaleRef.current.style.transform = `scale3d(${scale.toFixed(4)}, ${scale.toFixed(4)}, 1)`;
      }

      // Architectural -21deg Prime Bank emerald Helix behind the subjects (tightens crisply on scroll)
      if (sashRef.current) {
        if (staticEnd) {
          sashRef.current.style.transform = 'scale3d(1, 1, 1)';
        } else if (isDesktop) {
          const beamScaleX = 1.06 - 0.06 * glideT;
          sashRef.current.style.transform = `scale3d(${beamScaleX.toFixed(4)}, 1, 1)`;
        }
      }

      if (sashCrispRef.current) {
        const crispIn = staticEnd ? 0.85 : 0.35 + 0.5 * glideT;
        sashCrispRef.current.style.opacity = crispIn.toFixed(3);
      }

      // Official 3-row client mnemonic glides gently into locked centroid of the upper -21deg Helix corridor
      if (mnemonicStageRef.current) {
        if (staticEnd) {
          mnemonicStageRef.current.style.transform = 'translate3d(0, 0, 0) scale3d(1, 1, 1)';
        } else if (isDesktop) {
          const offsetY = (1 - glideT) * 1.2;
          const mScale = 1.05 - 0.05 * glideT;
          mnemonicStageRef.current.style.transform = `translate3d(0, ${offsetY.toFixed(2)}vh, 0) scale3d(${mScale.toFixed(4)}, ${mScale.toFixed(4)}, 1)`;
        } else {
          const mScale = 1.03 - 0.03 * revealT;
          mnemonicStageRef.current.style.transform = `scale3d(${mScale.toFixed(4)}, ${mScale.toFixed(4)}, 1)`;
        }
      }

      if (heroProgressRef.current) {
        const barWrap = heroProgressRef.current.parentElement;
        heroProgressRef.current.style.transform = `scaleX(${Math.max(0.06, clamped).toFixed(4)})`;
        if (barWrap) {
          const barOp = staticEnd ? 0 : clamped > 0.88 ? Math.max(0, 1 - (clamped - 0.88) / 0.12) : 1;
          barWrap.style.opacity = barOp.toFixed(3);
        }
      }
    };

    if (prefersReducedMotion) {
      applyVisualState(1, window.innerWidth >= 1024, true, true);
      return;
    }

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      applyVisualState(progressRef.current, true, false, true);

      const st = ScrollTrigger.create({
        trigger: sectionEl,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        refreshPriority: 2,
        onUpdate: (self) => applyVisualState(self.progress, true),
      });

      return () => {
        st.kill();
      };
    });

    mm.add('(max-width: 1023px)', () => {
      applyVisualState(progressRef.current, false, false, true);
      ScrollTrigger.create({
        trigger: sectionEl,
        start: 'top top',
        end: '+=320',
        scrub: true,
        refreshPriority: 1,
        onUpdate: (self) => applyVisualState(self.progress, false),
      });
    });

    ScrollTrigger.refresh();

    return () => {
      mm.revert();
    };
  }, [prefersReducedMotion]);

  const headlineAccentSplit = 'Prime YES';
  const headlineParts = dict.hero.h1.split(headlineAccentSplit);

  return (
    <section
      ref={sectionRef}
      id="hero"
      className={`relative overflow-x-clip bg-[#092710] text-white ${prefersReducedMotion ? '' : 'lg:h-[calc(100dvh+420px)]'
        }`}
    >
      <div
        ref={pinRef}
        className="relative flex min-h-[86svh] flex-col justify-between overflow-hidden bg-[#092710] pt-[6.75rem] sm:min-h-[92svh] sm:pt-32 lg:sticky lg:top-0 lg:h-[100dvh] lg:min-h-0 lg:max-h-[100dvh] lg:justify-end lg:pt-20"
      >
        {/* 3-Layer Cinematic Depth Sandwich (Single GPU-composited stage: zero drop-shadow/mask-image per-frame rasterization) */}
        <motion.div
          initial={runEntryPop ? { scale: 1.07 } : false}
          animate={{ scale: 1 }}
          transition={{ duration: 1.9, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute inset-0 overflow-hidden contain-strict will-change-transform"
          aria-hidden="true"
        >
          <div ref={stageScaleRef} className="absolute inset-0 will-change-transform">
            {/* LAYER 1: Full-Bleed Sunlit Photography (Optimized 158KB WebP) */}
            <img
              src="/assets/kv-banker.webp"
              alt=""
              width={1672}
              height={941}
              fetchPriority="high"
              decoding="async"
              className="absolute inset-x-0 top-0 h-[62%] w-full object-cover object-[45%_16%] sm:h-[68%] sm:object-[48%_18%] lg:h-full lg:object-[50%_26%]"
            />

            {/* Subtle Scroll-Scrubbed Atmospheric Tint (Applied behind subjects so skin tones & handshake stay sunlit) */}
            <div
              ref={veilRef}
              className="absolute -inset-1 z-[1] bg-[#092710]"
            />

            {/* LAYER 2A: Mobile & Tablet -21deg Architectural Emerald Helix (Physically BEHIND the Banker, Entrepreneur & Handshake) */}
            <div
              className="pointer-events-none absolute top-0 left-[41%] z-[4] h-[66%] w-[38%] max-w-[168px] -translate-x-1/2 sm:left-[41.5%] sm:h-[72%] sm:w-[27%] sm:max-w-[236px] lg:hidden"
              aria-hidden="true"
            >
              <motion.div
                initial={runEntryPop ? { opacity: 0.78, y: -12 } : false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
                className="h-full w-full origin-top"
              >
                <div
                  className="relative h-full w-full -skew-x-[17deg] border-x-[2px] border-[#34B04A]/80 sm:-skew-x-[21deg]"
                  style={{
                    backgroundImage:
                      'radial-gradient(ellipse 85% 55% at 50% 44%, rgba(52,176,74,0.14) 0%, rgba(52,176,74,0) 74%), linear-gradient(175deg, rgba(9,39,16,0.62) 0%, rgba(14,43,20,0.56) 52%, rgba(16,107,55,0.46) 100%)',
                  }}
                />
              </motion.div>
            </div>

            {/* LAYER 2B: Desktop -21deg Architectural Emerald Helix (Translucent emerald glass behind shoulders, arms & sunlit handshake) */}
            <div
              ref={sashRef}
              className="pointer-events-none absolute top-0 left-[41.2%] z-[4] hidden h-full w-[22.5%] -translate-x-1/2 lg:block"
              aria-hidden="true"
            >
              <motion.div
                initial={runEntryPop ? { opacity: 0.78, y: -12 } : false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
                className="h-full w-full origin-top"
              >
                <div
                  className="relative h-full w-full -skew-x-[21deg] border-x border-[#34B04A]/55"
                  style={{
                    backgroundImage:
                      'radial-gradient(ellipse 85% 50% at 50% 42%, rgba(52,176,74,0.14) 0%, rgba(52,176,74,0) 72%), linear-gradient(175deg, rgba(9,39,16,0.56) 0%, rgba(14,43,20,0.50) 52%, rgba(16,107,55,0.42) 100%)',
                  }}
                >
                  <div
                    ref={sashCrispRef}
                    className="absolute inset-0 border-x-[2px] border-[#34B04A]/90 bg-[linear-gradient(175deg,rgba(14,43,20,0.24)_0%,rgba(26,70,33,0.20)_58%,rgba(16,107,55,0.16)_100%)] opacity-35"
                  />
                </div>
              </motion.div>
            </div>

            {/* Subtle Geometric Corner Outline Echoing Prime Yes mnemonic Dynamic_2.mp4 (Placed behind subjects for true room depth) */}
            <svg
              viewBox="0 0 400 400"
              fill="none"
              className="pointer-events-none absolute right-[-3%] bottom-[8%] z-[3] hidden h-[52%] w-auto opacity-[0.16] lg:block"
              aria-hidden="true"
            >
              <path
                d="M390 360H120C95 360 80 332 92 310L248 25"
                stroke="#34B04A"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M390 326H168C152 326 142 308 150 294L276 64"
                stroke="#34B04A"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>

            {/* LAYER 3: Pixel-Locked Foreground Cutout (Pure texture composite — zero filter blur cost!) */}
            <img
              src="/assets/kv-banker-fg.webp"
              alt=""
              width={1672}
              height={941}
              fetchPriority="high"
              decoding="async"
              className="absolute inset-x-0 top-0 z-[8] h-[62%] w-full object-cover object-[45%_16%] sm:h-[68%] sm:object-[48%_18%] lg:h-full lg:object-[50%_26%]"
            />
          </div>

          {/* Opening Cinema Curtain: Holds full scene in deep Prime emerald for the first beat, then blooms open smoothly */}
          {runEntryPop && (
            <motion.div
              initial={{ opacity: 0.94 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 1.35, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute -inset-1 z-[9] bg-[#092710]"
            />
          )}

          {/* Sculpted Top Canopy Scrim for Floating Header Separation */}
          <div
            className="absolute inset-x-0 top-0 z-[9] h-[25%]"
            style={{
              background:
                'linear-gradient(180deg, rgba(9,39,16,0.56) 0%, rgba(9,39,16,0.20) 48%, rgba(9,39,16,0) 100%)',
            }}
          />

          {/* Gentle Cinema Side Vignette (Frames without swallowing either subject) */}
          <div
            className="absolute -inset-1 z-[9]"
            style={{
              background:
                'linear-gradient(90deg, rgba(9,39,16,0.36) 0%, rgba(9,39,16,0) 13%, rgba(9,39,16,0) 87%, rgba(9,39,16,0.32) 100%)',
            }}
          />
        </motion.div>

        {/* Untransformed Editorial Bottom Floor Scrim — Mobile/Tablet seamless solid cover below photo seam (zero mask-image cost) */}
        <div
          className="pointer-events-none absolute -inset-x-1 -bottom-2 z-[11] h-[54%] sm:h-[50%] lg:hidden"
          style={{
            background:
              'linear-gradient(180deg, rgba(9,39,16,0) 0%, rgba(9,39,16,0.48) 14%, rgba(9,39,16,0.92) 25%, #092710 31%, #092710 100%)',
          }}
          aria-hidden="true"
        />

        {/* Untransformed Editorial Bottom Floor Scrim — Desktop low curve keeps sunlit handshake bright & unobstructed */}
        <div
          className="pointer-events-none absolute -inset-x-1 -bottom-2 z-[11] hidden h-[46%] lg:block"
          style={{
            background:
              'linear-gradient(180deg, rgba(9,39,16,0) 0%, rgba(9,39,16,0.34) 30%, rgba(9,39,16,0.88) 62%, #092710 82%, #092710 100%)',
          }}
          aria-hidden="true"
        />

        {/* Official Client 3-Row Bangla Mnemonic Anchored Cleanly in the Upper Helix Corridor (Strictly Above the Handshake on Mobile, Tablet & Desktop) */}
        <div className="pointer-events-none relative z-[12] min-h-[255px] flex-1 sm:min-h-[340px] lg:static lg:z-auto lg:min-h-0 lg:flex-none">
          <div className="pointer-events-none absolute top-[6%] left-[47.5%] z-[12] flex -translate-x-1/2 items-center justify-center sm:top-[6.5%] sm:left-[47%] lg:top-[34%] lg:left-[44.2%] lg:-translate-y-1/2">
            <div ref={mnemonicStageRef} className="will-change-transform">
              <HeroMnemonicVideo
                reducedMotion={Boolean(prefersReducedMotion)}
                animateIntro={runEntryPop}
              />
            </div>
          </div>
        </div>

        {/* Grounded Bottom Lead Copy + Dual CTAs */}
        <div className="relative z-20 mx-auto w-full max-w-7xl px-4 pt-1 pb-6 sm:px-6 sm:pt-3 sm:pb-10 lg:px-8 lg:pt-0 lg:pb-9">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end lg:gap-8">
            <motion.div
              initial={runEntryPop ? { opacity: 0, y: 24 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 1.05, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-[36rem]"
            >
              <h1 className="font-display text-balance text-[clamp(1.65rem,2.85vw,2.65rem)] font-bold leading-[1.22] tracking-tight text-white">
                {headlineParts.length === 2 ? (
                  <>
                    <span>{headlineParts[0]}</span>
                    <span className="whitespace-nowrap text-[#34B04A]">{headlineAccentSplit}</span>
                    <span>{headlineParts[1]}</span>
                  </>
                ) : (
                  dict.hero.h1
                )}
              </h1>
              <p className="prose-measure mt-1.5 text-base leading-relaxed text-[#EBF7ED]/95 sm:text-[16.5px]">
                {dict.hero.valueProp}
              </p>
            </motion.div>

            <motion.div
              initial={runEntryPop ? { opacity: 0, y: 24, scale: 0.88 } : false}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                y: { type: 'spring', stiffness: 165, damping: 18, mass: 1.0, delay: 1.52 },
                scale: { type: 'spring', stiffness: 175, damping: 17, mass: 0.95, delay: 1.52 },
                opacity: { duration: 0.65, delay: 1.52, ease: [0.16, 1, 0.3, 1] },
              }}
              className="flex flex-col items-start gap-2 will-change-[transform,opacity] lg:shrink-0 lg:items-end"
            >
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollToTarget('register', -88)}
                  className="inline-flex min-h-12 min-w-fit cursor-pointer items-center gap-2 rounded-full bg-[#34B04A] px-7 py-3 text-base font-bold text-[#231F20] shadow-[0_12px_28px_-8px_rgba(6,18,9,0.75)] transition-[transform,background-color] duration-200 hover:bg-[#2C9E40] active:scale-[0.98]"
                >
                  <span>{dict.hero.primaryCta}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToTarget('benefits', -88)}
                  className="inline-flex min-h-12 min-w-fit cursor-pointer items-center gap-2 rounded-full border border-white/30 bg-[#0E2B14]/80 px-6 py-3 text-base font-semibold text-[#EBF7ED] transition-colors duration-200 hover:border-[#34B04A] hover:bg-[#1A4621] hover:text-white active:scale-[0.98]"
                >
                  <span>{dict.hero.secondaryCta.replace(/\s*↓$/, '')}</span>
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bottom Hairline Chapter Progress Bar Across Pinned Hero (Transparent track so zero white seam appears) */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 hidden h-[2.5px] bg-transparent transition-opacity duration-200 lg:block"
          aria-hidden="true"
        >
          <div
            ref={heroProgressRef}
            className="h-full w-full origin-left bg-[#34B04A] will-change-transform"
            style={{ transform: 'scaleX(0.06)' }}
          />
        </div>
      </div>
    </section>
  );
}
