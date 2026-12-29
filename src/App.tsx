import { useEffect, useRef, useState } from 'react';
import { LangProvider, useLang } from './context/LangContext';
import { RouterProvider, useRouter } from './context/RouterContext';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { PreviewGate, isPreviewUnlocked } from './components/layout/PreviewGate';
import { HeroSection } from './components/sections/HeroSection';
import { StoryJourneySection } from './components/sections/StoryJourneySection';
import { BenefitsAndProofSection } from './components/sections/BenefitsAndProofSection';
import { EligibilitySection } from './components/sections/EligibilitySection';
import { YesAssemblyBridgeSection } from './components/sections/YesAssemblyBridgeSection';
import { RegistrationSection } from './components/sections/RegistrationSection';
import { InfoDrawers } from './components/modals/InfoDrawers';
import { NfsPage } from './pages/NfsPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { initSmoothScroll, refreshScrollTriggers } from './utils/scrollEngine';
import { usePageRubberBand } from './utils/useRubberBand';

function MicrositeShell() {
  const { dict } = useLang();
  const { route, isJumpingHash } = useRouter();
  const rubberBandRef = useRef<HTMLDivElement>(null);

  usePageRubberBand(rubberBandRef);

  useEffect(() => {
    const destroyScroll = initSmoothScroll();
    document.fonts?.ready.then(refreshScrollTriggers);
    const settleTimer = window.setTimeout(refreshScrollTriggers, 180);
    return () => {
      window.clearTimeout(settleTimer);
      destroyScroll();
    };
  }, []);

  useEffect(() => {
    document.fonts?.ready.then(refreshScrollTriggers);
  }, [route]);

  useEffect(() => {
    if (route === '/nfs') {
      document.title = dict.pages.nfs.metaTitle;
    } else if (route === '/about') {
      document.title = dict.pages.about.metaTitle;
    } else if (route === '/contact') {
      document.title = dict.pages.contact.metaTitle;
    } else {
      document.title = dict.meta.title;
    }
  }, [route, dict]);

  return (
    <div
      className="min-h-screen text-[#231F20]"
      style={{
        background:
          'linear-gradient(180deg, #092710 0%, #092710 50%, #231F20 50%, #231F20 100%)',
      }}
    >
      <Header />
      <div
        ref={rubberBandRef}
        className={
          isJumpingHash
            ? 'opacity-0'
            : 'opacity-100 transition-opacity duration-200 ease-out'
        }
      >
        <main id="main-content" className="bg-[#1A4621]">
          {route === '/' && (
            <>
              <HeroSection />
              <StoryJourneySection />
              <BenefitsAndProofSection />
              <EligibilitySection />
              <YesAssemblyBridgeSection />
              <RegistrationSection />
            </>
          )}
          {route === '/nfs' && <NfsPage />}
          {route === '/about' && <AboutPage />}
          {route === '/contact' && <ContactPage />}
        </main>
        <Footer />
      </div>
      <InfoDrawers />
    </div>
  );
}

export default function App() {
  const [unlocked, setUnlocked] = useState<boolean>(() => isPreviewUnlocked());

  return (
    <LangProvider>
      {unlocked ? (
        <RouterProvider>
          <MicrositeShell />
        </RouterProvider>
      ) : (
        <PreviewGate onUnlock={() => setUnlocked(true)} />
      )}
    </LangProvider>
  );
}
