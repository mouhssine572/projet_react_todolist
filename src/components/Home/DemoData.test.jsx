import { describe, it, expect, beforeAll } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { activate } from "../../i18n";
import { renderApp, storedLists, storedTodos } from "../../test/renderApp";

describe("Exemples sur la page d'accueil", () => {
  beforeAll(() => activate("fr"));

  it("charge les exemples, puis les retire en gardant les tâches de l'utilisateur", async () => {
    const user = userEvent.setup();
    renderApp("/home");

    await user.click(
      await screen.findByRole("button", { name: "Charger des exemples" }),
    );
    const card = await screen.findByRole("region", { name: "Aujourd'hui" });
    expect(within(card).getByText("Tâches")).toBeInTheDocument();
    expect(storedTodos().length).toBeGreaterThan(20);
    expect(storedLists().length).toBeGreaterThan(5);

    // Une tâche ajoutée par l'utilisateur pendant la visite
    localStorage.setItem(
      "todolist.todos",
      JSON.stringify([
        ...storedTodos(),
        { id: "mine", text: "Ma tâche", completed: false },
      ]),
    );

    await user.click(
      screen.getByRole("button", { name: "Retirer les exemples" }),
    );
    expect(storedTodos().map((t) => t.id)).toEqual(["mine"]);
    expect(storedLists()).toEqual([]);
  });

  it("propose aussi les exemples quand l'utilisateur a déjà des tâches", async () => {
    const user = userEvent.setup();
    renderApp("/home", {
      todos: [{ id: "mine", text: "Ma tâche", completed: false }],
    });

    await user.click(
      await screen.findByRole("button", { name: "Charger des exemples" }),
    );
    await screen.findByRole("button", { name: "Retirer les exemples" });
    expect(storedTodos().some((t) => t.id === "mine")).toBe(true);
    expect(storedTodos().length).toBeGreaterThan(20);
  });
});
