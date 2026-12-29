import { ExternalLink, Phone, Video } from 'lucide-react';
import { useLang } from '../../context/LangContext';
import { useRouter } from '../../context/RouterContext';
import { APP_CONFIG } from '../../data/config';

export function Footer() {
  const { lang, dict, openDrawer } = useLang();
  const { route, navigate } = useRouter();

  const bankLogoSrc =
    lang === 'bn' ? '/assets/prime-bank-bn.png' : '/assets/prime-bank-en.png';

  return (
    <footer className="relative z-10 -mt-[4px] bg-[#1A4621] pt-[4px]">
      {/* Slim Top Utility Bar (#1A4621) */}
      <div className="bg-[#1A4621] py-2.5 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 text-xs sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
            <span className="font-display font-bold text-white">
              {dict.trustStrip.bankName}
            </span>

            <a
              href={`tel:${APP_CONFIG.helpline}`}
              className="inline-flex items-center gap-1.5 font-semibold text-[#EBF7ED] transition-colors hover:text-[#34B04A]"
            >
              <Phone className="h-3.5 w-3.5 text-[#34B04A]" aria-hidden="true" />
              <span>{dict.trustStrip.helplineLabel}</span>
              <span className="font-bold tabular-nums text-white">
                {dict.trustStrip.helplineNumber}
              </span>
            </a>

            <a
              href={`tel:${APP_CONFIG.signLanguageTel}`}
              className="inline-flex flex-wrap items-center gap-1.5 font-semibold text-[#EBF7ED] transition-colors hover:text-[#34B04A]"
            >
              <Video className="h-3.5 w-3.5 text-[#34B04A]" aria-hidden="true" />
              <span>{dict.trustStrip.signLanguageLabel}</span>
              <span className="font-bold tabular-nums text-white">
                {dict.trustStrip.signLanguageNumber}
              </span>
              <span className="text-[11px] text-[#CCEBD2]">{dict.trustStrip.signLanguageHours}</span>
            </a>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <button
              type="button"
              onClick={() => openDrawer('legal-charges')}
              className="cursor-pointer font-semibold text-[#CCEBD2] underline underline-offset-4 transition-colors hover:text-[#34B04A]"
            >
              {dict.trustStrip.chargesLink}
            </button>
            <button
              type="button"
              onClick={() => openDrawer('legal-terms')}
              className="cursor-pointer font-semibold text-[#CCEBD2] underline underline-offset-4 transition-colors hover:text-[#34B04A]"
            >
              {dict.trustStrip.termsLink}
            </button>
          </div>
        </div>
      </div>

      {/* Main Footer (#231F20): Logo Left · Nav + Copyright/URL Center · Disclaimer Right */}
      <div className="bg-[#231F20] py-5 text-[#EBF7ED] sm:py-6">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-5 px-4 sm:px-6 lg:grid-cols-[1fr_auto_1fr] lg:gap-6 lg:px-8">
          <div className="flex justify-center lg:justify-start">
            <button
              type="button"
              onClick={() => navigate('/', { hash: 'hero' })}
              aria-label={`${dict.footer.bankLogoAlt} — ${dict.footer.yesLogoAlt} (${dict.nav.homeLabel})`}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-white px-3 py-1.5 transition-opacity duration-200 hover:opacity-85 active:scale-[0.98]"
            >
              <img
                src={bankLogoSrc}
                alt={dict.footer.bankLogoAlt}
                width={1057}
                height={155}
                className="h-3.5 w-auto object-contain"
              />
              <span className="h-3.5 w-px bg-[#CCEBD2]" aria-hidden="true" />
              <img
                src="/assets/prime-yes-logo.png"
                alt={dict.footer.yesLogoAlt}
                width={1672}
                height={796}
                className="h-[17px] w-auto object-contain"
              />
            </button>
          </div>

          <div className="flex flex-col items-center gap-1.5 text-center">
            <nav
              aria-label={lang === 'bn' ? 'ফুটার নেভিগেশন' : 'Footer navigation'}
              className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[13px]"
            >
              <button
                type="button"
                onClick={() => navigate('/', { hash: 'hero' })}
                className={`cursor-pointer font-semibold transition-colors ${
                  route === '/' ? 'text-[#34B04A]' : 'text-[#EBF7ED] hover:text-[#34B04A]'
                }`}
              >
                {dict.nav.homeLabel}
              </button>
              {dict.nav.subpageLinks.map((item) => (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => navigate(item.route)}
                  aria-current={route === item.route ? 'page' : undefined}
                  className={`cursor-pointer font-semibold transition-colors ${
                    route === item.route ? 'text-[#34B04A]' : 'text-[#EBF7ED] hover:text-[#34B04A]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <div className="flex flex-wrap items-center justify-center gap-x-2 text-xs text-white/90">
              <span className="font-semibold">{dict.footer.coBrandLine}</span>
              <a
                href={APP_CONFIG.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#34B04A] underline underline-offset-4 transition-colors hover:text-[#CCEBD2]"
              >
                <span>{dict.footer.websiteLabel}</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          </div>

          <p className="max-w-xs justify-self-center text-center text-[11px] leading-snug text-[#CCEBD2]/75 lg:justify-self-end lg:text-right">
            {dict.footer.disclaimer}
          </p>
        </div>
      </div>
    </footer>
  );
}
