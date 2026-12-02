import { describe, it, expect, beforeAll, afterEach, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { activate } from "../../i18n";
import { renderApp, storedTodos } from "../../test/renderApp";
import { getWorkWeekKeys, todayKey } from "../../utils/date";

const BIRTHDAY = "Préparer l'anniversaire";

const family = (extra = {}) => [
  { id: "projet", text: BIRTHDAY, completed: false, listId: "maison" },
  { id: "fete", text: "Organiser la fête", parentId: "projet", ...extra },
  { id: "gateau", text: "Commander le gâteau", parentId: "fete", ...extra },
  { id: "autre", text: "Autre tâche", completed: false },
];
const lists = [{ id: "maison", name: "Maison", parentId: null }];

const itemOf = (text) =>
  screen.getByRole("checkbox", { name: text }).closest(".todo-container");
const stored = (id) => storedTodos().find((todo) => todo.id === id);
const archivedIds = () =>
  storedTodos()
    .filter((todo) => todo.archived)
    .map((todo) => todo.id);

describe("Sous-tâches", () => {
  beforeAll(() => activate("fr"));
  afterEach(() => vi.restoreAllMocks());

  it("ajoute une sous-tâche, puis une sous-tâche de la sous-tâche", async () => {
    const user = userEvent.setup();
    renderApp("/todos", { todos: family().slice(0, 1), lists });

    const addTo = async (parent, text) => {
      await screen.findByRole("checkbox", { name: parent });
      const item = within(itemOf(parent));
      await user.click(
        item.getByRole("button", { name: "Ajouter une sous-tâche" }),
      );
      await user.type(item.getByLabelText("Échéance"), "2030-05-14");
      await user.type(
        item.getByLabelText("Nouvelle sous-tâche"),
        `${text}{Enter}`,
      );
      await screen.findByRole("checkbox", { name: text });
      await user.click(item.getByRole("button", { name: "Fermer" }));
    };
    await addTo(BIRTHDAY, "Organiser la fête");
    await addTo("Organiser la fête", "Commander le gâteau");

    const [projet, fete, gateau] = storedTodos();
    // La sous-tâche a sa propre date et reprend la liste de sa mère
    expect(fete).toMatchObject({
      parentId: projet.id,
      listId: "maison",
      dueDate: "2030-05-14",
    });
    expect(gateau.parentId).toBe(fete.id);

    // Le nom de la tâche mère directe, dans la case de la sous-tâche
    expect(
      within(itemOf("Commander le gâteau")).getByText("Organiser la fête"),
    ).toHaveClass("todo-parent");
    expect(within(itemOf("Organiser la fête")).getByText(BIRTHDAY)).toHaveClass(
      "todo-parent",
    );
    expect(
      within(itemOf(BIRTHDAY)).getByText("0/2 sous-tâches"),
    ).toBeInTheDocument();
  });

  it.each(["week", "semester"])(
    "cartes allégées du planning (%s) : couleur de priorité et avancement",
    async (view) => {
      const day = getWorkWeekKeys()[0];
      // Le lundi peut tomber dans le semestre précédent
      const dueDate = view === "week" ? day : todayKey();
      const child = (id, completed) => ({
        id,
        text: `Étape ${id}`,
        parentId: "p",
        completed,
        dueDate,
        listId: "maison",
      });
      renderApp(`/planning?view=${view}`, {
        lists,
        todos: [
          { id: "p", text: BIRTHDAY, dueDate, priority: "high" },
          child("a", true),
          child("b", true),
          child("c", false),
        ],
      });

      const cardOf = async (name) =>
        (await screen.findByRole("checkbox", { name })).closest("li");
      const parent = await cardOf(BIRTHDAY);
      expect(parent).toHaveClass("priority-high");
      expect(within(parent).getByText("2/3")).toBeInTheDocument();

      // Ni liste, ni tâche mère, ni avancement sur une sous-tâche simple
      const step = await cardOf("Étape c");
      expect(within(step).queryByText(BIRTHDAY)).not.toBeInTheDocument();
      expect(within(step).queryByText("Maison")).not.toBeInTheDocument();
      expect(within(step).queryByText(/\d\/\d/)).not.toBeInTheDocument();
    },
  );

  it("affiche la tâche mère dans la vue du jour", async () => {
    renderApp("/planning", {
      todos: [
        { id: "p", text: BIRTHDAY, dueDate: null },
        { id: "s", text: "Acheter", parentId: "p", dueDate: todayKey() },
      ],
    });
    await screen.findByRole("checkbox", { name: "Acheter" });
    expect(within(itemOf("Acheter")).getByText(BIRTHDAY)).toBeInTheDocument();
  });

  it("rattache une tâche existante, sans proposer ses propres sous-tâches", async () => {
    const user = userEvent.setup();
    renderApp("/todos", { todos: family(), lists });

    await screen.findByRole("checkbox", { name: "Organiser la fête" });
    await user.click(
      within(itemOf("Organiser la fête")).getByRole("button", {
        name: "Modifier",
      }),
    );
    const select = screen.getByLabelText("Tâche mère");
    expect(select).toHaveValue("projet");
    expect(
      within(select)
        .getAllByRole("option")
        .map((option) => option.value),
    ).toEqual(["", "projet", "autre"]);

    await user.selectOptions(select, "autre");
    await user.click(screen.getByRole("button", { name: "Enregistrer" }));
    expect(stored("fete").parentId).toBe("autre");
  });

  it("demande confirmation avant de supprimer une tâche et ses sous-tâches", async () => {
    const user = userEvent.setup();
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
    renderApp("/todos", { todos: family(), lists });

    await screen.findByRole("checkbox", { name: BIRTHDAY });
    const remove = within(itemOf(BIRTHDAY)).getByRole("button", {
      name: "Supprimer",
    });
    await user.click(remove);
    expect(confirm).toHaveBeenCalledWith(
      `Supprimer « ${BIRTHDAY} » et ses 2 sous-tâches ?`,
    );
    expect(storedTodos()).toHaveLength(4);

    confirm.mockReturnValue(true);
    await user.click(remove);
    expect(storedTodos().map((todo) => todo.id)).toEqual(["autre"]);
  });

  it("archive les sous-tâches avec leur mère, et les restaure ensemble", async () => {
    const user = userEvent.setup();
    const { unmount } = renderApp("/todos", { todos: family(), lists });
    await screen.findByRole("checkbox", { name: BIRTHDAY });
    await user.click(
      within(itemOf(BIRTHDAY)).getByRole("button", { name: "Archiver" }),
    );
    expect(archivedIds()).toEqual(["projet", "fete", "gateau"]);
    unmount();

    // Restaurer la sous-tâche ramène aussi sa mère
    renderApp("/archives");
    const item = (
      await screen.findByText("Commander le gâteau", { selector: "p" })
    ).closest("li");
    await user.click(within(item).getByRole("button", { name: "Restaurer" }));
    expect(archivedIds()).toEqual([]);
  });

  it("n'archive pas une tâche terminée dont une sous-tâche reste à faire", async () => {
    const user = userEvent.setup();
    renderApp("/todos", {
      todos: [
        { id: "p", text: "Mère", completed: true },
        { id: "a", text: "Faite", parentId: "p", completed: true },
        { id: "b", text: "À faire", parentId: "p", completed: false },
      ],
    });
    await user.click(
      await screen.findByRole("button", {
        name: "Archiver les tâches terminées",
      }),
    );
    expect(archivedIds()).toEqual(["a"]);
    expect(screen.getByText("1/2 sous-tâches")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Archiver les tâches terminées" }),
    ).not.toBeInTheDocument();
  });
});
