import { describe, it, expect, beforeAll } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { activate } from "../../i18n";
import { renderApp, storedTodos } from "../../test/renderApp";
import { addDays, toDateKey, todayKey } from "../../utils/date";

const day = (offset) => toDateKey(addDays(new Date(), offset));
const salsa = (dueDate, extra = {}) => ({
  id: "salsa",
  text: "Cours de salsa",
  completed: false,
  dueDate,
  repeat: { freq: "weekly", until: null, anchor: dueDate, occurrence: dueDate },
  history: [],
  ...extra,
});
const stored = (id) => storedTodos().find((todo) => todo.id === id);
const openSalsa = async (user) => {
  const [button] = await screen.findAllByRole("button", {
    name: "Cours de salsa",
  });
  await user.click(button);
  return within(screen.getByRole("dialog"));
};

describe("Tâches répétitives", () => {
  beforeAll(() => activate("fr"));

  it("crée une tâche répétitive depuis le planning", async () => {
    const user = userEvent.setup();
    renderApp("/planning");
    await user.click(
      await screen.findByRole("button", { name: "Nouvelle tâche" }),
    );
    const dialog = within(screen.getByRole("dialog"));
    await user.type(dialog.getByLabelText("Tâche"), "Cours de salsa");
    await user.selectOptions(
      dialog.getByLabelText("Répéter"),
      "Chaque semaine",
    );
    await user.click(dialog.getByRole("button", { name: "Ajouter" }));

    expect(
      await screen.findByRole("img", { name: /^Chaque semaine/ }),
    ).toBeInTheDocument();
    expect(storedTodos()[0]).toMatchObject({
      dueDate: todayKey(),
      repeat: { freq: "weekly", anchor: todayKey() },
      history: [],
    });
  });

  it("cocher crée la fois suivante ; décocher revient en arrière", async () => {
    const user = userEvent.setup();
    renderApp("/planning", { todos: [salsa(todayKey())] });
    const checkbox = () =>
      screen.getByRole("checkbox", { name: "Cours de salsa" });

    await screen.findByText("Cours de salsa");
    await user.click(checkbox());
    expect(checkbox()).toBeChecked();
    expect(storedTodos()).toHaveLength(2);
    expect(stored("salsa")).toMatchObject({
      completed: false,
      dueDate: day(7),
    });

    await user.click(checkbox());
    expect(checkbox()).not.toBeChecked();
    expect(storedTodos()).toHaveLength(1);
    expect(stored("salsa")).toMatchObject({ dueDate: todayKey(), history: [] });
  });

  it("au chargement, les fois passées sont notées manquées et le suivi l'affiche", async () => {
    const user = userEvent.setup();
    const history = [{ date: day(-22), done: true }];
    renderApp("/todos", { todos: [salsa(day(-15), { history })] });

    const dialog = await openSalsa(user);
    expect(stored("salsa").dueDate).toBe(day(-1));
    expect(
      dialog.getByText("Faite 1 fois · manquée 2 fois"),
    ).toBeInTheDocument();
    expect(dialog.getByText(/^Dernière fois .* pas encore faite$/)).toHaveClass(
      "repeat-not-done",
    );
    expect(
      within(dialog.getByRole("region", { name: "Suivi" })).getAllByRole(
        "listitem",
      ),
    ).toHaveLength(3);

    await user.click(
      dialog.getByRole("button", { name: "Noter comme manquée" }),
    );
    expect(stored("salsa").dueDate).toBe(day(6));
    expect(
      screen.getByText(
        /Faite 1 fois · manquée 3 fois · Dernière fois .* manquée/,
      ),
    ).toBeInTheDocument();
  });

  it("marquée Terminée dans la fenêtre, avec un nouveau nom : les suivantes le gardent", async () => {
    const user = userEvent.setup();
    renderApp("/todos", { todos: [salsa(todayKey())] });
    const dialog = await openSalsa(user);
    await user.type(dialog.getByLabelText("Tâche"), " cubaine");
    await user.selectOptions(dialog.getByLabelText("Statut"), "Terminée");
    await user.click(dialog.getByRole("button", { name: "Enregistrer" }));

    expect(storedTodos().map((todo) => todo.text)).toEqual([
      "Cours de salsa cubaine",
      "Cours de salsa cubaine",
    ]);
    expect(stored("salsa")).toMatchObject({
      completed: false,
      dueDate: day(7),
    });
  });

  it("supprimer arrête la répétition et garde les fois déjà faites", async () => {
    const user = userEvent.setup();
    renderApp("/todos", { todos: [salsa(todayKey())] });
    await user.click(
      await screen.findByRole("checkbox", { name: "Cours de salsa" }),
    );
    const open = screen
      .getAllByRole("checkbox", { name: "Cours de salsa" })
      .find((checkbox) => !checkbox.checked);
    await user.click(
      within(open.closest(".todo-container")).getByRole("button", {
        name: "Supprimer",
      }),
    );
    expect(storedTodos()).toHaveLength(1);
    expect(storedTodos()[0]).toMatchObject({
      completed: true,
      dueDate: todayKey(),
    });
  });

  it("archivée, elle est en pause : rien n'est compté manqué au retour", async () => {
    const user = userEvent.setup();
    renderApp("/archives", { todos: [salsa(day(-15), { archived: true })] });
    await user.click(await screen.findByRole("button", { name: "Restaurer" }));
    expect(stored("salsa")).toMatchObject({
      archived: false,
      dueDate: day(-1),
      history: [],
    });
  });

  it("gardée jusqu'à ce que ce soit fait : rien n'est noté manqué", async () => {
    const user = userEvent.setup();
    const todo = salsa(day(-15));
    const { unmount } = renderApp("/todos", {
      todos: [{ ...todo, dueDate: day(1), text: "Cours de salsa" }],
    });
    let dialog = await openSalsa(user);
    await user.click(dialog.getByRole("checkbox", { name: /^Garder jusqu'à/ }));
    await user.click(dialog.getByRole("button", { name: "Enregistrer" }));
    expect(stored("salsa").repeat.keep).toBe(true);
    unmount();

    // Deux semaines plus tard, la tâche est toujours à sa date
    const repeat = { ...todo.repeat, keep: true };
    renderApp("/todos", { todos: [{ ...todo, repeat }] });
    dialog = await openSalsa(user);
    expect(stored("salsa")).toMatchObject({ dueDate: day(-15), history: [] });
    expect(dialog.getByText(/pas encore faite$/)).toBeInTheDocument();
  });
});
