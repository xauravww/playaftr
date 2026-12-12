export type Lang = 'en' | 'hi';

export const NAV_LABELS: Record<Lang, { home: string; games: string; about: string; contact: string; book: string; staff: string; account: string; staffConsole: string; signOut: string; menu: string }> = {
  en: {
    home: 'Home',
    games: 'Games',
    about: 'About',
    contact: 'Contact',
    book: 'Book a slot',
    staff: 'Staff',
    account: 'Account panel',
    staffConsole: 'Staff console',
    signOut: 'Sign out',
    menu: 'Site menu',
  },
  hi: {
    home: 'होम',
    games: 'गेम्स',
    about: 'हमारे बारे में',
    contact: 'संपर्क',
    book: 'स्लॉट बुक करें',
    staff: 'स्टाफ',
    account: 'अकाउंट पैनल',
    staffConsole: 'स्टाफ कंसोल',
    signOut: 'साइन आउट',
    menu: 'साइट मेनू',
  },
};

export function loadLang(): Lang {
  try {
    const saved = localStorage.getItem('playaftr_lang');
    return saved === 'hi' ? 'hi' : 'en';
  } catch {
    return 'en';
  }
}

export function saveLang(lang: Lang) {
  try {
    localStorage.setItem('playaftr_lang', lang);
    document.documentElement.lang = lang;
  } catch {
    // preference storage is best effort
  }
}
