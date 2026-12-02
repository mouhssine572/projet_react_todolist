import { describe, it, expect } from "vitest";
import { createSearch } from "./search";

describe("recherche par mots-clés", () => {
  const text = "Préparer l'anniversaire de ma Sœur";

  it("ignore les accents, les majuscules et l'ordre des mots", () => {
    expect(createSearch("soeur PREPARER")(text)).toBe(true);
    expect(createSearch("  anniv ")(text)).toBe(true);
  });

  it("demande tous les mots", () => {
    expect(createSearch("anniversaire frère")(text)).toBe(false);
  });

  it("laisse tout passer quand la recherche est vide", () => {
    expect(createSearch("  ")(text)).toBe(true);
  });
});
