import {
  createContext,
  useCallback,
  useContext,
  useEffect,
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
  const [isJumpingHash, setIsJumpingHash] = useState(false);

  const pendingHashRef = useRef<string | null>(null);
  const pendingStageRef = useRef<BusinessStageValue | null>(null);

  useEffect(() => {
    const onPopState = () => {
      const nextRoute = normalizeRoute(window.location.pathname);
      const nextHash = window.location.hash.replace(/^#/, '') || null;
      pendingHashRef.current = nextHash;
      if (nextHash) {
        setIsJumpingHash(true);
      }
      setRoute(nextRoute);
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // After a route renders, immediately position on the target hash (no fly-through over pinned chapters)
  useEffect(() => {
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
      }, 60);
    }

    if (hash) {
      let raf2 = 0;
      let timerId = 0;
      // Reset to top first so GSAP pins initialize cleanly from y=0 without stale subpage scrollY
      scrollToTopImmediate();

      const raf1 = window.requestAnimationFrame(() => {
        scrollToTarget(hash, hash === 'hero' ? 0 : -88, { immediate: true });
        raf2 = window.requestAnimationFrame(() => {
          // Verify once after newly mounted GSAP pins settle, then reveal directly on target
          scrollToTarget(hash, hash === 'hero' ? 0 : -88, { immediate: true });
          timerId = window.setTimeout(() => {
            setIsJumpingHash(false);
          }, 24);
        });
      });

      return () => {
        window.cancelAnimationFrame(raf1);
        window.cancelAnimationFrame(raf2);
        window.clearTimeout(timerId);
        setIsJumpingHash(false);
      };
    }

    setIsJumpingHash(false);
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
      if (hash && hash !== 'hero') {
        setIsJumpingHash(true);
      }
      setRoute(to);
    },
    [route],
  );

  const value = useMemo<RouterContextValue>(
    () => ({ route, isJumpingHash, navigate }),
    [route, isJumpingHash, navigate],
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
