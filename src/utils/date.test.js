import { describe, it, expect } from "vitest";
import { toDateKey, fromDateKey, getDayProgress } from "./date";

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
