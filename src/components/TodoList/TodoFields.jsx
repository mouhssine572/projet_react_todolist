import { useLingui } from "@lingui/react";
import { useTodoContext } from "../../contexts/TodoContext";
import { PRIORITIES, priorityLabel } from "../../utils/priority";
import { flattenListTree } from "../../utils/lists";

// Champs partagés par le formulaire d'ajout et l'édition d'une tâche.
// value "" = pas de priorité / pas de liste.

export function PrioritySelect({ value, onChange, ...props }) {
  const { i18n } = useLingui();
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} {...props}>
      <option value="">{priorityLabel(i18n, null)}</option>
      {PRIORITIES.map((priority) => (
        <option key={priority} value={priority}>
          {priorityLabel(i18n, priority)}
        </option>
      ))}
    </select>
  );
}

export function ListSelect({ value, onChange, ...props }) {
  const { i18n } = useLingui();
  const { state } = useTodoContext();
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} {...props}>
      <option value="">{i18n._("lists.none")}</option>
      {flattenListTree(state.lists).map((list) => (
        <option key={list.id} value={list.id}>
          {/* Indentation pour montrer les sous-listes */}
          {"\u00a0\u00a0".repeat(list.depth) + list.name}
        </option>
      ))}
    </select>
  );
}

export function PriorityBadge({ priority }) {
  const { i18n } = useLingui();
  if (!priority) return null;
  return (
    <span className={`priority-badge priority-${priority}`}>
      {priorityLabel(i18n, priority)}
    </span>
  );
}
