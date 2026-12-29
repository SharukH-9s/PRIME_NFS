import type { Dictionary } from './types';

export const en: Dictionary = {
  meta: {
    title: 'Prime YES — From Beginning to Growth | Prime Bank PLC.',
    description:
      'Business banking and non-financial venture support in one place for new entrepreneurs in Bangladesh. From beginning to growth, Prime YES stands beside you.',
  },
  previewNotice: {
    label: 'Preview build: Registration submission and legal document links will connect to live Prime Bank systems at launch.',
    dismissLabel: 'Dismiss notice',
  },
  nav: {
    bankLogoAlt: 'Prime Bank PLC.',
    yesLogoAlt: 'Prime YES',
    homeLabel: 'Home',
    links: [
      { id: 'what', label: 'What is Prime YES?' },
      { id: 'benefits', label: 'Benefits' },
      { id: 'eligibility', label: 'Eligibility' },
    ],
    primaryLinks: [
      { id: 'benefits', label: 'Benefits', route: '/', hash: 'benefits' },
      { id: 'eligibility', label: 'Eligibility', route: '/', hash: 'eligibility' },
      { id: 'nfs', label: 'NFS & Services', route: '/nfs' },
      { id: 'about', label: 'About us', route: '/about' },
      { id: 'contact', label: 'Contact us', route: '/contact' },
    ],
    subpageLinks: [
      { route: '/nfs', label: 'NFS & Services', summary: 'Trade license, tax setup & digital bookkeeping' },
      { route: '/about', label: 'About us', summary: 'Prime YES vision, full features & stories' },
      { route: '/contact', label: 'Contact us', summary: '24/7 helpline 16218 & charges/terms' },
    ],
    cta: 'Apply Now',
    langToggleAria: 'Switch language between Bangla and English',
    menuOpenLabel: 'Open menu',
    menuCloseLabel: 'Close menu',
    menuTitle: 'Journey Chapters',
    menuSubtitle: 'Explore every step of Prime YES from starting out to scaling up.',
    subpagesHeading: 'Dedicated Pages',
    quickLinksTitle: 'Detailed Guides',
    nfsDrawerLink: 'NFS Business Setup Support (Details)',
    accountDrawerLink: 'PRIME YES Business Account Features',
  },
  hero: {
    mnemonicPrefixWords: ['To Your Venture', 'To Your Passion', 'To Your Business'],
    mnemonicStaticWord: 'To Tomorrow',
    mnemonicAction: 'Say YES',
    scrollCue: 'Scroll to explore',
    kvTaglineTop: 'Say',
    kvTaglineBottom: 'To Tomorrow',
    dockedTop: 'SAY',
    dockedMid: 'YES',
    dockedBottom: 'TO TOMORROW',
    h1: 'From Beginning to Growth, Prime YES is With You',
    valueProp:
      'Business banking, optional trade-license guidance, and growth support for new entrepreneurs—all in one place.',
    primaryCta: 'Register Now',
    secondaryCta: 'Explore Benefits ↓',
    kvAlt: 'Prime Bank officer welcoming a new entrepreneur with Prime YES business support',
    kvPatchAlt: 'Prime Bank PLC.',
    stageTeasers: [
      {
        stageIndex: 0,
        stepNum: '01',
        title: 'Get Ready',
        subtitle: 'NFS & trade license guidance',
      },
      {
        stageIndex: 1,
        stepNum: '02',
        title: 'Bank',
        subtitle: 'PRIME YES Business Account',
      },
      {
        stageIndex: 2,
        stepNum: '03',
        title: 'Grow',
        subtitle: 'Network, training & mentorship',
      },
    ],
  },
  coBrandBridge: {
    promiseLine: 'Built for new ventures, open to founders of every age.',
    stageClarifier:
      'Paperwork guidance, a dedicated PRIME YES Business Account, and practical growth support—together in one place.',
  },
  what: {
    eyebrow: 'Overview',
    headingLine1: 'What is Prime YES?',
    headingLine2: 'Built for New Entrepreneurs',
    introBand:
      'Prime YES is Prime Bank’s dedicated platform for new entrepreneurs—combining a full-featured business account with documentation guidance and growth opportunities.',
    chapterBarLabel: 'Three-Stage Prime YES Journey',
    resolutionHeading: 'From first license to scale—in one place',
    resolutionMilestones: [
      '2-working-day NFS Trade License*',
      'PRIME YES Business Account & 3% / year*',
      'Supplier network, training & mentorship',
    ],
    stages: [
      {
        index: 0,
        stepNum: '1',
        badge: '01 · The License',
        title: 'Get Ready',
        description:
          'Access optional Non-Financial Services (NFS) for trade license registration and business paperwork.',
        reticleLabel: 'NFS · Trade License in 2 Working Days',
      },
      {
        index: 1,
        stepNum: '2',
        badge: '02 · The Account',
        title: 'Bank',
        description: 'Run everyday business transactions smoothly with the Prime YES Business Account.',
        reticleLabel: 'PRIME YES Account · QR · 3% Interest',
      },
      {
        index: 2,
        stepNum: '3',
        badge: '03 · The Network',
        title: 'Grow',
        description: 'Scale faster through supplier networks, structured workshops, and mentorship.',
        reticleLabel: 'Supplier Network · Training & Mentorship',
      },
    ],
  },
  benefits: {
    eyebrow: 'Benefits',
    headingLine1: 'Essential Benefits for',
    headingLine2: 'New Entrepreneurs',
    summaryLine:
      '3% annual daily-balance returns, free inter-district transfers, and QR, bKash & Nagad collection in one account.',
    cards: [
      {
        id: 'free-tx',
        title: 'Free Transactions',
        description: 'Zero inter-district transaction charges.*',
      },
      {
        id: 'annual-interest',
        title: '3% Annual Interest',
        description: 'Earned when daily balance is BDT 50,000 or above.*',
      },
      {
        id: 'payment-collection',
        title: 'Easy Payment Collection',
        description: 'Accept payments seamlessly via QR, bKash, Nagad, and cards.',
      },
      {
        id: 'supplier-network',
        title: 'Supplier Network',
        description: 'Connect with verified suppliers as your business scales.',
      },
      {
        id: 'cheque-atm',
        title: 'Cheque & ATM Access',
        description: 'First cheque book free, plus 5 free ATM withdrawals per month.*',
      },
      {
        id: 'lifestyle',
        title: 'Lifestyle Offers',
        description: 'Co-working space privileges and Prime Bank retail banking benefits.*',
      },
      {
        id: 'training',
        title: 'Training & Mentorship',
        description: 'Practical workshops, advisory sessions, and peer networking.',
      },
    ],
    footnote: '*Conditions apply. Interest rates may be revised from time to time.',
    fullAccountCta: 'View Full Banking & Digital Features →',
    estimator: {
      badge: 'Return Estimator · 3% / year',
      title: 'Indicative Return on Your Daily Balance',
      subtitle:
        'With a PRIME YES Business Account, maintaining a daily balance of BDT 50,000 or more earns 3% annual interest, accrued daily and paid monthly.*',
      balanceLabel: 'Estimated Average Daily Balance',
      sliderAriaLabel: 'Adjust estimated daily balance',
      minBalanceLabel: 'BDT 10,000',
      maxBalanceLabel: 'BDT 500,000',
      presets: [30000, 50000, 100000, 250000],
      thresholdAmount: 50000,
      thresholdPromptPrefix:
        'A minimum daily balance of BDT 50,000 is required to earn 3% annual interest (add ',
      thresholdPromptSuffix: ' more).',
      thresholdMetNote: 'Threshold met — eligible for 3% / year daily accrued interest.*',
      monthlyLabel: 'Indicative Monthly Interest',
      annualLabel: 'Indicative Annual Interest',
      chartTitle: 'Projected 12-Month Cumulative Return Curve',
      thresholdLineLabel: 'BDT 50,000 threshold',
      monthLabels: ['M1', 'M3', 'M6', 'M9', 'M12'],
      quickFacts: [
        'Inter-district transfer: Free*',
        'ATM withdrawals: 5 free/month*',
        'Initial deposit: BDT 1,000',
      ],
      disclaimer: '*Conditions apply. Interest rates may be revised from time to time.',
    },
  },
  eligibility: {
    eyebrow: 'Eligibility',
    heading: 'Who Can Apply',
    columns: [
      {
        label: 'Who Qualifies',
        value: 'New entrepreneurs — your venture should be new, with no age limit for founders.',
      },
      {
        label: 'Action',
        value: 'Open your Prime YES Business Account directly.',
      },
      {
        label: 'Requirements',
        value: 'A valid Trade License and BDT 1,000 initial deposit.',
      },
    ],
    readinessTitle: 'Check Your Readiness Path',
    paths: [
      {
        id: 'has-license',
        stageValue: 'has-license',
        tabLabel: 'I have a Trade License',
        title: 'Ready to open your PRIME YES Business Account directly',
        checklist: [
          'New or emerging venture — open to founders of any age',
          'Valid Trade License and National ID (NID)',
          'BDT 1,000 initial deposit',
        ],
        ctaLabel: 'Go to Registration →',
      },
      {
        id: 'no-license',
        stageValue: 'no-license',
        tabLabel: 'Not yet — Start with 2-Day NFS Support',
        title: 'Get your Trade License ready first, then open Prime YES directly',
        checklist: [
          'Trade License registration in 2 working days via optional enlisted NFS partners (0% bank commission)*',
          'Open your Prime YES Business Account directly with BDT 1,000 initial deposit once licensed',
        ],
        ctaLabel: 'Register with NFS Support →',
        secondaryNfsLabel: 'Explore NFS Details →',
      },
    ],
    nfsHelperText: 'Do not have a Trade License yet? Learn about Prime Bank’s optional NFS service.',
    nfsHelperCta: 'Explore Optional NFS Support →',
  },
  yesAssembly: {
    headingLine1: 'Every piece in place,',
    headingLine2: 'one Prime YES.',
    subtitle:
      'Licensing readiness, daily banking, digital collections, and growth support come together into one unified starting point.',
    stageAriaLabel: 'Interactive 3D Prime YES assembly sculpture',
  },
  register: {
    eyebrow: 'Get Started',
    headingLine1: 'How to',
    headingLine2: 'Register',
    stepsTitle: '3 Simple Steps',
    steps: [
      {
        num: '1',
        title: '1 · Share Your Details',
        description: 'Enter your name, mobile number, and current business stage.',
      },
      {
        num: '2',
        title: '2 · Prepare Documents',
        description: 'Organize the checklist tailored to your current stage.',
      },
      {
        num: '3',
        title: '3 · Open Your Account',
        description: 'Submit your documents and start banking with Prime YES.',
      },
    ],
    formTitle: 'Registration',
    fields: {
      nameLabel: 'Your Name',
      namePlaceholder: 'e.g., Tanvir Ahmed',
      phoneLabel: 'Mobile Number',
      phonePlaceholder: '01XXXXXXXXX',
      stageLabel: 'Business Stage',
      stagePlaceholder: 'Select your current stage',
      stageOptions: [
        { value: 'no-license', label: 'No Trade License Yet' },
        { value: 'has-license', label: 'Have a Trade License' },
        { value: 'scale-up', label: 'Ready to Scale Business' },
      ],
      districtLabel: 'District',
      districtPlaceholder: 'Type your district',
      consentLabel: 'Prime Bank may contact me using the information provided above.',
    },
    submitCta: 'Register Now',
    resetFormLabel: 'Reset form',
    progressLabel: 'Registration progress',
    errors: {
      nameRequired: 'Please enter your full name.',
      phoneRequired: 'Please enter your mobile number.',
      phoneInvalid: 'Enter a valid 11-digit Bangladeshi mobile number (e.g., 017XXXXXXXX).',
      stageRequired: 'Please select your business stage.',
      consentRequired: 'Please accept the contact consent checkbox to proceed.',
    },
    confirmation: {
      badge: 'Preview Submission Recorded',
      title: 'Thank you — your details are noted',
      previewNotice:
        'This is a frontend preview build; live CRM lead routing will be enabled when Prime Bank connects the production endpoint.',
      summaryStageLabel: 'Selected Stage',
      summaryDistrictLabel: 'District',
      nextStepTitle: 'Recommended Next Step',
      nextStepsByStage: {
        'no-license':
          'Once your Trade License is issued (available in 2 working days via optional NFS partners), you can open your Prime YES Business Account directly.',
        'has-license':
          'Keep your valid Trade License, NID, and BDT 1,000 initial deposit ready to open your PRIME YES Business Account directly.',
        'scale-up':
          'Our team can walk you through PRIME YES digital collections, supplier networking, training workshops, and growth financing pathways.',
      },
      resetCta: 'Submit Another Entry',
    },
  },
  stories: {
    heading: 'Entrepreneur Stories (Placeholder)',
    subtitle: 'Verified entrepreneur stories with written permission will be published here at launch.',
    placeholderImageLabel: 'Photo',
    placeholderSlotPrefix: 'Story',
    placeholderName: 'Entrepreneur Name',
    placeholderQuote: 'Story will be added here.',
    cardCount: 3,
    inviteHeading: 'Want to feature your journey as an early Prime YES entrepreneur?',
    inviteSubtitle:
      'Start your registration below—selected founder stories will be spotlighted here with written permission.',
    inviteCta: 'Go to Registration →',
  },
  trustStrip: {
    bankName: 'Prime Bank PLC.',
    helplineLabel: '24/7 Helpline:',
    helplineNumber: '16218',
    signLanguageLabel: 'Sign Language Video Call:',
    signLanguageNumber: '013 211 16218',
    signLanguageHours: '(10 AM - 4 PM)',
    chargesLink: 'Schedule of Charges',
    termsLink: 'Terms & Conditions',
  },
  footer: {
    bankLogoAlt: 'Prime Bank PLC.',
    yesLogoAlt: 'Prime YES',
    coBrandLine: 'Prime YES × Prime Bank PLC.',
    websiteLabel: 'primebank.com.bd',
    disclaimer: 'Accounts, interest, charges, and financing are subject to prevailing bank terms and conditions.',
    bookendAriaLabel: 'Prime YES Taka token runway finale',
    scrollToTopLabel: 'Back to top',
  },
  pages: {
    nfs: {
      metaTitle: 'NFS & Services — Prime YES | Prime Bank PLC.',
      h1Line1: 'Business setup,',
      h1Line2: 'simplified.',
      subtitle:
        'Optional Non-Financial Services (NFS) connect new entrepreneurs with Prime Bank-enlisted specialists for Trade Licenses, TIN/BIN, financials, and mobile bookkeeping under one roof.',
      heroPrimaryCta: 'Register with NFS Support',
      heroSecondaryCta: 'Browse Service Directory',
      featuredHeading: 'Fast-Track Legal Readiness',
      featuredMetric: '2 Working Days',
      featuredMetricCaption: 'Trade License registration & renewal via enlisted NFS partners*',
      featuredBody:
        'Select an enlisted specialist partner through Prime Bank’s SME Help Desk and pay only the fixed partner fee plus actual government charges—with zero commission taken by the bank.',
      featuredKpis: [
        { label: 'Bank Commission', value: '0%' },
        { label: 'Participation', value: '100% Voluntary & Private' },
      ],
      directoryHeadingLine1: 'Everything you need',
      directoryHeadingLine2: 'beyond banking.',
      directorySubtitle:
        'Filter verified NFS services by pillar to see exact scope and turnaround.',
      filterAllLabel: 'All services',
      filterCategories: [
        { id: 'all', label: 'All services' },
        { id: 'licensing', label: 'Legal & Licensing' },
        { id: 'financials', label: 'Financials & Tax' },
        { id: 'bookkeeping', label: 'Bookkeeping App' },
      ],
      tableHeaders: {
        service: 'Service',
        scope: 'Included Scope',
        turnaround: 'Turnaround / Format',
        pillar: 'Pillar',
      },
      rows: [
        {
          id: 'trade-license',
          category: 'licensing',
          categoryLabel: 'Legal & Licensing',
          service: 'Trade License Registration & Renewal',
          scope: 'New Trade License issuance and renewal for sole proprietors and emerging ventures.',
          turnaround: '2 working days*',
        },
        {
          id: 'entity-formation',
          category: 'licensing',
          categoryLabel: 'Legal & Licensing',
          service: 'Business Entity Formation',
          scope: 'Proprietorship, Partnership Deed & RJSC&F, Limited Company, or One-Person Company (OPC).',
          turnaround: 'Scope-based',
        },
        {
          id: 'tax-trade-setup',
          category: 'licensing',
          categoryLabel: 'Legal & Licensing',
          service: 'TIN, BIN (VAT), IRC/ERC & Regulatory Licenses',
          scope: 'Individual/Company TIN, VAT registration, Import/Export certificates, Fire/Environment licenses & Chamber memberships.',
          turnaround: 'TIN 1–2 days*',
        },
        {
          id: 'business-profiles',
          category: 'financials',
          categoryLabel: 'Financials & Tax',
          service: 'Company & Project Profiles',
          scope: 'Structured Company Profiles and Project Profiles built for investors, tenders, and credit evaluations.',
          turnaround: 'Tailored',
        },
        {
          id: 'financial-statements',
          category: 'financials',
          categoryLabel: 'Financials & Tax',
          service: 'Financial Statements & ICAB Audited Reports',
          scope: 'Unaudited/projected financials and official ICAB-audited reports with Document Verification Code (DVC).',
          turnaround: 'Bank-ready',
        },
        {
          id: 'tax-vat-filing',
          category: 'financials',
          categoryLabel: 'Financials & Tax',
          service: 'Annual Tax & Monthly VAT Returns',
          scope: 'Structured preparation and submission of annual income tax returns and monthly VAT filings.',
          turnaround: 'Monthly / Annual',
        },
        {
          id: 'bilingual-app',
          category: 'bookkeeping',
          categoryLabel: 'Bookkeeping App',
          service: 'Bilingual Mobile Bookkeeping App',
          scope: 'Track daily sales, purchases, expenses, and inventory cleanly in Bangla or English.',
          turnaround: 'BN & EN App',
        },
        {
          id: 'instant-reports',
          category: 'bookkeeping',
          categoryLabel: 'Bookkeeping App',
          service: 'Auto-Generated Financial Reports',
          scope: 'Instant income statements, balance sheets, and receivables/payables ageing—shared only with your consent.',
          turnaround: 'Consent-only',
        },
      ],
      countSuffix: 'verified NFS services listed',
      partnersHeadingLine1: 'Enlisted specialists,',
      partnersHeadingLine2: 'clear trust guarantees.',
      partnersNote:
        'Delivered by Prime Bank-enlisted service partners operating under strict turnaround times and privacy safeguards.',
      partnerNames: ['UrBizSol', 'BIC', 'Uttaron'],
      preFooterLine1: 'Ready to get your',
      preFooterLine2: 'paperwork moving?',
      preFooterCta: 'Register Now',
    },
    about: {
      metaTitle: 'About Us — Prime YES | Prime Bank PLC.',
      h1Line1: 'Built for new founders.',
      h1Line2: 'Backed by Prime Bank.',
      subtitle:
        'Prime YES (Young Entrepreneurship Starter) is Prime Bank PLC.’s complete banking and non-financial ecosystem supporting emerging businesses from day one to scale.',
      heroPhotoNote: 'Preview photo — dedicated official imagery will replace this placeholder at launch.',
      manifestoLine1: '“Young” means business stage,',
      manifestoLine2: 'never human age.',
      manifestoBody1:
        'Whether you run an F-commerce storefront, a freelance studio, a side venture, or a newly registered startup, any new entrepreneur with a valid Trade License and BDT 1,000 initial deposit can open a PRIME YES Business Account—with zero individual age restriction.',
      manifestoBody2:
        'More than a current account, Prime YES brings together 3% annual daily-balance returns, seamless QR/bKash/Nagad collection, optional NFS business setup support, training workshops, and supplier networks under one roof.',
      stats: [
        { value: '3.00%', label: 'Annual interest*', note: 'On ≥ BDT 50,000 daily balance' },
        { value: 'BDT 1,000', label: 'Initial deposit', note: 'Accessible day-one start' },
        { value: '5 / mo', label: 'Free ATM withdrawals*', note: 'Across any bank’s ATM' },
        { value: 'No cap', label: 'Individual age limit', note: 'Defined by business stage' },
      ],
      accountSectionLine1: 'PRIME YES Business Account',
      accountSectionLine2: 'complete specification.',
      accountSectionIntro:
        'Every verified general banking privilege and digital growth capability included under the Prime YES proposition.',
      trustDuoLine1: 'Two pillars',
      trustDuoLine2: 'standing behind your venture.',
      trustDuo: [
        {
          role: 'The Bank',
          name: 'Prime Bank PLC.',
          description:
            'Institutional trust backed by nationwide branch presence, MyPrime & Prime Pay digital banking infrastructure, and 24/7 customer care.',
        },
        {
          role: 'The Launchpad',
          name: 'Prime YES',
          description:
            'A three-stage entrepreneur journey (Get Ready → Bank → Grow) pairing business banking with optional NFS setup, mentorship, and supplier networks.',
        },
      ],
      preFooterLine1: 'Ready when',
      preFooterLine2: 'you are.',
      preFooterCta: 'Register Now',
    },
    contact: {
      metaTitle: 'Contact Us — Prime YES | Prime Bank PLC.',
      h1Line1: 'One number,',
      h1Line2: 'day or night.',
      subtitle:
        'Questions about opening a PRIME YES Business Account, eligibility, or optional NFS support? Reach Prime Bank PLC. directly.',
      helplineCaption: '24/7 Customer Helpline',
      signLanguageCaption: 'Sign Language Video Call (10 AM - 4 PM)',
      websiteCaption: 'Official Website',
      directoryLine1: 'What do you',
      directoryLine2: 'need help with?',
      routes: [
        {
          id: 'apply',
          intent: 'Register for a Prime YES Business Account',
          description: 'Share your name, mobile number, and current business stage to start your onboarding journey.',
          actionLabel: 'Go to Registration',
          actionType: 'register',
        },
        {
          id: 'nfs-help',
          intent: 'Trade License & Optional NFS Guidance',
          description: 'Need a Trade License, TIN/BIN, or bookkeeping setup first? Explore all enlisted NFS services.',
          actionLabel: 'Explore NFS Services',
          actionType: 'nfs',
        },
        {
          id: 'helpline',
          intent: '24/7 Account & Branch Inquiries',
          description: 'Speak directly with Prime Bank customer care anytime for fees, branch locations, or account guidance.',
          actionLabel: 'Call 16218',
          actionType: 'tel-helpline',
        },
        {
          id: 'sign-lang',
          intent: 'Sign Language Video Call Assistance',
          description: 'Dedicated inclusive video banking assistance available daily from 10 AM to 4 PM.',
          actionLabel: 'Call 013 211 16218',
          actionType: 'tel-sign',
        },
      ],
      legalSectionLine1: 'Schedule of charges',
      legalSectionLine2: '& prevailing terms.',
      preFooterLine1: 'Start online in',
      preFooterLine2: 'under 2 minutes.',
      preFooterCta: 'Register Now',
    },
  },
  drawers: {
    closeLabel: 'Close panel',
    nfs: {
      eyebrow: 'Optional Business Support · NFS',
      title: 'How Non-Financial Services (NFS) Helps You Launch',
      intro:
        'Beyond banking, Prime Bank’s enlisted specialist partners help new entrepreneurs handle licensing, tax setups, financial profiles, and daily bookkeeping under one coordinated framework.',
      pillars: [
        {
          num: '1',
          title: 'Get Legal Advice & Licensed',
          items: [
            'Trade License: New registration & renewal (2 working days)*',
            'Entity Formation: Proprietorship, Partnership Deed & RJSC&F, Limited Company, or One-Person Company (OPC)',
            'Tax & Trade Setup: Individual/Company TIN (1–2 days), BIN (VAT), Import/Export (IRC/ERC), Fire/Environment licenses & Chamber memberships',
          ],
          benefit:
            'Complete essential legal registrations under one roof without running across multiple government offices.',
        },
        {
          num: '2',
          title: 'Understand Financials & Get Pitch Ready',
          items: [
            'Business Profiles: Custom Company Profiles and Project Profiles',
            'Financial Statements: Unaudited/projected financials & official ICAB-audited reports (with DVC)',
            'Tax & VAT Filings: Annual income tax returns & monthly VAT return submissions',
          ],
          benefit:
            'Present bankable financials and structured profiles when pitching investors, bidding on tenders, or applying for business loans.',
        },
        {
          num: '3',
          title: 'Bookkeeping in Your Pocket',
          items: [
            'Bilingual Mobile App: Record daily sales, purchases, expenses, and inventory in Bangla or English',
            'Instant Reports: Auto-generate income statements, balance sheets, and receivables/payables ageing reports',
          ],
          benefit:
            'Replace messy notebooks with real-time tracking; monthly reports are shared with your Relationship Manager only with your explicit consent.',
        },
      ],
      guaranteesTitle: 'Why Entrepreneurs Trust Prime Bank NFS',
      guarantees: [
        {
          title: '0% Bank Commission',
          description:
            'Prime Bank charges zero commission—you pay only the enlisted partner’s fixed service fee plus actual government charges.',
        },
        {
          title: 'Enlisted Specialist Partners',
          description:
            'Delivered by Prime Bank-enlisted specialists (UrBizSol and BIC, Uttaron) under clear turnaround times and service standards.',
        },
        {
          title: '100% Voluntary & Confidential',
          description:
            'Using NFS is completely optional and never required for any banking product or loan; your business data stays private unless you authorize sharing.',
        },
      ],
      ctaLabel: 'Proceed to Registration',
    },
    fullAccount: {
      eyebrow: 'Product Details · PRIME YES Business Account',
      title: 'Full PRIME YES Business Account Features',
      subtitle:
        'An interest-bearing transaction account engineered for new entrepreneurs, sole proprietors, and licensed startups.',
      generalTitle: 'General Account Features',
      generalFeatures: [
        '3.00% interest per annum accrued daily & paid monthly when daily balance is BDT 50,000 or above (subject to revision from time to time).*',
        'Initial deposit requirement: BDT 1,000.',
        'Free debit card in the first year for sole proprietors.*',
        'Free online banking for sole proprietors.*',
        'Free inter-district transactions.*',
        '50% charge waiver on pay-order issuance.*',
        '5 charge-free ATM withdrawals per month from any bank’s ATM.*',
        'First cheque book charge-free.*',
        'Charge-free SMS transaction alerts for the first year.*',
      ],
      specialTitle: 'Beyond Banking with Prime YES',
      specialFeatures: [
        {
          title: 'Easy Digital Account Opening',
          description: 'Frictionless onboarding supported by Prime Bank’s Digital Account Opening platform.',
        },
        {
          title: 'Digital-First Banking (MyPrime & Prime Pay)',
          description: 'Manage mobile banking, transfers, and digital collections from one portal.',
        },
        {
          title: 'Integrated Payment Collection',
          description: 'Native support for QR payments, bKash, Nagad, cards, and digital wallets.',
        },
        {
          title: 'Growth-Linked Financial Support',
          description: 'Direct pathway to business loans, startup financing, and expansion capital as your venture grows.*',
        },
        {
          title: 'Preferential Charges & Advisory Ecosystem',
          description: 'First-year fee waivers, accessible balance thresholds, workshops, and peer networking.*',
        },
        {
          title: 'Corporate Payroll Solutions',
          description: 'Integrated employee salary disbursement tools built for growing teams.',
        },
      ],
      footnote: '*Conditions apply. All fees, interest rates, and credit facilities are subject to prevailing Prime Bank PLC. policies.',
      ctaLabel: 'Register Now',
    },
    legalCharges: {
      eyebrow: 'Pre-Launch Notice · Schedule of Charges',
      title: 'Schedule of Charges',
      body: [
        'This microsite is currently in frontend preview. Prime Bank PLC.’s official Schedule of Charges PDF and live URL will be linked here prior to production launch.',
        'For immediate information on current account fees and charges, please call our 24/7 helpline at 16218 or visit your nearest Prime Bank branch.',
      ],
      helplineNote: 'Accounts, interest, charges, and financing are subject to prevailing bank terms.',
      closeCta: 'Got It',
    },
    legalTerms: {
      eyebrow: 'Pre-Launch Notice · Terms & Privacy',
      title: 'Terms, Conditions & Privacy',
      body: [
        'Approved Terms & Conditions and Privacy Policy URLs from Prime Bank PLC. legal and compliance teams will be connected here prior to public launch.',
        'Any consent and inquiry details collected once live will be governed by Prime Bank PLC.’s prevailing privacy and data protection policies.',
      ],
      helplineNote: 'For assistance, contact our 24/7 helpline at 16218.',
      closeCta: 'Got It',
    },
  },
};
