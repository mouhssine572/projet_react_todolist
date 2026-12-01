import { describe, it, expect, beforeAll, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { i18n, I18nProvider, activate } from "../../i18n";
import { TodoProvider } from "../../contexts/TodoProvider";
import TodoList from "./TodoList";

function renderTodoList() {
  return render(
    <MemoryRouter initialEntries={["/todos"]}>
      <I18nProvider i18n={i18n}>
        <TodoProvider>
          <Routes>
            <Route path="/todos" element={<TodoList />} />
            <Route path="/todos/:listId" element={<TodoList />} />
          </Routes>
        </TodoProvider>
      </I18nProvider>
    </MemoryRouter>,
  );
}

const storedTodos = () => JSON.parse(localStorage.getItem("todolist.todos"));
const storedLists = () =>
  JSON.parse(localStorage.getItem("todolist.lists") ?? "[]");
const pageTitle = () => screen.getByRole("heading", { level: 1 });

async function addTodo(user, text) {
  await user.type(
    await screen.findByLabelText("Entrez votre prochaine tâche ..."),
    `${text}{Enter}`,
  );
  return screen.findByText(text);
}

async function createList(user, name) {
  await user.type(
    await screen.findByLabelText("Nouvelle liste"),
    `${name}{Enter}`,
  );
  await screen.findByRole("heading", { level: 1, name });
}

describe("TodoList", () => {
  beforeAll(() => activate("fr"));

  it("ajoute une tâche et la conserve après rechargement", async () => {
    const user = userEvent.setup();
    const { unmount } = renderTodoList();
    await addTodo(user, "Réviser React");

    unmount();
    renderTodoList();
    expect(await screen.findByText("Réviser React")).toBeInTheDocument();
  });

  it("ajoute une tâche avec une échéance et une priorité", async () => {
    const user = userEvent.setup();
    renderTodoList();
    await user.type(await screen.findByLabelText("Échéance"), "2030-05-14");
    await user.selectOptions(screen.getByLabelText("Priorité"), "Haute");
    await addTodo(user, "Rendre le rapport");

    expect(screen.getByText("14 mai 2030")).toBeInTheDocument();
    expect(screen.getByText("Haute", { selector: "span" })).toHaveClass(
      "priority-badge",
    );
    const [saved] = storedTodos();
    expect(saved).toMatchObject({ dueDate: "2030-05-14", priority: "high" });
  });

  it("coche, modifie (texte, date, priorité) puis supprime une tâche", async () => {
    const user = userEvent.setup();
    renderTodoList();
    await addTodo(user, "Faire les courses");

    // Cocher
    await user.click(
      screen.getByRole("checkbox", { name: "Faire les courses" }),
    );
    expect(screen.getByRole("checkbox")).toBeChecked();

    // Modifier avec le bouton crayon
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

    // Supprimer
    await user.click(screen.getByRole("button", { name: "Supprimer" }));
    expect(screen.queryByText("Faire les courses bio")).not.toBeInTheDocument();
    expect(storedTodos()).toEqual([]);
  });

  it("annule l'édition avec Échap", async () => {
    const user = userEvent.setup();
    renderTodoList();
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
    renderTodoList();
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

  it("crée des listes et sous-listes, y range des tâches puis les supprime", async () => {
    const user = userEvent.setup();
    renderTodoList();

    // Nouvelle liste : on arrive dessus, la tâche ajoutée y est rangée
    await createList(user, "Travail");
    await addTodo(user, "Préparer la réunion");
    const travail = storedLists()[0];
    expect(storedTodos()[0].listId).toBe(travail.id);

    // Sous-liste
    await user.click(
      screen.getByRole("button", { name: "Ajouter une sous-liste à Travail" }),
    );
    await user.type(
      screen.getByLabelText("Nouvelle sous-liste"),
      "Projet A{Enter}",
    );
    expect(
      await screen.findByRole("heading", { level: 1, name: "Projet A" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Travail", { selector: ".breadcrumb a" }),
    ).toBeInTheDocument();
    expect(storedLists()[1]).toMatchObject({
      name: "Projet A",
      parentId: travail.id,
    });
    await addTodo(user, "Écrire les specs");

    // Vue "Toutes les tâches" : tâches regroupées par liste
    await user.click(screen.getByRole("link", { name: "Toutes les tâches" }));
    expect(pageTitle()).toHaveTextContent("Toutes les tâches");
    expect(
      screen.getByRole("heading", { level: 2, name: "Travail › Projet A" }),
    ).toBeInTheDocument();

    // Supprimer "Travail" supprime aussi "Projet A" et toutes leurs tâches
    vi.spyOn(window, "confirm").mockReturnValue(true);
    await user.click(
      screen.getByRole("button", { name: "Supprimer la liste Travail" }),
    );
    expect(storedLists()).toEqual([]);
    expect(storedTodos()).toEqual([]);
    expect(screen.getByText("Aucune tâche affichée.")).toBeInTheDocument();
    vi.restoreAllMocks();
  });

  it("renomme une liste", async () => {
    const user = userEvent.setup();
    renderTodoList();
    await createList(user, "Courses");

    await user.click(
      screen.getByRole("button", { name: "Renommer la liste Courses" }),
    );
    const input = screen.getByRole("textbox", {
      name: "Renommer la liste Courses",
    });
    await user.clear(input);
    await user.type(input, "Supermarché{Enter}");

    expect(pageTitle()).toHaveTextContent("Supermarché");
    expect(storedLists()[0].name).toBe("Supermarché");
  });
});
