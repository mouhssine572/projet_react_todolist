// Moment de la journée d'une tâche : un quart de six heures (1 à 4), ou null

export const QUARTERS = [1, 2, 3, 4];

export function quarterOf(date) {
  return Math.floor(date.getHours() / 6) + 1;
}

// Appels explicites à i18n._ pour que `yarn extract` trouve les textes
export function quarterHours(i18n, quarter) {
  switch (quarter) {
    case 1:
      return i18n._("quarter.1");
    case 2:
      return i18n._("quarter.2");
    case 3:
      return i18n._("quarter.3");
    case 4:
      return i18n._("quarter.4");
    default:
      return i18n._("quarter.none");
  }
}
