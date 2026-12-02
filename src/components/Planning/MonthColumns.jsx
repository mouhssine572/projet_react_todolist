import { Trans, useLingui } from "@lingui/react";
import { useTodoContext } from "../../contexts/TodoContext";
import { fromDateKey, todayKey } from "../../utils/date";
import CardList from "./CardList";

// Une colonne par mois : les tâches du mois, dans l'ordre des jours
export default function MonthColumns({ dateKeys }) {
  const { i18n } = useLingui();
  const { selectors } = useTodoContext();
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
              {fromDateKey(`${month}-01`).toLocaleDateString(i18n.locale, {
                month: "long",
              })}
            </h2>
            {todos.length > 0 ? (
              <CardList
                todos={todos}
                dateFormat={{ weekday: "short", day: "numeric" }}
              />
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
