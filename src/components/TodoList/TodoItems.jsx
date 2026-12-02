import { Trans } from "@lingui/react";
import { nestTodos } from "../../utils/subtasks";
import TodoItem from "./TodoItem";

// Composants d'affichage partagés par les pages Tâches et Listes

// Les sous-tâches sont décalées sous leur tâche mère quand elle est affichée aussi
export function TodoItems({ todos }) {
  return (
    <div className="todo-list">
      {nestTodos(todos).map(({ todo, depth }) => (
        <TodoItem key={todo.id} todo={todo} depth={depth} />
      ))}
    </div>
  );
}

export function NoTasks() {
  return (
    <p className="no-tasks">
      <Trans id="todo.list.noTasks">Aucune tâche affichée.</Trans>
    </p>
  );
}

export function StatsLine({ stats }) {
  return (
    <div className="stats">
      <p>
        {stats.completed}/{stats.total}{" "}
        <Trans id="todo.list.stats.completed">tâches terminées</Trans>,{" "}
        {stats.active} <Trans id="todo.list.stats.remaining">restantes</Trans>
      </p>
    </div>
  );
}
