import type { BusinessStageValue } from '../config';
import type { RoutePath } from '../../context/RouterContext';

export interface NavAnchor {
  id: string;
  label: string;
}

export interface PrimaryNavLink {
  id: string;
  label: string;
  route: RoutePath;
  hash?: string;
}

export interface HeroStageTeaser {
  stageIndex: 0 | 1 | 2;
  stepNum: string;
  title: string;
  subtitle: string;
}

export interface StoryStageItem {
  index: 0 | 1 | 2;
  stepNum: string;
  badge: string;
  title: string;
  description: string;
  reticleLabel: string;
  actionLabel?: string;
}

export interface BenefitCardItem {
  id: string;
  title: string;
  description: string;
}

export interface EstimatorCopy {
  badge: string;
  title: string;
  subtitle: string;
  balanceLabel: string;
  sliderAriaLabel: string;
  minBalanceLabel: string;
  maxBalanceLabel: string;
  presets: number[];
  thresholdAmount: number;
  thresholdPromptPrefix: string;
  thresholdPromptSuffix: string;
  thresholdMetNote: string;
  monthlyLabel: string;
  annualLabel: string;
  chartTitle: string;
  thresholdLineLabel: string;
  monthLabels: string[];
  quickFacts: string[];
  disclaimer: string;
}

export interface EligibilityPathOption {
  id: 'has-license' | 'no-license';
  stageValue: BusinessStageValue;
  tabLabel: string;
  title: string;
  checklist: string[];
  ctaLabel: string;
  secondaryNfsLabel?: string;
}

export interface EligibilityColumn {
  label: string;
  value: string;
}

export interface RegistrationStep {
  num: string;
  title: string;
  description: string;
}

export interface NfsPillar {
  num: string;
  title: string;
  items: string[];
  benefit: string;
}

export interface NfsGuarantee {
  title: string;
  description: string;
}

export interface NfsDirectoryRow {
  id: string;
  category: 'licensing' | 'financials' | 'bookkeeping';
  categoryLabel: string;
  service: string;
  scope: string;
  turnaround: string;
}

export interface SpecialAccountFeature {
  title: string;
  description: string;
}

export interface LegalDrawerCopy {
  eyebrow: string;
  title: string;
  body: string[];
  helplineNote: string;
  closeCta: string;
}

export interface StatStripItem {
  value: string;
  label: string;
  note: string;
}

export interface ContactRouteRow {
  id: string;
  intent: string;
  description: string;
  actionLabel: string;
  actionType: 'register' | 'nfs' | 'tel-helpline' | 'tel-sign';
}

