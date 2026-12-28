import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { PrimeYesMnemonic } from './PrimeYesMnemonic';

export interface HeroMnemonicVideoProps {
  /** Renders crisp static RGBA WebP poster under prefers-reduced-motion */
  reducedMotion?: boolean;
  /** Runs the staggered 3-row -21deg diagonal slash-in before handing off cleanly into live video playback */
  animateIntro?: boolean;
  className?: string;
}

/**
 * Exact vertical seam percentages measured from frame t=1.00s of `prime-yes-mnemonic-alpha.webm` (736x672).
 * Each row sits cleanly in its own horizontal band with zero overlap so all 3 rows can wipe in 1-by-1
 * along the -21deg Prime YES diagonal before an invisible pixel-identical handoff into live playback.
 */
const ENTRY_ROWS = [
  {
    id: 'row-1',
    // Row 1 ("উদ্যোগকে"): Slow -21deg diagonal slash-in from upper-left with soft focus pull
    bandClip: 'inset(0% 0% 64.4% 0%)',
    origin: '50% 20%',
    delay: 0.42,
    duration: 0.96,
    outerInitial: { x: -34, y: -10, scale: 0.93, opacity: 0, filter: 'blur(6px)' },
    outerAnimate: {
      x: 0,
      y: 0,
      scale: 1,
      opacity: 1,
      filter: 'blur(0px)',
    },
    outerTransition: {
      duration: 0.96,
      delay: 0.42,
      ease: [0.16, 1, 0.3, 1] as const,
    },
    wipeInitial: 'polygon(-14% 0%, -14% 0%, -26% 100%, -26% 100%)',
    wipeAnimate: 'polygon(-14% 0%, 114% 0%, 102% 100%, -26% 100%)',
    wipeTransition: {
      duration: 0.92,
      delay: 0.42,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  },
  {
    id: 'row-2',
    // Row 2 ("YES"): Monumental center-out slanted bloom + physical elastic spring pop
    bandClip: 'inset(35.6% 0% 34.2% 0%)',
    origin: '50% 50%',
    delay: 1.08,
    duration: 0.94,
    outerInitial: { x: 0, y: 14, scale: 0.78, opacity: 0, filter: 'blur(8px)' },
    outerAnimate: {
      x: 0,
      y: 0,
      scale: 1,
      opacity: 1,
      filter: 'blur(0px)',
    },
    outerTransition: {
      x: { duration: 0.85, delay: 1.08, ease: [0.16, 1, 0.3, 1] as const },
      y: { type: 'spring' as const, stiffness: 155, damping: 16, mass: 0.95, delay: 1.08 },
      scale: { type: 'spring' as const, stiffness: 165, damping: 15, mass: 0.95, delay: 1.08 },
      opacity: { duration: 0.55, delay: 1.08, ease: [0.16, 1, 0.3, 1] as const },
      filter: { duration: 0.75, delay: 1.08, ease: [0.16, 1, 0.3, 1] as const },
    },
    wipeInitial: 'polygon(48% 0%, 54% 0%, 42% 100%, 36% 100%)',
    wipeAnimate: 'polygon(-14% 0%, 114% 0%, 102% 100%, -26% 100%)',
    wipeTransition: {
      duration: 0.86,
      delay: 1.08,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
  {
    id: 'row-3',
    // Row 3 ("বলুন"): Poised rising baseline curtain + counter-diagonal settle
    bandClip: 'inset(65.8% 0% 0% 0%)',
    origin: '50% 82%',
    delay: 1.72,
    duration: 0.88,
    outerInitial: { x: 16, y: 26, scale: 0.91, opacity: 0, filter: 'blur(5px)' },
    outerAnimate: {
      x: 0,
      y: 0,
      scale: 1,
      opacity: 1,
      filter: 'blur(0px)',
    },
    outerTransition: {
      x: { duration: 0.88, delay: 1.72, ease: [0.16, 1, 0.3, 1] as const },
      y: { type: 'spring' as const, stiffness: 150, damping: 18, mass: 0.95, delay: 1.72 },
      scale: { type: 'spring' as const, stiffness: 165, damping: 18, mass: 0.9, delay: 1.72 },
      opacity: { duration: 0.55, delay: 1.72, ease: [0.16, 1, 0.3, 1] as const },
      filter: { duration: 0.7, delay: 1.72, ease: [0.16, 1, 0.3, 1] as const },
    },
    wipeInitial: 'polygon(-14% 100%, 114% 100%, 102% 100%, -26% 100%)',
    wipeAnimate: 'polygon(-14% 0%, 114% 0%, 102% 100%, -26% 100%)',
    wipeTransition: {
      duration: 0.84,
      delay: 1.72,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
] as const;

const ENTRY_HANDOFF_MS = 2900;
const ENTRY_VIDEO_START_TIME = 1.0;

function browserLikelyNeedsMp4Fallback(): boolean {
  if (typeof document === 'undefined') return false;
  const probe = document.createElement('video');
  const vp9 = probe.canPlayType('video/webm; codecs="vp9"');
  return vp9 === '';
}

/**
 * Lightweight, color-graded Hero `<video>` player for the official client mnemonic
 * (`উদ্যোগকে → প্যাশনকে → ব্যবসাকে → আগামীকে YES বলুন`):
 * - Entry choreography: 3 pixel-exact row slices of t=1.00s wipe in one-by-one along the -21deg diagonal,
 *   then hand off seamlessly into live `<video>` playback from t=1.00s (zero jump, zero blank 00:00 frame)
 * - Primary: VP9 alpha WebM (`prime-yes-mnemonic-alpha.webm`, 345 KB) rendered with pure `mix-blend-normal`
 * - Fallback: BT.709 H.264 MP4 (`prime-yes-mnemonic-opt.mp4`, 244 KB) with `mix-blend-screen` ONLY when active
 * - Reduced motion: True-alpha RGBA WebP poster (`prime-yes-mnemonic-poster.webp`, 48 KB)
 * - Auto-pauses off-screen (`IntersectionObserver`) and on hidden tabs (`visibilitychange`)
 * - Falls back automatically to GPU CSS `<PrimeYesMnemonic />` if video playback fails
 */
export function HeroMnemonicVideo({
  reducedMotion = false,
  animateIntro = true,
  className = '',
}: HeroMnemonicVideoProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const isVisibleRef = useRef<boolean>(true);
  const introReadyForVideoRef = useRef<boolean>(!animateIntro || reducedMotion);
  const hasSeekedEntryRef = useRef<boolean>(false);

  const [hasError, setHasError] = useState(false);
  const [introActive, setIntroActive] = useState<boolean>(() => animateIntro && !reducedMotion);
  const [videoLive, setVideoLive] = useState<boolean>(() => !animateIntro || reducedMotion);
  const [usingMp4Fallback, setUsingMp4Fallback] = useState<boolean>(() =>
    browserLikelyNeedsMp4Fallback(),
  );

  // Orchestrate the 3-row -21deg slash-in -> pixel-identical handoff into live playback at t=1.00s
  useEffect(() => {
    if (reducedMotion || hasError) return;
    const container = containerRef.current;
    const video = videoRef.current;
    if (!container || !video) return;

    const ensureEntryFrameReady = () => {
      if (hasSeekedEntryRef.current || !animateIntro) return;
      if (video.readyState >= 1) {
        hasSeekedEntryRef.current = true;
        try {
          video.currentTime = ENTRY_VIDEO_START_TIME;
        } catch {
          // Ignore seek errors on early metadata states
        }
      }
    };

    const startPlayback = () => {
      if (document.hidden || !isVisibleRef.current || !introReadyForVideoRef.current) {
        video.pause();
        return;
      }
      ensureEntryFrameReady();
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Autoplay may be deferred by power-saving mode; revealed 3-row entry frame stays crisp
        });
      }
    };

    let handoffTimer = 0;
    let cleanupIntroRaf = 0;

    const onVideoPlaying = () => {
      if (!introReadyForVideoRef.current) {
        video.pause();
        return;
      }
      setVideoLive(true);
      window.cancelAnimationFrame(cleanupIntroRaf);
      cleanupIntroRaf = window.requestAnimationFrame(() => {
        setIntroActive(false);
      });
    };

    video.addEventListener('loadedmetadata', ensureEntryFrameReady);
    video.addEventListener('playing', onVideoPlaying);

    if (animateIntro) {
      video.pause();
      ensureEntryFrameReady();
      handoffTimer = window.setTimeout(() => {
        introReadyForVideoRef.current = true;
        startPlayback();
      }, ENTRY_HANDOFF_MS);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisibleRef.current = Boolean(entry?.isIntersecting);
        startPlayback();
      },
      { threshold: 0.05 },
    );

    observer.observe(container);
    document.addEventListener('visibilitychange', startPlayback);
    if (!animateIntro) {
      startPlayback();
    }

    return () => {
      window.clearTimeout(handoffTimer);
      window.cancelAnimationFrame(cleanupIntroRaf);
      video.removeEventListener('loadedmetadata', ensureEntryFrameReady);
      video.removeEventListener('playing', onVideoPlaying);
      observer.disconnect();
      document.removeEventListener('visibilitychange', startPlayback);
      video.pause();
    };
  }, [reducedMotion, hasError, animateIntro]);

  if (hasError) {
    return <PrimeYesMnemonic reducedMotion={reducedMotion} />;
  }

  const syncActiveSourceMode = () => {
    const src = (videoRef.current?.currentSrc ?? '').toLowerCase();
    if (!src) return;
    setUsingMp4Fallback(src.endsWith('.mp4') || src.includes('.mp4?'));
  };

  const sizeClass =
    'block h-auto w-[clamp(225px,56vw,290px)] object-contain lg:w-[clamp(260px,24vw,355px)]';

  if (reducedMotion) {
    return (
      <div
        ref={containerRef}
        lang="bn"
        className={`relative select-none ${className}`}
      >
        <img
          src="/assets/prime-yes-mnemonic-poster.webp"
          alt="আগামীকে YES বলুন"
          width={736}
          height={672}
          decoding="async"
          className={sizeClass}
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      lang="bn"
      className={`relative select-none ${className}`}
    >
      <video
        ref={videoRef}
        autoPlay={!animateIntro}
        loop
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        controlsList="nodownload noplaybackrate"
        poster="/assets/prime-yes-mnemonic-entry.webp"
        width={736}
        height={672}
        aria-label="উদ্যোগকে, প্যাশনকে, ব্যবসাকে, আগামীকে YES বলুন"
        onLoadedMetadata={syncActiveSourceMode}
        onLoadedData={syncActiveSourceMode}
        onPlaying={syncActiveSourceMode}
        onError={() => setHasError(true)}
        className={`${sizeClass} ${
          videoLive ? 'opacity-100' : 'opacity-0'
        } ${usingMp4Fallback ? 'mix-blend-screen' : 'mix-blend-normal'}`}
      >
        <source src="/assets/prime-yes-mnemonic-alpha.webm" type="video/webm" />
        <source
          src="/assets/prime-yes-mnemonic-opt.mp4"
          type="video/mp4"
          onError={() => setHasError(true)}
        />
      </video>

      {/* Creative Multi-Move 3-Row Intro Overlay (Exact t=1.00s Frame -> Seamless Handoff into Live Video) */}
      {introActive && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${
            videoLive ? 'opacity-0' : 'opacity-100'
          }`}
        >
          {ENTRY_ROWS.map((row) => (
            <motion.div
              key={row.id}
              initial={row.outerInitial}
              animate={row.outerAnimate}
              transition={row.outerTransition}
              style={{ transformOrigin: row.origin }}
              className="absolute inset-0 will-change-[transform,opacity,filter]"
            >
              <div
                className="h-full w-full"
                style={{ clipPath: row.bandClip }}
              >
                <motion.div
                  initial={{ clipPath: row.wipeInitial }}
                  animate={{ clipPath: row.wipeAnimate }}
                  transition={row.wipeTransition}
                  className="h-full w-full will-change-[clip-path]"
                >
                  <img
                    src="/assets/prime-yes-mnemonic-entry.webp"
                    alt=""
                    width={736}
                    height={672}
                    decoding="async"
                    fetchPriority="high"
                    className="block h-full w-full object-contain"
                  />
                </motion.div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
