import { useState } from "react";
import { Trans, useLingui } from "@lingui/react";
import { useTodoContext } from "../../contexts/TodoContext";

const FILTERS = [
  { value: "all", label: <Trans id="todo.form.filter.all">Tous</Trans> },
  {
    value: "active",
    label: <Trans id="todo.form.filter.active">Actifs</Trans>,
  },
  {
    value: "completed",
    label: <Trans id="todo.form.filter.completed">Terminés</Trans>,
  },
];

export default function TodoForm() {
  const { i18n } = useLingui();
  const { state, actions } = useTodoContext();
  const [taskText, setTaskText] = useState("");
  const [dueDate, setDueDate] = useState(""); // "" = pas d'échéance

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmedText = taskText.trim();
    if (!trimmedText) return;
    actions.addTodo(trimmedText, dueDate || null);
    setTaskText("");
    setDueDate("");
  };

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder={i18n._("todo.form.placeholder")}
        aria-label={i18n._("todo.form.placeholder")}
        value={taskText}
        onChange={(event) => setTaskText(event.target.value)}
      />

      <button type="submit">
        <Trans id="todo.form.add">Ajouter</Trans>
      </button>

      <label className="due-date-field">
        <Trans id="todo.form.dueDate">Échéance (facultatif)</Trans>
        <input
          type="date"
          value={dueDate}
          onChange={(event) => setDueDate(event.target.value)}
        />
      </label>

      <div className="filter-buttons">
        {FILTERS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            className={
              state.filter === value ? "filter-btn-active" : "filter-btn"
            }
            aria-pressed={state.filter === value}
            onClick={() => actions.setFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="form-status" role="status">
        {state.isLoading && (
          <p>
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
