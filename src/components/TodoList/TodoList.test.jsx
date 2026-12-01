import { describe, it, expect, beforeAll } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { activate } from "../../i18n";
import { renderApp, storedTodos } from "../../test/renderApp";

async function addTodo(user, text) {
  await user.type(
    await screen.findByLabelText("Entrez votre prochaine tâche ..."),
    `${text}{Enter}`,
  );
  return screen.findByText(text);
}

describe("Page Tâches", () => {
  beforeAll(() => activate("fr"));

  it("ajoute une tâche et la conserve après rechargement", async () => {
    const user = userEvent.setup();
    const { unmount } = renderApp("/todos");
    await addTodo(user, "Réviser React");

    unmount();
    renderApp("/todos");
    expect(await screen.findByText("Réviser React")).toBeInTheDocument();
  });

  it("ajoute une tâche avec une échéance et une priorité", async () => {
    const user = userEvent.setup();
    renderApp("/todos");
    await user.type(await screen.findByLabelText("Échéance"), "2030-05-14");
    await user.selectOptions(screen.getByLabelText("Priorité"), "Haute");
    await addTodo(user, "Rendre le rapport");

    expect(screen.getByText("14 mai 2030")).toBeInTheDocument();
    expect(screen.getByText("Haute", { selector: "span" })).toHaveClass(
      "priority-badge",
    );
    expect(storedTodos()[0]).toMatchObject({
      dueDate: "2030-05-14",
      priority: "high",
    });
  });

  it("coche, modifie (texte, date, priorité) puis supprime une tâche", async () => {
    const user = userEvent.setup();
    renderApp("/todos");
    await addTodo(user, "Faire les courses");

    await user.click(
      screen.getByRole("checkbox", { name: "Faire les courses" }),
    );
    expect(screen.getByRole("checkbox")).toBeChecked();

    await user.click(screen.getByRole("button", { name: "Modifier" }));
    const text = screen.getByRole("textbox", { name: "Modifier la tâche" });
    await user.clear(text);
    await user.type(text, "Faire les courses bio");
    const editForm = text.closest("form");
    await user.type(within(editForm).getByLabelText("Échéance"), "2031-01-02");
    await user.selectOptions(
      within(editForm).getByLabelText("Priorité"),
      "Basse",
    );
    await user.click(
      within(editForm).getByRole("button", { name: "Enregistrer" }),
    );

    expect(screen.getByText("Faire les courses bio")).toBeInTheDocument();
    expect(screen.getByText("2 janv. 2031")).toBeInTheDocument();
    expect(storedTodos()[0]).toMatchObject({
      text: "Faire les courses bio",
      dueDate: "2031-01-02",
      priority: "low",
    });

    await user.click(screen.getByRole("button", { name: "Supprimer" }));
    expect(screen.queryByText("Faire les courses bio")).not.toBeInTheDocument();
    expect(storedTodos()).toEqual([]);
  });

  it("annule l'édition avec Échap", async () => {
    const user = userEvent.setup();
    renderApp("/todos");
    const text = await addTodo(user, "Appeler le garage");

    text.focus();
    await user.keyboard("{Enter}");
    await user.type(
      screen.getByRole("textbox", { name: "Modifier la tâche" }),
      " demain{Escape}",
    );
    expect(screen.getByText("Appeler le garage")).toBeInTheDocument();
  });

  it("trie les tâches par priorité", async () => {
    const user = userEvent.setup();
    renderApp("/todos");
    await user.selectOptions(await screen.findByLabelText("Priorité"), "Basse");
    await addTodo(user, "Tâche basse");
    await user.selectOptions(screen.getByLabelText("Priorité"), "Haute");
    await addTodo(user, "Tâche haute");

    await user.selectOptions(screen.getByLabelText("Trier par"), "priority");
    const names = screen
      .getAllByRole("checkbox")
      .map((box) => box.getAttribute("aria-label"));
    expect(names).toEqual(["Tâche haute", "Tâche basse"]);
  });

  it("regroupe les tâches par liste", async () => {
    renderApp("/todos", {
      lists: [
        { id: "travail", name: "Travail", parentId: null },
        { id: "projet", name: "Projet A", parentId: "travail" },
      ],
      todos: [
        { id: "1", text: "Écrire les specs", listId: "projet" },
        { id: "2", text: "Acheter du pain", listId: null },
      ],
    });

    const projet = await screen.findByRole("heading", {
      level: 2,
      name: "Travail › Projet A",
    });
    expect(
      within(projet.closest("section")).getByText("Écrire les specs"),
    ).toBeInTheDocument();
    const none = screen.getByRole("heading", { level: 2, name: "Sans liste" });
    expect(
      within(none.closest("section")).getByText("Acheter du pain"),
    ).toBeInTheDocument();
  });

  it("propose la liste passée dans l'adresse pour la nouvelle tâche", async () => {
    const user = userEvent.setup();
    renderApp("/todos?list=courses", {
      lists: [{ id: "courses", name: "Courses", parentId: null }],
    });

    // La liste est présélectionnée une fois les listes chargées
    await waitFor(() =>
      expect(screen.getByLabelText("Liste")).toHaveValue("courses"),
    );
    await addTodo(user, "Lait");
    expect(storedTodos()[0].listId).toBe("courses");
  });

  it("archive une tâche, ou toutes les tâches terminées", async () => {
    const user = userEvent.setup();
    renderApp("/todos", {
      todos: [
        { id: "1", text: "À archiver", completed: false },
        { id: "2", text: "Terminée 1", completed: true },
        { id: "3", text: "Terminée 2", completed: true },
        { id: "4", text: "En cours", completed: false },
      ],
    });

    const item = (await screen.findByText("À archiver")).closest(
      ".todo-container",
    );
    await user.click(within(item).getByRole("button", { name: "Archiver" }));
    expect(screen.queryByText("À archiver")).not.toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Archiver les tâches terminées" }),
    );
    expect(screen.queryByText("Terminée 1")).not.toBeInTheDocument();
    expect(screen.queryByText("Terminée 2")).not.toBeInTheDocument();
    expect(screen.getByText("En cours")).toBeInTheDocument();

    const archived = storedTodos()
      .filter((todo) => todo.archived)
      .map((todo) => todo.id);
    expect(archived).toEqual(["1", "2", "3"]);
  });
});
