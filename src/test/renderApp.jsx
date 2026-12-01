import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { i18n, I18nProvider } from "../i18n";
import App from "../App";

// Affiche toute l'application sur la page donnée, avec des données de départ
export function renderApp(path, { todos, lists } = {}) {
  if (todos) localStorage.setItem("todolist.todos", JSON.stringify(todos));
  if (lists) localStorage.setItem("todolist.lists", JSON.stringify(lists));
  return render(
    <MemoryRouter initialEntries={[path]}>
      <I18nProvider i18n={i18n}>
        <App />
      </I18nProvider>
    </MemoryRouter>,
  );
}

export const storedTodos = () =>
  JSON.parse(localStorage.getItem("todolist.todos") ?? "[]");

export const storedLists = () =>
  JSON.parse(localStorage.getItem("todolist.lists") ?? "[]");
