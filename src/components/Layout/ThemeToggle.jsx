import { useState } from "react";
import { useLingui } from "@lingui/react";
import { Moon, Sun } from "lucide-react";
import { getTheme, saveTheme } from "../../theme";

export default function ThemeToggle() {
  const { i18n } = useLingui();
  const [theme, setTheme] = useState(getTheme);
  const isDark = theme === "dark";
  const Icon = isDark ? Sun : Moon;

  const toggle = () => {
    const next = isDark ? "light" : "dark";
    saveTheme(next);
    setTheme(next);
  };

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-pressed={isDark}
      aria-label={i18n._("app.darkMode")}
      title={i18n._("app.darkMode")}
      onClick={toggle}
    >
      <Icon size={16} aria-hidden="true" />
    </button>
  );
}