export interface Dictionary {
  meta: {
    title: string;
    description: string;
  };
  previewNotice: {
    label: string;
    dismissLabel: string;
  };
  nav: {
    bankLogoAlt: string;
    yesLogoAlt: string;
    homeLabel: string;
    links: NavAnchor[];
    primaryLinks: PrimaryNavLink[];
    subpageLinks: { route: RoutePath; label: string; summary: string }[];
    cta: string;
    langToggleAria: string;
    menuOpenLabel: string;
    menuCloseLabel: string;
    menuTitle: string;
    menuSubtitle: string;
    subpagesHeading: string;
    quickLinksTitle: string;
    nfsDrawerLink: string;
    accountDrawerLink: string;
  };
  hero: {
    mnemonicPrefixWords: string[];
    mnemonicStaticWord: string;
    mnemonicAction: string;
    scrollCue: string;
    kvTaglineTop: string;
    kvTaglineBottom: string;
    dockedTop: string;
    dockedMid: string;
    dockedBottom: string;
    h1: string;
    valueProp: string;
    primaryCta: string;
    secondaryCta: string;
    kvAlt: string;
    kvPatchAlt: string;
    stageTeasers: HeroStageTeaser[];
  };
  coBrandBridge: {
    promiseLine: string;
    stageClarifier: string;
  };
  what: {
    eyebrow: string;
    headingLine1: string;
    headingLine2: string;
    introBand: string;
    chapterBarLabel: string;
    resolutionHeading: string;
    resolutionMilestones: string[];
    stages: StoryStageItem[];
  };
  benefits: {
    eyebrow: string;
    headingLine1: string;
    headingLine2: string;
    summaryLine: string;
    cards: BenefitCardItem[];
    footnote: string;
    fullAccountCta: string;
    estimator: EstimatorCopy;
  };
  eligibility: {
    eyebrow: string;
    heading: string;
    columns: EligibilityColumn[];
    readinessTitle: string;
    paths: EligibilityPathOption[];
    nfsHelperText: string;
    nfsHelperCta: string;
  };
  yesAssembly: {
    headingLine1: string;
    headingLine2: string;
    subtitle: string;
    stageAriaLabel: string;
  };
  register: {
    eyebrow: string;
    headingLine1: string;
    headingLine2: string;
    stepsTitle: string;
    steps: RegistrationStep[];
    formTitle: string;
    fields: {
      nameLabel: string;
      namePlaceholder: string;
      phoneLabel: string;
      phonePlaceholder: string;
      stageLabel: string;
      stagePlaceholder: string;
      stageOptions: { value: BusinessStageValue; label: string }[];
      districtLabel: string;
      districtPlaceholder: string;
      consentLabel: string;
    };
    submitCta: string;
    resetFormLabel: string;
    progressLabel: string;
    errors: {
      nameRequired: string;
      phoneRequired: string;
      phoneInvalid: string;
      stageRequired: string;
      consentRequired: string;
    };
    confirmation: {
      badge: string;
      title: string;
      previewNotice: string;
      summaryStageLabel: string;
      summaryDistrictLabel: string;
      nextStepTitle: string;
      nextStepsByStage: Record<BusinessStageValue, string>;
      resetCta: string;
    };
  };
  stories: {
    heading: string;
    subtitle: string;
    placeholderImageLabel: string;
    placeholderSlotPrefix: string;
    placeholderName: string;
    placeholderQuote: string;
    cardCount: number;
    inviteHeading: string;
    inviteSubtitle: string;
    inviteCta: string;
  };
  trustStrip: {
    bankName: string;
    helplineLabel: string;
    helplineNumber: string;
    signLanguageLabel: string;
    signLanguageNumber: string;
    signLanguageHours: string;
    chargesLink: string;
    termsLink: string;
  };
  footer: {
    bankLogoAlt: string;
    yesLogoAlt: string;
    coBrandLine: string;
    websiteLabel: string;
    disclaimer: string;
    bookendAriaLabel: string;
    scrollToTopLabel: string;
  };
  pages: {
    nfs: {
      metaTitle: string;
      h1Line1: string;
      h1Line2: string;
      subtitle: string;
      heroPrimaryCta: string;
      heroSecondaryCta: string;
      featuredHeading: string;
      featuredMetric: string;
      featuredMetricCaption: string;
      featuredBody: string;
      featuredKpis: { label: string; value: string }[];
      directoryHeadingLine1: string;
      directoryHeadingLine2: string;
      directorySubtitle: string;
      filterAllLabel: string;
      filterCategories: { id: 'all' | 'licensing' | 'financials' | 'bookkeeping'; label: string }[];
      tableHeaders: { service: string; scope: string; turnaround: string; pillar: string };
      rows: NfsDirectoryRow[];
      countSuffix: string;
      partnersHeadingLine1: string;
      partnersHeadingLine2: string;
      partnersNote: string;
      partnerNames: string[];
      preFooterLine1: string;
      preFooterLine2: string;
      preFooterCta: string;
    };
    about: {
      metaTitle: string;
      h1Line1: string;
      h1Line2: string;
      subtitle: string;
      heroPhotoNote: string;
      manifestoLine1: string;
      manifestoLine2: string;
      manifestoBody1: string;
      manifestoBody2: string;
      stats: StatStripItem[];
      accountSectionLine1: string;
      accountSectionLine2: string;
      accountSectionIntro: string;
      trustDuoLine1: string;
      trustDuoLine2: string;
      trustDuo: { role: string; name: string; description: string }[];
      preFooterLine1: string;
      preFooterLine2: string;
      preFooterCta: string;
    };
    contact: {
      metaTitle: string;
      h1Line1: string;
      h1Line2: string;
      subtitle: string;
      helplineCaption: string;
      signLanguageCaption: string;
      websiteCaption: string;
      directoryLine1: string;
      directoryLine2: string;
      routes: ContactRouteRow[];
      legalSectionLine1: string;
      legalSectionLine2: string;
      preFooterLine1: string;
      preFooterLine2: string;
      preFooterCta: string;
    };
  };
  drawers: {
    closeLabel: string;
    nfs: {
      eyebrow: string;
      title: string;
      intro: string;
      pillars: NfsPillar[];
      guaranteesTitle: string;
      guarantees: NfsGuarantee[];
      ctaLabel: string;
    };
    fullAccount: {
      eyebrow: string;
      title: string;
      subtitle: string;
      generalTitle: string;
      generalFeatures: string[];
      specialTitle: string;
      specialFeatures: SpecialAccountFeature[];
      footnote: string;
      ctaLabel: string;
    };
    legalCharges: LegalDrawerCopy;
    legalTerms: LegalDrawerCopy;
  };
}
