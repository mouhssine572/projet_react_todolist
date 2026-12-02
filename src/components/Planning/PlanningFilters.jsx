import { Trans, useLingui } from "@lingui/react";
import { Star } from "lucide-react";
import { useTodoContext } from "../../contexts/TodoContext";
import { flattenListTree } from "../../utils/lists";
import { NONE } from "../../utils/planningFilters";
import { PRIORITIES, priorityLabel } from "../../utils/priority";

// onChange(nom, valeur) : valeur "" pour retirer un filtre ; onReset : tous
export default function PlanningFilters({ filters, onChange, onReset }) {
  const { i18n } = useLingui();
  const { state } = useTodoContext();
  const isActive = Object.values(filters).some(Boolean);

  const toggle = (name) => ({
    type: "button",
    className: filters[name] ? "filter-btn-active" : "filter-btn",
    "aria-pressed": filters[name],
    onClick: () => onChange(name, filters[name] ? "" : "1"),
  });

  return (
    <div
      className="planning-filters"
      role="group"
      aria-label={i18n._("planning.filters")}
    >
      <label>
        <Trans id="todo.form.list">Liste</Trans>
        <select
          value={filters.list}
          onChange={(e) => onChange("list", e.target.value)}
        >
          <option value="">{i18n._("planning.filters.allLists")}</option>
          {flattenListTree(state.lists).map((list) => (
            <option key={list.id} value={list.id}>
              {"\u00a0\u00a0".repeat(list.depth) + list.name}
            </option>
          ))}
          <option value={NONE}>{i18n._("lists.none")}</option>
        </select>
      </label>
      <label>
        <Trans id="todo.form.priority">Priorité</Trans>
        <select
          value={filters.priority}
          onChange={(e) => onChange("priority", e.target.value)}
        >
          <option value="">{i18n._("planning.filters.allPriorities")}</option>
          {PRIORITIES.map((priority) => (
            <option key={priority} value={priority}>
              {priorityLabel(i18n, priority)}
            </option>
          ))}
          <option value={NONE}>{priorityLabel(i18n, null)}</option>
        </select>
      </label>
      <button {...toggle("milestones")}>
        <Star size={14} fill="currentColor" aria-hidden="true" />
        <Trans id="planning.filters.milestones">Tâches phares</Trans>
      </button>
      <button {...toggle("subtasks")}>
        <Trans id="planning.filters.subtasks">
          Sous-tâches des tâches phares
        </Trans>
      </button>
      {isActive && (
        <button
          type="button"
          className="planning-filters-reset"
          onClick={onReset}
        >
          <Trans id="planning.filters.reset">Effacer les filtres</Trans>
        </button>
      )}
    </div>
  );
}
