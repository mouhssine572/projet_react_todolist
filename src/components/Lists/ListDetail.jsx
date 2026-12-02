import { Link, Navigate, NavLink, useParams } from "react-router";
import { Trans } from "@lingui/react";
import { Plus } from "lucide-react";
import { useTodoContext } from "../../contexts/TodoContext";
import { getChildLists, getListPath } from "../../utils/lists";
import { PATHS, listHref, newTodoInListHref } from "../../paths";
import { NoTasks, StatsLine, TodoItems } from "../TodoList/TodoItems";
import Loading from "../Layout/Loading";
import { NewListForm } from "./ListTree";
import "./Lists.css";

// Page d'une liste : fil d'Ariane, sous-listes, puis les tâches de la liste
export default function ListDetail() {
  const { listId } = useParams();
  const { state, selectors } = useTodoContext();
  const list = state.lists.find((l) => l.id === listId);

  // Liste inconnue (supprimée, lien périmé) : retour à la page des listes
  if (!list) {
    return state.isLoading ? (
      <main>
        <Loading />
      </main>
    ) : (
      <Navigate to={PATHS.LISTS.href} replace />
    );
  }

  const parents = getListPath(state.lists, list.id).slice(0, -1);
  const subLists = getChildLists(state.lists, list.id);
  const todos = selectors.getTodos(list.id);

  return (
    <main className="list-detail">
      <p className="breadcrumb">
        <Link to={PATHS.LISTS.href}>
          <Trans id="lists.title">Mes listes</Trans>
        </Link>
        {parents.map((parent) => (
          <span key={parent.id}>
            {" › "}
            <Link to={listHref(parent.id)}>{parent.name}</Link>
          </span>
        ))}
      </p>

      <h1>{list.name}</h1>
      <StatsLine stats={selectors.getStats(list.id)} />

      <section className="sublists" aria-labelledby="sublists-title">
        <h2 id="sublists-title">
          <Trans id="lists.sublists">Sous-listes</Trans>
        </h2>
        {subLists.length > 0 && (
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
        )}
        {/* key : vide le champ quand on passe d'une liste à une autre */}
        <NewListForm key={list.id} parentId={list.id} />
      </section>

      <section className="list-tasks" aria-labelledby="list-tasks-title">
        <div className="list-tasks-header">
          <h2 id="list-tasks-title">
            <Trans id="lists.tasks">Tâches de la liste</Trans>
          </h2>
          <Link className="add-task-link" to={newTodoInListHref(list.id)}>
            <Plus size={16} aria-hidden="true" />
            <Trans id="lists.addTask">Ajouter une tâche</Trans>
          </Link>
        </div>
        {todos.length > 0 ? <TodoItems todos={todos} /> : <NoTasks />}
      </section>
    </main>
  );
}
