import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowRight, ShieldCheck } from 'lucide-react';
import { useLang } from '../context/LangContext';
import { useRouter } from '../context/RouterContext';
import { scrollToTarget } from '../utils/scrollEngine';

type NfsFilterId = 'all' | 'licensing' | 'financials' | 'bookkeeping';

export function NfsPage() {
  const { lang, dict } = useLang();
  const { navigate } = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const [activeFilter, setActiveFilter] = useState<NfsFilterId>('all');
  const [filterPulseCount, setFilterPulseCount] = useState(0);

  const page = dict.pages.nfs;
  const guarantees = dict.drawers.nfs.guarantees;

  const filteredRows =
    activeFilter === 'all'
      ? page.rows
      : page.rows.filter((row) => row.category === activeFilter);

  const countText =
    lang === 'bn'
      ? `${new Intl.NumberFormat('bn-BD').format(filteredRows.length)}${page.countSuffix}`
      : `${filteredRows.length} ${page.countSuffix}`;

  return (
    <div className="bg-white text-[#231F20]">
      {/* Subpage Hero (#092710 -> #1A4621 with Diagonal Emerald Light Streak) */}
      <section className="relative overflow-hidden bg-[#092710] pt-32 pb-12 text-white sm:pt-36 sm:pb-18 lg:pt-44 lg:pb-28">
        <div
          className="pointer-events-none absolute -top-24 right-[8%] h-[420px] w-[320px] -skew-x-[21deg] bg-[linear-gradient(180deg,rgba(52,176,74,0.22)_0%,rgba(16,107,55,0.08)_65%,transparent_100%)] blur-2xl"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <motion.h1
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, y: 18, clipPath: 'inset(0 0 100% 0)' }
              }
              animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
              transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-4xl font-bold tracking-tight sm:text-5xl lg:text-[3.5rem]"
            >
              <span className="block text-white">{page.h1Line1}</span>
              <span className="block text-[#34B04A]">{page.h1Line2}</span>
            </motion.h1>

            <p className="prose-measure mt-6 text-base leading-relaxed text-[#EBF7ED]/95 sm:text-lg">
              {page.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() =>
                  navigate('/', { hash: 'register', preselectStage: 'no-license' })
                }
                className="inline-flex min-h-12 min-w-fit cursor-pointer items-center gap-2 rounded-full bg-[#34B04A] px-7 py-3 text-base font-bold text-[#231F20] transition-colors hover:bg-[#2C9E40]"
              >
                <span>{page.heroPrimaryCta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => scrollToTarget('nfs-directory', -96)}
                className="inline-flex min-h-12 min-w-fit cursor-pointer items-center gap-2 rounded-full border border-white/25 bg-white/5 px-6 py-3 text-base font-semibold text-[#EBF7ED] transition-colors hover:border-[#34B04A] hover:text-white"
              >
                <span>{page.heroSecondaryCta}</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Fast-Track Metric Split (GolfMaster Featured Bento Rhythm, Zero Nested Cards) */}
      <section className="yes-section border-b border-[#CCEBD2] bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="lg:col-span-7">
              <h2 className="font-display text-2xl font-bold text-[#1A4621] sm:text-3xl">
                {page.featuredHeading}
              </h2>
              <p className="font-display mt-5 text-5xl font-extrabold tracking-tight text-[#106B37] sm:text-6xl">
                {page.featuredMetric}
              </p>
              <p className="mt-2 text-sm font-semibold text-[#1A4621]">
                {page.featuredMetricCaption}
              </p>
              <p className="prose-measure mt-4 text-base text-[#4F4C4D]">{page.featuredBody}</p>
            </div>

            <div className="divide-y divide-[#CCEBD2] border-y border-[#CCEBD2] lg:col-span-5">
              {page.featuredKpis.map((kpi) => (
                <div key={kpi.label} className="flex items-baseline justify-between gap-4 py-6">
                  <span className="text-sm font-semibold text-[#4F4C4D]">{kpi.label}</span>
                  <span className="font-display text-2xl font-bold tabular-nums text-[#1A4621] sm:text-3xl">
                    {kpi.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Filterable NFS Service Directory (#EBF7ED) */}
      <section id="nfs-directory" className="yes-section border-b border-[#CCEBD2] bg-[#EBF7ED]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-[2.65rem]">
                <span className="text-[#1A4621]">{page.directoryHeadingLine1}</span>{' '}
                <span className="text-[#106B37]">{page.directoryHeadingLine2}</span>
              </h2>
              <p className="mt-3 text-base text-[#4F4C4D]">{page.directorySubtitle}</p>
            </div>

            {/* Category Filter Pills */}
            <div
              role="tablist"
              aria-label={page.directoryHeadingLine2}
              className="flex flex-wrap gap-2"
            >
              {page.filterCategories.map((cat) => {
                const isActive = activeFilter === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveFilter(cat.id);
                      setFilterPulseCount((c) => c + 1);
                    }}
                    className={`min-h-10 min-w-fit cursor-pointer rounded-full border px-4 py-2 text-sm font-bold transition-colors ${
                      isActive
                        ? `border-[#1A4621] bg-[#34B04A] text-[#231F20] ${filterPulseCount > 0 ? 'yes-confirm-pulse' : ''}`
                        : 'border-[#CCEBD2] bg-white text-[#1A4621] hover:border-[#106B37]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Structured Directory Table (Responsive Stacked Rows on Mobile) */}
          <div className="mt-8 overflow-hidden rounded-[20px] border border-[#CCEBD2] bg-white shadow-[0_14px_32px_-24px_rgba(26,70,33,0.22)]">
            <div className="hidden grid-cols-12 gap-4 border-b border-[#CCEBD2] bg-[#1A4621] px-6 py-4 text-xs font-bold tracking-wide text-[#EBF7ED] md:grid">
              <div className="col-span-3">{page.tableHeaders.service}</div>
              <div className="col-span-5">{page.tableHeaders.scope}</div>
              <div className="col-span-2">{page.tableHeaders.turnaround}</div>
              <div className="col-span-2 text-right">{page.tableHeaders.pillar}</div>
            </div>

            <div className="group/list divide-y divide-[#CCEBD2]">
              {filteredRows.map((row) => (
                <div
                  key={row.id}
                  className="grid grid-cols-1 gap-2.5 px-5 py-5 transition-[background-color,opacity] duration-200 hover:bg-[#EBF7ED]/55 group-hover/list:opacity-65 hover:!opacity-100 md:grid-cols-12 md:items-center md:gap-4 md:px-6"
                >
                  <div className="md:col-span-3">
                    <h3 className="font-display text-base font-bold text-[#1A4621]">
                      {row.service}
                    </h3>
                  </div>

                  <div className="md:col-span-5">
                    <p className="text-sm text-[#231F20]">{row.scope}</p>
                  </div>

                  <div className="md:col-span-2">
                    <span className="text-sm font-bold text-[#106B37]">{row.turnaround}</span>
                  </div>

                  <div className="md:col-span-2 md:text-right">
                    <span className="inline-flex min-w-fit rounded-full border border-[#CCEBD2] bg-[#EBF7ED] px-3 py-1 text-xs font-semibold text-[#1A4621]">
                      {row.categoryLabel}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <p className="mt-4 text-sm font-medium text-[#4F4C4D]">{countText}</p>
        </div>
      </section>

      {/* Enlisted Partners & Trust Guarantees (White Band) */}
      <section className="yes-section bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                <span className="text-[#1A4621]">{page.partnersHeadingLine1}</span>{' '}
                <span className="text-[#106B37]">{page.partnersHeadingLine2}</span>
              </h2>
              <p className="mt-3 text-base text-[#4F4C4D]">{page.partnersNote}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {page.partnerNames.map((partner) => (
                <span
                  key={partner}
                  className="rounded-full border border-[#CCEBD2] bg-[#EBF7ED] px-4 py-2 font-display text-sm font-bold text-[#1A4621]"
                >
                  {partner}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 divide-y divide-[#CCEBD2] border-y border-[#CCEBD2] md:grid-cols-3 md:divide-x md:divide-y-0">
            {guarantees.map((item) => (
              <div key={item.title} className="py-7 md:px-7 first:md:pl-0 last:md:pr-0">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-5 w-5 shrink-0 text-[#34B04A]" aria-hidden="true" />
                  <h3 className="font-display text-lg font-bold text-[#1A4621]">{item.title}</h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#4F4C4D] sm:text-base">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pre-Footer CTA Strip (#1A4621) */}
      <section className="border-t border-white/10 bg-[#1A4621] py-16 text-white sm:py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            <span className="text-white">{page.preFooterLine1}</span>{' '}
            <span className="text-[#34B04A]">{page.preFooterLine2}</span>
          </h2>

          <button
            type="button"
            onClick={() =>
              navigate('/', { hash: 'register', preselectStage: 'no-license' })
            }
            className="inline-flex min-h-12 min-w-fit shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[#34B04A] px-7 py-3 text-base font-bold text-[#231F20] transition-colors hover:bg-[#2C9E40]"
          >
            <span>{page.preFooterCta}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
