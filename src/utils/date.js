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

// Tâche non terminée dont l'échéance est passée
export function isOverdue({ completed, archived, dueDate }) {
  return Boolean(!completed && !archived && dueDate && dueDate < todayKey());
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

// Début et fin d'une période contenant la date : "day", "week" (du lundi
// au dimanche), "month", "semester" (janvier à juin ou juillet à décembre)
// ou "year". Les bornes sont calculées par date (et non en ajoutant 24 h)
// pour gérer les changements d'heure.
export function getPeriodBounds(period, now = new Date()) {
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();
  switch (period) {
    case "week": {
      const start = startOfWeek(now);
      return { start, end: addDays(start, 7) };
    }
    case "month":
      return { start: new Date(y, m, 1), end: new Date(y, m + 1, 1) };
    case "semester": {
      const firstMonth = m < 6 ? 0 : 6;
      return {
        start: new Date(y, firstMonth, 1),
        end: new Date(y, firstMonth + 6, 1),
      };
    }
    case "year":
      return { start: new Date(y, 0, 1), end: new Date(y + 1, 0, 1) };
    default:
      return { start: new Date(y, m, d), end: new Date(y, m, d + 1) };
  }
}

// Part restante d'une période (en %) et temps restant, découpé en
// jours / heures / minutes (totalMinutes : le total, en minutes)
export function getPeriodProgress(period, now = new Date()) {
  const { start, end } = getPeriodBounds(period, now);
  const remaining = end - now;
  const totalMinutes = Math.ceil(remaining / 60000);
  return {
    remainingPercent: Math.round((remaining / (end - start)) * 100),
    totalMinutes,
    days: Math.floor(totalMinutes / 1440),
    hours: Math.floor((totalMinutes % 1440) / 60),
    minutes: totalMinutes % 60,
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

// Tous les jours de la période en cours (voir getPeriodBounds)
export function getPeriodKeys(period, now = new Date()) {
  const { start, end } = getPeriodBounds(period, now);
  const keys = [];
  for (let day = start; day < end; day = addDays(day, 1)) {
    keys.push(toDateKey(day));
  }
  return keys;
}

// Le mois en quatre semaines : 1-7, 8-14, 15-21, et du 22 à la fin du mois
export function getMonthWeeks(now = new Date()) {
  const days = getPeriodKeys("month", now);
  return [
    days.slice(0, 7),
    days.slice(7, 14),
    days.slice(14, 21),
    days.slice(21),
  ];
}

// Intitulé d'un jour, ex. "mercredi 2 décembre" / "Wednesday, December 2"
export function formatDayHeading(key, locale) {
  return fromDateKey(key).toLocaleDateString(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}
