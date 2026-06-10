import { i18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";

export async function activate(locale) {
  try {
    const { messages } = await import(`./locales/${locale}/messages.mjs`);
    i18n.load(locale, messages);
    i18n.activate(locale);
  } catch (error) {
    console.error(`Failed to load locale ${locale}`, error);
  }
}

export { i18n, I18nProvider };
