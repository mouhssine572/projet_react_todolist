import { describe, it, expect, beforeAll } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { activate } from "../../i18n";
import { renderApp, storedTodos } from "../../test/renderApp";
import {
  addDays,
  getPeriodBounds,
  getPeriodKeys,
  getWeekendKeys,
  getWorkWeekKeys,
  toDateKey,
} from "../../utils/date";

const now = new Date();
const today = toDateKey(now);
const yesterday = toDateKey(addDays(now, -1));
const tomorrow = toDateKey(addDays(now, 1));
const nextMonth = toDateKey(new Date(now.getFullYear(), now.getMonth() + 1, 1));

const todo = (id, text, dueDate, extra = {}) => ({
  id,
  text,
  dueDate,
  completed: false,
  ...extra,
});

const panel = () => screen.getByRole("tabpanel");

describe("Page Planning", () => {
  beforeAll(() => activate("fr"));

  it("Aujourd'hui : les tâches du jour et celles en retard", async () => {
    renderApp("/planning", {
      todos: [
        todo("1", "Tâche du jour", today),
        todo("2", "Oubliée hier", yesterday),
        todo("3", "Faite hier", yesterday, { completed: true }),
        todo("4", "Pour demain", tomorrow),
        todo("5", "Archivée", today, { archived: true }),
      ],
    });

    expect(await screen.findByText("Tâche du jour")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Aujourd'hui" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    const overdue = screen.getByRole("region", { name: "En retard" });
    expect(within(overdue).getByText("Oubliée hier")).toBeInTheDocument();
    expect(screen.queryByText("Faite hier")).not.toBeInTheDocument();
    expect(screen.queryByText("Pour demain")).not.toBeInTheDocument();
    expect(screen.queryByText("Archivée")).not.toBeInTheDocument();
  });

  it("Demain : passe d'un onglet à l'autre au clic et au clavier", async () => {
    const user = userEvent.setup();
    renderApp("/planning", {
      todos: [
        todo("1", "Tâche du jour", today),
        todo("2", "Pour demain", tomorrow),
      ],
    });

    await user.click(await screen.findByRole("tab", { name: "Demain" }));
    expect(within(panel()).getByText("Pour demain")).toBeInTheDocument();
    expect(screen.queryByText("Tâche du jour")).not.toBeInTheDocument();

    // Flèche gauche : retour à "Aujourd'hui"
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("tab", { name: "Aujourd'hui" })).toHaveFocus();
    expect(within(panel()).getByText("Tâche du jour")).toBeInTheDocument();
  });

  it("Cette semaine : 5 colonnes du lundi au vendredi", async () => {
    const [monday, , , , friday] = getWorkWeekKeys(now);
    renderApp("/planning?view=week", {
      todos: [
        todo("1", "Réunion du lundi", monday),
        todo("2", "Bilan du vendredi", friday),
        todo("3", "Ménage du samedi", getWeekendKeys(now)[0]),
      ],
    });

    await screen.findByText("Réunion du lundi");
    const columns = within(panel()).getAllByRole("region");
    expect(columns).toHaveLength(5);
    expect(
      within(columns[0]).getByText("Réunion du lundi"),
    ).toBeInTheDocument();
    expect(
      within(columns[4]).getByText("Bilan du vendredi"),
    ).toBeInTheDocument();
    expect(screen.queryByText("Ménage du samedi")).not.toBeInTheDocument();
  });

  it("Week-end : le samedi et le dimanche, et on peut cocher une tâche", async () => {
    const user = userEvent.setup();
    const [saturday, sunday] = getWeekendKeys(now);
    renderApp("/planning?view=weekend", {
      todos: [todo("1", "Marché", saturday), todo("2", "Randonnée", sunday)],
    });

    const columns = await within(panel()).findAllByRole("region");
    expect(columns).toHaveLength(2);
    expect(within(columns[0]).getByText("Marché")).toBeInTheDocument();
    expect(within(columns[1]).getByText("Randonnée")).toBeInTheDocument();

    await user.click(screen.getByRole("checkbox", { name: "Randonnée" }));
    expect(storedTodos().find((t) => t.id === "2").completed).toBe(true);
  });

  it("Aujourd'hui : quatre quarts, et à part les tâches sans moment précis", async () => {
    renderApp("/planning", {
      todos: [
        todo("1", "Petit-déjeuner", today, { quarter: 2 }),
        todo("2", "Cinéma", today, { quarter: 4 }),
        todo("3", "Un jour", today),
      ],
    });
    await screen.findByText("Cinéma");
    const region = (name) => within(screen.getByRole("region", { name }));
    expect(region(/^Q1/).getByText("Rien de prévu")).toBeInTheDocument();
    expect(region(/^Q2/).getByText("Petit-déjeuner")).toBeInTheDocument();
    expect(region(/^Q4/).getByText("Cinéma")).toBeInTheDocument();
    expect(
      region("Sans moment précis").getByText("Un jour"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: /^Q/, current: "date" }),
    ).toHaveAttribute(
      "data-column",
      `q${Math.floor(new Date().getHours() / 6) + 1}`,
    );
  });

  it("Ce mois-ci : quatre semaines", async () => {
    const days = getPeriodKeys("month", now);
    renderApp("/planning?view=month", {
      todos: [
        todo("1", "Début du mois", days[0]),
        todo("2", "Le 8", days[7]),
        todo("3", "Fin du mois", days.at(-1)),
        todo("4", "Le mois prochain", nextMonth),
      ],
    });

    await screen.findByText("Début du mois");
    const columns = within(panel()).getAllByRole("region");
    expect(columns).toHaveLength(4);
    expect(columns[0]).toHaveAccessibleName("Semaine 1 1 – 7");
    expect(within(columns[0]).getByText("Début du mois")).toBeInTheDocument();
    expect(within(columns[1]).getByText("Le 8")).toBeInTheDocument();
    expect(within(columns[3]).getByText("Fin du mois")).toBeInTheDocument();
    expect(screen.queryByText("Le mois prochain")).not.toBeInTheDocument();
  });

  it("Ce semestre : six colonnes, une par mois", async () => {
    const user = userEvent.setup();
    const days = getPeriodKeys("semester", now);
    const { start, end } = getPeriodBounds("semester", now);
    renderApp("/planning", {
      todos: [
        todo("1", "Deuxième jour", days[1], { priority: "high" }),
        todo("2", "Premier jour", days[0]),
        todo("3", "Dernier jour", days.at(-1)),
        todo("4", "Avant le semestre", toDateKey(addDays(start, -1))),
        todo("5", "Après le semestre", toDateKey(end)),
      ],
    });

    await user.click(await screen.findByRole("tab", { name: "Ce semestre" }));
    const columns = within(panel()).getAllByRole("region");
    expect(columns).toHaveLength(6);
    expect(columns[0]).toHaveAccessibleName(
      start.getMonth() === 0 ? "janvier" : "juillet",
    );
    expect(columns[now.getMonth() % 6]).toHaveAttribute("aria-current", "date");

    // Dans un mois, les tâches suivent l'ordre des jours
    const names = within(columns[0])
      .getAllByRole("checkbox")
      .map((checkbox) => checkbox.getAttribute("aria-label"));
    expect(names).toEqual(["Premier jour", "Deuxième jour"]);
    expect(within(columns[5]).getByText("Dernier jour")).toBeInTheDocument();
    expect(within(columns[1]).getByText("Rien de prévu")).toBeInTheDocument();
    expect(screen.queryByText("Avant le semestre")).not.toBeInTheDocument();
    expect(screen.queryByText("Après le semestre")).not.toBeInTheDocument();

    await user.click(screen.getByRole("checkbox", { name: "Dernier jour" }));
    expect(storedTodos().find((t) => t.id === "3").completed).toBe(true);
  });

  it("Cette année : douze mois", async () => {
    const days = getPeriodKeys("year", now);
    const { start, end } = getPeriodBounds("year", now);
    renderApp("/planning?view=year", {
      todos: [
        todo("1", "Premier jour", days[0]),
        todo("2", "Dernier jour", days.at(-1)),
        todo("3", "L'an dernier", toDateKey(addDays(start, -1))),
        todo("4", "L'an prochain", toDateKey(end)),
      ],
    });

    await screen.findByText("Premier jour");
    const columns = within(panel()).getAllByRole("region");
    expect(columns).toHaveLength(12);
    expect(within(columns[0]).getByText("Premier jour")).toBeInTheDocument();
    expect(within(columns[11]).getByText("Dernier jour")).toBeInTheDocument();
    expect(screen.queryByText("L'an dernier")).not.toBeInTheDocument();
    expect(screen.queryByText("L'an prochain")).not.toBeInTheDocument();
  });

  it("filtre par liste, priorité et tâches phares, en gardant les filtres d'un onglet à l'autre", async () => {
    const user = userEvent.setup();
    renderApp("/planning", {
      lists: [
        { id: "maison", name: "Maison", parentId: null },
        { id: "travail", name: "Travail", parentId: null },
      ],
      todos: [
        todo("1", "Anniversaire", today, { milestone: true, listId: "maison" }),
        todo("2", "Gâteau", today, { parentId: "1", priority: "high" }),
        todo("3", "Rapport", today, { listId: "travail", priority: "high" }),
        todo("4", "Oubliée", yesterday, { listId: "travail" }),
        todo("5", "Réunion", tomorrow, { listId: "travail" }),
        todo("6", "Ménage", tomorrow, { listId: "maison" }),
      ],
    });
    await screen.findByText("Anniversaire");
    const shown = () =>
      within(panel())
        .queryAllByRole("checkbox")
        .map((checkbox) => checkbox.getAttribute("aria-label"))
        .sort();
    const toggle = (name) => user.click(screen.getByRole("button", { name }));

    await toggle("Tâches phares");
    expect(shown()).toEqual(["Anniversaire"]);
    await toggle("Sous-tâches des tâches phares");
    expect(shown()).toEqual(["Anniversaire", "Gâteau"]);
    await user.selectOptions(screen.getByLabelText("Priorité"), "Haute");
    expect(shown()).toEqual(["Gâteau"]);

    await toggle("Effacer les filtres");
    expect(shown()).toHaveLength(4);

    await user.selectOptions(screen.getByLabelText("Liste"), "Travail");
    expect(shown()).toEqual(["Oubliée", "Rapport"]);
    await user.click(screen.getByRole("tab", { name: "Demain" }));
    expect(shown()).toEqual(["Réunion"]);
  });

  it("⚠️ sur les tâches en retard, jusqu'à ce qu'on les coche", async () => {
    const user = userEvent.setup();
    renderApp("/planning", {
      todos: [todo("1", "Oubliée", yesterday), todo("2", "Du jour", today)],
    });
    const card = (await screen.findByText("Oubliée")).closest("li");
    expect(within(card).getByRole("img", { name: "En retard" })).toBeVisible();
    expect(screen.getAllByRole("img", { name: "En retard" })).toHaveLength(1);

    await user.click(screen.getByRole("checkbox", { name: "Oubliée" }));
    expect(screen.queryByRole("img", { name: "En retard" })).toBeNull();
  });
});
