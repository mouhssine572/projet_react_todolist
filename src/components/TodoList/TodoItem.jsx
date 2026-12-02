import { useLingui } from "@lingui/react";
import { Archive, Trash2 } from "lucide-react";
import { useTodoContext } from "../../contexts/TodoContext";
import { formatDateKey, isOverdue } from "../../utils/date";
import {
  MilestoneStar,
  OverdueMark,
  PriorityBadge,
  RepeatMark,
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

  return (
    <div
      className={`todo-container ${todo.completed ? "completed" : ""}`}
      style={{ "--depth": depth }}
    >
      <input
        id={`todo-${todo.id}`}
        type="checkbox"
        checked={Boolean(todo.completed)}
        onChange={() => actions.toggleTodo(todo.id)}
        aria-label={todo.text}
      />

      <div className="todo-main">
        <div className="todo-title">
          <OverdueMark todo={todo} />
          <MilestoneStar todo={todo} />
          <TodoOpenButton todo={todo} />
          <RepeatMark todo={todo} />
        </div>
        <TodoRelations todo={todo} />
      </div>

      <div className="todo-details">
        <PriorityBadge priority={todo.priority} />
        {todo.dueDate && (
          <span className={`todo-due-date ${isOverdue(todo) ? "overdue" : ""}`}>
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
          <button
            type="button"
            className="icon-button"
            onClick={() => deleteTodo(todo)}
            aria-label={i18n._("todo.item.delete")}
            title={i18n._("todo.item.delete")}
          >
            <Trash2 size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
