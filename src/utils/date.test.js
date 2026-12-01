import { describe, it, expect } from "vitest";
import { toDateKey, fromDateKey } from "./date";

describe("utilitaires de date", () => {
  it("formate une date locale en AAAA-MM-JJ", () => {
    // 23h30 le 31 décembre : toISOString() donnerait parfois le lendemain (UTC)
    expect(toDateKey(new Date(2026, 11, 31, 23, 30))).toBe("2026-12-31");
  });

  it("fait l'aller-retour entre clé et date", () => {
    expect(toDateKey(fromDateKey("2026-02-03"))).toBe("2026-02-03");
  });
});
