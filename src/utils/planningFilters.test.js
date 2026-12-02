import { describe, it, expect } from "vitest";
import { createTodoFilter, readFilters } from "./planningFilters";

const lists = [
  { id: "maison", parentId: null },
  { id: "courses", parentId: "maison" },
  { id: "travail", parentId: null },
];
const todos = [
  { id: "fete", milestone: true, priority: "high", listId: "maison" },
  { id: "gateau", parentId: "fete", priority: "low", listId: "courses" },
  { id: "bougies", parentId: "gateau", priority: null, listId: null },
  { id: "rapport", priority: "high", listId: "travail" },
];

const filtered = (query) => {
  const filters = readFilters(new URLSearchParams(query), lists);
  return todos
    .filter(createTodoFilter(filters, { todos, lists }))
    .map((todo) => todo.id);
};

describe("filtres du planning", () => {
  it("sans filtre, ou avec des valeurs inconnues : toutes les tâches", () => {
    expect(filtered("")).toHaveLength(4);
    expect(filtered("list=supprimee&priority=urgent")).toHaveLength(4);
  });

  it("liste : avec ses sous-listes, ou les tâches sans liste", () => {
    expect(filtered("list=maison")).toEqual(["fete", "gateau"]);
    expect(filtered("list=none")).toEqual(["bougies"]);
  });

  it("priorité", () => {
    expect(filtered("priority=high")).toEqual(["fete", "rapport"]);
    expect(filtered("priority=none")).toEqual(["bougies"]);
  });

  it("tâches phares, leurs sous-tâches à tous les niveaux, ou les deux", () => {
    expect(filtered("milestones=1")).toEqual(["fete"]);
    expect(filtered("subtasks=1")).toEqual(["gateau", "bougies"]);
    expect(filtered("milestones=1&subtasks=1")).toEqual([
      "fete",
      "gateau",
      "bougies",
    ]);
  });

  it("les filtres se combinent", () => {
    expect(filtered("list=maison&subtasks=1")).toEqual(["gateau"]);
  });
});
