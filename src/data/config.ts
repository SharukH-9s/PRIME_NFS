export type Language = 'bn' | 'en';

export type BusinessStageValue = 'no-license' | 'has-license' | 'scale-up';

export interface DistrictEntry {
  bn: string;
  en: string;
}

export const LANG_STORAGE_KEY = 'prime-yes-microsite:lang';

export const APP_CONFIG = {
  brandName: 'Prime YES',
  bankName: 'Prime Bank PLC.',
  defaultLang: 'bn' as Language,
  helpline: '16218',
  signLanguageHelpline: '013 211 16218',
  signLanguageTel: '01321116218',
  signLanguageHours: '10 AM - 4 PM',
  websiteUrl: 'https://www.primebank.com.bd',
  websiteDisplay: 'primebank.com.bd',
  showKvBanglaLogoPatch: true,
  showPreviewNotice: false,
} as const;

export function getInitialLanguage(): Language {
  if (typeof window === 'undefined') return APP_CONFIG.defaultLang;
  try {
    const params = new URLSearchParams(window.location.search);
    const urlLang = params.get('lang');
    if (urlLang === 'en' || urlLang === 'bn') return urlLang;
    const stored = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (stored === 'en' || stored === 'bn') return stored;
  } catch {
    return APP_CONFIG.defaultLang;
  }
  return APP_CONFIG.defaultLang;
}

export function persistLanguage(lang: Language): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // Ignore storage errors in restricted environments.
  }
}

export const BD_DISTRICTS: DistrictEntry[] = [
  // Dhaka Division (13)
  { bn: 'ঢাকা', en: 'Dhaka' },
  { bn: 'গাজীপুর', en: 'Gazipur' },
  { bn: 'নারায়ণগঞ্জ', en: 'Narayanganj' },
  { bn: 'নরসিংদী', en: 'Narsingdi' },
  { bn: 'মানিকগঞ্জ', en: 'Manikganj' },
  { bn: 'মুন্সীগঞ্জ', en: 'Munshiganj' },
  { bn: 'টাঙ্গাইল', en: 'Tangail' },
  { bn: 'কিশোরগঞ্জ', en: 'Kishoreganj' },
  { bn: 'ফরিদপুর', en: 'Faridpur' },
  { bn: 'গোপালগঞ্জ', en: 'Gopalganj' },
  { bn: 'মাদারীপুর', en: 'Madaripur' },
  { bn: 'রাজবাড়ী', en: 'Rajbari' },
  { bn: 'শরীয়তপুর', en: 'Shariatpur' },
  // Chattogram Division (11)
  { bn: 'চট্টগ্রাম', en: 'Chattogram' },
  { bn: 'কক্সবাজার', en: "Cox's Bazar" },
  { bn: 'কুমিল্লা', en: 'Cumilla' },
  { bn: 'ব্রাহ্মণবাড়িয়া', en: 'Brahmanbaria' },
  { bn: 'চাঁদপুর', en: 'Chandpur' },
  { bn: 'ফেনী', en: 'Feni' },
  { bn: 'লক্ষ্মীপুর', en: 'Lakshmipur' },
  { bn: 'নোয়াখালী', en: 'Noakhali' },
  { bn: 'রাঙ্গামাটি', en: 'Rangamati' },
  { bn: 'খাগড়াছড়ি', en: 'Khagrachhari' },
  { bn: 'বান্দরবান', en: 'Bandarban' },
  // Rajshahi Division (8)
  { bn: 'রাজশাহী', en: 'Rajshahi' },
  { bn: 'বগুড়া', en: 'Bogura' },
  { bn: 'পাবনা', en: 'Pabna' },
  { bn: 'সিরাজগঞ্জ', en: 'Sirajganj' },
  { bn: 'নাটোর', en: 'Natore' },
  { bn: 'নওগাঁ', en: 'Naogaon' },
  { bn: 'চাঁপাইনবাবগঞ্জ', en: 'Chapainawabganj' },
  { bn: 'জয়পুরহাট', en: 'Joypurhat' },
  // Khulna Division (10)
  { bn: 'খুলনা', en: 'Khulna' },
  { bn: 'যশোর', en: 'Jashore' },
  { bn: 'সাতক্ষীরা', en: 'Satkhira' },
  { bn: 'বাগেরহাট', en: 'Bagerhat' },
  { bn: 'কুষ্টিয়া', en: 'Kushtia' },
  { bn: 'ঝিনাইদহ', en: 'Jhenaidah' },
  { bn: 'মাগুরা', en: 'Magura' },
  { bn: 'নড়াইল', en: 'Narail' },
  { bn: 'চুয়াডাঙ্গা', en: 'Chuadanga' },
  { bn: 'মেহেরপুর', en: 'Meherpur' },
  // Barishal Division (6)
  { bn: 'বরিশাল', en: 'Barishal' },
  { bn: 'পটুয়াখালী', en: 'Patuakhali' },
  { bn: 'ভোলা', en: 'Bhola' },
  { bn: 'বরগুনা', en: 'Barguna' },
  { bn: 'পিরোজপুর', en: 'Pirojpur' },
  { bn: 'ঝালকাঠি', en: 'Jhalokati' },
  // Sylhet Division (4)
  { bn: 'সিলেট', en: 'Sylhet' },
  { bn: 'মৌলভীবাজার', en: 'Moulvibazar' },
  { bn: 'হবিগঞ্জ', en: 'Habiganj' },
  { bn: 'সুনামগঞ্জ', en: 'Sunamganj' },
  // Rangpur Division (8)
  { bn: 'রংপুর', en: 'Rangpur' },
  { bn: 'দিনাজপুর', en: 'Dinajpur' },
  { bn: 'কুড়িগ্রাম', en: 'Kurigram' },
  { bn: 'লালমনিরহাট', en: 'Lalmonirhat' },
  { bn: 'নীলফামারী', en: 'Nilphamari' },
  { bn: 'গাইবান্ধা', en: 'Gaibandha' },
  { bn: 'ঠাকুরগাঁও', en: 'Thakurgaon' },
  { bn: 'পঞ্চগড়', en: 'Panchagarh' },
  // Mymensingh Division (4)
  { bn: 'ময়মনসিংহ', en: 'Mymensingh' },
  { bn: 'জামালপুর', en: 'Jamalpur' },
  { bn: 'শেরপুর', en: 'Sherpur' },
  { bn: 'নেত্রকোণা', en: 'Netrokona' },
];
