export interface PrimeYesMnemonicProps {
  /** Only true under prefers-reduced-motion: renders static আগামীকে / YES / বলুন */
  reducedMotion?: boolean;
}

const MNEMONIC_SLOTS = [
  { word: 'উদ্যোগকে', animClass: 'yes-mn-slot-1' },
  { word: 'প্যাশনকে', animClass: 'yes-mn-slot-2' },
  { word: 'ব্যবসাকে', animClass: 'yes-mn-slot-3' },
  { word: 'আগামীকে', animClass: 'yes-mn-slot-4' },
] as const;

/**
 * Continuously live, pure-CSS GPU recreation of `Prime Yes mnemonic Dynamic_2.mp4`.
 * - Straight vertical left spine across Row 1, Row 2, Row 3 (each row skewed -10deg individually)
 * - 8s continuous live loop:
 *     0.0s–1.8s: উদ্যোগকে / YES / বলুন
 *     2.0s–3.5s: প্যাশনকে / YES / বলুন
 *     3.7s–5.2s: ব্যবসাকে / YES / বলুন
 *     5.5s–8.0s: আগামীকে / YES / বলুন + ALL THREE LINES pop up together (6.1s–7.7s)
 * - Stays live both at scroll=0 and docked inside the emerald sash; static only for prefers-reduced-motion.
 */
export function PrimeYesMnemonic({ reducedMotion = false }: PrimeYesMnemonicProps) {
  return (
    <div
      lang="bn"
      aria-label="আগামীকে YES বলুন"
      style={{ fontFamily: "'Hind Siliguri', 'Outfit', sans-serif" }}
      className={`yes-mnemonic relative inline-flex select-none flex-col items-start gap-[clamp(0.35rem,0.7vw,0.65rem)] text-left will-change-transform ${
        reducedMotion ? 'yes-mnemonic-static' : 'yes-mn-trio-cycle'
      }`}
    >
      {/* Row 1: Rotating Top Bangla Word (Sized strictly to visible text width) */}
      <div className="relative h-[1.28em] w-fit text-[clamp(1.95rem,3.45vw,2.95rem)] font-bold leading-[1.24]">
        <span className="invisible block whitespace-nowrap" aria-hidden="true">
          আগামীকে
        </span>

        {MNEMONIC_SLOTS.map(({ word, animClass }, idx) => {
          const isFinal = idx === MNEMONIC_SLOTS.length - 1;
          return (
            <span
              key={word}
              aria-hidden={!isFinal}
              className={`yes-mn-word yes-mn-stroke-sm absolute top-0 left-0 whitespace-nowrap text-white ${
                reducedMotion ? (isFinal ? 'opacity-100' : 'opacity-0') : animClass
              }`}
            >
              {word}
            </span>
          );
        })}
      </div>

      {/* Row 2: Monumental YES */}
      <span
        style={{ fontFamily: "'Outfit', 'Hind Siliguri', sans-serif" }}
        className={`yes-mn-stroke-lg block -skew-x-[10deg] text-[clamp(3.5rem,6.1vw,5.3rem)] font-extrabold leading-[0.86] tracking-[-0.015em] text-white will-change-transform ${
          reducedMotion ? '' : 'yes-mn-row2-loop'
        }`}
      >
        YES
      </span>

      {/* Row 3: বলুন (Flush vertical left edge directly beneath Y) */}
      <span
        className={`yes-mn-stroke-sm block -skew-x-[10deg] text-[clamp(1.95rem,3.45vw,2.95rem)] font-bold leading-[1.16] text-white will-change-transform ${
          reducedMotion ? '' : 'yes-mn-row3-loop'
        }`}
      >
        বলুন
      </span>
    </div>
  );
}
