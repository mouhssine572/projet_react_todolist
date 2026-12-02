import { useLingui } from "@lingui/react";
import { Star } from "lucide-react";
import { useTodoContext } from "../../contexts/TodoContext";
import { isOverdue } from "../../utils/date";
import { PRIORITIES, priorityClass, priorityLabel } from "../../utils/priority";
import { flattenListTree } from "../../utils/lists";
import { REPEAT_FREQS } from "../../utils/repeat";
import {
  repeatCountText,
  repeatLabel,
  repeatLastText,
} from "../../utils/repeatText";
import { QUARTERS, quarterHours } from "../../utils/quarter";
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

// Moment de la journée ("" = aucun)
export function QuarterSelect({ value, onChange, ...props }) {
  const { i18n } = useLingui();
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} {...props}>
      <option value="">{quarterHours(i18n, null)}</option>
      {QUARTERS.map((quarter) => (
        <option key={quarter} value={quarter}>
          {`Q${quarter} · ${quarterHours(i18n, quarter)}`}
        </option>
      ))}
    </select>
  );
}

// Rythme d'une tâche répétitive ("" = jamais)
export function RepeatSelect({ value, onChange, ...props }) {
  const { i18n } = useLingui();
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} {...props}>
      <option value="">{repeatLabel(i18n, null)}</option>
      {REPEAT_FREQS.map((freq) => (
        <option key={freq} value={freq}>
          {repeatLabel(i18n, freq)}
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
export function ParentSelect({ todo: child, value, onChange, ...props }) {
  const { i18n } = useLingui();
  const { selectors } = useTodoContext();
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} {...props}>
      <option value="">{i18n._("todo.subtask.noParent")}</option>
      {nestTodos(selectors.getParentChoices(child)).map(({ todo, depth }) => (
        <option key={todo.id} value={todo.id}>
          {"\u00a0\u00a0".repeat(depth) + todo.text}
        </option>
      ))}
    </select>
  );
}

// Sous une tâche, en petit gris : le bilan d'une tâche répétitive, l'avancement
// de ses sous-tâches, puis le nom de sa tâche mère
export function TodoRelations({ todo }) {
  const { i18n } = useLingui();
  const { selectors } = useTodoContext();
  const parent = selectors.getParentTodo(todo);
  const { completed, total } = selectors.getSubtaskStats(todo.id);
  // Les fois passées n'ont pas de bilan : il est sur la tâche en cours
  const repeat = todo.repeatOf ? null : selectors.getRepeatInfo(todo);

  return (
    <>
      {repeat?.last && (
        <span className="todo-relation">
          {repeatCountText(i18n, repeat)} · {repeatLastText(i18n, repeat.last)}
        </span>
      )}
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

// Étoile des tâches phares
export function MilestoneStar({ todo }) {
  const { i18n } = useLingui();
  if (!todo.milestone) return null;
  const label = i18n._("todo.milestone");
  return (
    <span
      className="milestone-star"
      role="img"
      aria-label={label}
      title={label}
    >
      <Star size={16} fill="currentColor" aria-hidden="true" />
    </span>
  );
}

// ⚠️ des tâches en retard
export function OverdueMark({ todo }) {
  const { i18n } = useLingui();
  if (!isOverdue(todo)) return null;
  const label = i18n._("todo.item.overdue");
  return (
    <span className="overdue-mark" role="img" aria-label={label} title={label}>
      ⚠️
    </span>
  );
}

// 🔁 des tâches répétitives, avec leur bilan au survol
export function RepeatMark({ todo }) {
  const { i18n } = useLingui();
  const { selectors } = useTodoContext();
  const info = selectors.getRepeatInfo(todo);
  if (!info?.series.repeat) return null;
  const label = [
    repeatLabel(i18n, info.series.repeat.freq),
    repeatCountText(i18n, info),
    repeatLastText(i18n, info.last),
  ].join(" · ");
  return (
    <span className="repeat-mark" role="img" aria-label={label} title={label}>
      🔁
    </span>
  );
}

// Nom d'une tâche : un clic ouvre sa fenêtre de détail
export function TodoOpenButton({ todo, className = "" }) {
  const { i18n } = useLingui();
  const { actions } = useTodoContext();
  return (
    <button
      type="button"
      className={`todo-open ${className}`}
      title={i18n._("todo.dialog.open")}
      onClick={() => actions.openTodo(todo.id)}
    >
      {todo.text}
    </button>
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
