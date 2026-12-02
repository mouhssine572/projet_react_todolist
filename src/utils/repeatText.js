import { fromDateKey } from "./date";

// Appels explicites à i18n._ pour que `yarn extract` trouve les textes

export function repeatLabel(i18n, freq) {
  switch (freq) {
    case "daily":
      return i18n._("repeat.daily");
    case "weekdays":
      return i18n._("repeat.weekdays");
    case "weekly":
      return i18n._("repeat.weekly");
    case "monthly":
      return i18n._("repeat.monthly");
    case "yearly":
      return i18n._("repeat.yearly");
    default:
      return i18n._("repeat.never");
  }
}

// "Faite 3 fois · manquée 1 fois"
export function repeatCountText(i18n, { done, missed }) {
  return i18n._("repeat.count", { done, missed });
}

export function repeatDate(i18n, dateKey) {
  return fromDateKey(dateKey).toLocaleDateString(i18n.locale, {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

// "Dernière fois (mer. 2 déc.) : manquée"
export function repeatLastText(i18n, last) {
  if (!last) return i18n._("repeat.last.none");
  const date = repeatDate(i18n, last.date);
  switch (last.status) {
    case "done":
      return i18n._("repeat.last.done", { date });
    case "missed":
      return i18n._("repeat.last.missed", { date });
    default:
      return i18n._("repeat.last.late", { date });
  }
}
