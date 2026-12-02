import { describe, it, expect } from "vitest";
import {
  fetchTodos,
  createTodo,
  updateTodo,
  deleteTodo,
  saveTodoChanges,
  fetchLists,
  createList,
  deleteList,
} from "./todoStorage";

describe("todoStorage — tâches", () => {
  it("renvoie une liste vide au premier lancement", async () => {
    expect(await fetchTodos()).toEqual([]);
  });

  it("enregistre, modifie et supprime une tâche", async () => {
    const created = await createTodo({ text: "Acheter du pain" });
    expect(await fetchTodos()).toEqual([created]);

    await updateTodo(created.id, { completed: true });
    expect((await fetchTodos())[0].completed).toBe(true);

    await deleteTodo(created.id);
    expect(await fetchTodos()).toEqual([]);
  });

  it("supprime une tâche avec ses sous-tâches, à tous les niveaux", async () => {
    const projet = await createTodo({ text: "Projet" });
    const etape = await createTodo({ text: "Étape", parentId: projet.id });
    await createTodo({ text: "Détail", parentId: etape.id });
    const autre = await createTodo({ text: "Autre" });

    await deleteTodo(projet.id);
    expect(await fetchTodos()).toEqual([autre]);
  });

  it("enregistre plusieurs changements, tous ou aucun", async () => {
    const a = await createTodo({ text: "A" });
    const b = await createTodo({ text: "B" });
    await saveTodoChanges({
      create: [{ id: "c", text: "C" }],
      update: [{ id: a.id, fields: { text: "A2" } }],
      remove: [b.id],
    });
    expect((await fetchTodos()).map((todo) => todo.text)).toEqual(["A2", "C"]);

    await expect(
      saveTodoChanges({
        remove: ["c"],
        update: [{ id: "inconnue", fields: {} }],
      }),
    ).rejects.toThrow();
    expect(await fetchTodos()).toHaveLength(2);
  });

  it("lève une erreur pour une tâche inexistante", async () => {
    await expect(updateTodo("inconnue", { text: "x" })).rejects.toThrow();
  });
});

describe("todoStorage — listes", () => {
  it("supprime une liste avec ses sous-listes et leurs tâches", async () => {
    const travail = await createList("Travail");
    const projet = await createList("Projet", travail.id);
    const perso = await createList("Perso");
    await createTodo({ text: "Dans travail", listId: travail.id });
    await createTodo({ text: "Dans projet", listId: projet.id });
    const kept = await createTodo({ text: "Dans perso", listId: perso.id });
    const free = await createTodo({ text: "Sans liste" });

    await deleteList(travail.id);

    expect(await fetchLists()).toEqual([perso]);
    expect(await fetchTodos()).toEqual([kept, free]);
  });
});
