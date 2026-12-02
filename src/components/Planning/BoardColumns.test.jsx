import {
  describe,
  it,
  expect,
  beforeAll,
  beforeEach,
  afterEach,
  vi,
} from "vitest";
import { act, fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { activate } from "../../i18n";
import { renderApp, storedTodos } from "../../test/renderApp";
import {
  addDays,
  getWorkWeekKeys,
  toDateKey,
  todayKey,
} from "../../utils/date";

const [monday, tuesday, , , friday] = getWorkWeekKeys(new Date());

// jsdom ne calcule aucune mise en page : on place chaque colonne à 200 px
// de la précédente, et chaque carte à l'intérieur de sa colonne.
function mockColumnLayout() {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(
    function () {
      const column = this.closest?.("[data-column]");
      const index = column
        ? [...column.parentElement.children].indexOf(column)
        : 0;
      const box =
        this === column
          ? { left: index * 200, top: 0, width: 180, height: 400 }
          : { left: index * 200 + 10, top: 50, width: 160, height: 40 };
      return {
        ...box,
        x: box.left,
        y: box.top,
        right: box.left + box.width,
        bottom: box.top + box.height,
        toJSON: () => box,
      };
    },
  );
}

const column = (dateKey) =>
  document.querySelector(`[data-column="${dateKey}"]`);
const dueDateOf = (id) => storedTodos().find((t) => t.id === id).dueDate;

describe("Planning : glisser-déposer entre les colonnes", () => {
  beforeAll(() => activate("fr"));
  beforeEach(mockColumnLayout);
  afterEach(() => vi.restoreAllMocks());

  const todos = [
    { id: "1", text: "Réunion", dueDate: monday, completed: false },
    { id: "2", text: "Bilan", dueDate: friday, completed: false },
  ];

  it("à la souris : déposer la tâche sur un autre jour change sa date", async () => {
    renderApp("/planning?view=week", { todos });
    const card = (await screen.findByText("Réunion")).closest("li");

    // Attraper la carte dans la 1re colonne (lundi) et la lâcher sur la 5e (vendredi)
    await act(async () => {
      fireEvent.mouseDown(card, { button: 0, clientX: 20, clientY: 60 });
    });
    await act(async () => {
      fireEvent.mouseMove(document, { clientX: 40, clientY: 60 });
    });
    await act(async () => {
      fireEvent.mouseMove(document, { clientX: 850, clientY: 60 });
    });
    await act(async () => {
      fireEvent.mouseUp(document, { clientX: 850, clientY: 60 });
    });

    expect(dueDateOf("1")).toBe(friday);
    expect(within(column(friday)).getByText("Réunion")).toBeInTheDocument();
    expect(within(column(monday)).queryByText("Réunion")).toBeNull();
  });

  it("au clavier : Espace, flèche droite, Espace", async () => {
    const user = userEvent.setup();
    renderApp("/planning?view=week", { todos });

    const handle = await screen.findByRole("button", {
      name: "Déplacer « Réunion » vers une autre colonne",
    });
    handle.focus();
    await user.keyboard("[Space]");
    await user.keyboard("[ArrowRight]");
    await user.keyboard("[Space]");

    expect(dueDateOf("1")).toBe(tuesday);
    expect(within(column(tuesday)).getByText("Réunion")).toBeInTheDocument();
  });

  it("au clavier : Échap annule le déplacement", async () => {
    const user = userEvent.setup();
    renderApp("/planning?view=week", { todos });

    const handle = await screen.findByRole("button", {
      name: "Déplacer « Réunion » vers une autre colonne",
    });
    handle.focus();
    await user.keyboard("[Space]");
    await user.keyboard("[ArrowRight]");
    await user.keyboard("[Escape]");

    expect(dueDateOf("1")).toBe(monday);
  });

  it("un simple clic sur la case à cocher coche la tâche sans la déplacer", async () => {
    const user = userEvent.setup();
    renderApp("/planning?view=week", { todos });

    await user.click(await screen.findByRole("checkbox", { name: "Réunion" }));

    expect(storedTodos().find((t) => t.id === "1")).toMatchObject({
      completed: true,
      dueDate: monday,
    });
  });

  it("Aujourd'hui : déposer une tâche dans un quart de la journée", async () => {
    const yesterday = toDateKey(addDays(new Date(), -1));
    renderApp("/planning", {
      todos: [
        { id: "1", text: "Sans moment", dueDate: todayKey(), completed: false },
        { id: "2", text: "Oubliée", dueDate: yesterday, completed: false },
      ],
    });

    // Une tâche en retard déposée dans un quart passe aussi à aujourd'hui
    for (const text of ["Sans moment", "Oubliée"]) {
      const card = (await screen.findByText(text)).closest("li");
      await act(async () => {
        fireEvent.mouseDown(card, { button: 0, clientX: 20, clientY: 60 });
      });
      await act(async () => {
        fireEvent.mouseMove(document, { clientX: 40, clientY: 60 });
      });
      await act(async () => {
        fireEvent.mouseMove(document, { clientX: 450, clientY: 60 });
      });
      await act(async () => {
        fireEvent.mouseUp(document, { clientX: 450, clientY: 60 });
      });
      expect(within(column("q3")).getByText(text)).toBeInTheDocument();
    }

    for (const todo of storedTodos()) {
      expect(todo).toMatchObject({ dueDate: todayKey(), quarter: 3 });
    }
    expect(screen.queryByRole("region", { name: "En retard" })).toBeNull();
  });
});
