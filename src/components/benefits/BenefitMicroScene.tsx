import { memo, useEffect, useId, useRef, useState } from 'react';
import type { Language } from '../../data/config';

export interface BenefitMicroSceneProps {
  id: string;
  active: boolean;
  lang: Language;
  reducedMotion: boolean;
}

const PAYMENT_RAILS = ['QR', 'bKash', 'Nagad', 'Card'] as const;
const ATM_PIPS_BN = ['১', '২', '৩', '৪', '৫'] as const;
const ATM_PIPS_EN = ['1', '2', '3', '4', '5'] as const;
const YIELD_BARS = [
  { h: 24, above: false },
  { h: 38, above: false },
  { h: 60, above: true },
  { h: 78, above: true },
  { h: 96, above: true },
] as const;

function toBanglaDigits(str: string): string {
  const digits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return str.replace(/\d/g, (d) => digits[Number(d)] ?? d);
}

/**
 * 1. 3% Annual Interest — Vivid rolling odometer (0.00% -> 3.00%),
 * swooping emerald trend arc, and 5 spring-launched bars breathing above the 50K line.
 */
function AnnualInterestScene({
  active,
  lang,
  reducedMotion,
}: {
  active: boolean;
  lang: Language;
  reducedMotion: boolean;
}) {
  const [displayRate, setDisplayRate] = useState<number>(3);
  const [waveReady, setWaveReady] = useState<boolean>(false);
  const hasPlayedRef = useRef<boolean>(false);

  useEffect(() => {
    if (reducedMotion) {
      setDisplayRate(3);
      setWaveReady(false);
      return;
    }

    if (!active) {
      setWaveReady(false);
      return;
    }

    const startVal = hasPlayedRef.current ? 1.4 : 0.2;
    hasPlayedRef.current = true;
    const duration = 740;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayRate(startVal + (3 - startVal) * eased);
      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setWaveReady(true);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, reducedMotion]);

  const formattedRate = `${displayRate.toFixed(2)}%`;
  const rateText = lang === 'bn' ? toBanglaDigits(formattedRate) : formattedRate;
  const shown = active || reducedMotion;

  return (
    <div className="flex h-full w-full flex-col justify-between gap-2.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-display text-3xl font-extrabold tabular-nums text-[#34B04A] sm:text-[2.35rem]">
          {rateText}
        </span>
        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-[#EBF7ED]">
          {lang === 'bn' ? '≥ ৳ ৫০,০০০*' : '≥ BDT 50K*'}
        </span>
      </div>

      {/* 5 Vivid Rising Yield Bars + Swooping Trend Ribbon + Threshold Line */}
      <div className="relative h-[86px] w-full pt-3" aria-hidden="true">
        {/* Dashed BDT 50,000 Threshold Guide */}
        <div
          className="pointer-events-none absolute inset-x-0 border-t border-dashed border-[#CCEBD2]/65"
          style={{ bottom: '44%' }}
        />

        {/* Ascending Emerald Spark Trend Line */}
        <svg
          viewBox="0 0 200 72"
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          fill="none"
        >
          <path
            d="M 16 54 Q 72 48 116 26 T 186 7"
            stroke="#34B04A"
            strokeWidth="2.4"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={shown ? 0 : 1}
            style={{
              transition: reducedMotion
                ? 'none'
                : 'stroke-dashoffset 820ms cubic-bezier(0.16, 1, 0.3, 1) 120ms',
            }}
          />
          <circle
            cx="186"
            cy="7"
            r="4.2"
            fill="#FFFFFF"
            stroke="#34B04A"
            strokeWidth="2.2"
            style={{
              opacity: shown ? 1 : 0,
              transition: reducedMotion ? 'none' : 'opacity 320ms ease 680ms',
            }}
          />
        </svg>

        <div className="flex h-full items-end gap-2">
          {YIELD_BARS.map((bar, idx) => {
            const scaleY = shown ? 1 : 0.16;
            return (
              <div key={bar.h} className="relative flex h-full flex-1 items-end">
                <div
                  className={`w-full origin-bottom overflow-hidden rounded-t-[6px] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    bar.above ? 'bg-[#34B04A]' : 'bg-[#CCEBD2]/28'
                  } ${bar.above && waveReady && !reducedMotion ? 'yes-bar-wave' : ''}`}
                  style={{
                    height: `${bar.h}%`,
                    transform: `scaleY(${scaleY})`,
                    transitionDelay: reducedMotion ? '0ms' : `${idx * 75}ms`,
                    animationDelay: `${idx * 220}ms`,
                  }}
                >
                  {bar.above && <div className="h-[3px] w-full bg-[#EBF7ED]/85" />}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/**
 * 2. Easy Payment Collection — High-contrast #1A4621 scanning QR terminal with
 * sweeping emerald laser trail + kinetic cycling QR / bKash / Nagad / Card chips.
 */
function PaymentCollectionScene({
  active,
  lang,
  reducedMotion,
}: {
  active: boolean;
  lang: Language;
  reducedMotion: boolean;
}) {
  const [activeRail, setActiveRail] = useState<number>(0);
  const [pinnedRail, setPinnedRail] = useState<number | null>(null);
  const [pulseTick, setPulseTick] = useState<number>(0);

  useEffect(() => {
    if (!active || reducedMotion || pinnedRail !== null) return;
    const timer = window.setInterval(() => {
      setActiveRail((prev) => (prev + 1) % PAYMENT_RAILS.length);
      setPulseTick((t) => t + 1);
    }, 1050);
    return () => window.clearInterval(timer);
  }, [active, reducedMotion, pinnedRail]);

  const shownRail = pinnedRail ?? activeRail;

  return (
    <div className="flex h-full w-full flex-col justify-between gap-2.5">
      <div className="flex items-center justify-between gap-3">
        {/* High-Contrast Deep-Green QR Terminal */}
        <div
          className="relative flex h-[72px] w-[72px] shrink-0 items-center justify-center overflow-hidden rounded-[12px] bg-[#1A4621]"
          aria-hidden="true"
        >
          <svg viewBox="0 0 64 64" className="h-14 w-14" fill="none">
            {/* Crisp White Finder Brackets */}
            <path
              d="M8 18V8h10M46 8h10v10M56 46v10H46M18 56H8V46"
              stroke="#34B04A"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="16" y="16" width="11" height="11" rx="2" stroke="#FFFFFF" strokeWidth="2.2" />
            <rect x="19.5" y="19.5" width="4" height="4" rx="0.8" fill="#34B04A" />
            <rect x="37" y="16" width="11" height="11" rx="2" stroke="#FFFFFF" strokeWidth="2.2" />
            <rect x="40.5" y="19.5" width="4" height="4" rx="0.8" fill="#FFFFFF" />
            <rect x="16" y="37" width="11" height="11" rx="2" stroke="#FFFFFF" strokeWidth="2.2" />
            <rect x="19.5" y="40.5" width="4" height="4" rx="0.8" fill="#FFFFFF" />
            <rect x="37" y="37" width="4.5" height="4.5" rx="1" fill="#34B04A" />
            <rect x="43.5" y="37" width="4.5" height="4.5" rx="1" fill="#FFFFFF" />
            <rect x="37" y="43.5" width="4.5" height="4.5" rx="1" fill="#FFFFFF" />
            <rect x="43.5" y="43.5" width="4.5" height="4.5" rx="1" fill="#34B04A" />
          </svg>

          {/* Sweeping Emerald Laser + Translucent Scan Wake */}
          {active && !reducedMotion && (
            <div className="yes-scan-beam pointer-events-none absolute inset-x-1.5 top-2.5 flex flex-col">
              <div className="h-[2.5px] w-full rounded-full bg-[#34B04A]" />
              <div className="h-3 w-full bg-[linear-gradient(180deg,rgba(52,176,74,0.34)_0%,rgba(52,176,74,0)_100%)]" />
            </div>
          )}
        </div>

        {/* 4 Kinetic Cycling Payment Rail Chips */}
        <div className="grid flex-1 grid-cols-2 gap-1.5">
          {PAYMENT_RAILS.map((rail, idx) => {
            const isLit = shownRail === idx;
            return (
              <button
                key={rail}
                type="button"
                onMouseEnter={() => setPinnedRail(idx)}
                onMouseLeave={() => setPinnedRail(null)}
                onFocus={() => setPinnedRail(idx)}
                onBlur={() => setPinnedRail(null)}
                onClick={() => {
                  setActiveRail(idx);
                  setPulseTick((t) => t + 1);
                }}
                aria-pressed={isLit}
                className={`flex min-h-9 cursor-pointer items-center justify-between gap-1 rounded-[10px] border px-2.5 py-1.5 text-xs font-bold transition-[background-color,border-color,color,transform] duration-300 ${
                  isLit
                    ? '-translate-y-0.5 border-[#1A4621] bg-[#1A4621] text-white shadow-[0_8px_16px_-10px_rgba(14,43,20,0.55)]'
                    : 'border-[#CCEBD2] bg-white text-[#1A4621] hover:border-[#34B04A]'
                }`}
              >
                <span>{rail}</span>
                <span
                  key={isLit ? `tick-${pulseTick}` : 'idle'}
                  className={isLit && active && !reducedMotion ? 'yes-confirm-pulse inline-flex' : 'inline-flex'}
                >
                  <svg
                    viewBox="0 0 12 12"
                    fill="none"
                    aria-hidden="true"
                    className={`h-3.5 w-3.5 shrink-0 transition-opacity duration-300 ${
                      isLit ? 'opacity-100' : 'opacity-25'
                    }`}
                  >
                    <path
                      d="M2.2 6.3L4.9 9L9.8 3.3"
                      stroke={isLit ? '#34B04A' : '#106B37'}
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Channel Confirmation Footer */}
      <div className="flex items-center justify-between text-[11px] font-semibold text-[#106B37]">
        <span>{lang === 'bn' ? 'পেমেন্ট মাধ্যম' : 'Active Rail'}</span>
        <span className="font-bold text-[#1A4621]">
          {PAYMENT_RAILS[shownRail]} · {lang === 'bn' ? 'তাৎক্ষণিক পেমেন্ট' : 'Instant'}
        </span>
      </div>
    </div>
  );
}

/**
 * 3. Free Transactions — Stylized Bangladesh inter-district map with 4 regional
 * district pins, live arcing inter-district transfer pulses (<animateMotion>),
 * and a crisp BDT 0 / ৳ ০ nationwide badge.
 */
function FreeTxScene({
  active,
  lang,
  reducedMotion,
}: {
  active: boolean;
  lang: Language;
  reducedMotion: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const routeNorthId = `yes-map-n-${uid}`;
  const routeEastId = `yes-map-e-${uid}`;
  const routeSouthId = `yes-map-s-${uid}`;
  const zeroBadge = lang === 'bn' ? '৳ ০' : 'BDT 0';
  const districtTag = lang === 'bn' ? '৬৪ জেলা' : '64 Districts';
  const subCaption = lang === 'bn' ? 'আন্তঃজেলা চার্জ ফ্রি*' : 'Zero Inter-District Fee*';
  const animate = active && !reducedMotion;

  return (
    <div className="flex h-full w-full flex-col justify-between gap-1">
      <svg viewBox="0 0 228 104" className="h-[98px] w-full overflow-visible" aria-hidden="true">
        <defs>
          {/* Inter-district transfer arcs across the stylized map */}
          <path id={routeNorthId} d="M 60 32 Q 79 25 94 48" />
          <path id={routeEastId} d="M 94 48 Q 112 30 128 38" />
          <path id={routeSouthId} d="M 94 48 Q 118 58 124 82" />
        </defs>

        {/* Subtle Cartographic Coordinate Grid Behind Map */}
        <g stroke="#CCEBD2" strokeWidth="0.9" strokeDasharray="2 3" opacity="0.75">
          <line x1="22" y1="24" x2="150" y2="24" />
          <line x1="22" y1="50" x2="150" y2="50" />
          <line x1="22" y1="76" x2="150" y2="76" />
          <line x1="56" y1="8" x2="56" y2="96" />
          <line x1="94" y1="8" x2="94" y2="96" />
          <line x1="132" y1="8" x2="132" y2="96" />
        </g>

        {/* Stylized Bangladesh Inter-District Map Figure */}
        <g>
          {/* Soft Map Drop Silhouette */}
          <path
            d="M 52 10 L 68 8 L 76 16 L 86 18 L 100 22 L 118 24 L 136 28 L 140 38 L 128 48 L 124 60 L 134 74 L 131 92 L 122 94 L 116 78 L 106 72 L 96 80 L 82 82 L 68 78 L 58 68 L 52 54 L 44 42 L 46 28 Z"
            fill="#CCEBD2"
            opacity="0.45"
            transform="translate(2, 2.5)"
          />
          {/* Main Country Landmass */}
          <path
            d="M 52 10 L 68 8 L 76 16 L 86 18 L 100 22 L 118 24 L 136 28 L 140 38 L 128 48 L 124 60 L 134 74 L 131 92 L 122 94 L 116 78 L 106 72 L 96 80 L 82 82 L 68 78 L 58 68 L 52 54 L 44 42 L 46 28 Z"
            fill="#FFFFFF"
            stroke="#106B37"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          {/* Internal Regional District Division Lines */}
          <path
            d="M 76 16 L 78 36 L 52 54 M 78 36 L 94 48 L 126 48 M 94 48 L 84 80 M 106 24 L 104 48 L 116 76"
            fill="none"
            stroke="#CCEBD2"
            strokeWidth="1.15"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        {/* Inter-District Transfer Route Arcs */}
        <g fill="none" strokeLinecap="round">
          <use href={`#${routeNorthId}`} stroke="#1A4621" strokeWidth="1.9" strokeDasharray="4 4" className={animate ? 'yes-dash-fwd' : ''} />
          <use href={`#${routeEastId}`} stroke="#34B04A" strokeWidth="1.9" strokeDasharray="4 4" className={animate ? 'yes-dash-fwd' : ''} />
          <use href={`#${routeSouthId}`} stroke="#106B37" strokeWidth="1.9" strokeDasharray="4 4" className={animate ? 'yes-dash-fwd' : ''} />
        </g>

        {/* Live Traveling Transfer Pulses Across Districts */}
        {animate && (
          <>
            <circle r="3.4" fill="#34B04A" stroke="#FFFFFF" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite">
                <mpath href={`#${routeNorthId}`} />
              </animateMotion>
            </circle>
            <circle r="3.4" fill="#1A4621" stroke="#FFFFFF" strokeWidth="1.2">
              <animateMotion dur="1.65s" begin="0.45s" repeatCount="indefinite">
                <mpath href={`#${routeEastId}`} />
              </animateMotion>
            </circle>
            <circle r="3.6" fill="#34B04A" stroke="#FFFFFF" strokeWidth="1.2">
              <animateMotion dur="1.95s" begin="0.9s" repeatCount="indefinite">
                <mpath href={`#${routeSouthId}`} />
              </animateMotion>
            </circle>
          </>
        )}

        {/* 4 District Map Pin Markers (North-West, Central Hub, North-East, South-East) */}
        {/* North-West District Pin */}
        <g transform="translate(60, 32)">
          {animate && (
            <circle r="7.5" fill="none" stroke="#34B04A" strokeWidth="1.3" className="yes-node-breath" />
          )}
          <path d="M 0 -9 C -3.8 -9 -6.2 -6.2 -6.2 -3 C -6.2 0.8 0 6 0 6 C 0 6 6.2 0.8 6.2 -3 C 6.2 -6.2 3.8 -9 0 -9 Z" fill="#106B37" transform="scale(0.75)" />
          <circle cx="0" cy="-2.2" r="1.7" fill="#FFFFFF" />
        </g>

        {/* Central Capital District Hub Pin (Dhaka) */}
        <g transform="translate(94, 48)">
          {animate && (
            <circle
              r="10"
              fill="none"
              stroke="#34B04A"
              strokeWidth="1.6"
              className="yes-node-breath"
              style={{ animationDelay: '0.35s' }}
            />
          )}
          <path d="M 0 -10 C -4.4 -10 -7.2 -6.8 -7.2 -3.2 C -7.2 1 0 7 0 7 C 0 7 7.2 1 7.2 -3.2 C 7.2 -6.8 4.4 -10 0 -10 Z" fill="#1A4621" transform="scale(0.86)" />
          <circle cx="0" cy="-2.8" r="2.2" fill="#34B04A" />
        </g>

        {/* North-East District Pin */}
        <g transform="translate(128, 38)">
          {animate && (
            <circle
              r="7.5"
              fill="none"
              stroke="#34B04A"
              strokeWidth="1.3"
              className="yes-node-breath"
              style={{ animationDelay: '0.7s' }}
            />
          )}
          <path d="M 0 -9 C -3.8 -9 -6.2 -6.2 -6.2 -3 C -6.2 0.8 0 6 0 6 C 0 6 6.2 0.8 6.2 -3 C 6.2 -6.2 3.8 -9 0 -9 Z" fill="#34B04A" transform="scale(0.74)" />
          <circle cx="0" cy="-2.2" r="1.7" fill="#1A4621" />
        </g>

        {/* South-East Port District Pin */}
        <g transform="translate(124, 82)">
          {animate && (
            <circle
              r="7.5"
              fill="none"
              stroke="#34B04A"
              strokeWidth="1.3"
              className="yes-node-breath"
              style={{ animationDelay: '1.05s' }}
            />
          )}
          <path d="M 0 -9 C -3.8 -9 -6.2 -6.2 -6.2 -3 C -6.2 0.8 0 6 0 6 C 0 6 6.2 0.8 6.2 -3 C 6.2 -6.2 3.8 -9 0 -9 Z" fill="#106B37" transform="scale(0.75)" />
          <circle cx="0" cy="-2.2" r="1.7" fill="#FFFFFF" />
        </g>

        {/* Right Callout Medallion: BDT 0 + 64 Districts Pill */}
        <g transform="translate(184, 46)">
          <circle
            r="26"
            fill="none"
            stroke="#34B04A"
            strokeWidth="1.5"
            strokeDasharray="5 5"
            className={animate ? 'yes-orbit-slow' : ''}
          />
          <circle r="21" fill="#1A4621" />
          <text
            x="0"
            y="5"
            textAnchor="middle"
            fill="#34B04A"
            fontSize="13.5"
            fontWeight="800"
          >
            {zeroBadge}
          </text>
        </g>

        {/* Compact Nationwide District Count Pill Under Medallion */}
        <g transform="translate(152, 78)">
          <rect width="64" height="17" rx="8.5" fill="#FFFFFF" stroke="#CCEBD2" strokeWidth="1.2" />
          <text
            x="32"
            y="11.5"
            textAnchor="middle"
            fill="#1A4621"
            fontSize="8.8"
            fontWeight="700"
          >
            {districtTag}
          </text>
        </g>
      </svg>

      <div className="text-center text-[11px] font-bold text-[#106B37]">{subCaption}</div>
    </div>
  );
}

/**
 * 4. Cheque & ATM Access — Stitched forest-green cheque book whose ivory leaf
 * slides out and writes a live emerald endorsement stroke above a bouncing 5-pip ATM tracker.
 */
function ChequeAtmScene({
  active,
  lang,
  reducedMotion,
}: {
  active: boolean;
  lang: Language;
  reducedMotion: boolean;
}) {
  const [litCount, setLitCount] = useState<number>(5);
  const pips = lang === 'bn' ? ATM_PIPS_BN : ATM_PIPS_EN;

  useEffect(() => {
    if (reducedMotion) {
      setLitCount(5);
      return;
    }
    if (!active) {
      setLitCount(1);
      return;
    }

    let step = 1;
    setLitCount(1);
    const timer = window.setInterval(() => {
      step = step >= 5 ? 1 : step + 1;
      setLitCount(step);
    }, 520);

    return () => window.clearInterval(timer);
  }, [active, reducedMotion]);

  const extended = active || reducedMotion;
  const fillPct = (litCount / 5) * 100;

  return (
    <div className="flex h-full w-full flex-col justify-between gap-3">
      {/* Architectural Cheque Book + Gliding Cheque Leaf with Live Endorsement Stroke */}
      <div className="relative flex items-center pr-3" aria-hidden="true">
        <div className="z-10 flex h-[52px] w-6 shrink-0 flex-col items-center justify-center gap-1.5 rounded-l-[8px] bg-[#1A4621]">
          <span className="h-2 w-[2px] rounded-full bg-[#34B04A]" />
          <span className="h-4 w-[2px] rounded-full bg-[#CCEBD2]/70" />
          <span className="h-2 w-[2px] rounded-full bg-[#34B04A]" />
        </div>

        <div
          className="relative flex h-[52px] flex-1 items-center justify-between overflow-hidden rounded-r-[9px] border border-l-0 border-[#CCEBD2] bg-white px-3 shadow-[0_8px_18px_-14px_rgba(14,43,20,0.45)] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{ transform: `translate3d(${extended ? 12 : 0}px, 0, 0)` }}
        >
          {/* Animated Emerald Endorsement Signature Stroke */}
          <div className="space-y-1">
            <div className="h-[3px] w-14 rounded-full bg-[#1A4621]/80" />
            <svg viewBox="0 0 64 14" className="h-3.5 w-16" fill="none">
              <path
                d="M 2 10 C 10 2, 16 12, 24 6 C 31 1, 36 11, 46 5 C 52 2, 57 8, 62 4"
                stroke="#34B04A"
                strokeWidth="2.1"
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={extended ? 0 : 1}
                style={{
                  transition: reducedMotion
                    ? 'none'
                    : 'stroke-dashoffset 780ms cubic-bezier(0.16, 1, 0.3, 1) 180ms',
                }}
              />
            </svg>
          </div>

          <span className="rounded-full bg-[#1A4621] px-2.5 py-0.5 text-[11px] font-bold text-[#34B04A]">
            {lang === 'bn' ? '১ম বই ফ্রি' : '1st Free'}
          </span>
        </div>
      </div>

      {/* Bouncing 5-Pip Monthly Free ATM Tracker + Live Progress Rail */}
      <div>
        <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-[#4F4C4D]">
          <span>{lang === 'bn' ? 'মাসে ফ্রি ATM' : 'Free ATM / Mo'}</span>
          <span className="font-bold tabular-nums text-[#1A4621]">
            {lang === 'bn' ? '৫ বার*' : '5x*'}
          </span>
        </div>

        <div className="grid grid-cols-5 gap-1.5">
          {pips.map((label, idx) => {
            const filled = idx < litCount;
            const isNewest = idx === litCount - 1 && active && !reducedMotion;
            return (
              <div
                key={label}
                className={`flex h-8 items-center justify-center rounded-[8px] border text-xs font-extrabold tabular-nums transition-[background-color,border-color,color,transform] duration-300 ${
                  filled
                    ? 'border-[#34B04A] bg-[#34B04A] text-[#231F20]'
                    : 'border-[#CCEBD2] bg-white text-[#106B37]'
                } ${isNewest ? '-translate-y-1 scale-105' : ''}`}
              >
                {label}
              </div>
            );
          })}
        </div>

        <div className="mt-2 h-[3px] w-full overflow-hidden rounded-full bg-[#CCEBD2]" aria-hidden="true">
          <div
            className="h-full w-full origin-left rounded-full bg-[#1A4621] transition-transform duration-300 ease-out"
            style={{ transform: `scaleX(${(fillPct / 100).toFixed(3)})` }}
          />
        </div>
      </div>
    </div>
  );
}

/**
 * 5. Supplier Network — Human editorial scene: a founder and verified supplier
 * handing off a business supply parcel face-to-face beneath a live emerald trade arc.
 */
function SupplierNetworkScene({
  active,
  lang,
  reducedMotion,
}: {
  active: boolean;
  lang: Language;
  reducedMotion: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const arcId = `yes-sup-arc-${uid}`;
  const animate = active && !reducedMotion;

  return (
    <div className="flex h-full w-full flex-col items-center justify-between gap-1">
      <svg viewBox="0 0 228 106" className="h-[100px] w-full overflow-visible" aria-hidden="true">
        <defs>
          <path id={arcId} d="M 52 24 Q 114 2 176 24" />
        </defs>

        {/* Ground Horizon */}
        <line x1="16" y1="98" x2="212" y2="98" stroke="#CCEBD2" strokeWidth="1.6" strokeLinecap="round" />

        {/* Live Supply Link Arc Overhead */}
        <use
          href={`#${arcId}`}
          fill="none"
          stroke="#34B04A"
          strokeOpacity="0.45"
          strokeWidth="1.8"
          strokeDasharray="5 5"
          className={animate ? 'yes-dash-fwd' : ''}
        />
        {animate && (
          <circle r="3.6" fill="#34B04A" stroke="#FFFFFF" strokeWidth="1.4">
            <animateMotion dur="2.1s" repeatCount="indefinite">
              <mpath href={`#${arcId}`} />
            </animateMotion>
          </circle>
        )}

        {/* Center Verified Badge Overhead */}
        <g transform="translate(114, 15)">
          <circle r="9.5" fill="#1A4621" />
          <path
            d="M -3.4 0.3 L -1 2.8 L 3.8 -2.3"
            fill="none"
            stroke="#34B04A"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        {/* Left Human Figure: New Entrepreneur Receiving Supply (Synced Reach & Friendly Nod) */}
        <g>
          {/* Legs & Shoes */}
          <path d="M 48 76 L 45 96 M 58 76 L 62 96" stroke="#1A4621" strokeWidth="5.8" strokeLinecap="round" />
          {/* Upper Body Sway in Sync with Parcel Exchange */}
          <g>
            {animate && (
              <animateTransform
                attributeName="transform"
                type="rotate"
                values="0 53 76; 2.8 53 76; 0 53 76"
                dur="2.4s"
                repeatCount="indefinite"
              />
            )}
            {/* Neck */}
            <rect x="50.5" y="38" width="5" height="7" rx="2.5" fill="#E8BE9E" />
            {/* Casual Rolled-Sleeve Shirt Torso */}
            <path d="M 41 49 C 41 43 65 43 65 49 L 63 77 L 43 77 Z" fill="#106B37" />
            {/* Clean Collar V-Notch */}
            <path d="M 49 44 L 53 49 L 57 44" fill="#E8BE9E" />
            {/* Head & Full Sculpted Hair (Warm Receiving Nod) */}
            <g>
              {animate && (
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  values="0 53 40; 4.5 53 40; -1 53 40; 0 53 40"
                  dur="2.4s"
                  repeatCount="indefinite"
                />
              )}
              <circle cx="53" cy="31" r="8.8" fill="#E8BE9E" />
              <path d="M 44 32 C 42 23 48 19 56 20 C 61 21 63 25 61 28 C 57 25 51 25 48 28 C 47 30 46 32 44 32 Z" fill="#231F20" />
            </g>
            {/* Extended Arm Reaching & Receiving Parcel */}
            <g>
              {animate && (
                <animateTransform
                  attributeName="transform"
                  type="translate"
                  values="3 0; -3 -2; 3 0"
                  dur="2.4s"
                  repeatCount="indefinite"
                />
              )}
              <path d="M 60 54 L 82 61 L 96 60" fill="none" stroke="#106B37" strokeWidth="5.6" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="97" cy="60" r="3.4" fill="#E8BE9E" />
            </g>
          </g>
        </g>

        {/* Right Human Figure: Verified Supplier Handing Over Box (Counter-Phased Delivery Motion) */}
        <g>
          {/* Legs & Shoes */}
          <path d="M 169 76 L 165 96 M 179 76 L 182 96" stroke="#231F20" strokeWidth="5.8" strokeLinecap="round" />
          {/* Upper Body Lean-In Delivering Parcel */}
          <g>
            {animate && (
              <animateTransform
                attributeName="transform"
                type="rotate"
                values="-2.6 174 76; 0.5 174 76; -2.6 174 76"
                dur="2.4s"
                repeatCount="indefinite"
              />
            )}
            {/* Neck */}
            <rect x="171.5" y="38" width="5" height="7" rx="2.5" fill="#DDA984" />
            {/* Deep Forest Polo Torso */}
            <path d="M 162 49 C 162 43 186 43 186 49 L 184 77 L 164 77 Z" fill="#1A4621" />
            <path d="M 170 44 L 174 49 L 178 44" fill="#DDA984" />
            {/* Head & Full Sculpted Hair (Warm Confirming Nod) */}
            <g>
              {animate && (
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  values="-3.5 174 40; 1.5 174 40; -3.5 174 40"
                  dur="2.4s"
                  repeatCount="indefinite"
                />
              )}
              <circle cx="183.5" cy="27" r="4.5" fill="#231F20" />
              <circle cx="174" cy="31" r="8.8" fill="#DDA984" />
              <path d="M 183 32 C 185 23 179 19 171 20 C 166 21 164 25 166 28 C 170 25 176 25 179 28 C 180 30 181 32 183 32 Z" fill="#231F20" />
            </g>
            {/* Extended Arm Delivering Box */}
            <g>
              {animate && (
                <animateTransform
                  attributeName="transform"
                  type="translate"
                  values="3 0; -3 -2; 3 0"
                  dur="2.4s"
                  repeatCount="indefinite"
                />
              )}
              <path d="M 167 54 L 145 61 L 131 60" fill="none" stroke="#1A4621" strokeWidth="5.6" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="130" cy="60" r="3.4" fill="#DDA984" />
            </g>
          </g>
        </g>

        {/* Handed-Off Supply Parcel (Synced Smooth Exchange Between Both Hands) */}
        <g>
          {animate && (
            <animateTransform
              attributeName="transform"
              type="translate"
              values="3 0; -3 -2; 3 0"
              dur="2.4s"
              repeatCount="indefinite"
            />
          )}
          <rect x="97" y="47" width="34" height="26" rx="4.5" fill="#FFFFFF" stroke="#1A4621" strokeWidth="2" />
          <path d="M 97 56 H 131" stroke="#CCEBD2" strokeWidth="1.6" />
          <rect x="110" y="47" width="8" height="12" rx="1.5" fill="#34B04A" />
        </g>
      </svg>

      <span className="text-[11px] font-bold text-[#106B37]">
        {lang === 'bn' ? 'বিশ্বস্ত সাপ্লায়ার নেটওয়ার্ক' : 'Verified Supplier Network'}
      </span>
    </div>
  );
}

/**
 * 6. Lifestyle Offers — Human editorial scene: a founder working comfortably at a
 * sunlit co-working desk with laptop, plant, and a subtle Prime YES privilege pass.
 */
function LifestyleOffersScene({
  active,
  lang,
  reducedMotion,
}: {
  active: boolean;
  lang: Language;
  reducedMotion: boolean;
}) {
  const expanded = active || reducedMotion;
  const animate = active && !reducedMotion;

  return (
    <div className="flex h-full w-full flex-col items-center justify-between gap-1">
      <svg viewBox="0 0 228 106" className="h-[100px] w-full overflow-visible" aria-hidden="true">
        {/* Soft Co-Working Ambient Arch Backdrop */}
        <path d="M 32 94 A 76 68 0 0 1 184 94 Z" fill="#FFFFFF" opacity="0.72" />

        {/* Potted Plant Resting Cleanly On Top of Co-Working Desk (Gentle Ambient Leaf Sway) */}
        <g transform="translate(27, 49)">
          <path d="M 4 16 L 16 16 L 14 27 L 6 27 Z" fill="#106B37" />
          <g>
            {animate && (
              <animateTransform
                attributeName="transform"
                type="rotate"
                values="0 10 16; 3.2 10 16; -2.2 10 16; 0 10 16"
                dur="3.6s"
                repeatCount="indefinite"
              />
            )}
            <path d="M 10 16 C 4 10 4 3 10 1 C 13 6 12 12 10 16 Z" fill="#34B04A" />
            <path d="M 10 16 C 17 11 19 6 15 3 C 12 7 11 12 10 16 Z" fill="#1A4621" />
          </g>
        </g>

        {/* Human Figure: Young Founder Seated Behind Co-Working Desk (Natural Breathing + Typing Motion) */}
        <g>
          {/* Chair Backrest & Seat Stem */}
          <rect x="52" y="54" width="7.5" height="30" rx="3.75" fill="#CCEBD2" />
          <line x1="68" y1="84" x2="68" y2="97" stroke="#CCEBD2" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="58" y1="97" x2="78" y2="97" stroke="#106B37" strokeWidth="2.5" strokeLinecap="round" />
          {/* Animated Upper Body (Gentle Working Sway & Breath) */}
          <g>
            {animate && (
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0 0; 0.8 -1.2; 0 0"
                dur="2.8s"
                repeatCount="indefinite"
              />
            )}
            {/* Neck */}
            <rect x="71" y="42" width="5" height="7" rx="2.5" fill="#E8BE9E" />
            {/* Torso Leaning Slightly Forward Toward Laptop (Tucked Behind Desk) */}
            <path d="M 60 52 C 63 46 84 46 87 54 L 84 77 L 59 77 Z" fill="#1A4621" />
            {/* Head & Sculpted Hair (Engaged Focus Nod Motion) */}
            <g>
              {animate && (
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  values="0 74 42; 4.5 74 42; -1.5 74 42; 0 74 42"
                  dur="3.2s"
                  repeatCount="indefinite"
                />
              )}
              <circle cx="75" cy="35" r="9.2" fill="#E8BE9E" />
              <path d="M 66 36 C 64 26 70 22 79 23 C 84 24 85 28 83 31 C 79 28 73 28 70 31 C 69 33 68 36 66 36 Z" fill="#231F20" />
            </g>
            {/* Typing Arm & Hand Tapping Rhythmically on Laptop Keyboard */}
            <g>
              {animate && (
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  values="0 78 57; -3.2 78 57; 1.4 78 57; -2.4 78 57; 0 78 57"
                  dur="1.45s"
                  repeatCount="indefinite"
                />
              )}
              <path d="M 78 57 L 95 70 L 111 72" fill="none" stroke="#106B37" strokeWidth="5.6" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="112" cy="72" r="3.2" fill="#E8BE9E" />
            </g>
          </g>
        </g>

        {/* Open Sleek Laptop Seated Flush on Desk */}
        <g transform="translate(104, 52)">
          {/* Screen Lid */}
          <path d="M 18 22 L 26 2 C 26.8 0.5 28 0 29.5 0 L 46 0 L 38 22 Z" fill="#1A4621" />
          {/* Glowing Screen Reflection */}
          <path d="M 22 19 L 28 4 L 42 4 L 36 19 Z" fill="#34B04A" opacity={animate ? '0.88' : '0.65'}>
            {animate && (
              <animate attributeName="opacity" values="0.65;0.95;0.65" dur="2.2s" repeatCount="indefinite" />
            )}
          </path>
          {/* Laptop Base */}
          <rect x="4" y="21" width="35" height="3.5" rx="1.75" fill="#231F20" />
        </g>

        {/* Clean Co-Working Desk Surface & Legs (In Front of Seated Founder) */}
        <rect x="22" y="76" width="146" height="5" rx="2.5" fill="#1A4621" />
        <line x1="34" y1="81" x2="34" y2="97" stroke="#1A4621" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="156" y1="81" x2="156" y2="97" stroke="#1A4621" strokeWidth="3.5" strokeLinecap="round" />

        {/* Floating Slanted Prime YES Privilege Pass Badge (Top Right) */}
        <g
          style={{
            transform: expanded ? 'translate3d(0, 0, 0)' : 'translate3d(8px, 6px, 0)',
            opacity: expanded ? 1 : 0.4,
            transition: reducedMotion ? 'none' : 'transform 620ms cubic-bezier(0.16,1,0.3,1), opacity 500ms ease',
          }}
        >
          <g transform="translate(154, 18) skewX(-14)">
            <rect width="54" height="28" rx="7" fill="#FFFFFF" stroke="#34B04A" strokeWidth="1.8" />
            <circle cx="16" cy="14" r="7.5" fill="#EBF7ED" />
            <path
              d="M 12.5 14.3 L 15 16.8 L 19.8 11.5"
              fill="none"
              stroke="#1A4621"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="28" y="10" width="18" height="3.2" rx="1.6" fill="#1A4621" />
            <rect x="28" y="16" width="12" height="2.6" rx="1.3" fill="#34B04A" />
          </g>
        </g>

        {/* Floor Line */}
        <line x1="16" y1="98" x2="212" y2="98" stroke="#CCEBD2" strokeWidth="1.6" strokeLinecap="round" />
      </svg>

      <span className="text-[11px] font-bold text-[#106B37]">
        {lang === 'bn' ? 'কো-ওয়ার্কিং ও রিটেইল সুবিধা*' : 'Co-Working & Retail*'}
      </span>
    </div>
  );
}

/**
 * 7. Training & Mentorship — Human editorial scene: a mentor guiding an emerging
 * founder at a workshop growth board while milestones light up sequentially.
 */
function TrainingMentorshipScene({
  active,
  lang,
  reducedMotion,
}: {
  active: boolean;
  lang: Language;
  reducedMotion: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const curveId = `yes-train-curve-${uid}`;
  const [litStage, setLitStage] = useState<number>(2);

  useEffect(() => {
    if (reducedMotion) {
      setLitStage(2);
      return;
    }
    if (!active) {
      setLitStage(0);
      return;
    }

    let step = 0;
    setLitStage(0);
    const timer = window.setInterval(() => {
      step = (step + 1) % 3;
      setLitStage(step);
    }, 950);
    return () => window.clearInterval(timer);
  }, [active, reducedMotion]);

  const drawn = active || reducedMotion;
  const animate = active && !reducedMotion;
  const labels =
    lang === 'bn'
      ? (['ওয়ার্কশপ', 'পরামর্শ', 'নেটওয়ার্ক'] as const)
      : (['Workshop', 'Advisory', 'Network'] as const);

  return (
    <div className="flex h-full w-full flex-col justify-between gap-1.5">
      <svg viewBox="0 0 228 88" className="h-[84px] w-full overflow-visible" aria-hidden="true">
        <defs>
          <path id={curveId} d="M 122 50 Q 146 46 164 33 T 198 18" />
        </defs>

        {/* Floor Baseline */}
        <line x1="14" y1="84" x2="214" y2="84" stroke="#CCEBD2" strokeWidth="1.5" strokeLinecap="round" />

        {/* Workshop Growth Board / Easel (Right Side) */}
        <g>
          <line x1="132" y1="62" x2="124" y2="83" stroke="#106B37" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="190" y1="62" x2="198" y2="83" stroke="#106B37" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="112" y="10" width="98" height="54" rx="8" fill="#FFFFFF" stroke="#CCEBD2" strokeWidth="1.8" />

          {/* Subtle Board Grid Line */}
          <line x1="122" y1="36" x2="200" y2="36" stroke="#EBF7ED" strokeWidth="1.4" strokeDasharray="3 3" />

          {/* Rising Growth Curve on Board */}
          <use
            href={`#${curveId}`}
            fill="none"
            stroke="#1A4621"
            strokeWidth="2.6"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={drawn ? 0 : 1}
            style={{
              transition: reducedMotion
                ? 'none'
                : 'stroke-dashoffset 780ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          />

          {/* Live Emerald Comet Climbing the Workshop Chart */}
          {animate && (
            <circle r="3.8" fill="#34B04A" stroke="#FFFFFF" strokeWidth="1.4">
              <animateMotion dur="2.4s" repeatCount="indefinite">
                <mpath href={`#${curveId}`} />
              </animateMotion>
            </circle>
          )}

          {/* 3 Sequential Milestone Nodes on the Board */}
          {[
            { cx: 122, cy: 50, idx: 0 },
            { cx: 162, cy: 34, idx: 1 },
            { cx: 198, cy: 18, idx: 2 },
          ].map((node) => {
            const isLit = litStage === node.idx;
            return (
              <circle
                key={node.cx}
                cx={node.cx}
                cy={node.cy}
                r={isLit ? 4.8 : 3.5}
                fill={isLit ? '#34B04A' : '#FFFFFF'}
                stroke="#1A4621"
                strokeWidth="1.8"
              />
            );
          })}
        </g>

        {/* Human Figure 1: Mentor Standing & Guiding Along the Growth Board */}
        <g>
          <path d="M 74 64 L 71 83 M 83 64 L 87 83" stroke="#1A4621" strokeWidth="5.4" strokeLinecap="round" />
          <g>
            {animate && (
              <animateTransform
                attributeName="transform"
                type="rotate"
                values="0 78 65; 2.2 78 65; -1 78 65; 0 78 65"
                dur="2.8s"
                repeatCount="indefinite"
              />
            )}
            <rect x="75.5" y="30" width="4.8" height="6" rx="2.4" fill="#DDA984" />
            <path d="M 68 39 C 69 33 88 33 89 39 L 87 65 L 70 65 Z" fill="#1A4621" />
            <path d="M 74.5 34.5 L 78 39 L 81.5 34.5" fill="#DDA984" />
            {/* Mentor Head Animated Explaining Motion */}
            <g>
              {animate && (
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  values="0 78 31; 5 78 31; -3 78 31; 0 78 31"
                  dur="2.8s"
                  repeatCount="indefinite"
                />
              )}
              <circle cx="78" cy="23.5" r="7.8" fill="#DDA984" />
              <path d="M 70 24 C 69 16 74 13 81 14 C 86 15 87 18 85 21 C 82 18 76 18 73 21 C 72 23 71 24 70 24 Z" fill="#231F20" />
            </g>
            {/* Guiding Arm Pointing Upward Along the Chart */}
            <g>
              {animate && (
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  values="3 85 43; -11 85 43; -3 85 43; 3 85 43"
                  dur="2.8s"
                  repeatCount="indefinite"
                />
              )}
              <path d="M 85 43 L 104 37 L 118 32" fill="none" stroke="#1A4621" strokeWidth="4.8" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="119" cy="31.5" r="2.9" fill="#DDA984" />
            </g>
          </g>
        </g>

        {/* Human Figure 2: New Entrepreneur Listening & Actively Taking Notes */}
        <g>
          <path d="M 28 66 L 25 83 M 37 66 L 40 83" stroke="#231F20" strokeWidth="5.4" strokeLinecap="round" />
          <g>
            {animate && (
              <animateTransform
                attributeName="transform"
                type="rotate"
                values="0 33 67; 1.8 33 67; 0 33 67"
                dur="2.8s"
                begin="0.4s"
                repeatCount="indefinite"
              />
            )}
            <rect x="30" y="33" width="4.8" height="6" rx="2.4" fill="#E8BE9E" />
            <path d="M 23 42 C 24 36 42 36 43 42 L 41 67 L 25 67 Z" fill="#34B04A" />
            {/* Engaged Listening Nod */}
            <g>
              {animate && (
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  values="0 33 34; 5.5 33 34; 0 33 34; 3.5 33 34; 0 33 34"
                  dur="2.8s"
                  begin="0.5s"
                  repeatCount="indefinite"
                />
              )}
              <circle cx="23.5" cy="24" r="3.8" fill="#231F20" />
              <circle cx="33" cy="27" r="7.6" fill="#E8BE9E" />
              <path d="M 25 28 C 24 20 29 17 36 18 C 40 19 42 22 40 25 C 36 22 31 22 28 25 C 27 27 26 28 25 28 Z" fill="#231F20" />
            </g>
            {/* Active Note-Taking Arm & Tilted Notebook */}
            <g>
              {animate && (
                <animateTransform
                  attributeName="transform"
                  type="rotate"
                  values="0 38 47; -4.5 38 47; 2 38 47; -3 38 47; 0 38 47"
                  dur="1.6s"
                  repeatCount="indefinite"
                />
              )}
              <path d="M 38 47 L 48 55" fill="none" stroke="#106B37" strokeWidth="4.6" strokeLinecap="round" />
              <rect x="44" y="50" width="12" height="9" rx="1.8" fill="#FFFFFF" stroke="#1A4621" strokeWidth="1.5" transform="rotate(-12 50 54)" />
              <line x1="47" y1="54" x2="53" y2="52.6" stroke="#34B04A" strokeWidth="1.3" strokeLinecap="round" />
            </g>
          </g>
        </g>
      </svg>

      <div className="grid grid-cols-3 gap-1 text-center text-[11px] font-semibold">
        {labels.map((label, idx) => {
          const isLit = litStage === idx;
          return (
            <span
              key={label}
              className={`rounded-full px-1.5 py-0.5 transition-colors duration-300 ${
                isLit ? 'bg-[#1A4621] font-bold text-[#34B04A]' : 'text-[#106B37]'
              }`}
            >
              {label}
            </span>
          );
        })}
      </div>
    </div>
  );
}

export const BenefitMicroScene = memo(function BenefitMicroScene({
  id,
  active,
  lang,
  reducedMotion,
}: BenefitMicroSceneProps) {
  switch (id) {
    case 'annual-interest':
      return (
        <AnnualInterestScene active={active} lang={lang} reducedMotion={reducedMotion} />
      );
    case 'payment-collection':
      return (
        <PaymentCollectionScene active={active} lang={lang} reducedMotion={reducedMotion} />
      );
    case 'free-tx':
      return <FreeTxScene active={active} lang={lang} reducedMotion={reducedMotion} />;
    case 'cheque-atm':
      return <ChequeAtmScene active={active} lang={lang} reducedMotion={reducedMotion} />;
    case 'supplier-network':
      return (
        <SupplierNetworkScene active={active} lang={lang} reducedMotion={reducedMotion} />
      );
    case 'lifestyle':
      return (
        <LifestyleOffersScene active={active} lang={lang} reducedMotion={reducedMotion} />
      );
    case 'training':
    default:
      return (
        <TrainingMentorshipScene active={active} lang={lang} reducedMotion={reducedMotion} />
      );
  }
});
