import { useEffect, useId, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useLang } from '../../context/LangContext';
import { useRouter } from '../../context/RouterContext';
import { scrollToTarget } from '../../utils/scrollEngine';

gsap.registerPlugin(ScrollTrigger);

export function EligibilitySection() {
  const { dict } = useLang();
  const { navigate } = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const [selectedPathId, setSelectedPathId] = useState<'has-license' | 'no-license'>(
    'has-license',
  );
  const [pathSwitchCount, setPathSwitchCount] = useState(0);
  const [unlockedCount, setUnlockedCount] = useState<number>(() =>
    prefersReducedMotion ? 3 : 0,
  );
  const [hoveredCol, setHoveredCol] = useState<number | null>(null);
  const tabBaseId = useId();
  const sectionRef = useRef<HTMLElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);
  const railDotRef = useRef<HTMLDivElement>(null);

  const activePath =
    dict.eligibility.paths.find((p) => p.id === selectedPathId) ?? dict.eligibility.paths[0];

  // Sequential Approval Rail Sweep: live emerald node rides top rail & unlocks columns 1 -> 2 -> 3
  useEffect(() => {
    const sectionEl = sectionRef.current;
    const ruleEl = ruleRef.current;
    const dotEl = railDotRef.current;
    if (!sectionEl || !ruleEl) return;

    if (prefersReducedMotion) {
      ruleEl.style.transform = 'scaleX(1)';
      if (dotEl) dotEl.style.opacity = '0';
      setUnlockedCount(3);
      return;
    }

    const applyRail = (rawP: number) => {
      const clamped = Math.max(0, Math.min(1, rawP));
      const pct = Math.max(0.03, clamped);
      ruleEl.style.transform = `scaleX(${pct.toFixed(4)})`;

      if (dotEl) {
        dotEl.style.left = `${(pct * 100).toFixed(2)}%`;
        const dotOp =
          clamped <= 0.02
            ? 0
            : clamped >= 0.96
              ? Math.max(0, 1 - (clamped - 0.96) / 0.04)
              : 1;
        dotEl.style.opacity = dotOp.toFixed(3);
      }

      const nextUnlocked =
        clamped >= 0.78 ? 3 : clamped >= 0.46 ? 2 : clamped >= 0.14 ? 1 : 0;
      setUnlockedCount((prev) => (nextUnlocked > prev ? nextUnlocked : prev));
    };

    applyRail(0);

    const st = ScrollTrigger.create({
      trigger: sectionEl,
      start: 'top 84%',
      end: 'top 28%',
      scrub: 0.35,
      onUpdate: (self) => applyRail(self.progress),
    });

    return () => {
      st.kill();
    };
  }, [prefersReducedMotion]);

  const handleProceedToRegister = () => {
    window.dispatchEvent(
      new CustomEvent('prime-yes:select-reg-stage', {
        detail: { stage: activePath.stageValue },
      }),
    );
    scrollToTarget('register', -88);
  };

  return (
    <section
      id="eligibility"
      ref={sectionRef}
      aria-labelledby="eligibility-heading"
      className="yes-section border-t border-[#CCEBD2] bg-white text-[#231F20]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2
              id="eligibility-heading"
              className="font-display text-3xl font-bold tracking-tight text-[#1A4621] sm:text-4xl lg:text-[2.75rem]"
            >
              {dict.eligibility.heading}
            </h2>
          </div>
          <p className="text-sm font-medium text-[#4F4C4D] lg:max-w-md lg:text-right">
            {dict.eligibility.nfsHelperText}
          </p>
        </div>

        {/* Sequential Approval Rail + Borderless 3-Column Licensed Eligibility Strip */}
        <div className="mt-6 md:mt-10">
          {/* Top Architectural Emerald Rail with Live Riding Node & 3 Checkpoint Ticks */}
          <div className="relative h-[2px] w-full bg-[#EBF7ED]" aria-hidden="true">
            <div
              ref={ruleRef}
              className="h-full w-full origin-left bg-[linear-gradient(90deg,#1A4621_0%,#106B37_55%,#34B04A_100%)] will-change-transform"
              style={{ transform: prefersReducedMotion ? 'scaleX(1)' : 'scaleX(0.03)' }}
            />

            {/* 3 Desktop Column Junction Ticks Igniting as the Rail Passes */}
            {[0, 1, 2].map((idx) => {
              const isLit = unlockedCount > idx;
              const leftPos = idx === 0 ? '0%' : idx === 1 ? '33.333%' : '66.666%';
              return (
                <span
                  key={idx}
                  style={{ left: leftPos }}
                  className={`pointer-events-none absolute top-1/2 hidden h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full border transition-colors duration-300 md:block ${
                    isLit
                      ? 'border-[#1A4621] bg-[#34B04A]'
                      : 'border-[#CCEBD2] bg-white'
                  }`}
                />
              );
            })}

            {/* Live Leading Emerald Cursor Node Riding the Sweeping Rail */}
            {!prefersReducedMotion && (
              <div
                ref={railDotRef}
                className="pointer-events-none absolute top-1/2 z-10 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#34B04A] bg-white opacity-0 shadow-[0_0_12px_rgba(52,176,74,0.8)] will-change-[left,opacity]"
                style={{ left: '3%' }}
              />
            )}
          </div>

          <div
            onMouseLeave={() => setHoveredCol(null)}
            className="grid grid-cols-1 divide-y divide-[#CCEBD2] border-b border-[#CCEBD2] md:grid-cols-3 md:divide-y-0"
          >
            {dict.eligibility.columns.map((col, idx) => {
              const isUnlocked = Boolean(prefersReducedMotion) || unlockedCount > idx;
              const isHovered = hoveredCol === idx;
              const hasDivider = idx > 0;

              return (
                <div
                  key={col.label}
                  onMouseEnter={() => setHoveredCol(idx)}
                  className={`group relative flex flex-col justify-between py-5 transition-[background-color] duration-300 md:px-7 md:py-7 first:md:pl-4 last:md:pr-4 ${
                    isHovered ? 'bg-[#EBF7ED]/55' : 'bg-transparent'
                  }`}
                >
                  {/* Desktop Vertical Hairline Divider Drawing Downward from Top Rail on Unlock */}
                  {hasDivider && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 bottom-0 left-0 hidden w-px origin-top bg-[#CCEBD2] transition-transform duration-600 ease-[cubic-bezier(0.16,1,0.3,1)] md:block"
                      style={{
                        transform: isUnlocked ? 'scaleY(1)' : 'scaleY(0.15)',
                      }}
                    />
                  )}

                  {/* Gliding Top Emerald Spotlight Bar on Hover */}
                  {isHovered && !prefersReducedMotion && (
                    <motion.span
                      layoutId="eligibilityHoverBar"
                      transition={{ type: 'spring', stiffness: 360, damping: 30, mass: 0.7 }}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 hidden h-[2.5px] bg-[#34B04A] md:block"
                    />
                  )}

                  <div
                    className="transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                    style={{
                      opacity: isUnlocked ? 1 : 0.34,
                      transform: isUnlocked ? 'translate3d(0, 0, 0)' : 'translate3d(0, 10px, 0)',
                    }}
                  >
                    <h3 className="text-sm font-bold text-[#106B37]">{col.label}</h3>
                    <p className="mt-2 text-base font-semibold leading-relaxed text-[#231F20] sm:text-lg md:mt-4">
                      {col.value}
                    </p>
                  </div>

                  {/* Animated Self-Drawing Checkmark + One-Shot Emerald Confirmation Pulse */}
                  <div
                    className="mt-3 flex items-center gap-2 text-xs font-semibold transition-[opacity,transform,color] duration-400 md:mt-6"
                    style={{
                      opacity: isUnlocked ? 1 : 0.45,
                      transform: isHovered ? 'translate3d(3px, 0, 0)' : 'translate3d(0, 0, 0)',
                    }}
                  >
                    <span
                      key={isUnlocked ? `check-lit-${idx}` : `check-wait-${idx}`}
                      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${
                        isUnlocked
                          ? `border-[#34B04A] bg-[#EBF7ED] ${!prefersReducedMotion ? 'yes-confirm-pulse' : ''}`
                          : 'border-[#CCEBD2] bg-white'
                      }`}
                      aria-hidden="true"
                    >
                      <svg viewBox="0 0 14 14" fill="none" className="h-3 w-3">
                        <path
                          d="M2.6 7.3L5.6 10.2L11.4 4.1"
                          stroke={isUnlocked ? '#1A4621' : '#CCEBD2'}
                          strokeWidth="2.1"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          pathLength={1}
                          strokeDasharray={1}
                          strokeDashoffset={isUnlocked ? 0 : 1}
                          style={{
                            transition: prefersReducedMotion
                              ? 'none'
                              : 'stroke-dashoffset 480ms cubic-bezier(0.16, 1, 0.3, 1) 80ms, stroke 240ms ease',
                          }}
                        />
                      </svg>
                    </span>
                    <span className={isUnlocked ? 'text-[#106B37]' : 'text-[#4F4C4D]'}>
                      Prime YES
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Streamlined 2-Path Readiness Panel -> Pre-Selects #register or Navigates to /nfs */}
        <div className="mt-6 rounded-[20px] border border-[#CCEBD2] bg-[#EBF7ED]/65 p-4 sm:p-6 md:mt-10 md:p-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <h3 className="font-display text-xl font-bold text-[#1A4621] sm:text-2xl">
              {dict.eligibility.readinessTitle}
            </h3>

            <div
              role="tablist"
              aria-label={dict.eligibility.readinessTitle}
              className="flex flex-wrap gap-2"
            >
              {dict.eligibility.paths.map((path) => {
                const isSelected = path.id === activePath.id;
                return (
                  <button
                    key={path.id}
                    id={`${tabBaseId}-tab-${path.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-controls={`${tabBaseId}-panel`}
                    onClick={() => {
                      setSelectedPathId(path.id);
                      setPathSwitchCount((c) => c + 1);
                    }}
                    className={`min-h-11 min-w-fit cursor-pointer rounded-full border px-4 py-2 text-sm font-bold transition-colors ${
                      isSelected
                        ? `border-[#1A4621] bg-[#34B04A] text-[#231F20] ${pathSwitchCount > 0 ? 'yes-confirm-pulse' : ''}`
                        : 'border-[#CCEBD2] bg-white text-[#1A4621] hover:border-[#106B37]'
                    }`}
                  >
                    {path.tabLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            id={`${tabBaseId}-panel`}
            role="tabpanel"
            aria-labelledby={`${tabBaseId}-tab-${activePath.id}`}
            className="mt-4 border-t border-[#CCEBD2] pt-4 sm:mt-6 sm:pt-6"
          >
            <p className="font-display text-lg font-bold text-[#1A4621]">{activePath.title}</p>

            <ul className="mt-4 space-y-2.5">
              {activePath.checklist.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-[#231F20] sm:text-base">
                  <CheckCircle2
                    className="mt-1 h-4 w-4 shrink-0 text-[#34B04A]"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleProceedToRegister}
                className="inline-flex min-h-11 min-w-fit cursor-pointer items-center gap-2 rounded-full bg-[#34B04A] px-6 py-2.5 text-sm font-bold text-[#231F20] transition-colors hover:bg-[#2C9E40]"
              >
                <span>{activePath.ctaLabel.replace(/\s*→$/, '')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              {activePath.secondaryNfsLabel && (
                <button
                  type="button"
                  onClick={() => navigate('/nfs')}
                  className="inline-flex min-h-11 min-w-fit cursor-pointer items-center gap-1.5 rounded-full border border-[#CCEBD2] bg-white px-4 py-2 text-sm font-bold text-[#106B37] transition-colors hover:border-[#106B37] hover:text-[#1A4621]"
                >
                  <span>{activePath.secondaryNfsLabel.replace(/\s*→$/, '')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
