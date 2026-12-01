import { describe, it, expect } from "vitest";
import { getDescendantIds, getListPath, flattenListTree } from "./lists";

const lists = [
  { id: "travail", name: "Travail", parentId: null },
  { id: "projetA", name: "Projet A", parentId: "travail" },
  { id: "specs", name: "Specs", parentId: "projetA" },
  { id: "perso", name: "Perso", parentId: null },
];

describe("utilitaires de listes", () => {
  it("trouve toutes les sous-listes, à tous les niveaux", () => {
    expect(getDescendantIds(lists, "travail")).toEqual([
      "travail",
      "projetA",
      "specs",
    ]);
  });

  it("donne le chemin depuis la racine", () => {
    expect(getListPath(lists, "specs").map((l) => l.name)).toEqual([
      "Travail",
      "Projet A",
      "Specs",
    ]);
  });

  it("aplatit l'arbre dans l'ordre d'affichage avec la profondeur", () => {
    expect(flattenListTree(lists).map((l) => [l.id, l.depth])).toEqual([
      ["travail", 0],
      ["projetA", 1],
      ["specs", 2],
      ["perso", 0],
    ]);
  });
});
