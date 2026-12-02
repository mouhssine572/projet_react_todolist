import { describe, it, expect, beforeAll, afterEach, vi } from "vitest";
import { act, fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { activate } from "../../i18n";
import { fetchTodos } from "../../services/todoStorage";
import { renderApp, storedTodos } from "../../test/renderApp";
import { todayKey } from "../../utils/date";

vi.mock("../../services/todoStorage", async (importOriginal) => {
  const storage = await importOriginal();
  return { ...storage, fetchTodos: vi.fn(storage.fetchTodos) };
});

const todos = [
  { id: "m", text: "Anniversaire", completed: false, dueDate: todayKey() },
  { id: "s", text: "Cadeau", completed: false, parentId: "m" },
  { id: "x", text: "Courses", completed: false, dueDate: todayKey() },
];
const ids = () =>
  storedTodos()
    .map((todo) => todo.id)
    .sort();
const failStorage = () =>
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("Stockage plein");
  });
const openAndDelete = async (user, name) => {
  await user.click(await screen.findByRole("button", { name }));
  await user.click(
    within(screen.getByRole("dialog")).getByRole("button", {
      name: "Supprimer",
    }),
  );
};

describe("Messages", () => {
  beforeAll(() => activate("fr"));
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("annule une suppression, sous-tâches comprises", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "confirm").mockReturnValue(true);
    renderApp("/planning", { todos });
    await openAndDelete(user, "Anniversaire");
    expect(ids()).toEqual(["x"]);

    expect(screen.getByText("« Anniversaire » supprimée")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Annuler" }));
    expect(ids()).toEqual(["m", "s", "x"]);
    expect(
      screen.getByRole("button", { name: "Anniversaire" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Annuler" })).toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("affiche aussi une erreur survenue après une suppression", async () => {
    const user = userEvent.setup();
    renderApp("/planning", { todos });
    await openAndDelete(user, "Courses");
    failStorage();
    await user.click(screen.getByRole("checkbox", { name: "Anniversaire" }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
  });

  it("le message disparaît après 8 secondes, sauf si la souris est dessus", async () => {
    renderApp("/planning", { todos });
    fireEvent.click(await screen.findByRole("button", { name: "Courses" }));
    vi.useFakeTimers();
    fireEvent.click(
      within(screen.getByRole("dialog")).getByRole("button", {
        name: "Supprimer",
      }),
    );
    const undo = () => screen.queryByRole("button", { name: "Annuler" });
    fireEvent.mouseEnter(undo().closest(".message"));
    act(() => vi.advanceTimersByTime(20000));
    expect(undo()).toBeInTheDocument();
    fireEvent.mouseLeave(undo().closest(".message"));
    act(() => vi.advanceTimersByTime(8000));
    expect(undo()).toBeNull();
  });

  it("affiche sur le planning une erreur d'enregistrement, et revient en arrière", async () => {
    const user = userEvent.setup();
    renderApp("/planning", { todos });
    const checkbox = await screen.findByRole("checkbox", { name: "Courses" });
    failStorage();
    await user.click(checkbox);

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Erreur : Stockage plein");
    expect(screen.getByRole("checkbox", { name: "Courses" })).not.toBeChecked();
    await user.click(
      within(alert).getByRole("button", { name: "Masquer le message" }),
    );
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("une suppression qui échoue n'est pas annulable", async () => {
    const user = userEvent.setup();
    renderApp("/planning", { todos });
    await screen.findByRole("button", { name: "Courses" });
    failStorage();
    await openAndDelete(user, "Courses");
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Annuler" })).toBeNull();
    expect(
      await screen.findByRole("button", { name: "Courses" }),
    ).toBeInTheDocument();
  });

  it("la fenêtre de création garde la saisie et affiche l'erreur", async () => {
    const user = userEvent.setup();
    renderApp("/planning", { todos });
    await user.click(
      await screen.findByRole("button", { name: "Nouvelle tâche" }),
    );
    failStorage();
    const dialog = within(screen.getByRole("dialog"));
    await user.type(dialog.getByLabelText("Tâche"), "Appeler Léa{Enter}");
    expect(await dialog.findByRole("alert")).toBeInTheDocument();
    expect(dialog.getByLabelText("Tâche")).toHaveValue("Appeler Léa");
    expect(screen.getAllByRole("alert")).toHaveLength(1);
  });

  it.each(["/home", "/todos", "/planning", "/lists", "/archives"])(
    "%s : indique le chargement au lieu d'une page vide",
    async (path) => {
      let finish;
      fetchTodos.mockReturnValueOnce(
        new Promise((resolve) => {
          finish = resolve;
        }),
      );
      renderApp(path);
      expect(screen.getByText("Chargement...")).toBeInTheDocument();
      expect(screen.queryByText("Rien de prévu")).toBeNull();
      expect(screen.queryByText(/^Aucune /)).toBeNull();

      await act(async () => finish([]));
      expect(screen.queryByText("Chargement...")).toBeNull();
    },
  );
});
