import { describe, it, expect, beforeAll, afterEach, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { activate } from "../../i18n";
import { renderApp, storedLists, storedTodos } from "../../test/renderApp";

const pageTitle = () => screen.getByRole("heading", { level: 1 });
const listsPanel = () => document.querySelector(".lists-panel");

describe("Page Listes", () => {
  beforeAll(() => activate("fr"));
  afterEach(() => vi.restoreAllMocks());

  it("crée des listes et des sous-listes depuis l'arbre", async () => {
    const user = userEvent.setup();
    renderApp("/lists");

    await user.type(
      await screen.findByLabelText("Nouvelle liste"),
      "Travail{Enter}",
    );
    expect(
      await within(listsPanel()).findByRole("link", { name: /Travail/ }),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Ajouter une sous-liste à Travail" }),
    );
    await user.type(
      screen.getByLabelText("Nouvelle sous-liste"),
      "Projet A{Enter}",
    );
    expect(
      await within(listsPanel()).findByRole("link", { name: /Projet A/ }),
    ).toBeInTheDocument();

    const [travail, projet] = storedLists();
    expect(travail).toMatchObject({ name: "Travail", parentId: null });
    expect(projet).toMatchObject({ name: "Projet A", parentId: travail.id });
  });

  it("renomme une liste", async () => {
    const user = userEvent.setup();
    renderApp("/lists", {
      lists: [{ id: "c", name: "Courses", parentId: null }],
    });

    await user.click(
      await screen.findByRole("button", { name: "Renommer la liste Courses" }),
    );
    const input = screen.getByRole("textbox", {
      name: "Renommer la liste Courses",
    });
    await user.clear(input);
    await user.type(input, "Supermarché{Enter}");

    expect(
      within(listsPanel()).getByRole("link", { name: /Supermarché/ }),
    ).toBeInTheDocument();
    expect(storedLists()[0].name).toBe("Supermarché");
  });

  it("supprime une liste avec ses sous-listes et leurs tâches", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "confirm").mockReturnValue(true);
    renderApp("/lists", {
      lists: [
        { id: "travail", name: "Travail", parentId: null },
        { id: "projet", name: "Projet A", parentId: "travail" },
        { id: "perso", name: "Perso", parentId: null },
      ],
      todos: [
        { id: "1", text: "Specs", listId: "projet" },
        { id: "2", text: "Sport", listId: "perso" },
      ],
    });

    await user.click(
      await screen.findByRole("button", { name: "Supprimer la liste Travail" }),
    );

    expect(storedLists().map((l) => l.id)).toEqual(["perso"]);
    expect(storedTodos().map((t) => t.id)).toEqual(["2"]);
  });
});

describe("Page d'une liste", () => {
  beforeAll(() => activate("fr"));

  const lists = [
    { id: "travail", name: "Travail", parentId: null },
    { id: "projet", name: "Projet A", parentId: "travail" },
  ];

  it("affiche le fil d'Ariane, les sous-listes et les tâches de la liste", async () => {
    renderApp("/lists/projet", {
      lists,
      todos: [
        { id: "1", text: "Écrire les specs", listId: "projet" },
        { id: "2", text: "Autre tâche", listId: "travail" },
      ],
    });

    expect(
      await screen.findByRole("heading", { level: 1, name: "Projet A" }),
    ).toBeInTheDocument();
    const breadcrumb = document.querySelector(".breadcrumb");
    expect(breadcrumb).toHaveTextContent("Mes listes › Travail");
    expect(screen.getByText("Écrire les specs")).toBeInTheDocument();
    expect(screen.queryByText("Autre tâche")).not.toBeInTheDocument();
  });

  it("crée une sous-liste et mène à la page Tâches pour ajouter une tâche", async () => {
    const user = userEvent.setup();
    renderApp("/lists/travail", { lists: [lists[0]] });

    await user.type(
      await screen.findByLabelText("Nouvelle sous-liste"),
      "Réunions{Enter}",
    );
    expect(
      await screen.findByRole("link", { name: /Réunions/ }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: "Ajouter une tâche" }));
    expect(pageTitle()).toHaveTextContent("Tâches");
    expect(screen.getByLabelText("Liste")).toHaveValue("travail");
  });

  it("revient à la page des listes si la liste n'existe pas", async () => {
    renderApp("/lists/inconnue", { lists });
    expect(
      await screen.findByRole("heading", { level: 1, name: "Mes listes" }),
    ).toBeInTheDocument();
  });
});
