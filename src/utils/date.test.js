import { describe, it, expect } from "vitest";
import {
  toDateKey,
  fromDateKey,
  getDayProgress,
  getWorkWeekKeys,
  getWeekendKeys,
  getMonthKeys,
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

describe("getDayProgress", () => {
  it("à 00h00, toute la journée reste", () => {
    expect(getDayProgress(new Date(2026, 5, 10, 0, 0))).toEqual({
      remainingPercent: 100,
      remainingHours: 24,
      remainingMinutes: 0,
    });
  });

  it("à 15h00, il reste 9 h, soit 38 %", () => {
    expect(getDayProgress(new Date(2026, 5, 10, 15, 0))).toEqual({
      remainingPercent: 38,
      remainingHours: 9,
      remainingMinutes: 0,
    });
  });

  it("à 22h30, il reste 1 h 30", () => {
    const { remainingHours, remainingMinutes } = getDayProgress(
      new Date(2026, 5, 10, 22, 30),
    );
    expect([remainingHours, remainingMinutes]).toEqual([1, 30]);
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
    const december = getMonthKeys(wednesday);
    expect(december).toHaveLength(31);
    expect(december[0]).toBe("2026-12-01");
    expect(december.at(-1)).toBe("2026-12-31");
    expect(getMonthKeys(new Date(2028, 1, 10))).toHaveLength(29);
  });
});
