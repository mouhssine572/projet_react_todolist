import { describe, it, expect, beforeAll, afterEach, vi } from "vitest";
import { fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { activate } from "../../i18n";
import { renderApp, storedTodos } from "../../test/renderApp";
import { todayKey } from "../../utils/date";

const todos = [
  {
    id: "mere",
    text: "Anniversaire",
    completed: false,
    dueDate: todayKey(),
    priority: "high",
    milestone: true,
    createdAt: "2026-03-05T12:00:00.000Z",
  },
  { id: "a", text: "Cadeau", parentId: "mere", completed: true },
  { id: "b", text: "Gâteau", parentId: "mere", completed: false },
];

const stored = (id) => storedTodos().find((todo) => todo.id === id);
const dialog = () => screen.getByRole("dialog");
const isClosed = () => screen.queryByRole("dialog") === null;

async function open(user, path = "/planning", name = "Anniversaire") {
  renderApp(path, { todos });
  await user.click(await screen.findByRole("button", { name }));
  return within(dialog());
}

describe("Fenêtre d'une tâche", () => {
  beforeAll(() => activate("fr"));
  afterEach(() => vi.restoreAllMocks());

  it("affiche toutes les informations depuis le planning", async () => {
    const view = await open(userEvent.setup());

    expect(view.getByLabelText("Tâche")).toHaveValue("Anniversaire");
    expect(view.getByLabelText("Statut")).toHaveDisplayValue("À faire");
    expect(view.getAllByLabelText("Échéance")[0]).toHaveValue(todayKey());
    expect(view.getAllByLabelText("Priorité")[0]).toHaveValue("high");
    expect(view.getByLabelText("Tâche mère")).toHaveValue("");
    expect(view.getByText("Créée le 5 mars 2026")).toBeInTheDocument();
    expect(
      view.getByRole("heading", { name: "Sous-tâches 1/2" }),
    ).toBeInTheDocument();
    expect(view.getByRole("checkbox", { name: "Cadeau" })).toBeChecked();
  });

  it("modifie le statut, le moment et l'étoile, puis se ferme", async () => {
    const user = userEvent.setup();
    const view = await open(user);
    expect(
      screen.getAllByRole("img", { name: "Tâche phare" }).length,
    ).toBeGreaterThan(0);

    await user.selectOptions(view.getByLabelText("Statut"), "Terminée");
    await user.click(view.getByRole("checkbox", { name: "Tâche phare" }));
    await user.selectOptions(view.getByLabelText("Moment"), "2");
    await user.click(view.getByRole("button", { name: "Enregistrer" }));

    expect(isClosed()).toBe(true);
    expect(stored("mere")).toMatchObject({
      completed: true,
      milestone: false,
      quarter: 2,
    });
    expect(screen.queryByRole("img", { name: "Tâche phare" })).toBeNull();
  });

  it("passe à une sous-tâche en enregistrant, puis revient à la mère", async () => {
    const user = userEvent.setup();
    const view = await open(user);

    await user.type(view.getByLabelText("Tâche"), " de ma sœur");
    await user.click(view.getByRole("button", { name: "Gâteau" }));
    expect(stored("mere").text).toBe("Anniversaire de ma sœur");
    expect(view.getByLabelText("Tâche")).toHaveValue("Gâteau");
    expect(view.getByLabelText("Tâche mère")).toHaveValue("mere");

    await user.click(
      view.getByRole("button", { name: "Voir « Anniversaire de ma sœur »" }),
    );
    expect(view.getByLabelText("Tâche")).toHaveValue("Anniversaire de ma sœur");
  });

  it("Échap ferme sans enregistrer ; un clic à côté garde une saisie en cours", async () => {
    const user = userEvent.setup();
    const view = await open(user);

    await user.type(view.getByLabelText("Tâche"), " !");
    fireEvent.click(dialog());
    expect(isClosed()).toBe(false);

    // Le navigateur envoie "cancel" quand on appuie sur Échap
    fireEvent(dialog(), new Event("cancel", { cancelable: true }));
    expect(isClosed()).toBe(true);
    expect(stored("mere").text).toBe("Anniversaire");
  });

  it("un clic à côté ferme la fenêtre quand rien n'a changé", async () => {
    await open(userEvent.setup());
    fireEvent.click(dialog());
    expect(isClosed()).toBe(true);
  });

  it("supprime la tâche depuis la fenêtre", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const view = await open(user);
    await user.click(view.getByRole("button", { name: "Supprimer" }));
    expect(isClosed()).toBe(true);
    expect(storedTodos()).toEqual([]);
  });

  it("crée une tâche phare depuis la page Tâches", async () => {
    const user = userEvent.setup();
    renderApp("/todos");
    await user.click(
      await screen.findByRole("checkbox", { name: "Tâche phare" }),
    );
    await user.type(
      screen.getByLabelText("Entrez votre prochaine tâche ..."),
      "Soutenance{Enter}",
    );
    expect(
      await screen.findByRole("img", { name: "Tâche phare" }),
    ).toBeInTheDocument();
    expect(storedTodos()[0].milestone).toBe(true);
  });
});
