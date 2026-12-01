import { describe, it, expect, beforeAll } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { i18n, I18nProvider, activate } from "../../i18n";
import { TodoProvider } from "../../contexts/TodoProvider";
import TodoList from "./TodoList";

function renderTodoList() {
  return render(
    <I18nProvider i18n={i18n}>
      <TodoProvider>
        <TodoList />
      </TodoProvider>
    </I18nProvider>,
  );
}

async function addTodo(user, text) {
  await user.type(screen.getByRole("textbox"), `${text}{Enter}`);
  return screen.findByText(text);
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

  it("ajoute une tâche avec une date d'échéance", async () => {
    const user = userEvent.setup();
    renderTodoList();
    await user.type(
      screen.getByLabelText("Échéance (facultatif)"),
      "2030-05-14",
    );
    await addTodo(user, "Rendre le rapport");

    expect(screen.getByText("14 mai 2030")).toBeInTheDocument();
    const [saved] = JSON.parse(localStorage.getItem("todolist.todos"));
    expect(saved.dueDate).toBe("2030-05-14");
  });

  it("coche, modifie puis supprime une tâche ajoutée", async () => {
    const user = userEvent.setup();
    renderTodoList();
    const text = await addTodo(user, "Faire les courses");

    // Cocher : ce cas échouait avec DummyJSON (404 sur les nouvelles tâches)
    await user.click(
      screen.getByRole("checkbox", { name: "Faire les courses" }),
    );
    expect(screen.getByRole("checkbox")).toBeChecked();
    expect(screen.queryByRole("status")).not.toHaveTextContent("Erreur");

    // Modifier au clavier
    text.focus();
    await user.keyboard("{Enter}");
    const input = screen.getByRole("textbox", { name: "Modifier la tâche" });
    await user.clear(input);
    await user.type(input, "Faire les courses bio{Enter}");
    expect(screen.getByText("Faire les courses bio")).toBeInTheDocument();

    // Supprimer
    const item = screen.getByText("Faire les courses bio").closest("div");
    await user.click(within(item).getByRole("button", { name: "Supprimer" }));
    expect(screen.queryByText("Faire les courses bio")).not.toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("todolist.todos"))).toEqual([]);
  });
});
