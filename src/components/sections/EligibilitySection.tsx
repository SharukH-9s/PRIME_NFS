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
  const tabBaseId = useId();
  const sectionRef = useRef<HTMLElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);

  const activePath =
    dict.eligibility.paths.find((p) => p.id === selectedPathId) ?? dict.eligibility.paths[0];

  // Scroll-drawn architectural emerald hairline sweeping across the 3 eligibility columns
  useEffect(() => {
    const sectionEl = sectionRef.current;
    const ruleEl = ruleRef.current;
    if (!sectionEl || !ruleEl) return;

    if (prefersReducedMotion) {
      ruleEl.style.transform = 'scaleX(1)';
      return;
    }

    const st = ScrollTrigger.create({
      trigger: sectionEl,
      start: 'top 80%',
      end: 'top 36%',
      scrub: true,
      onUpdate: (self) => {
        const pct = Math.max(0.08, self.progress);
        ruleEl.style.transform = `scaleX(${pct.toFixed(4)})`;
      },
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

        {/* Scroll-Drawn Architectural Emerald Rule + Borderless 3-Column Licensed Eligibility Strip */}
        <div className="mt-6 md:mt-10">
          <div className="h-[2px] w-full overflow-hidden bg-[#EBF7ED]" aria-hidden="true">
            <div
              ref={ruleRef}
              className="h-full w-full origin-left bg-[linear-gradient(90deg,#1A4621_0%,#34B04A_100%)] will-change-transform"
              style={{ transform: prefersReducedMotion ? 'scaleX(1)' : 'scaleX(0.08)' }}
            />
          </div>

          <div className="grid grid-cols-1 divide-y divide-[#CCEBD2] border-b border-[#CCEBD2] md:grid-cols-3 md:divide-x md:divide-y-0">
            {dict.eligibility.columns.map((col, idx) => (
              <motion.div
                key={col.label}
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, y: 14, clipPath: 'inset(0 0 24% 0)' }
                }
                whileInView={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.5,
                  delay: prefersReducedMotion ? 0 : idx * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="flex flex-col justify-between py-5 md:px-7 md:py-7 first:md:pl-0 last:md:pr-0"
              >
                <div>
                  <h3 className="text-sm font-bold text-[#106B37]">{col.label}</h3>
                  <p className="mt-2 text-base font-semibold leading-relaxed text-[#231F20] sm:text-lg md:mt-4">
                    {col.value}
                  </p>
                </div>
                <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-[#106B37] md:mt-6">
                  <CheckCircle2 className="h-4 w-4 text-[#34B04A]" aria-hidden="true" />
                  <span>Prime YES</span>
                </div>
              </motion.div>
            ))}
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
