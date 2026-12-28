import { useEffect, useId, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, Phone, ShieldCheck, X } from 'lucide-react';
import { useLang } from '../../context/LangContext';
import { useRouter } from '../../context/RouterContext';
import { APP_CONFIG } from '../../data/config';
import { pauseSmoothScroll, resumeSmoothScroll } from '../../utils/scrollEngine';

export function InfoDrawers() {
  const { dict, activeDrawer, closeDrawer } = useLang();
  const { navigate } = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const skipFocusRestoreRef = useRef(false);

  useEffect(() => {
    if (!activeDrawer) {
      if (!skipFocusRestoreRef.current) {
        lastFocusedRef.current?.focus({ preventScroll: true });
      }
      skipFocusRestoreRef.current = false;
      lastFocusedRef.current = null;
      return;
    }

    lastFocusedRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    document.body.dataset.drawerOpen = 'true';
    pauseSmoothScroll();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const rafId = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeDrawer();
        return;
      }

      if (e.key === 'Tab' && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      delete document.body.dataset.drawerOpen;
      resumeSmoothScroll();
    };
  }, [activeDrawer, closeDrawer]);

  const handleGoToRegister = () => {
    skipFocusRestoreRef.current = true;
    closeDrawer();
    window.setTimeout(() => {
      navigate('/', { hash: 'register' });
    }, 60);
  };

  return (
    <AnimatePresence>
      {activeDrawer && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.22 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-[#0E2B14]/70"
          />

          {/* Slide-Over Panel */}
          <motion.div
            ref={panelRef}
            data-lenis-prevent
            initial={prefersReducedMotion ? false : { x: '100%' }}
            animate={{ x: 0 }}
            exit={prefersReducedMotion ? undefined : { x: '100%' }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-[#CCEBD2] bg-white text-[#231F20] shadow-2xl"
          >
            {/* Sticky Drawer Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#CCEBD2] bg-[#EBF7ED]/70 px-6 py-5">
              <div>
                <p className="text-xs font-bold text-[#106B37]">
                  {activeDrawer === 'nfs' && dict.drawers.nfs.eyebrow}
                  {activeDrawer === 'account-details' && dict.drawers.fullAccount.eyebrow}
                  {activeDrawer === 'legal-charges' && dict.drawers.legalCharges.eyebrow}
                  {activeDrawer === 'legal-terms' && dict.drawers.legalTerms.eyebrow}
                </p>
                <h2
                  id={titleId}
                  className="font-display mt-1 text-xl font-bold text-[#1A4621] sm:text-2xl"
                >
                  {activeDrawer === 'nfs' && dict.drawers.nfs.title}
                  {activeDrawer === 'account-details' && dict.drawers.fullAccount.title}
                  {activeDrawer === 'legal-charges' && dict.drawers.legalCharges.title}
                  {activeDrawer === 'legal-terms' && dict.drawers.legalTerms.title}
                </h2>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeDrawer}
                aria-label={dict.drawers.closeLabel}
                className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#CCEBD2] bg-white text-[#1A4621] transition-colors hover:border-[#1A4621] hover:bg-[#EBF7ED]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-8">
              {activeDrawer === 'nfs' && (
                <div className="space-y-7">
                  <p className="prose-measure text-base text-[#231F20]">
                    {dict.drawers.nfs.intro}
                  </p>

                  <div className="space-y-4">
                    {dict.drawers.nfs.pillars.map((pillar) => (
                      <section
                        key={pillar.num}
                        className="rounded-[16px] border border-[#CCEBD2] bg-[#EBF7ED]/45 p-5"
                      >
                        <div className="flex items-center gap-3">
                          <span className="yes-slant rounded-md bg-[#34B04A] px-2.5 py-0.5 text-xs font-extrabold tabular-nums text-[#231F20]">
                            <span>{pillar.num}</span>
                          </span>
                          <h3 className="font-display text-lg font-bold text-[#1A4621]">
                            {pillar.title}
                          </h3>
                        </div>

                        <ul className="mt-3 space-y-2 text-sm text-[#231F20] sm:text-base">
                          {pillar.items.map((item) => (
                            <li key={item} className="flex items-start gap-2.5">
                              <Check
                                className="mt-1 h-4 w-4 shrink-0 text-[#106B37]"
                                aria-hidden="true"
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>

                        <p className="mt-3 border-t border-[#CCEBD2] pt-3 text-sm font-medium text-[#106B37]">
                          {pillar.benefit}
                        </p>
                      </section>
                    ))}
                  </div>

                  <div>
                    <h3 className="font-display text-lg font-bold text-[#1A4621]">
                      {dict.drawers.nfs.guaranteesTitle}
                    </h3>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {dict.drawers.nfs.guarantees.map((g) => (
                        <div
                          key={g.title}
                          className="rounded-[14px] border border-[#CCEBD2] bg-white p-4"
                        >
                          <div className="flex items-center gap-2">
                            <ShieldCheck
                              className="h-4 w-4 shrink-0 text-[#34B04A]"
                              aria-hidden="true"
                            />
                            <h4 className="text-sm font-bold text-[#1A4621]">{g.title}</h4>
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-[#4F4C4D]">
                            {g.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeDrawer === 'account-details' && (
                <div className="space-y-7">
                  <p className="prose-measure text-base text-[#231F20]">
                    {dict.drawers.fullAccount.subtitle}
                  </p>

                  <section className="rounded-[16px] border border-[#CCEBD2] bg-[#EBF7ED]/45 p-5">
                    <h3 className="font-display text-lg font-bold text-[#1A4621]">
                      {dict.drawers.fullAccount.generalTitle}
                    </h3>
                    <ul className="mt-3 space-y-2.5 text-sm text-[#231F20] sm:text-base">
                      {dict.drawers.fullAccount.generalFeatures.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5">
                          <Check
                            className="mt-1 h-4 w-4 shrink-0 text-[#106B37]"
                            aria-hidden="true"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </section>

                  <section>
                    <h3 className="font-display text-lg font-bold text-[#1A4621]">
                      {dict.drawers.fullAccount.specialTitle}
                    </h3>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {dict.drawers.fullAccount.specialFeatures.map((item) => (
                        <div
                          key={item.title}
                          className="rounded-[14px] border border-[#CCEBD2] bg-white p-4"
                        >
                          <h4 className="font-display text-base font-bold text-[#1A4621]">
                            {item.title}
                          </h4>
                          <p className="mt-1.5 text-sm text-[#4F4C4D]">{item.description}</p>
                        </div>
                      ))}
                    </div>
                  </section>

                  <p className="text-xs text-[#4F4C4D]">{dict.drawers.fullAccount.footnote}</p>
                </div>
              )}

              {(activeDrawer === 'legal-charges' || activeDrawer === 'legal-terms') && (
                <div className="space-y-5">
                  {(activeDrawer === 'legal-charges'
                    ? dict.drawers.legalCharges.body
                    : dict.drawers.legalTerms.body
                  ).map((paragraph) => (
                    <p key={paragraph} className="prose-measure text-base text-[#231F20]">
                      {paragraph}
                    </p>
                  ))}

                  <div className="rounded-[14px] border border-[#CCEBD2] bg-[#EBF7ED] p-4">
                    <p className="text-sm font-semibold text-[#1A4621]">
                      {activeDrawer === 'legal-charges'
                        ? dict.drawers.legalCharges.helplineNote
                        : dict.drawers.legalTerms.helplineNote}
                    </p>
                    <a
                      href={`tel:${APP_CONFIG.helpline}`}
                      className="mt-2 inline-flex items-center gap-2 text-sm font-bold tabular-nums text-[#106B37] underline underline-offset-4 hover:text-[#1A4621]"
                    >
                      <Phone className="h-4 w-4" aria-hidden="true" />
                      <span>{APP_CONFIG.helpline}</span>
                    </a>
                  </div>
                </div>
              )}
            </div>

            {/* Sticky Drawer Footer */}
            <div className="border-t border-[#CCEBD2] bg-white px-6 py-4 sm:px-8">
              {activeDrawer === 'nfs' || activeDrawer === 'account-details' ? (
                <button
                  type="button"
                  onClick={handleGoToRegister}
                  className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#34B04A] px-6 py-3 text-base font-bold text-[#231F20] transition-colors hover:bg-[#2C9E40]"
                >
                  <span>
                    {activeDrawer === 'nfs'
                      ? dict.drawers.nfs.ctaLabel
                      : dict.drawers.fullAccount.ctaLabel}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={closeDrawer}
                  className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center rounded-full bg-[#1A4621] px-6 py-3 text-base font-bold text-white transition-colors hover:bg-[#106B37]"
                >
                  {activeDrawer === 'legal-charges'
                    ? dict.drawers.legalCharges.closeCta
                    : dict.drawers.legalTerms.closeCta}
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
