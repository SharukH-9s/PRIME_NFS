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
import type { BusinessStageValue } from '../data/config';
import {
  refreshScrollTriggers,
  scrollToTopImmediate,
  scrollToTarget,
} from '../utils/scrollEngine';

export type RoutePath = '/' | '/nfs' | '/about' | '/contact';

export interface NavigateOptions {
  hash?: string;
  preselectStage?: BusinessStageValue;
}

interface RouterContextValue {
  route: RoutePath;
  isJumpingHash: boolean;
  navigate: (to: RoutePath, options?: NavigateOptions) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

export function normalizeRoute(pathname: string): RoutePath {
  const cleaned = pathname.replace(/\/+$/, '') || '/';
  if (cleaned === '/nfs' || cleaned === '/about' || cleaned === '/contact') {
    return cleaned;
  }
  return '/';
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<RoutePath>(() =>
    typeof window === 'undefined' ? '/' : normalizeRoute(window.location.pathname),
  );

  const pendingHashRef = useRef<string | null>(null);
  const pendingStageRef = useRef<BusinessStageValue | null>(null);

  useEffect(() => {
    const onPopState = () => {
      const nextRoute = normalizeRoute(window.location.pathname);
      const nextHash = window.location.hash.replace(/^#/, '') || null;
      pendingHashRef.current = nextHash;
      setRoute(nextRoute);
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Synchronously position on the target hash BEFORE first paint (zero black-screen flash, zero hero fly-through)
  useLayoutEffect(() => {
    const hash = pendingHashRef.current;
    const stage = pendingStageRef.current;
    pendingHashRef.current = null;
    pendingStageRef.current = null;

    if (stage) {
      window.setTimeout(() => {
        window.dispatchEvent(
          new CustomEvent('prime-yes:select-reg-stage', {
            detail: { stage },
          }),
        );
      }, 30);
    }

    if (hash) {
      const offset = hash === 'hero' ? 0 : -88;
      // Jump synchronously before paint so the browser lands directly on the target section on frame 1
      scrollToTarget(hash, offset, { immediate: true });

      // One lightweight post-mount settle pass in case GSAP pin spacers shift height
      const rafId = window.requestAnimationFrame(() => {
        const el = document.getElementById(hash);
        if (!el) return;
        const delta = Math.abs(el.getBoundingClientRect().top + offset);
        if (delta > 4) {
          scrollToTarget(hash, offset, { immediate: true });
        }
      });

      return () => {
        window.cancelAnimationFrame(rafId);
      };
    }

    scrollToTopImmediate();
    const rafId = window.requestAnimationFrame(() => {
      refreshScrollTriggers();
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [route]);

  const navigate = useCallback(
    (to: RoutePath, options?: NavigateOptions) => {
      const hash = options?.hash?.replace(/^#/, '') || undefined;
      const preselectStage = options?.preselectStage;

      if (typeof window !== 'undefined') {
        const search = window.location.search;
        const hashSuffix = hash ? `#${hash}` : '';
        const nextUrl = `${to}${search}${hashSuffix}`;
        const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
        if (nextUrl !== currentUrl) {
          window.history.pushState({}, '', nextUrl);
        }
      }

      if (to === route) {
        if (preselectStage) {
          window.dispatchEvent(
            new CustomEvent('prime-yes:select-reg-stage', {
              detail: { stage: preselectStage },
            }),
          );
        }
        if (hash) {
          scrollToTarget(hash, hash === 'hero' ? 0 : -88);
        } else {
          scrollToTopImmediate();
        }
        return;
      }

      pendingHashRef.current = hash ?? null;
      pendingStageRef.current = preselectStage ?? null;
      setRoute(to);
    },
    [route],
  );

  const value = useMemo<RouterContextValue>(
    () => ({ route, isJumpingHash: false, navigate }),
    [route, navigate],
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useRouter must be used inside a RouterProvider');
  }
  return ctx;
}
