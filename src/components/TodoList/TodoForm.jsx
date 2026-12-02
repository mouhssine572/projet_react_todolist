import { useState } from "react";
import { Trans, useLingui } from "@lingui/react";
import { useTodoContext } from "../../contexts/TodoContext";
import { ListSelect, PrioritySelect, QuarterSelect } from "./TodoFields";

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

// currentListId : liste affichée, proposée par défaut pour la nouvelle tâche
export default function TodoForm({ currentListId = null }) {
  const { i18n } = useLingui();
  const { state, actions } = useTodoContext();
  const [taskText, setTaskText] = useState("");
  const [dueDate, setDueDate] = useState(""); // "" = pas d'échéance
  const [priority, setPriority] = useState(""); // "" = pas de priorité
  const [quarter, setQuarter] = useState(""); // "" = pas de moment précis
  const [milestone, setMilestone] = useState(false);
  const [listId, setListId] = useState(currentListId ?? "");

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmedText = taskText.trim();
    if (!trimmedText) return;
    actions.addTodo({
      text: trimmedText,
      dueDate: dueDate || null,
      priority: priority || null,
      listId: listId || null,
      milestone,
      quarter: Number(quarter) || null,
    });
    setTaskText("");
    setDueDate("");
    setPriority("");
    setMilestone(false);
    setQuarter("");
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

      <div className="todo-form-options">
        <label>
          <Trans id="todo.form.dueDate">Échéance</Trans>
          <input
            type="date"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
          />
        </label>
        <label>
          <Trans id="todo.form.quarter">Moment</Trans>
          <QuarterSelect value={quarter} onChange={setQuarter} />
        </label>
        <label>
          <Trans id="todo.form.priority">Priorité</Trans>
          <PrioritySelect value={priority} onChange={setPriority} />
        </label>
        <label>
          <Trans id="todo.form.list">Liste</Trans>
          <ListSelect value={listId} onChange={setListId} />
        </label>
        <label>
          <input
            type="checkbox"
            checked={milestone}
            onChange={(event) => setMilestone(event.target.checked)}
          />
          <Trans id="todo.milestone">Tâche phare</Trans>
        </label>
      </div>

      <div className="todo-form-view">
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

        <label>
          <Trans id="todo.form.sort">Trier par</Trans>
          <select
            value={state.sort}
            onChange={(event) => actions.setSort(event.target.value)}
          >
            <option value="created">{i18n._("todo.form.sort.created")}</option>
            <option value="priority">
              {i18n._("todo.form.sort.priority")}
            </option>
            <option value="dueDate">{i18n._("todo.form.sort.dueDate")}</option>
          </select>
        </label>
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
