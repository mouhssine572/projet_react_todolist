import { useLingui } from "@lingui/react";
import { useTodoContext } from "../../contexts/TodoContext";
import { PRIORITIES, priorityClass, priorityLabel } from "../../utils/priority";
import { flattenListTree } from "../../utils/lists";
import { nestTodos } from "../../utils/subtasks";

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

// Choix de la tâche mère d'une tâche existante ("" = aucune)
export function ParentSelect({ todoId, value, onChange, ...props }) {
  const { i18n } = useLingui();
  const { selectors } = useTodoContext();
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} {...props}>
      <option value="">{i18n._("todo.subtask.noParent")}</option>
      {nestTodos(selectors.getParentChoices(todoId)).map(({ todo, depth }) => (
        <option key={todo.id} value={todo.id}>
          {"\u00a0\u00a0".repeat(depth) + todo.text}
        </option>
      ))}
    </select>
  );
}

// Sous une tâche, en petit gris : l'avancement de ses sous-tâches, puis le nom
// de sa tâche mère
export function TodoRelations({ todo }) {
  const { i18n } = useLingui();
  const { selectors } = useTodoContext();
  const parent = selectors.getParentTodo(todo);
  const { completed, total } = selectors.getSubtaskStats(todo.id);

  return (
    <>
      {total > 0 && (
        <span className="todo-relation">
          {i18n._("todo.subtask.progress", { completed, total })}
        </span>
      )}
      {parent && (
        <span
          className="todo-relation todo-parent"
          title={i18n._("todo.subtask.of", { text: parent.text })}
        >
          {parent.text}
        </span>
      )}
    </>
  );
}

export function PriorityBadge({ priority }) {
  const { i18n } = useLingui();
  if (!priority) return null;
  return (
    <span className={`priority-badge ${priorityClass(priority)}`}>
      {priorityLabel(i18n, priority)}
    </span>
  );
}
