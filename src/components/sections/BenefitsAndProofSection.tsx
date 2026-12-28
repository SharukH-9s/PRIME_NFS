import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLang } from '../../context/LangContext';
import type { BenefitCardItem } from '../../data/i18n/types';
import { BenefitStackingDeck } from '../benefits/BenefitStackingDeck';

gsap.registerPlugin(ScrollTrigger);

const FOLIO_ORDER = [
  'annual-interest',
  'payment-collection',
  'free-tx',
  'cheque-atm',
  'supplier-network',
  'lifestyle',
  'training',
] as const;

const MIN_BALANCE = 10_000;
const MAX_BALANCE = 500_000;
const STEP_BALANCE = 5_000;
const ANNUAL_RATE = 0.03;
const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;

export function BenefitsAndProofSection() {
  const { lang, dict } = useLang();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const sliderId = useId();
  const ledgerRef = useRef<HTMLDivElement>(null);
  const [revealProgress, setRevealProgress] = useState<number>(() =>
    prefersReducedMotion ? 1 : 0,
  );

  const [balance, setBalance] = useState<number>(100_000);
  const est = dict.benefits.estimator;
  const threshold = est.thresholdAmount;
  const isEligible = balance >= threshold;
  const gapToThreshold = Math.max(0, threshold - balance);

  const annualInterest = isEligible ? Math.round(balance * ANNUAL_RATE) : 0;
  const monthlyInterest = isEligible ? Math.round((balance * ANNUAL_RATE) / 12) : 0;

  // Quiet scroll-linked rise for the 12-month accrual hairline bars
  useEffect(() => {
    const el = ledgerRef.current;
    if (!el) return;

    if (prefersReducedMotion) {
      setRevealProgress(1);
      return;
    }

    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top 86%',
      end: 'top 42%',
      scrub: true,
      onUpdate: (self) => {
        const eased = 1 - Math.pow(1 - self.progress, 2.4);
        setRevealProgress(eased);
      },
    });

    return () => {
      st.kill();
    };
  }, [prefersReducedMotion]);

  const formatter = useMemo(
    () => new Intl.NumberFormat(lang === 'bn' ? 'bn-BD' : 'en-US'),
    [lang],
  );

  const formatCurrency = (amount: number) =>
    `${lang === 'bn' ? '৳' : 'BDT'} ${formatter.format(amount)}`;

  const sliderPct = ((balance - MIN_BALANCE) / (MAX_BALANCE - MIN_BALANCE)) * 100;
  const thresholdPct = ((threshold - MIN_BALANCE) / (MAX_BALANCE - MIN_BALANCE)) * 100;

  const orderedCards = useMemo(() => {
    const byId = new Map<string, BenefitCardItem>(dict.benefits.cards.map((c) => [c.id, c]));
    return FOLIO_ORDER.map((id) => byId.get(id)).filter(
      (item): item is BenefitCardItem => Boolean(item),
    );
  }, [dict.benefits.cards]);

  return (
    <section
      id="benefits"
      aria-labelledby="benefits-heading"
      className="border-t border-[#CCEBD2] bg-[#EBF7ED] pb-[var(--space-section-y)] text-[#231F20]"
    >
      {/* Part A: Full-Reveal Stacking Banking Folios + 7 Bespoke Living Vector Micro-Scenes */}
      <BenefitStackingDeck cards={orderedCards} reducedMotion={prefersReducedMotion} />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Part B: Calm, Unboxed Editorial 3% Daily Balance Ledger */}
        <div
          ref={ledgerRef}
          aria-labelledby="estimator-heading"
          className="mt-7 rounded-[20px] border border-[#106B37]/45 bg-[#1A4621] px-4 py-6 text-white shadow-[0_24px_48px_-26px_rgba(14,43,20,0.55)] sm:mt-10 sm:rounded-[22px] sm:px-10 sm:py-10 lg:mt-8 lg:px-12 lg:py-11"
        >
          {/* Quiet Header Row — Zero Slanted Badge, Zero Nested Boxes */}
          <div className="flex flex-col gap-3 border-b border-white/12 pb-5 sm:pb-7 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl">
              <h3
                id="estimator-heading"
                className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
              >
                {est.title}
              </h3>
              <p className="prose-measure mt-2 text-sm text-[#CCEBD2] sm:text-base">
                {est.subtitle}
              </p>
            </div>

            <div className="shrink-0 lg:text-right">
              <span
                className={`font-display text-xl font-bold tabular-nums transition-colors duration-300 sm:text-2xl ${
                  isEligible ? 'text-[#34B04A]' : 'text-[#CCEBD2]/75'
                }`}
              >
                {isEligible
                  ? lang === 'bn'
                    ? 'বার্ষিক ৩%'
                    : '3% / year'
                  : lang === 'bn'
                    ? 'বার্ষিক ০%'
                    : '0% / year'}
              </span>
              <span className="mt-0.5 block text-xs text-[#CCEBD2]/80">
                {est.thresholdLineLabel}
              </span>
            </div>
          </div>

          {/* Open Two-Column Architectural Ledger Separated by a Single Vertical Hairline */}
          <div className="mt-6 grid grid-cols-1 gap-6 sm:mt-8 sm:gap-9 lg:grid-cols-12 lg:gap-0">
            {/* Left Column: Calm Balance Control */}
            <div className="lg:col-span-7 lg:pr-12">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <label htmlFor={sliderId} className="text-sm font-medium text-[#CCEBD2]">
                  {est.balanceLabel}
                </label>
                <span className="font-display text-3xl font-bold tabular-nums text-white sm:text-4xl">
                  {formatCurrency(balance)}
                </span>
              </div>

              {/* Precision Slider with Subtle BDT 50,000 Threshold Notch */}
              <div className="relative mt-6">
                <input
                  id={sliderId}
                  type="range"
                  min={MIN_BALANCE}
                  max={MAX_BALANCE}
                  step={STEP_BALANCE}
                  value={balance}
                  aria-label={est.sliderAriaLabel}
                  aria-valuetext={formatCurrency(balance)}
                  onChange={(e) => setBalance(Number(e.target.value))}
                  className="yes-slider w-full"
                  style={{
                    background: `linear-gradient(90deg, ${isEligible ? '#34B04A' : '#CCEBD2'} ${sliderPct}%, rgba(235, 247, 237, 0.2) ${sliderPct}%)`,
                  }}
                />

                {/* Quiet Threshold Marker Tick Directly Under 50,000 */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[18px] h-2 w-px bg-[#CCEBD2]/70"
                  style={{ left: `${thresholdPct}%` }}
                />

                <div className="mt-2.5 flex items-center justify-between text-xs tabular-nums text-[#CCEBD2]/75">
                  <span>{est.minBalanceLabel}</span>
                  <span>{est.maxBalanceLabel}</span>
                </div>
              </div>

              {/* Quiet Inline Preset Selectors */}
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
                {est.presets.map((preset) => {
                  const active = balance === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setBalance(preset)}
                      aria-pressed={active}
                      className={`min-h-10 cursor-pointer border-b-2 px-0.5 py-1 text-sm tabular-nums transition-colors ${
                        active
                          ? 'border-[#34B04A] font-bold text-white'
                          : 'border-transparent font-medium text-[#CCEBD2]/75 hover:border-white/30 hover:text-white'
                      }`}
                    >
                      {formatCurrency(preset)}
                    </button>
                  );
                })}
              </div>

              {/* Single Calm Live Guidance Line (No Boxed Banner) */}
              <p aria-live="polite" className="mt-5 text-sm text-[#CCEBD2]">
                {isEligible
                  ? est.thresholdMetNote
                  : `${est.thresholdPromptPrefix}${formatCurrency(gapToThreshold)}${est.thresholdPromptSuffix}`}
              </p>
            </div>

            {/* Right Column: Monumental Return Figures & Calm 12-Month Accrual Hairlines */}
            <div className="flex flex-col justify-between border-t border-white/12 pt-6 sm:pt-8 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-12">
              <div className="grid grid-cols-2 gap-6 sm:gap-8">
                <div>
                  <span className="block text-xs font-medium text-[#CCEBD2]/85">
                    {est.annualLabel}
                  </span>
                  <span
                    className={`font-display mt-2 block text-3xl font-extrabold tabular-nums transition-colors duration-300 sm:text-4xl ${
                      isEligible ? 'text-[#34B04A]' : 'text-[#CCEBD2]/65'
                    }`}
                  >
                    {formatCurrency(annualInterest)}
                  </span>
                </div>

                <div>
                  <span className="block text-xs font-medium text-[#CCEBD2]/85">
                    {est.monthlyLabel}
                  </span>
                  <span
                    className={`font-display mt-2 block text-2xl font-bold tabular-nums transition-colors duration-300 sm:text-3xl ${
                      isEligible ? 'text-white' : 'text-[#CCEBD2]/65'
                    }`}
                  >
                    {formatCurrency(monthlyInterest)}
                  </span>
                </div>
              </div>

              {/* Serene 12-Month Cumulative Accrual Strip (Always Cleanly Proportioned) */}
              <div className="mt-8">
                <div className="flex items-center justify-between text-xs text-[#CCEBD2]/80">
                  <span>{est.chartTitle}</span>
                  <span className="tabular-nums">
                    {est.monthLabels[0]} — {est.monthLabels[est.monthLabels.length - 1]}
                  </span>
                </div>

                <div
                  className="mt-3 flex h-14 items-end gap-1.5 border-b border-white/15 pb-1"
                  role="img"
                  aria-label={`${est.chartTitle}: ${formatCurrency(annualInterest)}`}
                >
                  {MONTHS.map((month) => {
                    // Clean proportional escalation across 12 months, scaled gently by balance
                    const balanceWeight = isEligible
                      ? 0.45 + 0.55 * ((balance - threshold) / (MAX_BALANCE - threshold))
                      : 0.14;
                    const monthFraction = month / 12;
                    const barHeightPct = Math.max(
                      12,
                      Math.round(monthFraction * balanceWeight * 100),
                    );
                    return (
                      <div
                        key={month}
                        className={`flex-1 origin-bottom rounded-t-[2px] transition-[transform,background-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          isEligible
                            ? month === 12
                              ? 'bg-[#34B04A]'
                              : 'bg-[#34B04A]/60'
                            : 'bg-white/18'
                        }`}
                        style={{
                          height: `${barHeightPct}%`,
                          transform: `scaleY(${Math.max(0.08, revealProgress).toFixed(3)})`,
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Quiet Legal Disclaimer Footnote */}
          <p className="mt-6 border-t border-white/12 pt-4 text-xs text-[#CCEBD2]/75 sm:mt-8">
            {est.disclaimer}
          </p>
        </div>
      </div>
    </section>
  );
}
