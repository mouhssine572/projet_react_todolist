import { Trans, useLingui } from "@lingui/react";
import { Archive } from "lucide-react";
import { useTodoContext } from "../../contexts/TodoContext";
import { formatDateKey, todayKey } from "../../utils/date";
import {
  MilestoneStar,
  PriorityBadge,
  TodoOpenButton,
  TodoRelations,
} from "./TodoFields";
import { useDeleteTodo } from "./useDeleteTodo";

// Une tâche sur les pages Tâches et Listes. Ses paramètres se modifient dans sa
// fenêtre (TodoDialog), qui s'ouvre en cliquant sur son nom.
// depth : niveau de la sous-tâche sous sa tâche mère, pour le décalage
export default function TodoItem({ todo, depth = 0 }) {
  const { i18n } = useLingui();
  const { actions } = useTodoContext();
  const deleteTodo = useDeleteTodo();

  const isOverdue =
    !todo.completed && todo.dueDate && todo.dueDate < todayKey();

  return (
    <div
      className={`todo-container ${todo.completed ? "completed" : ""}`}
      style={{ "--depth": depth }}
    >
      <div className="checkbox-wrapper-14">
        <input
          id={`todo-${todo.id}`}
          type="checkbox"
          className="switch"
          checked={todo.completed}
          onChange={() => actions.toggleTodo(todo.id)}
          aria-label={todo.text}
        />
      </div>

      <MilestoneStar todo={todo} />

      <div className="todo-main">
        <TodoOpenButton todo={todo} />
        <TodoRelations todo={todo} />
      </div>

      <PriorityBadge priority={todo.priority} />

      {todo.dueDate && (
        <span
          className={`todo-due-date ${isOverdue ? "overdue" : ""}`}
          title={isOverdue ? i18n._("todo.item.overdue") : undefined}
        >
          {formatDateKey(todo.dueDate, i18n.locale)}
        </span>
      )}

      <div className="todo-actions">
        <button
          type="button"
          className="icon-button"
          onClick={() => actions.archiveTodo(todo.id)}
          aria-label={i18n._("todo.item.archive")}
          title={i18n._("todo.item.archive")}
        >
          <Archive size={16} aria-hidden="true" />
        </button>
        <button type="button" onClick={() => deleteTodo(todo)}>
          <Trans id="todo.item.delete">Supprimer</Trans>
        </button>
      </div>
    </div>
  );
}
