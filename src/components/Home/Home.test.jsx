import { describe, it, expect, beforeAll } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { i18n, I18nProvider, activate } from "../../i18n";
import { TodoProvider } from "../../contexts/TodoProvider";
import { toDateKey } from "../../utils/date";
import { renderApp } from "../../test/renderApp";
import Home from "./Home";

const today = toDateKey(new Date());
const tomorrow = toDateKey(new Date(Date.now() + 24 * 60 * 60 * 1000));

function renderHome(todos) {
  localStorage.setItem("todolist.todos", JSON.stringify(todos));
  return render(
    <MemoryRouter>
      <I18nProvider i18n={i18n}>
        <TodoProvider>
          <Home />
        </TodoProvider>
      </I18nProvider>
    </MemoryRouter>,
  );
}

const statValue = (card, label) =>
  within(card).getByText(label).closest("div").querySelector("dd").textContent;

describe("Home", () => {
  beforeAll(() => activate("fr"));

  it("compte les tâches du jour, réalisées et restantes", async () => {
    renderHome([
      { id: "1", text: "A", completed: true, dueDate: today },
      { id: "2", text: "B", completed: false, dueDate: today },
      { id: "3", text: "C", completed: false, dueDate: today },
      { id: "4", text: "Demain", completed: false, dueDate: tomorrow },
      { id: "5", text: "Sans date", completed: false, dueDate: null },
      // Archivée : ne doit pas être comptée
      {
        id: "6",
        text: "Archivée",
        completed: false,
        dueDate: today,
        archived: true,
      },
    ]);

    const card = await screen.findByRole("region", { name: "Aujourd'hui" });
    expect(await within(card).findByText("3")).toBeInTheDocument();
    expect(statValue(card, "Tâches")).toBe("3");
    expect(statValue(card, "Réalisées")).toBe("1");
    expect(statValue(card, "Restantes")).toBe("2");
  });

  it("indique quand aucune tâche n'est prévue aujourd'hui", async () => {
    renderHome([
      { id: "1", text: "Demain", completed: false, dueDate: tomorrow },
    ]);
    expect(
      await screen.findByText("Aucune tâche prévue ce jour."),
    ).toBeInTheDocument();
  });

  it("affiche le temps restant de la journée, la semaine, le mois et l'année", async () => {
    renderHome([]);
    const section = await screen.findByRole("region", {
      name: "Temps restant",
    });

    const bars = within(section).getAllByRole("progressbar");
    expect(bars.map((bar) => bar.getAttribute("aria-label"))).toEqual([
      "Journée",
      "Semaine",
      "Mois",
      "Année",
    ]);
    for (const bar of bars) {
      const percent = Number(bar.getAttribute("aria-valuenow"));
      expect(percent).toBeGreaterThanOrEqual(0);
      expect(percent).toBeLessThanOrEqual(100);
    }

    // Chaque période a son unité : heures, jours + heures, ou jours
    const [day, week, month, year] = bars.map((bar) =>
      bar.getAttribute("aria-valuetext"),
    );
    expect(day).toMatch(/^\d+ % · \d+ h \d{2}$/);
    expect(week).toMatch(/^\d+ % · \d+ j \d+ h$/);
    expect(month).toMatch(/^\d+ % · \d+ j \d+ h$/);
    expect(year).toMatch(/^\d+ % · \d+ jours?$/);
  });

  it("un clic sur le cadre du jour ouvre le planning d'aujourd'hui", async () => {
    const user = userEvent.setup();
    renderApp("/home");
    await user.click(await screen.findByRole("link", { name: "Aujourd'hui" }));
    expect(
      await screen.findByRole("tab", { name: "Aujourd'hui", selected: true }),
    ).toBeInTheDocument();
  });
});
