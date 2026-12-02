import { describe, it, expect } from "vitest";
import { nestTodos } from "./subtasks";

const nested = (todos) =>
  nestTodos(todos).map(({ todo, depth }) => [todo.id, depth]);

describe("nestTodos", () => {
  it("place les sous-tâches sous leur mère, sur plusieurs niveaux", () => {
    expect(
      nested([
        { id: "detail", parentId: "etape" },
        { id: "autre" },
        { id: "projet", parentId: null },
        { id: "etape", parentId: "projet" },
      ]),
    ).toEqual([
      ["autre", 0],
      ["projet", 0],
      ["etape", 1],
      ["detail", 2],
    ]);
  });

  it("garde au premier niveau une sous-tâche dont la mère est absente", () => {
    expect(nested([{ id: "a", parentId: "ailleurs" }])).toEqual([["a", 0]]);
  });
});
