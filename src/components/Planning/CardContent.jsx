import { useLingui } from "@lingui/react";
import { useTodoContext } from "../../contexts/TodoContext";
import { fromDateKey } from "../../utils/date";
import { priorityLabel } from "../../utils/priority";
import {
  MilestoneStar,
  OverdueMark,
  RepeatMark,
  TodoOpenButton,
} from "../TodoList/TodoFields";

// Contenu d'une carte du planning, volontairement léger : case à cocher, ⚠️
// des tâches en retard, étoile des tâches phares, 🔁 des répétitives, texte et, pour une tâche mère, l'avancement de ses
// sous-tâches (ex. 2/3). Le reste est dans la fenêtre de la tâche, qui s'ouvre
// en cliquant sur la carte.
// La priorité est donnée par la couleur de la carte (classe priority-…), et en
// texte caché pour les lecteurs d'écran.
// dateFormat : options d'affichage de l'échéance (non affichée sans elles)
export default function CardContent({
  todo,
  handle = null,
  dateFormat = null,
}) {
  const { i18n } = useLingui();
  const { actions, selectors } = useTodoContext();
  const { completed, total } = selectors.getSubtaskStats(todo.id);
  const progress = i18n._("todo.subtask.progress", { completed, total });

  return (
    <>
      {dateFormat && (
        <time className="planning-card-date" dateTime={todo.dueDate}>
          {fromDateKey(todo.dueDate).toLocaleDateString(
            i18n.locale,
            dateFormat,
          )}
        </time>
      )}
      <div className="planning-card-row">
        <input
          type="checkbox"
          checked={Boolean(todo.completed)}
          onChange={() => actions.toggleTodo(todo.id)}
          aria-label={todo.text}
        />
        <OverdueMark todo={todo} />
        <MilestoneStar todo={todo} />
        <TodoOpenButton todo={todo} className="planning-card-text" />
        <RepeatMark todo={todo} />
        {todo.priority && (
          <span className="visually-hidden">
            {i18n._("todo.form.priority")} :{" "}
            {priorityLabel(i18n, todo.priority)}
          </span>
        )}
        {total > 0 && (
          <span className="planning-card-progress" title={progress}>
            {completed}/{total}
          </span>
        )}
        {handle}
      </div>
    </>
  );
}
