import { i18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";

export const LOCALES = ["fr", "en"];
const DEFAULT_LOCALE = "fr";
const STORAGE_KEY = "todolist.locale";

// Langue au démarrage : le dernier choix de l'utilisateur, sinon celle du navigateur.
export function getInitialLocale() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (LOCALES.includes(saved)) return saved;
  const browser = navigator.language?.slice(0, 2);
  return LOCALES.includes(browser) ? browser : DEFAULT_LOCALE;
}

// Les fichiers .po sont la seule source des traductions :
// le plugin Lingui de Vite les compile à la volée.
export async function activate(locale) {
  const { messages } = await import(`./locales/${locale}/messages.po`);
  i18n.load(locale, messages);
  i18n.activate(locale);
  document.documentElement.lang = locale;
  localStorage.setItem(STORAGE_KEY, locale);
}

export { i18n, I18nProvider };
