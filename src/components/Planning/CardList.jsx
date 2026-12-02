import { priorityClass } from "../../utils/priority";
import CardContent from "./CardContent";

// Cartes sans glisser-déposer (mois, semestre, année)
export default function CardList({ todos, dateFormat }) {
  return (
    <ul className="planning-cards">
      {todos.map((todo) => (
        <li
          key={todo.id}
          className={`planning-card is-static ${priorityClass(todo.priority)} ${todo.completed ? "completed" : ""}`}
        >
          <CardContent todo={todo} dateFormat={dateFormat} />
        </li>
      ))}
    </ul>
  );
}
