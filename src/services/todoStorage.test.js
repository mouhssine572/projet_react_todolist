import { describe, it, expect } from "vitest";
import { fetchTodos, createTodo, updateTodo, deleteTodo } from "./todoStorage";

describe("todoStorage", () => {
  it("renvoie une liste vide au premier lancement", async () => {
    expect(await fetchTodos()).toEqual([]);
  });

  it("enregistre, modifie et supprime une tâche", async () => {
    const created = await createTodo("Acheter du pain");
    expect(await fetchTodos()).toEqual([created]);

    await updateTodo(created.id, { completed: true });
    expect((await fetchTodos())[0].completed).toBe(true);

    await deleteTodo(created.id);
    expect(await fetchTodos()).toEqual([]);
  });

  it("lève une erreur pour une tâche inexistante", async () => {
    await expect(updateTodo("inconnue", { text: "x" })).rejects.toThrow();
  });
});
