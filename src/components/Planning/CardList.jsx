import { useLingui } from "@lingui/react";
import { fromDateKey } from "../../utils/date";
import { priorityClass } from "../../utils/priority";
import CardContent from "./CardContent";

// Cartes sans glisser-déposer (jour, mois, semestre, année).
// dateFormat : options d'affichage de l'échéance (non affichée sans elles)
export default function CardList({ todos, dateFormat = null }) {
  const { i18n } = useLingui();
  return (
    <ul className="planning-cards">
      {todos.map((todo) => (
        <li
          key={todo.id}
          className={`planning-card is-static ${priorityClass(todo.priority)} ${todo.completed ? "completed" : ""}`}
        >
          {dateFormat && (
            <time className="planning-card-date" dateTime={todo.dueDate}>
              {fromDateKey(todo.dueDate).toLocaleDateString(
                i18n.locale,
                dateFormat,
              )}
            </time>
          )}
          <CardContent todo={todo} />
        </li>
      ))}
    </ul>
  );
}
