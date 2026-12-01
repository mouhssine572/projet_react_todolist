import { Trans, useLingui } from "@lingui/react";
import { useTodoContext } from "../../contexts/TodoContext";

import { useState } from "react";

export default function TodoForm() {
  const { i18n } = useLingui();
  const { state, actions } = useTodoContext();
  const [taskText, setTaskText] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmedText = taskText.trim();
    if (!trimmedText) return;
    actions.addTodo(trimmedText);
    setTaskText("");
  };

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder={i18n._("todo.form.placeholder")}
        value={taskText}
        onChange={(event) => setTaskText(event.target.value)}
      />

      <button type="submit">
        <Trans id="todo.form.add">Ajouter</Trans>
      </button>

      <div className="filter-buttons">
        <button
          className={state.filter == "all" ? "filter-btn-active" : "filter-btn"}
          type="button"
          onClick={() => actions.setFilter("all")}
        >
          <Trans id="todo.form.filter.all">Tous</Trans>
        </button>
        <button
          className={
            state.filter == "active" ? "filter-btn-active" : "filter-btn"
          }
          type="button"
          onClick={() => actions.setFilter("active")}
        >
          <Trans id="todo.form.filter.active">Actifs</Trans>
        </button>
        <button
          className={
            state.filter == "completed" ? "filter-btn-active" : "filter-btn"
          }
          type="button"
          onClick={() => actions.setFilter("completed")}
        >
          <Trans id="todo.form.filter.completed">Terminés</Trans>
        </button>
      </div>

      <div className="form-status">
        {state.isLoading && (
          <p>
            {" "}
            <Trans id="todo.form.loading">Chargement...</Trans>
          </p>
        )}
        {state.error && (
          <p className="error">
            {i18n._("todo.form.error", { error: state.error })}
          </p>
        )}
      </div>
    </form>
  );
}
