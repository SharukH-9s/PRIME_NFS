import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { useLang } from '../context/LangContext';
import { useRouter } from '../context/RouterContext';
import { StoriesPlaceholderSection } from '../components/sections/StoriesPlaceholderSection';

export function AboutPage() {
  const { dict } = useLang();
  const { navigate } = useRouter();
  const prefersReducedMotion = useReducedMotion();

  const page = dict.pages.about;
  const account = dict.drawers.fullAccount;

  return (
    <div className="bg-white text-[#231F20]">
      {/* Editorial Brand Hero (#092710 -> #1A4621) */}
      <section className="relative overflow-hidden bg-[#092710] pt-32 pb-12 text-white sm:pt-36 sm:pb-18 lg:pt-44 lg:pb-28">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
          <div className="lg:col-span-6">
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
          </div>

          <div className="lg:col-span-6">
            <figure>
              <motion.div
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, clipPath: 'inset(0 0 14% 0 round 20px)' }
                }
                animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0 round 20px)' }}
                transition={{ duration: 0.72, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="relative overflow-hidden rounded-[20px] border border-white/15 bg-[#0E2B14]"
              >
                <img
                  src="/assets/kv-banker.png"
                  alt={dict.hero.kvAlt}
                  width={1920}
                  height={1080}
                  loading="eager"
                  className="aspect-[16/10] w-full object-cover object-[56%_45%]"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,transparent_58%,rgba(9,39,16,0.72)_100%)]"
                  aria-hidden="true"
                />
              </motion.div>
              <figcaption className="mt-2.5 text-xs leading-relaxed text-[#CCEBD2]/85">
                {page.heroPhotoNote}
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Manifesto & Borderless 4-Column Hairline Stat Strip (GolfMaster /about/ Pattern) */}
      <section className="yes-section border-b border-[#CCEBD2] bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                <span className="block text-[#1A4621]">{page.manifestoLine1}</span>
                <span className="block text-[#106B37]">{page.manifestoLine2}</span>
              </h2>
            </div>

            <div className="space-y-4 lg:col-span-7">
              <p className="prose-measure text-base text-[#231F20] sm:text-lg">
                {page.manifestoBody1}
              </p>
              <p className="prose-measure text-base text-[#4F4C4D]">{page.manifestoBody2}</p>
            </div>
          </div>

          {/* 4-Column Vertical-Hairline Stat Strip */}
          <div className="mt-14 grid grid-cols-1 divide-y divide-[#CCEBD2] border-y border-[#CCEBD2] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
            {page.stats.map((stat) => (
              <div
                key={stat.label}
                className="py-7 sm:px-6 first:lg:pl-0 last:lg:pr-0"
              >
                <p className="font-display text-3xl font-extrabold tabular-nums text-[#1A4621] sm:text-4xl">
                  {stat.value}
                </p>
                <p className="mt-2 text-sm font-bold text-[#106B37]">{stat.label}</p>
                <p className="mt-1 text-xs text-[#4F4C4D]">{stat.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Complete PRIME YES Business Account Specification (#EBF7ED Light Contrast Band) */}
      <section
        id="account-features"
        className="yes-section border-b border-[#CCEBD2] bg-[#EBF7ED]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-[2.65rem]">
              <span className="text-[#1A4621]">{page.accountSectionLine1}</span>{' '}
              <span className="text-[#106B37]">{page.accountSectionLine2}</span>
            </h2>
            <p className="mt-3 text-base text-[#4F4C4D]">{page.accountSectionIntro}</p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left: General Banking Features */}
            <div className="rounded-[20px] border border-[#CCEBD2] bg-white p-6 sm:p-8 lg:col-span-6">
              <h3 className="font-display text-xl font-bold text-[#1A4621]">
                {account.generalTitle}
              </h3>
              <ul className="mt-5 space-y-3 text-sm text-[#231F20] sm:text-base">
                {account.generalFeatures.map((feat) => (
                  <li key={feat} className="flex items-start gap-3">
                    <Check
                      className="mt-1 h-4 w-4 shrink-0 text-[#34B04A]"
                      aria-hidden="true"
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right: Beyond Banking Capabilities */}
            <div className="rounded-[20px] border border-[#CCEBD2] bg-white p-6 sm:p-8 lg:col-span-6">
              <h3 className="font-display text-xl font-bold text-[#1A4621]">
                {account.specialTitle}
              </h3>
              <div className="mt-5 divide-y divide-[#CCEBD2]">
                {account.specialFeatures.map((item) => (
                  <div key={item.title} className="py-4 first:pt-0 last:pb-0">
                    <h4 className="font-display text-base font-bold text-[#1A4621]">
                      {item.title}
                    </h4>
                    <p className="mt-1 text-sm text-[#4F4C4D]">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <p className="mt-5 text-xs text-[#4F4C4D]">{account.footnote}</p>
        </div>
      </section>

      {/* Two Pillars Trust Duo */}
      <section className="yes-section bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            <span className="text-[#1A4621]">{page.trustDuoLine1}</span>{' '}
            <span className="text-[#106B37]">{page.trustDuoLine2}</span>
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {page.trustDuo.map((item) => (
              <article
                key={item.name}
                className="rounded-[20px] border border-[#CCEBD2] bg-[#FAFBF9] p-6 sm:p-8"
              >
                <p className="text-sm font-bold text-[#106B37]">
                  {item.role}
                </p>
                <h3 className="font-display mt-2 text-2xl font-bold text-[#1A4621]">
                  {item.name}
                </h3>
                <p className="mt-3 text-base leading-relaxed text-[#4F4C4D]">
                  {item.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Entrepreneur Stories Showcase (Honest Pre-Launch Placeholder Moved Cleanly Here) */}
      <StoriesPlaceholderSection />

      {/* Pre-Footer CTA Strip (#1A4621) */}
      <section className="border-t border-white/10 bg-[#1A4621] py-16 text-white sm:py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:px-8">
          <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            <span className="text-white">{page.preFooterLine1}</span>{' '}
            <span className="text-[#34B04A]">{page.preFooterLine2}</span>
          </h2>

          <button
            type="button"
            onClick={() => navigate('/', { hash: 'register' })}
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
