import { Trans } from "@lingui/react";
import { todayKey } from "../../utils/date";
import CardList from "./CardList";
import ColumnTitle from "./ColumnTitle";

// Colonnes qui couvrent plusieurs jours : les semaines d'un mois, les mois d'un
// semestre ou d'une année. Les tâches suivent l'ordre des jours.
// columns : [{ id, title, range, dateKeys }] ; perRow : colonnes par rangée
// onAdd(dateKey) : crée une tâche ce jour-là
export default function StaticColumns({ columns, perRow, todosOn, onAdd }) {
  const today = todayKey();
  return (
    <div className={`planning-columns planning-columns-${perRow}`}>
      {columns.map(({ id, title, range, dateKeys }) => {
        const isCurrent = dateKeys.includes(today);
        const isPast = dateKeys.at(-1) < today;
        const todos = dateKeys.flatMap(todosOn);
        return (
          <section
            key={id}
            className={`planning-column ${isCurrent ? "is-today" : ""}`}
            aria-labelledby={`planning-column-${id}`}
            aria-current={isCurrent ? "date" : undefined}
          >
            <ColumnTitle
              id={id}
              title={title}
              range={range}
              onAdd={
                isPast ? null : () => onAdd(isCurrent ? today : dateKeys[0])
              }
            />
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
