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
      type: TODO_ACTIONS.UPDATE,
      payload: { id: "2", fields: { completed: true } },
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

  it("ne modifie pas l'état pour une action inconnue", () => {
    expect(todoReducer(initialState, { type: "INCONNUE" })).toBe(initialState);
  });
});
