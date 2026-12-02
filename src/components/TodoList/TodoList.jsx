import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Trans } from "@lingui/react";
import { Archive } from "lucide-react";
import { useTodoContext } from "../../contexts/TodoContext";
import { flattenListTree, getListPath } from "../../utils/lists";
import { createSearch } from "../../utils/search";
import { listHref } from "../../paths";
import Loading from "../Layout/Loading";
import TodoFilters from "./TodoFilters";
import TodoForm from "./TodoForm";
import { NoTasks, StatsLine, TodoItems } from "./TodoItems";

// Toutes les tâches, regroupées par liste (les tâches sans liste à la fin).
// La recherche porte sur le nom de la tâche et celui de sa liste.
function GroupedTodos({ search, undatedOnly }) {
  const { state, selectors } = useTodoContext();

  const matches = createSearch(search);
  const pathOf = (listId) =>
    getListPath(state.lists, listId)
      .map((l) => l.name)
      .join(" › ");
  const todosIn = (listId) =>
    selectors
      .getTodos(listId)
      .filter(
        (todo) =>
          (!undatedOnly || !todo.dueDate) &&
          matches(`${todo.text} ${pathOf(listId)}`),
      );

  const groups = [
    ...flattenListTree(state.lists).map((list) => ({
      key: list.id,
      title: <Link to={listHref(list.id)}>{pathOf(list.id)}</Link>,
      todos: todosIn(list.id),
    })),
    {
      key: "none",
      title: <Trans id="lists.none">Sans liste</Trans>,
      todos: todosIn(null),
    },
  ].filter((group) => group.todos.length > 0);

  if (groups.length === 0) return <NoTasks />;

  return groups.map((group) => (
    <section key={group.key} className="todo-group">
      <h2>{group.title}</h2>
      <TodoItems todos={group.todos} />
    </section>
  ));
}

// Page "Tâches" : création des tâches et vue d'ensemble
export default function TodoList() {
  const { state, actions, selectors } = useTodoContext();
  const [searchParams] = useSearchParams();
  const stats = selectors.getStats();
  const [search, setSearch] = useState("");
  const [undatedOnly, setUndatedOnly] = useState(false);

  // ?list=<id> (lien "Ajouter une tâche" d'une liste) : liste proposée par défaut
  const requestedListId = searchParams.get("list");
  const defaultListId = state.lists.some((l) => l.id === requestedListId)
    ? requestedListId
    : null;

  return (
    <main className="todo-app">
      <h1>
        <Trans id="todos.title">Tâches</Trans>
      </h1>
      <StatsLine stats={stats} />

      <div className="todo-form-container">
        {/* key : le formulaire reprend la bonne liste une fois les listes chargées */}
        <TodoForm key={defaultListId ?? "none"} currentListId={defaultListId} />
      </div>

      <TodoFilters
        search={search}
        onSearchChange={setSearch}
        undatedOnly={undatedOnly}
        onUndatedOnlyChange={setUndatedOnly}
      />

      {selectors.hasArchivableTodos() && (
        <div className="todo-bulk-actions">
          <button type="button" onClick={actions.archiveCompleted}>
            <Archive size={16} aria-hidden="true" />
            <Trans id="todos.archiveCompleted">
              Archiver les tâches terminées
            </Trans>
          </button>
        </div>
      )}

      {state.isLoading ? (
        <Loading />
      ) : (
        <GroupedTodos search={search} undatedOnly={undatedOnly} />
      )}
    </main>
  );
}
