import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLang } from '../../context/LangContext';

gsap.registerPlugin(ScrollTrigger);

/**
 * Light-Studio Editorial Opening of Chapter 01 (`#what`).
 * Sweeps out of Hero's `#092710` surface via a scroll-scrubbed `-21deg` diagonal cut
 * onto `#EBF7ED -> #FFFFFF`, placing the primary `What is Prime YES?` statement and
 * the age-inclusive founder promise side by side with clear architectural separation
 * (zero boxy cards) and compact vertical rhythm into the studio stage directly below.
 */
export function CoBrandBridgeSection() {
  const { dict } = useLang();
  const prefersReducedMotion = useReducedMotion();

  const wrapRef = useRef<HTMLDivElement>(null);
  const lightCanvasRef = useRef<HTMLDivElement>(null);
  const diagonalEdgeRef = useRef<SVGLineElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const emParts = dict.coBrandBridge.promiseLine.split('—');
  const commaParts = dict.coBrandBridge.promiseLine.split(',');
  const splitPair =
    emParts.length === 2
      ? { first: `${emParts[0]}—`, second: emParts[1] }
      : commaParts.length === 2
        ? { first: `${commaParts[0]}, `, second: commaParts[1].trim() }
        : null;

  useEffect(() => {
    const wrapEl = wrapRef.current;
    const canvasEl = lightCanvasRef.current;
    const edgeEl = diagonalEdgeRef.current;
    if (!wrapEl || !canvasEl) return;

    const applyDiagonalReveal = (rawP: number) => {
      const p = Math.max(0, Math.min(1, rawP));
      const eased = 1 - Math.pow(1 - p, 2.2);

      // -21deg architectural diagonal cut across top edge (proportional shallower angle on tall portrait mobile)
      const isMobile = window.innerWidth < 1024;
      const leftY = isMobile ? 11 - eased * 7 : 24 - eased * 18;
      const rightY = isMobile ? 2 : 3;

      canvasEl.style.clipPath = `polygon(0% ${leftY.toFixed(2)}%, 100% ${rightY}%, 100% 100%, 0% 100%)`;

      if (edgeEl) {
        edgeEl.setAttribute('y1', leftY.toFixed(2));
        edgeEl.setAttribute('y2', String(rightY));
      }

      if (contentRef.current) {
        const liftY = (1 - eased) * 12;
        contentRef.current.style.transform = `translate3d(0, ${liftY.toFixed(1)}px, 0)`;
      }
    };

    if (prefersReducedMotion) {
      applyDiagonalReveal(1);
      return;
    }

    applyDiagonalReveal(0.25);

    const st = ScrollTrigger.create({
      trigger: wrapEl,
      start: 'top 92%',
      end: 'top 35%',
      scrub: true,
      onUpdate: (self) => applyDiagonalReveal(self.progress),
    });

    return () => {
      st.kill();
    };
  }, [prefersReducedMotion]);

  return (
    <div
      ref={wrapRef}
      className="relative -mt-px -mb-px overflow-hidden bg-[#092710] text-[#231F20]"
    >
      {/* Top -21deg Dark-to-Light Cut Surface Flowing Tightly into #what Studio */}
      <div
        ref={lightCanvasRef}
        className="relative pt-10 pb-2 will-change-[clip-path] sm:pt-14 sm:pb-3 lg:pt-20 lg:pb-3"
        style={{
          background: 'linear-gradient(180deg, #EBF7ED 0%, #F7FCF8 58%, #FFFFFF 100%)',
          clipPath: 'polygon(0% 20%, 100% 3%, 100% 100%, 0% 100%)',
        }}
      >
        <div
          ref={contentRef}
          className="relative z-10 mx-auto max-w-7xl px-4 will-change-transform sm:px-6 lg:px-8"
        >
          {/* Side-by-Side Unboxed Editorial Pair Separated by Slanted -21deg Emerald Rule */}
          <div className="grid grid-cols-1 items-start gap-5 sm:gap-7 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-center lg:gap-10">
            {/* Left Block: What is Prime YES? */}
            <div>
              <h2
                id="what-heading"
                className="font-display text-balance text-3xl font-bold tracking-tight sm:text-4xl lg:text-[2.55rem]"
              >
                <span className="text-[#1A4621]">{dict.what.headingLine1}</span>{' '}
                <span className="text-[#106B37]">{dict.what.headingLine2}</span>
              </h2>

              <p className="prose-measure mt-3 text-base leading-relaxed text-[#231F20] sm:text-lg">
                {dict.what.introBand}
              </p>
            </div>

            {/* Distinct Separation: Horizontal Hairline (<lg) + Slanted -21deg Hairline Spine (lg+) */}
            <div className="h-px w-full bg-[#CCEBD2] lg:hidden" aria-hidden="true" />
            <div
              className="hidden h-32 w-8 items-center justify-center lg:flex"
              aria-hidden="true"
            >
              <svg viewBox="0 0 32 128" fill="none" className="h-full w-full">
                <line
                  x1="24"
                  y1="4"
                  x2="8"
                  y2="124"
                  stroke="#CCEBD2"
                  strokeWidth="1.5"
                />
                <line
                  x1="20"
                  y1="38"
                  x2="12"
                  y2="90"
                  stroke="#34B04A"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            {/* Right Block: Built for New Ventures, Open to Founders of Every Age */}
            <div>
              <span
                className="mb-3 inline-block h-1 w-8 -skew-x-[21deg] rounded-full bg-[#34B04A]"
                aria-hidden="true"
              />
              <h3 className="font-display text-balance text-xl font-bold leading-snug text-[#1A4621] sm:text-2xl lg:text-[1.65rem]">
                {splitPair ? (
                  <>
                    <span>{splitPair.first}</span>
                    <span className="text-[#106B37]">{splitPair.second}</span>
                  </>
                ) : (
                  dict.coBrandBridge.promiseLine
                )}
              </h3>

              <p className="prose-measure mt-2.5 text-sm leading-relaxed text-[#4F4C4D] sm:text-base">
                {dict.coBrandBridge.stageClarifier}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Razor-Sharp -21deg Emerald Seam Dividing Dark Hero from Light Editorial Surface */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <line
          ref={diagonalEdgeRef}
          x1="0"
          y1="20"
          x2="100"
          y2="3"
          stroke="#34B04A"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}
