import { describe, it, expect } from "vitest";
import { todoReducer, initialState, TODO_ACTIONS } from "./TodoReducers";

const todo = (id, completed = false) => ({ id, text: `T${id}`, completed });

describe("todoReducer", () => {
  it("ajoute une tâche", () => {
    const state = todoReducer(initialState, {
      type: TODO_ACTIONS.ADD,
      payload: todo("1"),
    });
    expect(state.todos).toEqual([todo("1")]);
  });

  it("met à jour uniquement la tâche visée", () => {
    const state = { ...initialState, todos: [todo("1"), todo("2")] };
    const next = todoReducer(state, {
      type: TODO_ACTIONS.APPLY_CHANGES,
      payload: { update: [{ id: "2", fields: { completed: true } }] },
    });
    expect(next.todos).toEqual([todo("1"), todo("2", true)]);
  });

  it("supprime une tâche", () => {
    const state = { ...initialState, todos: [todo("1"), todo("2")] };
    const next = todoReducer(state, {
      type: TODO_ACTIONS.DELETE,
      payload: "1",
    });
    expect(next.todos).toEqual([todo("2")]);
  });

  it("supprime aussi les sous-tâches de la tâche", () => {
    const state = {
      ...initialState,
      todos: [
        todo("1"),
        { ...todo("2"), parentId: "1" },
        { ...todo("3"), parentId: "2" },
        todo("4"),
      ],
    };
    const next = todoReducer(state, {
      type: TODO_ACTIONS.DELETE,
      payload: "1",
    });
    expect(next.todos.map((t) => t.id)).toEqual(["4"]);
  });

  it("supprime des listes et les tâches qu'elles contiennent", () => {
    const state = {
      ...initialState,
      lists: [{ id: "a" }, { id: "b" }],
      todos: [
        { ...todo("1"), listId: "a" },
        { ...todo("2"), listId: "b" },
        { ...todo("3"), listId: null },
      ],
    };
    const next = todoReducer(state, {
      type: TODO_ACTIONS.DELETE_LISTS,
      payload: ["a"],
    });
    expect(next.lists).toEqual([{ id: "b" }]);
    expect(next.todos.map((t) => t.id)).toEqual(["2", "3"]);
  });

  it("ne modifie pas l'état pour une action inconnue", () => {
    expect(todoReducer(initialState, { type: "INCONNUE" })).toBe(initialState);
  });
});
