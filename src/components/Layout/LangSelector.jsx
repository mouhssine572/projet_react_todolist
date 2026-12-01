import { useLingui } from "@lingui/react";
import { activate, LOCALES } from "../../i18n";

export default function LangSelector() {
  const { i18n } = useLingui();

  return (
    <div className="lang-selector">
      {LOCALES.map((locale) => (
        <button
          key={locale}
          type="button"
          aria-pressed={i18n.locale === locale}
          onClick={() => activate(locale)}
        >
          {locale.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
