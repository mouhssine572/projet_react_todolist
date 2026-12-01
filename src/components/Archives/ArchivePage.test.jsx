import { describe, it, expect, beforeAll, afterEach, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { activate } from "../../i18n";
import { renderApp, storedTodos } from "../../test/renderApp";

const todos = [
  { id: "1", text: "Vieille tâche", completed: true, archived: true },
  { id: "2", text: "Abandonnée", completed: false, archived: true },
  { id: "3", text: "Toujours active", completed: false },
];

const itemOf = (text) => screen.getByText(text).closest("li");

describe("Page Archives", () => {
  beforeAll(() => activate("fr"));
  afterEach(() => vi.restoreAllMocks());

  it("n'affiche que les tâches archivées", async () => {
    renderApp("/archives", { todos });
    expect(await screen.findByText("Vieille tâche")).toBeInTheDocument();
    expect(screen.getByText("Abandonnée")).toBeInTheDocument();
    expect(screen.queryByText("Toujours active")).not.toBeInTheDocument();
  });

  it("restaure une tâche", async () => {
    const user = userEvent.setup();
    renderApp("/archives", { todos });

    await screen.findByText("Vieille tâche");
    await user.click(
      within(itemOf("Vieille tâche")).getByRole("button", {
        name: "Restaurer",
      }),
    );

    expect(screen.queryByText("Vieille tâche")).not.toBeInTheDocument();
    expect(storedTodos().find((t) => t.id === "1").archived).toBe(false);
  });

  it("supprime définitivement une tâche, puis vide les archives", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "confirm").mockReturnValue(true);
    renderApp("/archives", { todos });

    await screen.findByText("Abandonnée");
    await user.click(
      screen.getByRole("button", {
        name: "Supprimer définitivement Abandonnée",
      }),
    );
    expect(storedTodos().map((t) => t.id)).toEqual(["1", "3"]);

    await user.click(
      screen.getByRole("button", { name: "Vider les archives" }),
    );
    expect(storedTodos().map((t) => t.id)).toEqual(["3"]);
    expect(screen.getByText("Aucune tâche archivée.")).toBeInTheDocument();
  });
});
