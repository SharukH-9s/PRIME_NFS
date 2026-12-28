import { ArrowRight } from 'lucide-react';
import { useLang } from '../../context/LangContext';
import { useRouter } from '../../context/RouterContext';

const BN_NUMS = ['০১', '০২', '০৩'] as const;
const EN_NUMS = ['01', '02', '03'] as const;

export function StoriesPlaceholderSection() {
  const { lang, dict } = useLang();
  const { navigate } = useRouter();
  const slotNums = lang === 'bn' ? BN_NUMS : EN_NUMS;
  const placeholders = Array.from({ length: dict.stories.cardCount }, (_, idx) => idx);

  return (
    <section
      id="stories"
      aria-labelledby="stories-heading"
      className="border-t border-[#CCEBD2] bg-white py-14 text-[#231F20] sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2
            id="stories-heading"
            className="font-display text-2xl font-bold text-[#1A4621] sm:text-3xl"
          >
            {dict.stories.heading}
          </h2>
          <p className="mt-2 text-sm text-[#4F4C4D] sm:text-base">{dict.stories.subtitle}</p>
        </div>

        {/* 3 Literal Placeholder Cards (Zero Fabricated Personas) with Refined Editorial Framing */}
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {placeholders.map((idx) => (
            <article
              key={idx}
              className="flex flex-col justify-between rounded-[16px] border border-[#CCEBD2] bg-[#FAFBF9] p-5 shadow-[0_10px_24px_-20px_rgba(26,70,33,0.18)]"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="yes-slant rounded-md bg-[#EBF7ED] px-2.5 py-0.5 text-xs font-extrabold tabular-nums text-[#106B37]">
                  <span>
                    {dict.stories.placeholderSlotPrefix} {slotNums[idx] ?? `0${idx + 1}`}
                  </span>
                </span>

                {/* Clean Geometric Quotation Mark Motif */}
                <svg
                  viewBox="0 0 24 20"
                  className="h-5 w-6 shrink-0 text-[#CCEBD2]"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M5.5 0C2.4 0 0 2.5 0 5.8c0 2.9 2 5 4.7 5.3-.3 2.5-1.6 4.7-3.9 6.6L2.7 20c4.3-2.9 6.8-6.9 6.8-12.1C9.5 3.1 7.9 0 5.5 0zm12.8 0c-3.1 0-5.5 2.5-5.5 5.8 0 2.9 2 5 4.7 5.3-.3 2.5-1.6 4.7-3.9 6.6L15.5 20c4.3-2.9 6.8-6.9 6.8-12.1C22.3 3.1 20.7 0 18.3 0z" />
                </svg>
              </div>

              <div className="mt-5 flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center gap-1 rounded-[14px] border border-dashed border-[#106B37]/45 bg-[#EBF7ED]">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5 text-[#106B37]/70"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="8.5" r="3.5" />
                    <path d="M5.5 19.5c1.3-3 3.8-4.5 6.5-4.5s5.2 1.5 6.5 4.5" strokeLinecap="round" />
                  </svg>
                  <span className="text-[11px] font-bold leading-none text-[#106B37]">
                    {dict.stories.placeholderImageLabel}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-base font-bold text-[#1A4621]">
                    {dict.stories.placeholderName}
                  </h3>
                  <p className="mt-1 text-sm text-[#4F4C4D]">{dict.stories.placeholderQuote}</p>
                </div>
              </div>

              <div className="mt-5 space-y-2 border-t border-[#CCEBD2]/70 pt-3.5" aria-hidden="true">
                <div className="h-2 w-4/5 rounded-full bg-[#EBF7ED]" />
                <div className="h-2 w-3/5 rounded-full bg-[#EBF7ED]" />
              </div>
            </article>
          ))}
        </div>

        {/* Editorial Invitation Strip Flowing into #register */}
        <div className="mt-7 flex flex-col items-start justify-between gap-5 rounded-[20px] border border-[#CCEBD2] bg-[#EBF7ED] p-6 sm:flex-row sm:items-center sm:p-7">
          <div className="max-w-2xl">
            <h3 className="font-display text-lg font-bold text-[#1A4621] sm:text-xl">
              {dict.stories.inviteHeading}
            </h3>
            <p className="mt-1.5 text-sm text-[#231F20] sm:text-base">
              {dict.stories.inviteSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/', { hash: 'register' })}
            className="inline-flex min-h-11 min-w-fit shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[#34B04A] px-6 py-2.5 text-sm font-bold text-[#231F20] transition-colors hover:bg-[#2C9E40]"
          >
            <span>{dict.stories.inviteCta.replace(/\s*→$/, '')}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
