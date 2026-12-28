import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  getInitialLanguage,
  persistLanguage,
  type Language,
} from '../data/config';
import { bn } from '../data/i18n/bn';
import { en } from '../data/i18n/en';
import type { Dictionary } from '../data/i18n/types';
import { refreshScrollTriggers, scrollToYImmediate } from '../utils/scrollEngine';

export type DrawerId = 'nfs' | 'account-details' | 'legal-charges' | 'legal-terms' | null;

interface LangContextValue {
  lang: Language;
  setLang: (next: Language) => void;
  toggleLang: () => void;
  dict: Dictionary;
  activeDrawer: DrawerId;
  openDrawer: (id: Exclude<DrawerId, null>) => void;
  closeDrawer: () => void;
}

const LangContext = createContext<LangContextValue | null>(null);

function captureVisibleSectionAnchor(): { el: HTMLElement; top: number; pinned: boolean } | null {
  if (typeof window === 'undefined') return null;
  const mainEl = document.getElementById('main-content');
  if (!mainEl) return null;
  const sections = Array.from(mainEl.querySelectorAll<HTMLElement>('section'));
  const probeY = window.innerHeight * 0.28;
  for (const sec of sections) {
    const rect = sec.getBoundingClientRect();
    if (rect.top <= probeY && rect.bottom > probeY) {
      return {
        el: sec,
        top: rect.top,
        pinned: sec.id === 'hero' || sec.id === 'what',
      };
    }
  }
  return null;
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(getInitialLanguage);
  const [activeDrawer, setActiveDrawer] = useState<DrawerId>(null);
  const scrollAnchorRef = useRef<{ el: HTMLElement; top: number; pinned: boolean } | null>(null);

  const dict = useMemo<Dictionary>(() => (lang === 'bn' ? bn : en), [lang]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = dict.meta.title;
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute('content', dict.meta.description);
    }
    persistLanguage(lang);
  }, [lang, dict.meta.description, dict.meta.title]);

  // Synchronously preserve the user's exact visible section offset across BN <-> EN font reflow
  useLayoutEffect(() => {
    const anchor = scrollAnchorRef.current;
    if (!anchor) return;
    scrollAnchorRef.current = null;

    if (anchor.el.isConnected && !anchor.pinned) {
      const delta = anchor.el.getBoundingClientRect().top - anchor.top;
      if (Math.abs(delta) > 1) {
        scrollToYImmediate(window.scrollY + delta);
      }
    }

    // Defer ScrollTrigger recalculation cleanly out of interactive menu paint
    const rafId = window.requestAnimationFrame(() => {
      if (document.body.dataset.drawerOpen !== 'true') {
        refreshScrollTriggers();
      }
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [lang]);

  const setLang = useCallback((next: Language) => {
    setLangState((prev) => {
      if (prev === next) return prev;
      scrollAnchorRef.current = captureVisibleSectionAnchor();
      return next;
    });
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      scrollAnchorRef.current = captureVisibleSectionAnchor();
      return prev === 'bn' ? 'en' : 'bn';
    });
  }, []);

  const openDrawer = useCallback((id: Exclude<DrawerId, null>) => {
    setActiveDrawer(id);
  }, []);

  const closeDrawer = useCallback(() => {
    setActiveDrawer(null);
  }, []);

  const value = useMemo<LangContextValue>(
    () => ({
      lang,
      setLang,
      toggleLang,
      dict,
      activeDrawer,
      openDrawer,
      closeDrawer,
    }),
    [lang, setLang, toggleLang, dict, activeDrawer, openDrawer, closeDrawer],
  );

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useLang(): LangContextValue {
  const ctx = useContext(LangContext);
  if (!ctx) {
    throw new Error('useLang must be used inside a LangProvider');
  }
  return ctx;
}
