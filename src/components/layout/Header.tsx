import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Home, X } from 'lucide-react';
import { useLang } from '../../context/LangContext';
import { useRouter, type RoutePath } from '../../context/RouterContext';
import { APP_CONFIG } from '../../data/config';
import {
  CHAPTERS,
  pauseSmoothScroll,
  refreshScrollTriggers,
  resumeSmoothScroll,
} from '../../utils/scrollEngine';

export function Header() {
  const { lang, setLang, dict } = useLang();
  const { route, navigate } = useRouter();

  const [noticeVisible, setNoticeVisible] = useState<boolean>(APP_CONFIG.showPreviewNotice);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);

  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const wasMenuOpenRef = useRef(false);
  const langChangedInDrawerRef = useRef(false);
  const chapterTopsRef = useRef<number[]>([]);
  const docMaxScrollRef = useRef<number>(0);

  const measureChapters = useRef<() => void>(() => {});
  measureChapters.current = () => {
    const scrollY = window.scrollY;
    docMaxScrollRef.current = document.documentElement.scrollHeight - window.innerHeight;
    if (route !== '/') {
      chapterTopsRef.current = [];
      return;
    }
    chapterTopsRef.current = CHAPTERS.map((ch) => {
      const el = document.getElementById(ch.id);
      return el ? el.getBoundingClientRect().top + scrollY : Number.POSITIVE_INFINITY;
    });
  };

  // Zero-thrash cached scroll tracker (binds listeners once per route)
  useEffect(() => {
    let rafId = 0;

    const updateScrollState = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      const nextScrolled = scrollY > 24;
      setIsScrolled((prev) => (prev === nextScrolled ? prev : nextScrolled));

      const docHeight = docMaxScrollRef.current;
      if (docHeight > 0) {
        const pct = Math.min(1, Math.max(0, scrollY / docHeight));
        setScrollProgress((prev) => (Math.abs(prev - pct) < 0.008 ? prev : pct));
      }

      if (route !== '/') {
        setActiveChapterId((prev) => (prev === null ? prev : null));
        return;
      }

      if (docHeight > 0 && scrollY >= docHeight - 160) {
        const lastId = CHAPTERS[CHAPTERS.length - 1]?.id ?? null;
        setActiveChapterId((prev) => (prev === lastId ? prev : lastId));
        return;
      }

      const probeY = scrollY + window.innerHeight * 0.34;
      const tops = chapterTopsRef.current;
      let current: string | null = null;
      for (let i = 0; i < tops.length; i += 1) {
        if (probeY >= tops[i]) {
          current = CHAPTERS[i]?.id ?? null;
        }
      }
      setActiveChapterId((prev) => (prev === current ? prev : current));
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateScrollState);
    };

    const onResize = () => {
      measureChapters.current();
      onScroll();
    };

    measureChapters.current();
    updateScrollState();
    document.fonts?.ready.then(() => measureChapters.current());

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('load', onResize);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('load', onResize);
    };
  }, [route]);

  // Lightweight measurement update when language or notice visibility changes
  useEffect(() => {
    if (menuOpen) {
      langChangedInDrawerRef.current = true;
      return;
    }
    const rafId = window.requestAnimationFrame(() => {
      measureChapters.current();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [lang, noticeVisible, menuOpen]);

  // Accessible Chapter Overlay lifecycle: zero-jank Lenis pause, focus trap, Escape & focus restore
  useEffect(() => {
    if (!menuOpen) {
      if (wasMenuOpenRef.current) {
        wasMenuOpenRef.current = false;
        delete document.body.dataset.drawerOpen;
        resumeSmoothScroll();
        if (langChangedInDrawerRef.current) {
          langChangedInDrawerRef.current = false;
          measureChapters.current();
          refreshScrollTriggers();
        }
        menuTriggerRef.current?.focus();
      }
      return;
    }

    wasMenuOpenRef.current = true;
    document.body.dataset.drawerOpen = 'true';
    pauseSmoothScroll();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const rafId = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        return;
      }
      if (e.key === 'Tab' && drawerRef.current) {
        const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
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
  }, [menuOpen]);

  const handleRouteNav = (to: RoutePath, hash?: string) => {
    setMenuOpen(false);
    navigate(to, hash ? { hash } : undefined);
  };

  // GolfMaster hybrid pattern: on subpages, slot 1 ("Benefits") swaps to "Home"
  const navItems = dict.nav.primaryLinks.map((item, idx) => {
    if (route !== '/' && idx === 0) {
      return {
        id: 'home',
        label: dict.nav.homeLabel,
        route: '/' as RoutePath,
        hash: undefined,
      };
    }
    return item;
  });

  const isNavItemActive = (item: (typeof navItems)[number]) => {
    if (item.route !== '/') {
      return route === item.route;
    }
    if (route === '/' && item.hash) {
      return activeChapterId === item.hash;
    }
    return false;
  };

  const bankLogoSrc =
    lang === 'bn' ? '/assets/prime-bank-bn.png' : '/assets/prime-bank-en.png';

  return (
    <>
      {noticeVisible && (
        <div
          role="note"
          className={`fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-[#092710] px-4 py-1 text-center text-[11px] font-medium text-[#CCEBD2]/90 transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isScrolled ? 'pointer-events-none -translate-y-full opacity-0' : 'translate-y-0 opacity-100'
          }`}
        >
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-3 pr-7 sm:pr-0">
            <span>{dict.previewNotice.label}</span>
            <button
              type="button"
              onClick={() => setNoticeVisible(false)}
              aria-label={dict.previewNotice.dismissLabel}
              className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[#CCEBD2]/80 transition-colors hover:bg-white/12 hover:text-white sm:static sm:translate-y-0"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        </div>
      )}

      <header
        className={`pointer-events-none fixed inset-x-0 top-2.5 z-40 px-3 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] sm:top-3.5 sm:px-6 ${
          isScrolled || !noticeVisible ? 'translate-y-0' : 'translate-y-7'
        }`}
      >
        <div
          data-rubber-header
          className={`pointer-events-auto relative mx-auto max-w-7xl overflow-hidden rounded-full border text-[#231F20] transition-[background-color,border-color,box-shadow] duration-200 sm:rounded-[24px] lg:rounded-full ${
            isScrolled
              ? 'border-[#CCEBD2] bg-white/[0.98] shadow-[0_14px_34px_-10px_rgba(14,43,20,0.28)]'
              : 'border-white/55 bg-[#F8FCF9]/[0.97] shadow-[0_10px_28px_-10px_rgba(14,43,20,0.22)]'
          }`}
        >
          {/* Primary Floating Pill Row (3-column balance on desktop matching GolfMaster) */}
          <div className="flex items-center justify-between gap-1.5 px-2.5 py-1.5 sm:gap-4 sm:px-5 sm:py-2 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:px-6">
            {/* Left: Co-Branded Prime Bank (BN/EN) + Prime YES Lockup */}
            <div className="flex min-w-0 items-center justify-start">
              <button
                type="button"
                onClick={() => handleRouteNav('/', 'hero')}
                className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full py-0.5 pl-0.5 pr-0.5 transition-opacity duration-200 hover:opacity-85 sm:gap-2.5 sm:pr-1"
                aria-label={`${dict.nav.bankLogoAlt} — ${dict.nav.yesLogoAlt}`}
              >
                <img
                  src={bankLogoSrc}
                  alt={dict.nav.bankLogoAlt}
                  width={1057}
                  height={155}
                  className="h-[13px] w-auto object-contain sm:h-[18px]"
                />
                <span className="h-3.5 w-px shrink-0 bg-[#CCEBD2] sm:h-5" aria-hidden="true" />
                <img
                  src="/assets/prime-yes-logo.png"
                  alt={dict.nav.yesLogoAlt}
                  width={1672}
                  height={796}
                  className="h-[19px] w-auto object-contain sm:h-[26px]"
                />
              </button>
            </div>

            {/* Center (Desktop lg+): 5 Hybrid Links (On-page motion anchors + 3 Dedicated Pages) */}
            <nav
              className="hidden items-center gap-0.5 lg:flex xl:gap-1.5"
              aria-label={lang === 'bn' ? 'মূল নেভিগেশন' : 'Primary navigation'}
              onMouseLeave={() => setHoveredId(null)}
            >
              {navItems.map((link) => {
                const isActive = isNavItemActive(link);
                const isHighlighted = hoveredId ? hoveredId === link.id : isActive;
                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => handleRouteNav(link.route, link.hash)}
                    onMouseEnter={() => setHoveredId(link.id)}
                    onFocus={() => setHoveredId(link.id)}
                    onBlur={() => setHoveredId(null)}
                    aria-current={isActive ? (link.route === '/' ? 'location' : 'page') : undefined}
                    className={`relative min-h-9 min-w-fit cursor-pointer whitespace-nowrap rounded-full px-3 py-1 text-[13.5px] transition-colors duration-200 xl:px-3.5 xl:text-[14.5px] ${
                      isActive
                        ? 'bg-[#EBF7ED] font-bold text-[#1A4621]'
                        : isHighlighted
                          ? 'bg-[#F4FAF5] font-semibold text-[#1A4621]'
                          : 'font-medium text-[#4F4C4D] hover:text-[#1A4621]'
                    }`}
                  >
                    <span>{link.label}</span>
                    {isHighlighted && (
                      <motion.span
                        layoutId="navActiveUnderline"
                        transition={{ type: 'spring', stiffness: 380, damping: 32, mass: 0.7 }}
                        className={`pointer-events-none absolute right-3 bottom-1 left-3 h-[2.5px] rounded-full ${
                          isActive ? 'bg-[#34B04A]' : 'bg-[#CCEBD2]'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Right Controls: Compact Language Switcher + Primary CTA + Chapter Menu Button */}
            <div className="flex shrink-0 items-center justify-end gap-1.5 sm:gap-2.5">
              <div
                className="inline-flex items-center rounded-full border border-[#CCEBD2] bg-[#EBF7ED] p-[2px] sm:p-0.5"
                role="group"
                aria-label={dict.nav.langToggleAria}
              >
                {(['bn', 'en'] as const).map((code) => {
                  const active = lang === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setLang(code)}
                      aria-pressed={active}
                      className={`min-h-6 min-w-fit cursor-pointer whitespace-nowrap rounded-full px-1.5 py-0.5 text-[10px] leading-none transition-colors duration-200 sm:min-h-7 sm:px-2.5 sm:text-xs ${
                        active
                          ? 'bg-white font-bold text-[#1A4621] shadow-[0_1px_3px_rgba(26,70,33,0.16)] ring-1 ring-[#CCEBD2]'
                          : 'font-medium text-[#4F4C4D] hover:text-[#1A4621]'
                      }`}
                    >
                      {code === 'bn' ? 'বাংলা' : 'EN'}
                    </button>
                  );
                })}
              </div>

              {/* Phone-only small Home icon button (replaces Register CTA on < sm) */}
              <button
                type="button"
                onClick={() => handleRouteNav('/', 'hero')}
                aria-label={dict.nav.homeLabel}
                title={dict.nav.homeLabel}
                className={`inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors duration-200 sm:hidden ${
                  route === '/'
                    ? 'border-[#34B04A]/65 bg-[#EBF7ED] text-[#1A4621]'
                    : 'border-[#CCEBD2] bg-white text-[#1A4621] hover:border-[#106B37] hover:bg-[#EBF7ED]'
                }`}
              >
                <Home className="h-4 w-4" aria-hidden="true" />
              </button>

              {/* Tablet & Desktop Primary CTA */}
              <button
                type="button"
                onClick={() => handleRouteNav('/', 'register')}
                className="hidden min-h-10 min-w-fit cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-[#34B04A] px-5 py-1.5 text-[13.5px] font-bold text-[#231F20] shadow-[0_6px_16px_-6px_rgba(26,70,33,0.42)] transition-[transform,background-color] duration-200 hover:bg-[#2C9E40] active:scale-[0.98] sm:inline-flex"
              >
                <span>{dict.nav.cta}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                ref={menuTriggerRef}
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-label={menuOpen ? dict.nav.menuCloseLabel : dict.nav.menuOpenLabel}
                aria-expanded={menuOpen}
                aria-controls="chapter-drawer"
                title={dict.nav.menuTitle}
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#CCEBD2] bg-white text-[#1A4621] transition-colors duration-200 hover:border-[#106B37] hover:bg-[#EBF7ED] sm:h-10 sm:w-10"
              >
                {menuOpen ? (
                  <X className="h-4 w-4" />
                ) : (
                  <svg
                    viewBox="0 0 18 18"
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <line x1="3" y1="6.5" x2="15" y2="6.5" />
                    <line x1="3" y1="11.5" x2="15" y2="11.5" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* Tablet-Only Secondary Hybrid Strip (Hidden on phone < sm & desktop lg+) */}
          <nav
            className="hidden items-center justify-between gap-2 border-t border-[#CCEBD2]/70 px-5 py-1 sm:flex lg:hidden"
            aria-label={lang === 'bn' ? 'সেকশন ও পাতা নেভিগেশন' : 'Section and page navigation'}
          >
            <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
              {navItems.map((link) => {
                const isActive = isNavItemActive(link);
                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => handleRouteNav(link.route, link.hash)}
                    aria-current={isActive ? (link.route === '/' ? 'location' : 'page') : undefined}
                    className={`relative inline-flex min-h-8 min-w-fit shrink-0 cursor-pointer items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs transition-colors ${
                      isActive
                        ? 'bg-[#EBF7ED] font-bold text-[#1A4621]'
                        : 'font-medium text-[#4F4C4D] hover:text-[#1A4621]'
                    }`}
                  >
                    {link.label}
                  </button>
                );
              })}
            </div>
          </nav>

          {/* Integrated Mobile Scroll Progress Hairline (Inside White Pill — Always High Contrast) */}
          <div
            className="h-[2.5px] w-full bg-[#EBF7ED] lg:hidden"
            aria-hidden="true"
          >
            <div
              className="h-full origin-left bg-[#1A4621] transition-transform duration-150 ease-out"
              style={{ transform: `scaleX(${Math.max(0.04, scrollProgress)})` }}
            />
          </div>
        </div>
      </header>

      {/* Focus-Trapped Editorial Chapter & Subpage Overlay (Compact Floating Sheet on Phone | Full Overlay on sm+) */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setMenuOpen(false);
            }}
            className="fixed inset-0 z-50 flex flex-col bg-[#061A0B]/60 p-3 sm:bg-transparent sm:p-0"
          >
            <motion.div
              ref={drawerRef}
              id="chapter-drawer"
              data-lenis-prevent
              initial={{ opacity: 0, y: -8, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.985 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto flex max-h-[calc(100dvh-1.5rem)] w-full flex-col overflow-y-auto overscroll-contain rounded-[24px] border border-white/15 px-4 py-3.5 text-white shadow-[0_24px_60px_-14px_rgba(4,16,7,0.78)] will-change-[transform,opacity] sm:h-full sm:max-h-none sm:justify-between sm:rounded-none sm:border-0 sm:px-12 sm:py-10 sm:shadow-none"
              style={{
                background:
                  'radial-gradient(ellipse 85% 70% at 88% 12%, #1A4621 0%, #0E2B14 48%, #092710 100%)',
              }}
              role="dialog"
              aria-modal="true"
              aria-label={dict.nav.menuTitle}
            >
              {/* Top Bar */}
              <div className="mx-auto flex w-full max-w-5xl items-center justify-between border-b border-white/12 pb-3 sm:border-white/15 sm:pb-4">
                <button
                  type="button"
                  onClick={() => handleRouteNav('/', 'hero')}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white px-3 py-1 sm:gap-2.5 sm:px-4 sm:py-1.5"
                >
                  <img
                    src={bankLogoSrc}
                    alt={dict.nav.bankLogoAlt}
                    width={1057}
                    height={155}
                    className="h-[14px] w-auto object-contain sm:h-[17px]"
                  />
                  <span className="h-3.5 w-px bg-[#CCEBD2] sm:h-4" aria-hidden="true" />
                  <img
                    src="/assets/prime-yes-logo.png"
                    alt={dict.nav.yesLogoAlt}
                    width={1672}
                    height={796}
                    className="h-[18px] w-auto object-contain sm:h-[22px]"
                  />
                </button>

                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label={dict.nav.menuCloseLabel}
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors hover:bg-white/20 sm:h-11 sm:w-11"
                >
                  <X className="h-4 w-4 sm:h-5 sm:w-5" />
                </button>
              </div>

              {/* Chapter Navigation + Distinct Dedicated Pages */}
              <div className="mx-auto my-3 w-full max-w-5xl sm:my-5">
                <div className="mb-1 sm:mb-3">
                  <p className="text-[11px] font-semibold tracking-wide text-[#CCEBD2]/80 sm:text-sm sm:tracking-normal sm:text-[#CCEBD2]">
                    {dict.nav.menuTitle}
                  </p>
                  <p className="mt-1 hidden text-sm text-[#EBF7ED]/85 sm:block">{dict.nav.menuSubtitle}</p>
                </div>

                <nav aria-label={dict.nav.menuTitle}>
                  <ul className="divide-y divide-white/10 sm:divide-white/14">
                    {CHAPTERS.map((ch) => {
                      const isActive = route === '/' && activeChapterId === ch.id;
                      const isRegisterOnPhone = ch.id === 'register';
                      return (
                        <li
                          key={ch.id}
                          className={isRegisterOnPhone ? 'hidden sm:block' : undefined}
                        >
                          <button
                            type="button"
                            onClick={() => handleRouteNav('/', ch.id)}
                            className="group flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 py-2 text-left transition-colors sm:gap-4 sm:py-4"
                          >
                            <div className="flex items-baseline gap-3 sm:gap-7">
                              <span
                                className={`tabular-nums text-xs font-bold sm:text-base ${
                                  isActive
                                    ? 'text-[#34B04A]'
                                    : 'text-[#CCEBD2]/60 group-hover:text-[#34B04A]'
                                }`}
                              >
                                {lang === 'bn' ? ch.numBn : ch.numEn}
                              </span>
                              <div>
                                <span
                                  className={`font-display block text-[17px] font-bold transition-colors sm:text-3xl ${
                                    isActive
                                      ? 'text-white'
                                      : 'text-white/85 group-hover:text-white'
                                  }`}
                                >
                                  {lang === 'bn' ? ch.labelBn : ch.labelEn}
                                </span>
                                <span className="mt-0.5 hidden text-xs text-[#CCEBD2] sm:block sm:text-sm">
                                  {lang === 'bn' ? ch.subtitleBn : ch.subtitleEn}
                                </span>
                              </div>
                            </div>

                            {/* Subtle active marker on phone; editorial arrow circle on tablet/desktop */}
                            <span
                              aria-hidden="true"
                              className={`h-1.5 w-1.5 shrink-0 rounded-full sm:hidden ${
                                isActive ? 'bg-[#34B04A]' : 'bg-transparent'
                              }`}
                            />
                            <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/20 text-[#EBF7ED] transition-colors duration-150 group-hover:border-[#34B04A] group-hover:bg-[#34B04A] group-hover:text-[#231F20] sm:flex">
                              <ArrowUpRight className="h-4 w-4" />
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </nav>

                {/* Dedicated Pages: Distinct Pill Cluster on Phone | 3-Card Grid on sm+ */}
                <div className="mt-3 pt-1 sm:mt-6 sm:border-t sm:border-white/15 sm:pt-5">
                  <p className="text-[11px] font-semibold tracking-wide text-[#CCEBD2]/80 sm:text-sm sm:tracking-normal sm:text-[#CCEBD2]">
                    {dict.nav.subpagesHeading}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2 sm:mt-3 sm:grid sm:grid-cols-3 sm:gap-3">
                    {dict.nav.subpageLinks.map((page) => {
                      const isCurrent = route === page.route;
                      return (
                        <button
                          key={page.route}
                          type="button"
                          onClick={() => handleRouteNav(page.route)}
                          aria-current={isCurrent ? 'page' : undefined}
                          className={`group inline-flex min-h-9 cursor-pointer items-center justify-between gap-2 rounded-full border px-3.5 py-1.5 text-left transition-colors sm:flex sm:min-h-0 sm:rounded-2xl sm:p-4 ${
                            isCurrent
                              ? 'border-[#34B04A] bg-[#1A4621] text-white'
                              : 'border-white/18 bg-white/[0.06] text-white hover:border-[#34B04A]/70 hover:bg-[#1A4621]/75'
                          }`}
                        >
                          <div className="min-w-0">
                            <span className="font-display block text-[13px] font-bold whitespace-nowrap text-white sm:text-base sm:whitespace-normal">
                              {page.label}
                            </span>
                            <span className="mt-0.5 hidden text-xs text-[#CCEBD2] sm:block">
                              {page.summary}
                            </span>
                          </div>
                          <ArrowUpRight className="hidden h-4 w-4 shrink-0 text-[#34B04A] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:block" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Bottom CTA & Quiet Helpline Strip */}
              <div className="mx-auto w-full max-w-5xl space-y-2.5 border-t border-white/12 pt-3 sm:space-y-4 sm:border-white/15 sm:pt-4">
                <div className="flex items-center justify-between gap-2.5 sm:flex-wrap sm:gap-3">
                  <button
                    type="button"
                    onClick={() => handleRouteNav('/', 'register')}
                    className="inline-flex min-h-11 min-w-fit flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#34B04A] px-5 py-2 text-sm font-bold text-[#231F20] transition-colors hover:bg-[#2C9E40] sm:flex-none sm:gap-2 sm:px-6 sm:py-2.5"
                  >
                    <span>{dict.nav.cta}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  <div
                    className="hidden shrink-0 items-center rounded-full border border-white/20 bg-white/10 p-1 sm:inline-flex"
                    role="group"
                    aria-label={dict.nav.langToggleAria}
                  >
                    {(['bn', 'en'] as const).map((code) => {
                      const active = lang === code;
                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => setLang(code)}
                          aria-pressed={active}
                          className={`min-h-9 min-w-fit cursor-pointer rounded-full px-3.5 text-xs font-semibold transition-colors ${
                            active
                              ? 'bg-white text-[#1A4621]'
                              : 'text-[#EBF7ED] hover:text-white'
                          }`}
                        >
                          {code === 'bn' ? 'বাংলা' : 'EN'}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-x-2.5 gap-y-1 text-[11px] text-[#CCEBD2]/85 sm:gap-3 sm:text-xs sm:text-[#CCEBD2]">
                  <span className="hidden sm:inline">{dict.trustStrip.bankName}</span>
                  <div className="flex w-full flex-wrap items-center justify-center gap-2 sm:w-auto sm:justify-end sm:gap-3">
                    <a
                      href={`tel:${APP_CONFIG.helpline}`}
                      className="font-semibold text-white hover:text-[#34B04A]"
                    >
                      {dict.trustStrip.helplineLabel} {APP_CONFIG.helpline}
                    </a>
                    <span aria-hidden="true">·</span>
                    <a
                      href={`tel:${APP_CONFIG.signLanguageTel}`}
                      className="font-semibold text-[#EBF7ED] hover:text-[#34B04A]"
                    >
                      {dict.trustStrip.signLanguageLabel} {APP_CONFIG.signLanguageHelpline}
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
