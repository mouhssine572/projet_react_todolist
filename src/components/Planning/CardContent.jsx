import { useLingui } from "@lingui/react";
import { useTodoContext } from "../../contexts/TodoContext";
import { priorityLabel } from "../../utils/priority";

// Contenu d'une carte du planning, volontairement léger : case à cocher, texte
// et, pour une tâche mère, l'avancement de ses sous-tâches (ex. 2/3).
// La priorité est donnée par la couleur de la carte (classe priority-…), et en
// texte caché pour les lecteurs d'écran.
export default function CardContent({ todo, handle = null }) {
  const { i18n } = useLingui();
  const { actions, selectors } = useTodoContext();
  const { completed, total } = selectors.getSubtaskStats(todo.id);
  const progress = i18n._("todo.subtask.progress", { completed, total });

  return (
    <div className="planning-card-row">
      <label className="planning-card-main">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => actions.toggleTodo(todo.id)}
        />
        <span className="planning-card-text">{todo.text}</span>
      </label>
      {todo.priority && (
        <span className="visually-hidden">
          {i18n._("todo.form.priority")} : {priorityLabel(i18n, todo.priority)}
        </span>
      )}
      {total > 0 && (
        <span className="planning-card-progress" title={progress}>
          {completed}/{total}
        </span>
      )}
      {handle}
    </div>
  );
}
