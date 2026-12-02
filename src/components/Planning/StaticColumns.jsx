import { Trans } from "@lingui/react";
import { todayKey } from "../../utils/date";
import CardList from "./CardList";
import ColumnTitle from "./ColumnTitle";

// Colonnes qui couvrent plusieurs jours : les semaines d'un mois, les mois d'un
// semestre ou d'une année. Les tâches suivent l'ordre des jours.
// columns : [{ id, title, range, dateKeys }] ; perRow : colonnes par rangée
export default function StaticColumns({ columns, perRow, todosOn }) {
  return (
    <div className={`planning-columns planning-columns-${perRow}`}>
      {columns.map(({ id, title, range, dateKeys }) => {
        const isCurrent = dateKeys.includes(todayKey());
        const todos = dateKeys.flatMap(todosOn);
        return (
          <section
            key={id}
            className={`planning-column ${isCurrent ? "is-today" : ""}`}
            aria-labelledby={`planning-column-${id}`}
            aria-current={isCurrent ? "date" : undefined}
          >
            <ColumnTitle id={id} title={title} range={range} />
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
