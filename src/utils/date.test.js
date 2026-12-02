import { describe, it, expect } from "vitest";
import {
  toDateKey,
  fromDateKey,
  getPeriodProgress,
  getWorkWeekKeys,
  getWeekendKeys,
  getPeriodKeys,
  getMonthWeeks,
} from "./date";

describe("utilitaires de date", () => {
  it("formate une date locale en AAAA-MM-JJ", () => {
    // 23h30 le 31 décembre : toISOString() donnerait parfois le lendemain (UTC)
    expect(toDateKey(new Date(2026, 11, 31, 23, 30))).toBe("2026-12-31");
  });

  it("fait l'aller-retour entre clé et date", () => {
    expect(toDateKey(fromDateKey("2026-02-03"))).toBe("2026-02-03");
  });
});

describe("getPeriodProgress", () => {
  it("journée : à 00h00, tout reste ; à 15h00, il reste 9 h (38 %)", () => {
    expect(getPeriodProgress("day", new Date(2026, 5, 10, 0, 0))).toMatchObject(
      { remainingPercent: 100, totalMinutes: 24 * 60 },
    );
    expect(
      getPeriodProgress("day", new Date(2026, 5, 10, 15, 0)),
    ).toMatchObject({ remainingPercent: 38, days: 0, hours: 9, minutes: 0 });
  });

  it("journée : à 22h30, il reste 1 h 30", () => {
    expect(
      getPeriodProgress("day", new Date(2026, 5, 10, 22, 30)),
    ).toMatchObject({ hours: 1, minutes: 30 });
  });

  it("semaine : du lundi 00h00 au dimanche minuit", () => {
    // Mercredi 2 décembre 2026 à midi : il reste 4 j 12 h sur 7 jours
    const progress = getPeriodProgress("week", new Date(2026, 11, 2, 12, 0));
    expect(progress).toMatchObject({ days: 4, hours: 12, minutes: 0 });
    expect(progress.remainingPercent).toBe(64);
  });

  it("mois : le 1er à 00h00, tout le mois reste", () => {
    expect(
      getPeriodProgress("month", new Date(2026, 1, 1, 0, 0)),
    ).toMatchObject({ remainingPercent: 100, days: 28, hours: 0 });
  });

  it("année : le 1er décembre, il reste 31 jours (8 %)", () => {
    expect(
      getPeriodProgress("year", new Date(2026, 11, 1, 0, 0)),
    ).toMatchObject({ remainingPercent: 8, days: 31, hours: 0 });
  });
});

describe("périodes du planning", () => {
  // Mercredi 2 décembre 2026
  const wednesday = new Date(2026, 11, 2, 10, 0);

  it("donne les jours du lundi au vendredi de la semaine", () => {
    expect(getWorkWeekKeys(wednesday)).toEqual([
      "2026-11-30",
      "2026-12-01",
      "2026-12-02",
      "2026-12-03",
      "2026-12-04",
    ]);
  });

  it("donne le samedi et le dimanche de la semaine", () => {
    expect(getWeekendKeys(wednesday)).toEqual(["2026-12-05", "2026-12-06"]);
  });

  it("un dimanche appartient à la semaine qui se termine ce jour-là", () => {
    const sunday = new Date(2026, 11, 6);
    expect(getWorkWeekKeys(sunday)[0]).toBe("2026-11-30");
    expect(getWeekendKeys(sunday)).toEqual(["2026-12-05", "2026-12-06"]);
  });

  it("donne tous les jours du mois, y compris en février bissextile", () => {
    const december = getPeriodKeys("month", wednesday);
    expect(december).toHaveLength(31);
    expect(december[0]).toBe("2026-12-01");
    expect(december.at(-1)).toBe("2026-12-31");
    expect(getPeriodKeys("month", new Date(2028, 1, 10))).toHaveLength(29);
  });

  it("mois en quatre semaines : la dernière va jusqu'à la fin du mois", () => {
    const weeks = getMonthWeeks(wednesday);
    expect(weeks.map((days) => days.length)).toEqual([7, 7, 7, 10]);
    expect(weeks[3][0]).toBe("2026-12-22");
    expect(weeks.flat()).toEqual(getPeriodKeys("month", wednesday));
  });

  it("semestre : de janvier à juin, puis de juillet à décembre", () => {
    const first = getPeriodKeys("semester", new Date(2026, 5, 30, 23, 30));
    expect(first).toHaveLength(181);
    expect(first[0]).toBe("2026-01-01");
    expect(first.at(-1)).toBe("2026-06-30");

    const second = getPeriodKeys("semester", new Date(2026, 6, 1));
    expect(second).toHaveLength(184);
    expect(second[0]).toBe("2026-07-01");
    expect(second.at(-1)).toBe("2026-12-31");
  });

  it("année : du 1er janvier au 31 décembre", () => {
    const year = getPeriodKeys("year", wednesday);
    expect(year).toHaveLength(365);
    expect(year[0]).toBe("2026-01-01");
    expect(year.at(-1)).toBe("2026-12-31");
  });
});
