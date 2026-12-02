import { describe, it, expect, beforeAll } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { activate } from "../../i18n";
import { renderApp, storedTodos } from "../../test/renderApp";
import { addDays, toDateKey, todayKey } from "../../utils/date";

const tomorrow = toDateKey(addDays(new Date(), 1));
const lists = [{ id: "maison", name: "Maison", parentId: null }];

describe("Nouvelle tâche depuis le planning", () => {
  beforeAll(() => activate("fr"));

  it("le bouton général propose le jour affiché", async () => {
    const user = userEvent.setup();
    renderApp("/planning?view=tomorrow");
    await user.click(
      await screen.findByRole("button", { name: "Nouvelle tâche" }),
    );

    const dialog = within(
      screen.getByRole("dialog", { name: "Nouvelle tâche" }),
    );
    expect(dialog.getByLabelText("Tâche")).toHaveFocus();
    expect(dialog.getByLabelText("Échéance")).toHaveValue(tomorrow);

    await user.type(dialog.getByLabelText("Tâche"), "Appeler Léa{Enter}");
    expect(
      await screen.findByRole("checkbox", { name: "Appeler Léa" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(storedTodos()[0]).toMatchObject({
      text: "Appeler Léa",
      dueDate: tomorrow,
      quarter: null,
    });
  });

  it("le + d'une colonne remplit la date et le moment, et reprend les filtres", async () => {
    const user = userEvent.setup();
    renderApp("/planning?list=maison&priority=high&milestones=1", { lists });
    await screen.findByRole("option", { name: "Maison" });
    await user.click(
      screen.getByRole("button", { name: "Ajouter une tâche : Q3" }),
    );
    await user.type(
      within(screen.getByRole("dialog")).getByLabelText("Tâche"),
      "Ranger{Enter}",
    );

    const q3 = screen.getByRole("region", { name: /^Q3/ });
    expect(await within(q3).findByText("Ranger")).toBeInTheDocument();
    expect(storedTodos()[0]).toMatchObject({
      dueDate: todayKey(),
      quarter: 3,
      listId: "maison",
      priority: "high",
      milestone: true,
    });
  });

  it("pas de + sur les mois passés ; le mois en cours propose aujourd'hui", async () => {
    const user = userEvent.setup();
    renderApp("/planning?view=year");
    const buttons = await screen.findAllByRole("button", {
      name: /^Ajouter une tâche/,
    });
    expect(buttons).toHaveLength(12 - new Date().getMonth());

    await user.click(buttons[0]);
    expect(
      within(screen.getByRole("dialog")).getByLabelText("Échéance"),
    ).toHaveValue(todayKey());
  });
});
