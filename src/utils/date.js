// Les dates d'échéance sont stockées en texte "AAAA-MM-JJ" (jour local, sans heure).
// On évite toISOString(), qui convertit en UTC et peut décaler d'un jour.

export function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function todayKey() {
  return toDateKey(new Date());
}

// "2026-12-01" -> Date locale du 1er décembre 2026 à minuit
export function fromDateKey(key) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

// Affiche une date selon la langue active, ex. "1 déc. 2026" / "Dec 1, 2026"
export function formatDateKey(key, locale) {
  return fromDateKey(key).toLocaleDateString(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// Part de la journée restante (la journée commence à 00h00).
// La fin de journée est calculée par date (et non +24 h) pour gérer
// les changements d'heure, où une journée dure 23 h ou 25 h.
export function getDayProgress(now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const total = end - start;
  const remaining = end - now;
  const totalMinutesLeft = Math.ceil(remaining / 60000);
  return {
    remainingPercent: Math.round((remaining / total) * 100),
    remainingHours: Math.floor(totalMinutesLeft / 60),
    remainingMinutes: totalMinutesLeft % 60,
  };
}

export function addDays(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

// Lundi de la semaine contenant la date (la semaine commence le lundi)
export function startOfWeek(date) {
  const day = date.getDay(); // 0 = dimanche … 6 = samedi
  return addDays(date, day === 0 ? -6 : 1 - day);
}

// Du lundi au vendredi de la semaine en cours
export function getWorkWeekKeys(now = new Date()) {
  const monday = startOfWeek(now);
  return [0, 1, 2, 3, 4].map((i) => toDateKey(addDays(monday, i)));
}

// Samedi et dimanche de la semaine en cours
export function getWeekendKeys(now = new Date()) {
  const monday = startOfWeek(now);
  return [5, 6].map((i) => toDateKey(addDays(monday, i)));
}

// Tous les jours du mois en cours
export function getMonthKeys(now = new Date()) {
  const daysInMonth = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    0,
  ).getDate();
  return Array.from({ length: daysInMonth }, (_, i) =>
    toDateKey(new Date(now.getFullYear(), now.getMonth(), i + 1)),
  );
}

// Intitulé d'un jour, ex. "mercredi 2 décembre" / "Wednesday, December 2"
export function formatDayHeading(key, locale) {
  return fromDateKey(key).toLocaleDateString(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}
