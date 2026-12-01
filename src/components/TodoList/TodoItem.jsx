import { useTodoContext } from "../../contexts/TodoContext";
import { Trans } from "@lingui/react";
import { i18n } from "../../i18n";
import React, { useState } from "react";

export default function TodoItem({ todo }) {
  const { actions } = useTodoContext();

  const [editText, setEditText] = useState(todo.text);

  const handleEditSubmit = (e) => {
    e.preventDefault();
    const trimmedText = editText.trim();
    if (!trimmedText) return;
    actions.updateTodo(todo.id, trimmedText);
    actions.cancelEditTodo(todo.id);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      setEditText(todo.text);
      actions.cancelEditTodo(todo.id);
    } else if (e.key === "Enter") {
      e.preventDefault();
      handleEditSubmit(e);
    }
  };

  return (
    <div className={`todo-container ${todo.completed ? "completed" : ""}`}>
      <div className="checkbox-wrapper-14">
        <input
          id="s1-14"
          type="checkbox"
          className="switch"
          checked={todo.completed}
          onChange={() => actions.toggleTodo(todo.id)}
        />
      </div>

      {todo.isEditing ? (
        <form>
          <input
            type="text"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus
          />
        </form>
      ) : (
        <p onDoubleClick={() => actions.startEditTodo(todo.id)}>{todo.text}</p>
      )}

      <div className="todo-actions-supprimer">
        <button
          type="button"
          onClick={() => actions.deleteTodo(todo.id)}
          aria-label={i18n._("todo.item.delete")}
        >
          <Trans id="todo.item.delete">Delete</Trans>
        </button>
      </div>
    </div>
  );
}
