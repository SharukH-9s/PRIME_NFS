import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

export interface ChapterDef {
  index: number;
  numEn: string;
  numBn: string;
  id: string;
  labelEn: string;
  labelBn: string;
  subtitleEn: string;
  subtitleBn: string;
}

export const CHAPTERS: ChapterDef[] = [
  {
    index: 0,
    numEn: '01',
    numBn: '০১',
    id: 'what',
    labelEn: 'What is Prime YES?',
    labelBn: 'Prime YES কী?',
    subtitleEn: 'Get Ready, Bank, and Grow in three stages',
    subtitleBn: 'কাগজপত্রের প্রস্তুতি, ব্যাংকিং ও ব্যবসা বাড়ানোর সহজ পথ',
  },
  {
    index: 1,
    numEn: '02',
    numBn: '০২',
    id: 'benefits',
    labelEn: 'Benefits & 3% Estimator',
    labelBn: 'সুবিধা ও হিসাব',
    subtitleEn: 'Seven core privileges & daily balance return',
    subtitleBn: 'মূল ৭টি সুবিধা ও ৩% বার্ষিক সুদের হিসাব',
  },
  {
    index: 2,
    numEn: '03',
    numBn: '০৩',
    id: 'eligibility',
    labelEn: 'Eligibility',
    labelBn: 'যোগ্যতা',
    subtitleEn: 'Who can open a Prime YES account',
    subtitleBn: 'কারা এবং কী কী কাগজপত্রে আবেদন করতে পারবেন',
  },
  {
    index: 3,
    numEn: '04',
    numBn: '০৪',
    id: 'register',
    labelEn: 'Register',
    labelBn: 'রেজিস্ট্রেশন',
    subtitleEn: 'Submit details in three simple steps',
    subtitleBn: 'মাত্র ৩ ধাপে রেজিস্ট্রেশন শুরু করুন',
  },
];

let lenisInstance: Lenis | null = null;
let tickerCallback: ((time: number) => void) | null = null;

export function initSmoothScroll(): () => void {
  if (typeof window === 'undefined') return () => {};

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    return () => {};
  }

  const lenis = new Lenis({
    duration: 0.85,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 0.78,
    touchMultiplier: 1.05,
  });

  lenisInstance = lenis;
  lenis.on('scroll', ScrollTrigger.update);

  tickerCallback = (time: number) => {
    lenis.raf(time * 1000);
  };
  gsap.ticker.add(tickerCallback);
  gsap.ticker.lagSmoothing(0);

  return () => {
    if (tickerCallback) {
      gsap.ticker.remove(tickerCallback);
      tickerCallback = null;
    }
    lenis.destroy();
    if (lenisInstance === lenis) {
      lenisInstance = null;
    }
  };
}

export function scrollToTarget(
  target: string | HTMLElement,
  offset = -84,
  options?: { immediate?: boolean },
): void {
  if (typeof window === 'undefined') return;
  const el =
    typeof target === 'string'
      ? document.getElementById(target.replace(/^#/, ''))
      : target;

  if (!el) return;

  // Ensure GSAP pin-spacers and Lenis scroll limit reflect live document height before jumping
  ScrollTrigger.refresh();
  const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY + offset);
  const distance = Math.abs(top - window.scrollY);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Avoid dragging smoothly across long pinned-chapter distances (> 1.6 viewports)
  const shouldSnap = Boolean(options?.immediate) || reduced || distance > window.innerHeight * 1.6;

  if (lenisInstance) {
    lenisInstance.resize();
    lenisInstance.scrollTo(top, shouldSnap ? { immediate: true, force: true } : { duration: 0.65, force: true });
  } else {
    window.scrollTo({
      top,
      behavior: shouldSnap ? 'auto' : 'smooth',
    });
  }
}

export function scrollToTopImmediate(): void {
  if (typeof window === 'undefined') return;
  if (lenisInstance) {
    lenisInstance.resize();
    lenisInstance.scrollTo(0, { immediate: true, force: true });
  } else {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
}

export function scrollToY(
  y: number,
  options?: { immediate?: boolean; duration?: number },
): void {
  if (typeof window === 'undefined') return;
  const clamped = Math.max(0, y);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shouldSnap = Boolean(options?.immediate) || reduced;

  if (lenisInstance) {
    lenisInstance.resize();
    lenisInstance.scrollTo(
      clamped,
      shouldSnap
        ? { immediate: true, force: true }
        : { duration: options?.duration ?? 0.65, force: true },
    );
  } else {
    window.scrollTo({
      top: clamped,
      behavior: shouldSnap ? 'auto' : 'smooth',
    });
  }
}

export function scrollToYImmediate(y: number): void {
  scrollToY(y, { immediate: true });
}

export function refreshScrollTriggers(): void {
  if (typeof window === 'undefined') return;
  window.requestAnimationFrame(() => {
    ScrollTrigger.refresh();
    lenisInstance?.resize();
  });
}

export function pauseSmoothScroll(): void {
  lenisInstance?.stop();
}

export function resumeSmoothScroll(): void {
  lenisInstance?.start();
}
