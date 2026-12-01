export const PRIORITIES = ["high", "medium", "low"];

const RANK = { high: 0, medium: 1, low: 2 };

// Plus le rang est petit, plus la tâche est prioritaire (sans priorité = en dernier)
export function priorityRank(priority) {
  return RANK[priority] ?? PRIORITIES.length;
}

// Appels explicites à i18n._ pour que `yarn extract` trouve les textes
export function priorityLabel(i18n, priority) {
  switch (priority) {
    case "high":
      return i18n._("priority.high");
    case "medium":
      return i18n._("priority.medium");
    case "low":
      return i18n._("priority.low");
    default:
      return i18n._("priority.none");
  }
}
