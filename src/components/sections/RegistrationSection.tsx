import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Check, CheckCircle2, RotateCcw } from 'lucide-react';
import { useLang } from '../../context/LangContext';
import { BD_DISTRICTS, type BusinessStageValue } from '../../data/config';

gsap.registerPlugin(ScrollTrigger);

interface FormErrors {
  name?: string;
  phone?: string;
  stage?: string;
  consent?: string;
}

const BANGLA_DIGITS = '০১২৩৪৫৬৭৮৯';

function normalizeBangladeshPhone(raw: string): string {
  const ascii = raw.replace(/[০-৯]/g, (ch) => String(BANGLA_DIGITS.indexOf(ch)));
  return ascii.replace(/[\s\-()]/g, '');
}

function isValidBangladeshMobile(raw: string): boolean {
  const cleaned = normalizeBangladeshPhone(raw);
  return /^(?:\+?880|0)1[3-9]\d{8}$/.test(cleaned);
}

export function RegistrationSection() {
  const { lang, dict } = useLang();
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const spineRef = useRef<HTMLDivElement>(null);
  const baseId = useId();
  const datalistId = `${baseId}-districts`;
  const nameId = `${baseId}-name`;
  const phoneId = `${baseId}-phone`;
  const stageId = `${baseId}-stage`;
  const districtId = `${baseId}-district`;
  const consentId = `${baseId}-consent`;

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [stage, setStage] = useState<BusinessStageValue | ''>('');
  const [district, setDistrict] = useState('');
  const [consent, setConsent] = useState(false);
  const [stagePreselected, setStagePreselected] = useState(false);
  const [focusedField, setFocusedField] = useState<
    'name' | 'phone' | 'stage' | 'district' | 'consent' | null
  >(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedData, setSubmittedData] = useState<{
    name: string;
    stage: BusinessStageValue;
    district: string;
  } | null>(null);

  useEffect(() => {
    const onSelectStage = (event: Event) => {
      const custom = event as CustomEvent<{ stage?: BusinessStageValue }>;
      const nextStage = custom.detail?.stage;
      if (
        nextStage === 'no-license' ||
        nextStage === 'has-license' ||
        nextStage === 'scale-up'
      ) {
        setSubmittedData(null);
        setStage(nextStage);
        setStagePreselected(true);
        setErrors((prev) => ({ ...prev, stage: undefined }));
      }
    };

    window.addEventListener('prime-yes:select-reg-stage', onSelectStage);
    return () => window.removeEventListener('prime-yes:select-reg-stage', onSelectStage);
  }, []);

  const hasName = name.trim().length > 0;
  const hasValidPhone = isValidBangladeshMobile(phone);
  const hasStage = Boolean(stage);
  const hasConsent = consent;
  const completedRequired = submittedData
    ? 4
    : Number(hasName) + Number(hasValidPhone) + Number(hasStage) + Number(hasConsent);
  const formProgressPct = Math.round((completedRequired / 4) * 100);
  const hasAnyInput = Boolean(
    name || phone || stage || district || consent || Object.keys(errors).length > 0 || submittedData,
  );

  // Sync left 3-step indicator with form readiness
  const step1Done = Boolean(submittedData) || (hasName && hasValidPhone && hasStage);
  const step2Done = Boolean(submittedData) || (step1Done && hasConsent);
  const step3Done = Boolean(submittedData);
  const targetSpineRatio = step3Done ? 1 : step2Done ? 0.72 : step1Done ? 0.48 : 0.18;

  const formatNum = (n: number) =>
    lang === 'bn' ? new Intl.NumberFormat('bn-BD').format(n) : String(n);

  // Scroll-synced + form-synced vertical emerald progress spine lighting up Steps 1 -> 2 -> 3
  useEffect(() => {
    const sectionEl = sectionRef.current;
    const spineEl = spineRef.current;
    if (!sectionEl || !spineEl) return;

    if (prefersReducedMotion) {
      spineEl.style.transform = 'scaleY(1)';
      return;
    }

    const applySpine = (scrollRatio: number) => {
      const pct = Math.max(targetSpineRatio, Math.min(1, scrollRatio));
      spineEl.style.transform = `scaleY(${pct.toFixed(4)})`;
    };

    applySpine(targetSpineRatio);

    const st = ScrollTrigger.create({
      trigger: sectionEl,
      start: 'top 76%',
      end: 'center 52%',
      scrub: true,
      onUpdate: (self) => applySpine(self.progress),
    });

    return () => {
      st.kill();
    };
  }, [prefersReducedMotion, targetSpineRatio]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nextErrors: FormErrors = {};

    if (!name.trim()) {
      nextErrors.name = dict.register.errors.nameRequired;
    }
    if (!phone.trim()) {
      nextErrors.phone = dict.register.errors.phoneRequired;
    } else if (!isValidBangladeshMobile(phone)) {
      nextErrors.phone = dict.register.errors.phoneInvalid;
    }
    if (!stage) {
      nextErrors.stage = dict.register.errors.stageRequired;
    }
    if (!consent) {
      nextErrors.consent = dict.register.errors.consentRequired;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmittedData({
      name: name.trim(),
      stage: stage as BusinessStageValue,
      district: district.trim(),
    });
  };

  const handleReset = () => {
    setName('');
    setPhone('');
    setStage('');
    setStagePreselected(false);
    setDistrict('');
    setConsent(false);
    setErrors({});
    setSubmittedData(null);
  };

  const selectedStageLabel = submittedData
    ? (dict.register.fields.stageOptions.find((opt) => opt.value === submittedData.stage)?.label ??
      submittedData.stage)
    : '';

  return (
    <section
      id="register"
      ref={sectionRef}
      aria-labelledby="register-heading"
      className="relative overflow-hidden bg-[#1A4621] pt-10 pb-8 text-white sm:pt-16 sm:pb-10 lg:pt-24 lg:pb-14"
    >
      {/* Subtle Slanted Background Line Echoing Prime YES Angle */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.08]"
        aria-hidden="true"
      >
        <svg
          className="h-full w-full"
          viewBox="0 0 1440 720"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <line x1="360" y1="-40" x2="140" y2="760" stroke="#CCEBD2" strokeWidth="1.5" />
          <line x1="960" y1="-40" x2="740" y2="760" stroke="#34B04A" strokeWidth="2" />
        </svg>
      </div>

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-start gap-7 px-4 sm:gap-10 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Left Column: How to Register (3 Numbered Steps + Scroll-Synced Progress Spine) */}
        <div className="lg:col-span-5">
          <h2
            id="register-heading"
            className="font-display text-3xl font-bold tracking-tight sm:text-4xl lg:text-[2.85rem]"
          >
            <span className="text-white">{dict.register.headingLine1}</span>{' '}
            <span className="text-[#34B04A]">{dict.register.headingLine2}</span>
          </h2>

          <p className="mt-3 text-sm font-semibold text-[#CCEBD2]">{dict.register.stepsTitle}</p>

          <div className="relative mt-5 pl-5 sm:mt-7">
            {/* Scroll-Synced Vertical Progress Spine */}
            <div
              className="pointer-events-none absolute top-2 bottom-2 left-0 w-[2px] overflow-hidden rounded-full bg-white/15"
              aria-hidden="true"
            >
              <div
                ref={spineRef}
                className="h-full w-full origin-top bg-[#34B04A] will-change-transform"
                style={{ transform: prefersReducedMotion ? 'scaleY(1)' : 'scaleY(0.15)' }}
              />
            </div>

            <ol className="space-y-3.5 sm:space-y-5">
              {dict.register.steps.map((step, idx) => {
                const isDone =
                  (idx === 0 && step1Done) ||
                  (idx === 1 && step2Done) ||
                  (idx === 2 && step3Done);
                const isCurrent =
                  !isDone &&
                  ((idx === 0 && !step1Done) ||
                    (idx === 1 && step1Done && !step2Done) ||
                    (idx === 2 && step2Done && !step3Done));

                return (
                  <li
                    key={step.num}
                    className="flex items-start gap-4 border-b border-white/15 pb-3.5 last:border-b-0 last:pb-0 sm:pb-5"
                  >
                    <span
                      className={`yes-slant mt-0.5 shrink-0 rounded-md px-3 py-1 text-sm font-extrabold tabular-nums transition-colors duration-200 ${
                        isDone || isCurrent
                          ? 'bg-[#34B04A] text-[#231F20]'
                          : 'border border-white/25 bg-white/10 text-white/85'
                      }`}
                    >
                      <span>
                        {isDone ? (
                          <Check className="h-4 w-4 stroke-[2.75]" aria-hidden="true" />
                        ) : (
                          step.num
                        )}
                      </span>
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-bold text-white sm:text-xl">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-base text-[#EBF7ED]">{step.description}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        {/* Right Column: Crisp White 5-Field Registration Form Card (Staged Focus Spotlight) */}
        <div className="lg:col-span-7">
          <div
            className={`rounded-[20px] border bg-white p-6 text-[#231F20] transition-[box-shadow,border-color] duration-300 sm:p-8 ${
              focusedField
                ? 'border-[#34B04A] shadow-[0_32px_72px_-20px_rgba(7,22,10,0.88)] ring-2 ring-[#34B04A]/35'
                : 'border-[#CCEBD2] shadow-[0_28px_60px_-24px_rgba(7,22,10,0.72)]'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-2xl font-bold text-[#1A4621]">
                {dict.register.formTitle}
              </h3>

              <button
                type="button"
                onClick={handleReset}
                disabled={!hasAnyInput}
                aria-label={dict.register.resetFormLabel}
                title={dict.register.resetFormLabel}
                className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 ${
                  hasAnyInput
                    ? 'cursor-pointer border-[#CCEBD2] bg-white text-[#106B37] hover:border-[#106B37] hover:bg-[#EBF7ED] hover:text-[#1A4621]'
                    : 'cursor-default border-[#CCEBD2]/60 bg-white text-[#4F4C4D]/35'
                }`}
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Live Registration Form Progress Indicator */}
            <div className="mt-3.5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#4F4C4D]">
                <span>{dict.register.progressLabel}</span>
                <span className="tabular-nums text-[#106B37]">
                  {formatNum(completedRequired)}/{formatNum(4)}
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={dict.register.progressLabel}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={formProgressPct}
                className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EBF7ED]"
              >
                <div
                  className="h-full rounded-full bg-[#34B04A] transition-[width] duration-300 ease-out"
                  style={{ width: `${formProgressPct}%` }}
                />
              </div>
            </div>

            {submittedData ? (
              <div role="status" aria-live="polite" className="mt-6 space-y-5">
                <div className="yes-confirm-pulse inline-flex min-w-fit items-center gap-2 rounded-full border border-[#CCEBD2] bg-[#EBF7ED] px-3.5 py-1 text-xs font-bold text-[#106B37]">
                  <CheckCircle2 className="h-4 w-4 text-[#34B04A]" aria-hidden="true" />
                  <span>{dict.register.confirmation.badge}</span>
                </div>

                <div>
                  <h4 className="font-display text-xl font-bold text-[#1A4621]">
                    {dict.register.confirmation.title} ({submittedData.name})
                  </h4>
                  <p className="mt-2 text-sm text-[#4F4C4D]">
                    {dict.register.confirmation.previewNotice}
                  </p>
                </div>

                <dl className="grid grid-cols-1 gap-3 rounded-[14px] border border-[#CCEBD2] bg-[#EBF7ED]/65 p-4 sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-bold text-[#106B37]">
                      {dict.register.confirmation.summaryStageLabel}
                    </dt>
                    <dd className="mt-1 text-base font-semibold text-[#231F20]">
                      {selectedStageLabel}
                    </dd>
                  </div>
                  {submittedData.district && (
                    <div>
                      <dt className="text-xs font-bold text-[#106B37]">
                        {dict.register.confirmation.summaryDistrictLabel}
                      </dt>
                      <dd className="mt-1 text-base font-semibold text-[#231F20]">
                        {submittedData.district}
                      </dd>
                    </div>
                  )}
                </dl>

                <div className="rounded-[14px] border border-[#CCEBD2] bg-white p-4">
                  <p className="text-sm font-bold text-[#1A4621]">
                    {dict.register.confirmation.nextStepTitle}
                  </p>
                  <p className="mt-1.5 text-sm text-[#231F20] sm:text-base">
                    {dict.register.confirmation.nextStepsByStage[submittedData.stage]}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex min-h-11 min-w-fit cursor-pointer items-center gap-2 rounded-full border border-[#106B37]/35 bg-[#EBF7ED] px-5 py-2.5 text-sm font-bold text-[#1A4621] transition-colors hover:border-[#1A4621] hover:bg-white"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>{dict.register.confirmation.resetCta}</span>
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                {/* 1. Your Name */}
                <div
                  className={`transition-opacity duration-200 ${
                    focusedField && focusedField !== 'name' ? 'opacity-72 hover:opacity-100' : 'opacity-100'
                  }`}
                >
                  <label htmlFor={nameId} className="block text-sm font-bold text-[#1A4621]">
                    {dict.register.fields.nameLabel}{' '}
                    <span className="text-[#106B37]" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <input
                    id={nameId}
                    name="name"
                    type="text"
                    required
                    autoComplete="name"
                    value={name}
                    onFocus={() => setFocusedField('name')}
                    onBlur={() => setFocusedField(null)}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder={dict.register.fields.namePlaceholder}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? `${nameId}-err` : undefined}
                    className={`mt-1.5 block min-h-12 w-full rounded-[12px] border bg-white px-4 py-2.5 text-base text-[#231F20] transition-colors focus:outline-none ${
                      errors.name
                        ? 'border-[#B91C1C] ring-1 ring-[#B91C1C]'
                        : 'border-[#CCEBD2] focus:border-[#106B37] focus:ring-2 focus:ring-[#34B04A]/35'
                    }`}
                  />
                  {errors.name && (
                    <p id={`${nameId}-err`} className="mt-1.5 text-sm font-semibold text-[#B91C1C]">
                      {errors.name}
                    </p>
                  )}
                </div>

                {/* 2. Mobile Number */}
                <div
                  className={`transition-opacity duration-200 ${
                    focusedField && focusedField !== 'phone' ? 'opacity-72 hover:opacity-100' : 'opacity-100'
                  }`}
                >
                  <label htmlFor={phoneId} className="block text-sm font-bold text-[#1A4621]">
                    {dict.register.fields.phoneLabel}{' '}
                    <span className="text-[#106B37]" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <input
                    id={phoneId}
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    required
                    autoComplete="tel"
                    value={phone}
                    onFocus={() => setFocusedField('phone')}
                    onBlur={() => setFocusedField(null)}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                    }}
                    placeholder={dict.register.fields.phonePlaceholder}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? `${phoneId}-err` : undefined}
                    className={`mt-1.5 block min-h-12 w-full rounded-[12px] border bg-white px-4 py-2.5 text-base tabular-nums text-[#231F20] transition-colors focus:outline-none ${
                      errors.phone
                        ? 'border-[#B91C1C] ring-1 ring-[#B91C1C]'
                        : 'border-[#CCEBD2] focus:border-[#106B37] focus:ring-2 focus:ring-[#34B04A]/35'
                    }`}
                  />
                  {errors.phone && (
                    <p id={`${phoneId}-err`} className="mt-1.5 text-sm font-semibold text-[#B91C1C]">
                      {errors.phone}
                    </p>
                  )}
                </div>

                {/* 3 & 4: Business Stage + District */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div
                    className={`transition-opacity duration-200 ${
                      focusedField && focusedField !== 'stage' ? 'opacity-72 hover:opacity-100' : 'opacity-100'
                    }`}
                  >
                    <label htmlFor={stageId} className="block text-sm font-bold text-[#1A4621]">
                      {dict.register.fields.stageLabel}{' '}
                      <span className="text-[#106B37]" aria-hidden="true">
                        *
                      </span>
                    </label>
                    <select
                      id={stageId}
                      name="stage"
                      required
                      value={stage}
                      onFocus={() => setFocusedField('stage')}
                      onBlur={() => setFocusedField(null)}
                      onChange={(e) => {
                        setStage(e.target.value as BusinessStageValue | '');
                        setStagePreselected(false);
                        if (errors.stage) setErrors((prev) => ({ ...prev, stage: undefined }));
                      }}
                      aria-invalid={Boolean(errors.stage)}
                      aria-describedby={errors.stage ? `${stageId}-err` : undefined}
                      className={`mt-1.5 block min-h-12 w-full rounded-[12px] border bg-white px-4 py-2.5 text-base text-[#231F20] transition-colors focus:outline-none ${
                        errors.stage
                          ? 'border-[#B91C1C] ring-1 ring-[#B91C1C]'
                          : stagePreselected
                            ? 'border-[#34B04A] ring-2 ring-[#34B04A]/45'
                            : 'border-[#CCEBD2] focus:border-[#106B37] focus:ring-2 focus:ring-[#34B04A]/35'
                      }`}
                    >
                      <option value="">{dict.register.fields.stagePlaceholder}</option>
                      {dict.register.fields.stageOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    {errors.stage && (
                      <p
                        id={`${stageId}-err`}
                        className="mt-1.5 text-sm font-semibold text-[#B91C1C]"
                      >
                        {errors.stage}
                      </p>
                    )}
                  </div>

                  <div
                    className={`transition-opacity duration-200 ${
                      focusedField && focusedField !== 'district' ? 'opacity-72 hover:opacity-100' : 'opacity-100'
                    }`}
                  >
                    <label htmlFor={districtId} className="block text-sm font-bold text-[#1A4621]">
                      {dict.register.fields.districtLabel}
                    </label>
                    <input
                      id={districtId}
                      name="district"
                      type="text"
                      list={datalistId}
                      value={district}
                      onFocus={() => setFocusedField('district')}
                      onBlur={() => setFocusedField(null)}
                      onChange={(e) => setDistrict(e.target.value)}
                      placeholder={dict.register.fields.districtPlaceholder}
                      className="mt-1.5 block min-h-12 w-full rounded-[12px] border border-[#CCEBD2] bg-white px-4 py-2.5 text-base text-[#231F20] transition-colors focus:border-[#106B37] focus:outline-none focus:ring-2 focus:ring-[#34B04A]/35"
                    />
                    <datalist id={datalistId}>
                      {BD_DISTRICTS.map((d) => (
                        <option key={d.en} value={lang === 'bn' ? d.bn : d.en} />
                      ))}
                    </datalist>
                  </div>
                </div>

                {/* 5. Consent Checkbox */}
                <div
                  className={`transition-opacity duration-200 ${
                    focusedField && focusedField !== 'consent' ? 'opacity-72 hover:opacity-100' : 'opacity-100'
                  }`}
                >
                  <label
                    htmlFor={consentId}
                    className="flex cursor-pointer items-start gap-3 rounded-[12px] border border-[#CCEBD2] bg-[#EBF7ED]/55 p-3.5"
                  >
                    <input
                      id={consentId}
                      name="consent"
                      type="checkbox"
                      checked={consent}
                      onFocus={() => setFocusedField('consent')}
                      onBlur={() => setFocusedField(null)}
                      onChange={(e) => {
                        setConsent(e.target.checked);
                        if (errors.consent) setErrors((prev) => ({ ...prev, consent: undefined }));
                      }}
                      aria-invalid={Boolean(errors.consent)}
                      aria-describedby={errors.consent ? `${consentId}-err` : undefined}
                      className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-[#106B37]"
                    />
                    <span className="text-sm leading-relaxed text-[#231F20]">
                      {dict.register.fields.consentLabel}
                    </span>
                  </label>
                  {errors.consent && (
                    <p
                      id={`${consentId}-err`}
                      className="mt-1.5 text-sm font-semibold text-[#B91C1C]"
                    >
                      {errors.consent}
                    </p>
                  )}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#34B04A] px-6 py-3.5 text-base font-bold text-[#231F20] shadow-[0_12px_28px_-10px_rgba(26,70,33,0.45)] transition-[transform,background-color] duration-200 hover:bg-[#2C9E40] active:scale-[0.99]"
                >
                  <span>{dict.register.submitCta}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
