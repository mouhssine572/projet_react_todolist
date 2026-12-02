import { Trans, useLingui } from "@lingui/react";
import { ArchiveRestore, Trash2 } from "lucide-react";
import { useTodoContext } from "../../contexts/TodoContext";
import { formatDateKey } from "../../utils/date";
import { getListPath } from "../../utils/lists";
import {
  MilestoneStar,
  PriorityBadge,
  TodoOpenButton,
  TodoRelations,
} from "../TodoList/TodoFields";
import { useDeleteTodo } from "../TodoList/useDeleteTodo";
import Loading from "../Layout/Loading";
import "./Archives.css";

function ArchivedItem({ todo }) {
  const { i18n } = useLingui();
  const { state, actions } = useTodoContext();
  const deleteTodo = useDeleteTodo();
  const listPath = getListPath(state.lists, todo.listId)
    .map((list) => list.name)
    .join(" › ");

  return (
    <li className={`archived-item ${todo.completed ? "completed" : ""}`}>
      <div className="archived-main">
        <div className="archived-title">
          <MilestoneStar todo={todo} />
          <TodoOpenButton todo={todo} className="archived-text" />
        </div>
        <p className="archived-meta">
          {todo.completed ? (
            <Trans id="archives.done">Terminée</Trans>
          ) : (
            <Trans id="archives.notDone">Non terminée</Trans>
          )}
          {listPath && <> · {listPath}</>}
          {todo.dueDate && <> · {formatDateKey(todo.dueDate, i18n.locale)}</>}
        </p>
        <TodoRelations todo={todo} />
      </div>

      <PriorityBadge priority={todo.priority} />

      <div className="archived-actions">
        <button type="button" onClick={() => actions.restoreTodo(todo.id)}>
          <ArchiveRestore size={16} aria-hidden="true" />
          <Trans id="archives.restore">Restaurer</Trans>
        </button>
        <button
          type="button"
          className="icon-button"
          onClick={() => deleteTodo(todo)}
          aria-label={i18n._("archives.delete", { text: todo.text })}
          title={i18n._("archives.delete", { text: todo.text })}
        >
          <Trash2 size={16} aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}

// Page "Archives" : tâches mises de côté, à restaurer ou supprimer définitivement
export default function ArchivePage() {
  const { i18n } = useLingui();
  const { state, actions, selectors } = useTodoContext();
  const todos = selectors.getArchivedTodos();

  const handleEmpty = () => {
    if (window.confirm(i18n._("archives.emptyConfirm"))) {
      actions.emptyArchive();
    }
  };

  return (
    <main className="archive-page">
      <h1>
        <Trans id="archives.title">Archives</Trans>
      </h1>
      <p className="archive-intro">
        <Trans id="archives.intro">
          Les tâches archivées n'apparaissent plus dans vos listes ni dans les
          statistiques. Vous pouvez les restaurer à tout moment.
        </Trans>
      </p>

      {state.isLoading && <Loading />}
      {!state.isLoading && todos.length === 0 && (
        <p className="no-tasks">
          <Trans id="archives.empty">Aucune tâche archivée.</Trans>
        </p>
      )}
      {todos.length > 0 && (
        <>
          <ul className="archived-list">
            {todos.map((todo) => (
              <ArchivedItem key={todo.id} todo={todo} />
            ))}
          </ul>
          <button type="button" className="danger-button" onClick={handleEmpty}>
            <Trash2 size={16} aria-hidden="true" />
            <Trans id="archives.emptyAll">Vider les archives</Trans>
          </button>
        </>
      )}
    </main>
  );
}
