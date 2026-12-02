import { useTodoContext } from "../../contexts/TodoContext";
import { getListPath } from "../../utils/lists";
import { PriorityBadge, TodoRelations } from "../TodoList/TodoFields";

// Contenu d'une carte du planning : case à cocher, texte, priorité, liste,
// avancement des sous-tâches et nom de la tâche mère
export default function CardContent({ todo, handle = null }) {
  const { state, actions } = useTodoContext();
  const listName = getListPath(state.lists, todo.listId)
    .map((list) => list.name)
    .join(" › ");

  return (
    <>
      <div className="planning-card-row">
        <label className="planning-card-main">
          <input
            type="checkbox"
            checked={todo.completed}
            onChange={() => actions.toggleTodo(todo.id)}
          />
          <span className="planning-card-text">{todo.text}</span>
        </label>
        {handle}
      </div>
      {(todo.priority || listName) && (
        <div className="planning-card-meta">
          <PriorityBadge priority={todo.priority} />
          {listName && <span className="planning-card-list">{listName}</span>}
        </div>
      )}
      <TodoRelations todo={todo} />
    </>
  );
}
