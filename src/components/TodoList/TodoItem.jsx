import { useState } from "react";
import { Trans, useLingui } from "@lingui/react";
import { useTodoContext } from "../../contexts/TodoContext";
import { formatDateKey, todayKey } from "../../utils/date";

export default function TodoItem({ todo }) {
  const { i18n } = useLingui();
  const { actions } = useTodoContext();

  // L'édition est un état purement visuel : il reste local au composant
  // et n'est jamais enregistré avec la tâche.
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(todo.text);
  const isOverdue =
    !todo.completed && todo.dueDate && todo.dueDate < todayKey();

  const startEdit = () => {
    setEditText(todo.text);
    setIsEditing(true);
  };

  const cancelEdit = () => {
    setEditText(todo.text);
    setIsEditing(false);
  };

  const saveEdit = () => {
    const trimmedText = editText.trim();
    if (trimmedText && trimmedText !== todo.text) {
      actions.updateTodoText(todo.id, trimmedText);
    }
    setIsEditing(false);
  };

  const handleEditKeyDown = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      cancelEdit();
    } else if (e.key === "Enter") {
      e.preventDefault();
      saveEdit();
    }
  };

  // Permet d'éditer au clavier (Entrée ou F2), pas seulement au double-clic
  const handleTextKeyDown = (e) => {
    if (e.key === "Enter" || e.key === "F2") {
      e.preventDefault();
      startEdit();
    }
  };

  return (
    <div className={`todo-container ${todo.completed ? "completed" : ""}`}>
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

      {isEditing ? (
        <input
          type="text"
          value={editText}
          onChange={(e) => setEditText(e.target.value)}
          onKeyDown={handleEditKeyDown}
          onBlur={saveEdit}
          aria-label={i18n._("todo.item.edit")}
          autoFocus
        />
      ) : (
        <p
          tabIndex={0}
          onDoubleClick={startEdit}
          onKeyDown={handleTextKeyDown}
          title={i18n._("todo.item.editHint")}
        >
          {todo.text}
        </p>
      )}

      {todo.dueDate && (
        <span
          className={`todo-due-date ${isOverdue ? "overdue" : ""}`}
          title={isOverdue ? i18n._("todo.item.overdue") : undefined}
        >
          {formatDateKey(todo.dueDate, i18n.locale)}
        </span>
      )}

      <div className="todo-actions-supprimer">
        <button type="button" onClick={() => actions.deleteTodo(todo.id)}>
          <Trans id="todo.item.delete">Supprimer</Trans>
        </button>
      </div>
    </div>
  );
}
