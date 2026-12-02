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

// Recherche, filtres et tri de la page Tâches
export default function TodoFilters({
  search,
  onSearchChange,
  undatedOnly,
  onUndatedOnlyChange,
}) {
  const { i18n } = useLingui();
  const { state, actions } = useTodoContext();

  return (
    <div
      className="todo-filters"
      role="search"
      aria-label={i18n._("todos.search")}
    >
      <input
        type="search"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder={i18n._("todos.search")}
        aria-label={i18n._("todos.search")}
      />

      <div className="segments">
        {FILTERS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            className={state.filter === value ? "segment is-active" : "segment"}
            aria-pressed={state.filter === value}
            onClick={() => actions.setFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>

      <button
        type="button"
        className={undatedOnly ? "chip is-active" : "chip"}
        aria-pressed={undatedOnly}
        onClick={() => onUndatedOnlyChange(!undatedOnly)}
      >
        <Trans id="todos.undated">Sans date</Trans>
      </button>

      <label>
        <Trans id="todo.form.sort">Trier par</Trans>
        <select
          value={state.sort}
          onChange={(e) => actions.setSort(e.target.value)}
        >
          <option value="created">{i18n._("todo.form.sort.created")}</option>
          <option value="priority">{i18n._("todo.form.sort.priority")}</option>
          <option value="dueDate">{i18n._("todo.form.sort.dueDate")}</option>
        </select>
      </label>
    </div>
  );
}
