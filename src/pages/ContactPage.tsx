import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ExternalLink, Phone, Video } from 'lucide-react';
import { useLang } from '../context/LangContext';
import { useRouter } from '../context/RouterContext';
import { APP_CONFIG } from '../data/config';

export function ContactPage() {
  const { dict } = useLang();
  const { navigate } = useRouter();
  const prefersReducedMotion = useReducedMotion();

  const page = dict.pages.contact;
  const legalCharges = dict.drawers.legalCharges;
  const legalTerms = dict.drawers.legalTerms;

  return (
    <div className="bg-white text-[#231F20]">
      {/* Monumental Hotline Hero (GolfMaster /contact/ Pattern) */}
      <section className="relative overflow-hidden bg-[#092710] pt-32 pb-12 text-white sm:pt-36 sm:pb-18 lg:pt-44 lg:pb-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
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
              <span className="block text-[#CCEBD2]">{page.h1Line2}</span>
            </motion.h1>

            <p className="prose-measure mt-5 text-base leading-relaxed text-[#EBF7ED]/95 sm:text-lg">
              {page.subtitle}
            </p>

            {/* Giant Clickable 16218 Display Hotline */}
            <div className="mt-7 sm:mt-10">
              <p className="text-sm font-semibold text-[#CCEBD2]">
                {page.helplineCaption}
              </p>
              <a
                href={`tel:${APP_CONFIG.helpline}`}
                className="font-display mt-1 inline-flex items-center gap-4 text-6xl font-extrabold tracking-tight tabular-nums text-[#34B04A] transition-colors hover:text-[#EBF7ED] sm:text-7xl lg:text-[5.25rem]"
              >
                <span>{APP_CONFIG.helpline}</span>
              </a>
            </div>

            {/* Inline Secondary Support Metadata */}
            <div className="mt-7 flex flex-wrap gap-x-10 gap-y-5 border-t border-white/15 pt-5 sm:mt-10 sm:pt-7">
              <div>
                <p className="text-xs font-semibold text-[#CCEBD2]">
                  {page.signLanguageCaption}
                </p>
                <a
                  href={`tel:${APP_CONFIG.signLanguageTel}`}
                  className="mt-1 inline-flex items-center gap-2 text-lg font-bold tabular-nums text-white transition-colors hover:text-[#34B04A]"
                >
                  <Video className="h-4 w-4 text-[#34B04A]" aria-hidden="true" />
                  <span>{APP_CONFIG.signLanguageHelpline}</span>
                </a>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#CCEBD2]">{page.websiteCaption}</p>
                <a
                  href={APP_CONFIG.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1.5 text-lg font-bold text-white transition-colors hover:text-[#34B04A]"
                >
                  <span>{dict.footer.websiteLabel}</span>
                  <ExternalLink className="h-4 w-4 text-[#34B04A]" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Intent Routing Directory (4 Full-Width Hairline Rows — Zero Form Bloat) */}
      <section className="yes-section border-b border-[#CCEBD2] bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-[2.65rem]">
            <span className="text-[#1A4621]">{page.directoryLine1}</span>{' '}
            <span className="text-[#106B37]">{page.directoryLine2}</span>
          </h2>

          <div className="group/list mt-10 divide-y divide-[#CCEBD2] border-y border-[#CCEBD2]">
            {page.routes.map((row) => (
              <div
                key={row.id}
                className="grid grid-cols-1 gap-4 py-6 transition-opacity duration-200 group-hover/list:opacity-60 hover:!opacity-100 focus-within:!opacity-100 lg:grid-cols-12 lg:items-center lg:gap-8"
              >
                <div className="lg:col-span-4">
                  <h3 className="font-display text-lg font-bold text-[#1A4621] sm:text-xl">
                    {row.intent}
                  </h3>
                </div>

                <div className="lg:col-span-5">
                  <p className="text-sm text-[#4F4C4D] sm:text-base">{row.description}</p>
                </div>

                <div className="lg:col-span-3 lg:text-right">
                  {row.actionType === 'register' && (
                    <button
                      type="button"
                      onClick={() => navigate('/', { hash: 'register' })}
                      className="inline-flex min-h-11 min-w-fit cursor-pointer items-center gap-2 font-bold text-[#106B37] underline underline-offset-4 transition-colors hover:text-[#1A4621]"
                    >
                      <span>{row.actionLabel}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}

                  {row.actionType === 'nfs' && (
                    <button
                      type="button"
                      onClick={() => navigate('/nfs')}
                      className="inline-flex min-h-11 min-w-fit cursor-pointer items-center gap-2 font-bold text-[#106B37] underline underline-offset-4 transition-colors hover:text-[#1A4621]"
                    >
                      <span>{row.actionLabel}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}

                  {row.actionType === 'tel-helpline' && (
                    <a
                      href={`tel:${APP_CONFIG.helpline}`}
                      className="inline-flex min-h-11 min-w-fit items-center gap-2 font-bold tabular-nums text-[#106B37] underline underline-offset-4 transition-colors hover:text-[#1A4621]"
                    >
                      <Phone className="h-4 w-4" aria-hidden="true" />
                      <span>{row.actionLabel}</span>
                    </a>
                  )}

                  {row.actionType === 'tel-sign' && (
                    <a
                      href={`tel:${APP_CONFIG.signLanguageTel}`}
                      className="inline-flex min-h-11 min-w-fit items-center gap-2 font-bold tabular-nums text-[#106B37] underline underline-offset-4 transition-colors hover:text-[#1A4621]"
                    >
                      <Video className="h-4 w-4" aria-hidden="true" />
                      <span>{row.actionLabel}</span>
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Schedule of Charges & Prevailing Terms (#EBF7ED) */}
      <section className="yes-section bg-[#EBF7ED]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            <span className="text-[#1A4621]">{page.legalSectionLine1}</span>{' '}
            <span className="text-[#106B37]">{page.legalSectionLine2}</span>
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            <article className="rounded-[20px] border border-[#CCEBD2] bg-white p-6 sm:p-8">
              <h3 className="font-display text-xl font-bold text-[#1A4621]">
                {legalCharges.title}
              </h3>
              <div className="mt-4 space-y-3 text-sm text-[#4F4C4D] sm:text-base">
                {legalCharges.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              <p className="mt-5 border-t border-[#CCEBD2] pt-4 text-xs font-semibold text-[#106B37]">
                {legalCharges.helplineNote}
              </p>
            </article>

            <article className="rounded-[20px] border border-[#CCEBD2] bg-white p-6 sm:p-8">
              <h3 className="font-display text-xl font-bold text-[#1A4621]">
                {legalTerms.title}
              </h3>
              <div className="mt-4 space-y-3 text-sm text-[#4F4C4D] sm:text-base">
                {legalTerms.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              <p className="mt-5 border-t border-[#CCEBD2] pt-4 text-xs font-semibold text-[#106B37]">
                {legalTerms.helplineNote}
              </p>
            </article>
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
