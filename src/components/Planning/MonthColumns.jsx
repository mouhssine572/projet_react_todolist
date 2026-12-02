import { Trans, useLingui } from "@lingui/react";
import { useTodoContext } from "../../contexts/TodoContext";
import { fromDateKey, todayKey } from "../../utils/date";
import { priorityClass } from "../../utils/priority";
import CardContent from "./CardContent";

// Une colonne par mois : les tâches du mois, dans l'ordre des jours
export default function MonthColumns({ dateKeys }) {
  const { i18n } = useLingui();
  const { selectors } = useTodoContext();
  const format = (dateKey, options) =>
    fromDateKey(dateKey).toLocaleDateString(i18n.locale, options);

  // "2026-07-01" -> "2026-07"
  const monthOf = (dateKey) => dateKey.slice(0, 7);
  const months = [...new Set(dateKeys.map(monthOf))];

  return (
    <div className="planning-columns planning-months">
      {months.map((month) => {
        const isCurrent = month === monthOf(todayKey());
        const todos = dateKeys
          .filter((dateKey) => monthOf(dateKey) === month)
          .flatMap((dateKey) => selectors.getTodosDueOn(dateKey));
        return (
          <section
            key={month}
            className={`planning-column ${isCurrent ? "is-today" : ""}`}
            aria-labelledby={`planning-month-${month}`}
            aria-current={isCurrent ? "date" : undefined}
          >
            <h2 id={`planning-month-${month}`}>
              {format(`${month}-01`, { month: "long" })}
            </h2>
            {todos.length > 0 ? (
              <ul className="planning-cards">
                {todos.map((todo) => (
                  <li
                    key={todo.id}
                    className={`planning-card ${priorityClass(todo.priority)} ${todo.completed ? "completed" : ""}`}
                  >
                    <time
                      className="planning-card-date"
                      dateTime={todo.dueDate}
                    >
                      {format(todo.dueDate, {
                        weekday: "short",
                        day: "numeric",
                      })}
                    </time>
                    <CardContent todo={todo} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="planning-empty">
                <Trans id="planning.nothing">Rien de prévu</Trans>
              </p>
            )}
          </section>
        );
      })}
    </div>
  );
}
