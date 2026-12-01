import { Link, Navigate, NavLink, useParams } from "react-router";
import { Trans } from "@lingui/react";
import { useTodoContext } from "../../contexts/TodoContext";
import { flattenListTree, getChildLists, getListPath } from "../../utils/lists";
import { PATHS, listHref } from "../../paths";
import ListSidebar from "../Lists/ListSidebar";
import TodoItem from "./TodoItem";
import TodoForm from "./TodoForm";

function TodoItems({ todos }) {
  return (
    <div className="todo-list">
      {todos.map((todo) => (
        <TodoItem key={todo.id} todo={todo} />
      ))}
    </div>
  );
}

function NoTasks() {
  return (
    <p className="no-tasks">
      <Trans id="todo.list.noTasks">Aucune tâche affichée.</Trans>
    </p>
  );
}

// Vue "Toutes les tâches" : les tâches regroupées par liste
function GroupedTodos() {
  const { state, selectors } = useTodoContext();

  const groups = [
    ...flattenListTree(state.lists).map((list) => ({
      key: list.id,
      title: (
        <Link to={listHref(list.id)}>
          {getListPath(state.lists, list.id)
            .map((l) => l.name)
            .join(" › ")}
        </Link>
      ),
      todos: selectors.getTodos(list.id),
    })),
    {
      key: "none",
      title: <Trans id="lists.none">Sans liste</Trans>,
      todos: selectors.getTodos(null),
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

// Vue d'une liste : ses sous-listes, puis ses propres tâches
function ListContent({ list }) {
  const { state, selectors } = useTodoContext();
  const subLists = getChildLists(state.lists, list.id);
  const todos = selectors.getTodos(list.id);

  return (
    <>
      {subLists.length > 0 && (
        <section className="sublists" aria-labelledby="sublists-title">
          <h2 id="sublists-title">
            <Trans id="lists.sublists">Sous-listes</Trans>
          </h2>
          <ul className="sublist-cards">
            {subLists.map((subList) => {
              const stats = selectors.getStats(subList.id);
              return (
                <li key={subList.id}>
                  <NavLink to={listHref(subList.id)} className="sublist-card">
                    <span className="sublist-name">{subList.name}</span>
                    <span className="sublist-stats">
                      {stats.completed}/{stats.total}
                    </span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {todos.length > 0 ? <TodoItems todos={todos} /> : <NoTasks />}
    </>
  );
}

export default function TodoList() {
  const { listId } = useParams();
  const { state, selectors } = useTodoContext();
  const list = listId ? state.lists.find((l) => l.id === listId) : null;

  // Liste inconnue (supprimée, lien périmé) : retour à toutes les tâches
  if (listId && !list) {
    return state.isLoading ? null : <Navigate to={PATHS.TODOS.href} replace />;
  }

  const parents = list ? getListPath(state.lists, list.id).slice(0, -1) : [];
  const stats = selectors.getStats(list?.id ?? null);

  return (
    <div className="todos-page">
      <ListSidebar />

      <main className="todo-app">
        {parents.length > 0 && (
          <p className="breadcrumb">
            {parents.map((parent) => (
              <span key={parent.id}>
                <Link to={listHref(parent.id)}>{parent.name}</Link>
                {" › "}
              </span>
            ))}
          </p>
        )}

        <h1>
          {list ? (
            list.name
          ) : (
            <Trans id="lists.allTasks">Toutes les tâches</Trans>
          )}
        </h1>

        <div className="stats">
          <p>
            {stats.completed}/{stats.total}{" "}
            <Trans id="todo.list.stats.completed">tâches terminées</Trans>,{" "}
            {stats.active}{" "}
            <Trans id="todo.list.stats.remaining">restantes</Trans>
          </p>
        </div>

        <div className="todo-form-container">
          {/* key : réinitialise le formulaire (et sa liste par défaut) quand on change de liste */}
          <TodoForm key={listId ?? "all"} currentListId={listId ?? null} />
        </div>

        {list ? <ListContent list={list} /> : <GroupedTodos />}
      </main>
    </div>
  );
}
