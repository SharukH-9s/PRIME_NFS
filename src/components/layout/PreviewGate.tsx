import { useState, type FormEvent } from 'react';
import { ArrowRight, Eye, EyeOff, Lock } from 'lucide-react';
import { useLang } from '../../context/LangContext';

const ACCESS_CODE = 'PRIME_NFS';
const STORAGE_KEY = 'prime-yes-preview-unlocked';

export function isPreviewUnlocked(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export interface PreviewGateProps {
  onUnlock: () => void;
}

export function PreviewGate({ onUnlock }: PreviewGateProps) {
  const { lang, setLang } = useLang();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(false);

  const isBn = lang === 'bn';
  const bankLogoSrc = isBn ? '/assets/prime-bank-bn.png' : '/assets/prime-bank-en.png';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (password.trim() === ACCESS_CODE) {
      try {
        window.sessionStorage.setItem(STORAGE_KEY, '1');
      } catch {
        // Ignore private-mode storage restrictions
      }
      setError(false);
      onUnlock();
    } else {
      setError(true);
    }
  };

  return (
    <div
      className="flex min-h-[100svh] flex-col items-center justify-center px-4 py-10 text-[#231F20]"
      style={{
        background:
          'radial-gradient(ellipse 70% 55% at 50% 18%, #1A4621 0%, #0E2B14 48%, #092710 100%)',
      }}
    >
      <div className="w-full max-w-sm rounded-[20px] border border-[#CCEBD2] bg-white p-6 shadow-[0_24px_60px_-20px_rgba(4,16,7,0.75)] sm:p-8">
        {/* Top Row: Co-Branded Lockup + Compact Language Toggle */}
        <div className="flex items-center justify-between gap-3 border-b border-[#EBF7ED] pb-5">
          <div className="flex items-center gap-2">
            <img
              src={bankLogoSrc}
              alt={isBn ? 'প্রাইম ব্যাংক' : 'Prime Bank PLC.'}
              width={1057}
              height={155}
              className="h-4 w-auto object-contain"
            />
            <span className="h-4 w-px bg-[#CCEBD2]" aria-hidden="true" />
            <img
              src="/assets/prime-yes-logo.png"
              alt="Prime YES"
              width={1672}
              height={796}
              className="h-6 w-auto object-contain"
            />
          </div>

          <div
            className="inline-flex shrink-0 items-center rounded-full border border-[#CCEBD2] bg-[#EBF7ED] p-0.5"
            role="group"
            aria-label={isBn ? 'ভাষা পরিবর্তন করুন' : 'Switch language'}
          >
            {(['bn', 'en'] as const).map((code) => {
              const active = lang === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  aria-pressed={active}
                  className={`min-h-6 cursor-pointer rounded-full px-2 py-0.5 text-[11px] transition-colors ${
                    active
                      ? 'bg-white font-bold text-[#1A4621] shadow-[0_1px_2px_rgba(26,70,33,0.16)]'
                      : 'font-medium text-[#4F4C4D] hover:text-[#1A4621]'
                  }`}
                >
                  {code === 'bn' ? 'বাংলা' : 'EN'}
                </button>
              );
            })}
          </div>
        </div>

        {/* Heading */}
        <div className="mt-6">
          <h1 className="font-display text-2xl font-bold text-[#1A4621]">
            {isBn ? 'প্রিভিউ লগইন' : 'Preview Login'}
          </h1>
          <p className="mt-1 text-sm text-[#4F4C4D]">
            {isBn ? 'সাইটটি দেখতে পাসওয়ার্ড দিন।' : 'Enter the password to continue.'}
          </p>
        </div>

        {/* Password Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
          <div>
            <label
              htmlFor="preview-password"
              className="mb-1.5 block text-sm font-semibold text-[#1A4621]"
            >
              {isBn ? 'পাসওয়ার্ড' : 'Password'}
            </label>
            <div className="relative">
              <Lock
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#106B37]/75"
                aria-hidden="true"
              />
              <input
                id="preview-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(false);
                }}
                autoFocus
                autoComplete="current-password"
                placeholder={isBn ? 'পাসওয়ার্ড লিখুন' : 'Enter password'}
                aria-invalid={error}
                aria-describedby={error ? 'preview-password-error' : undefined}
                className={`min-h-12 w-full rounded-[12px] border bg-[#F8FCF9] py-2.5 pr-11 pl-10 text-base text-[#231F20] transition-colors focus:bg-white focus:outline-none ${
                  error
                    ? 'border-[#C62828] focus:border-[#C62828]'
                    : 'border-[#CCEBD2] focus:border-[#34B04A]'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword
                    ? isBn
                      ? 'পাসওয়ার্ড লুকান'
                      : 'Hide password'
                    : isBn
                      ? 'পাসওয়ার্ড দেখুন'
                      : 'Show password'
                }
                className="absolute top-1/2 right-2 inline-flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-[#4F4C4D] transition-colors hover:bg-[#EBF7ED] hover:text-[#1A4621]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {error && (
              <p
                id="preview-password-error"
                role="alert"
                className="mt-2 text-xs font-semibold text-[#C62828]"
              >
                {isBn
                  ? 'পাসওয়ার্ডটি সঠিক নয়। আবার চেষ্টা করুন।'
                  : 'Incorrect password. Please try again.'}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#34B04A] px-6 py-3 text-base font-bold text-[#231F20] shadow-[0_10px_24px_-10px_rgba(26,70,33,0.45)] transition-[transform,background-color] duration-200 hover:bg-[#2C9E40] active:scale-[0.99]"
          >
            <span>{isBn ? 'প্রবেশ করুন' : 'Enter'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      </div>
    </div>
  );
}
