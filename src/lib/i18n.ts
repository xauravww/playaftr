export type Lang = 'en' | 'hi';

export const NAV_LABELS: Record<Lang, { home: string; games: string; about: string; contact: string; book: string; bookShort: string; staff: string; account: string; staffConsole: string; signOut: string; menu: string; language: string; switchLanguage: string }> = {
  en: {
    home: 'Home',
    games: 'Games',
    about: 'About',
    contact: 'Contact',
    book: 'Book a slot',
    bookShort: 'Book',
    staff: 'Staff',
    account: 'Account panel',
    staffConsole: 'Staff console',
    signOut: 'Sign out',
    menu: 'Menu',
    language: 'Language',
    switchLanguage: 'Switch language between English and Hindi',
  },
  hi: {
    home: 'होम',
    games: 'गेम्स',
    about: 'हमारे बारे में',
    contact: 'संपर्क',
    book: 'स्लॉट बुक करें',
    bookShort: 'बुक करें',
    staff: 'स्टाफ',
    account: 'अकाउंट पैनल',
    staffConsole: 'स्टाफ कंसोल',
    signOut: 'साइन आउट',
    menu: 'मेनू',
    language: 'भाषा',
    switchLanguage: 'अंग्रेज़ी और हिंदी के बीच भाषा बदलें',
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
