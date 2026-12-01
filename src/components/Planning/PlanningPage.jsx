import { useSearchParams } from "react-router";
import { Trans, useLingui } from "@lingui/react";
import { useTodoContext } from "../../contexts/TodoContext";
import {
  addDays,
  formatDayHeading,
  fromDateKey,
  getMonthKeys,
  getWeekendKeys,
  getWorkWeekKeys,
  toDateKey,
  todayKey,
} from "../../utils/date";
import { getListPath } from "../../utils/lists";
import { NoTasks, TodoItems } from "../TodoList/TodoItems";
import { PriorityBadge } from "../TodoList/TodoFields";
import "./Planning.css";

const VIEWS = ["today", "tomorrow", "weekend", "week", "month"];

// Appels explicites à i18n._ pour que `yarn extract` trouve les textes
function viewLabel(i18n, view) {
  switch (view) {
    case "today":
      return i18n._("planning.today");
    case "tomorrow":
      return i18n._("planning.tomorrow");
    case "weekend":
      return i18n._("planning.weekend");
    case "week":
      return i18n._("planning.week");
    default:
      return i18n._("planning.month");
  }
}

// Carte compacte, pour les colonnes de la semaine et du week-end
function PlanningCard({ todo }) {
  const { state, actions } = useTodoContext();
  const listName = getListPath(state.lists, todo.listId)
    .map((list) => list.name)
    .join(" › ");

  return (
    <li className={`planning-card ${todo.completed ? "completed" : ""}`}>
      <label className="planning-card-main">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => actions.toggleTodo(todo.id)}
        />
        <span className="planning-card-text">{todo.text}</span>
      </label>
      {(todo.priority || listName) && (
        <div className="planning-card-meta">
          <PriorityBadge priority={todo.priority} />
          {listName && <span className="planning-card-list">{listName}</span>}
        </div>
      )}
    </li>
  );
}

// Une colonne par jour (semaine de travail ou week-end)
function DayColumns({ dateKeys }) {
  const { i18n } = useLingui();
  const { selectors } = useTodoContext();
  const today = todayKey();

  return (
    <div className="planning-columns">
      {dateKeys.map((dateKey) => {
        const todos = selectors.getTodosDueOn(dateKey);
        const isToday = dateKey === today;
        return (
          <section
            key={dateKey}
            className={`planning-column ${isToday ? "is-today" : ""}`}
            aria-labelledby={`planning-day-${dateKey}`}
            aria-current={isToday ? "date" : undefined}
          >
            <h2 id={`planning-day-${dateKey}`}>
              {fromDateKey(dateKey).toLocaleDateString(i18n.locale, {
                weekday: "long",
                day: "numeric",
              })}
            </h2>
            {todos.length > 0 ? (
              <ul className="planning-cards">
                {todos.map((todo) => (
                  <PlanningCard key={todo.id} todo={todo} />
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

// Un seul jour ; pour aujourd'hui, on ajoute les tâches en retard
function DayView({ dateKey, showOverdue = false }) {
  const { i18n } = useLingui();
  const { selectors } = useTodoContext();
  const todos = selectors.getTodosDueOn(dateKey);
  const overdue = showOverdue ? selectors.getOverdueTodos(dateKey) : [];

  return (
    <>
      {overdue.length > 0 && (
        <section className="planning-overdue" aria-labelledby="overdue-title">
          <h2 id="overdue-title">
            <Trans id="planning.overdue">En retard</Trans>
          </h2>
          <TodoItems todos={overdue} />
        </section>
      )}

      <section aria-labelledby="planning-day-title">
        <h2 id="planning-day-title" className="planning-day-title">
          {formatDayHeading(dateKey, i18n.locale)}
        </h2>
        {todos.length > 0 ? <TodoItems todos={todos} /> : <NoTasks />}
      </section>
    </>
  );
}

// Le mois : les jours qui ont des tâches, dans l'ordre
function MonthView({ dateKeys }) {
  const { i18n } = useLingui();
  const { selectors } = useTodoContext();
  const days = dateKeys
    .map((dateKey) => ({ dateKey, todos: selectors.getTodosDueOn(dateKey) }))
    .filter((day) => day.todos.length > 0);

  if (days.length === 0) {
    return (
      <p className="no-tasks">
        <Trans id="planning.monthEmpty">Aucune tâche prévue ce mois-ci.</Trans>
      </p>
    );
  }

  return days.map(({ dateKey, todos }) => (
    <section
      key={dateKey}
      className="planning-month-day"
      aria-labelledby={`planning-month-${dateKey}`}
    >
      <h2 id={`planning-month-${dateKey}`}>
        {formatDayHeading(dateKey, i18n.locale)}
      </h2>
      <TodoItems todos={todos} />
    </section>
  ));
}

// Page "Planning" : les tâches à faire sur une période (jour, week-end, semaine, mois)
export default function PlanningPage() {
  const { i18n } = useLingui();
  const [searchParams, setSearchParams] = useSearchParams();
  const view = VIEWS.includes(searchParams.get("view"))
    ? searchParams.get("view")
    : "today";
  const now = new Date();

  const selectView = (nextView) => setSearchParams({ view: nextView });

  // Flèches gauche / droite pour passer d'un onglet à l'autre (modèle ARIA "tabs")
  const handleTabKeyDown = (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const index = VIEWS.indexOf(view);
    const nextView = VIEWS[(index + step + VIEWS.length) % VIEWS.length];
    selectView(nextView);
    document.getElementById(`planning-tab-${nextView}`)?.focus();
  };

  return (
    <main className="planning-page">
      <h1>
        <Trans id="planning.title">Planning</Trans>
      </h1>

      <div
        className="planning-tabs"
        role="tablist"
        aria-label={i18n._("planning.periods")}
        onKeyDown={handleTabKeyDown}
      >
        {VIEWS.map((v) => (
          <button
            key={v}
            id={`planning-tab-${v}`}
            type="button"
            role="tab"
            aria-selected={view === v}
            aria-controls="planning-panel"
            tabIndex={view === v ? 0 : -1}
            className={view === v ? "filter-btn-active" : "filter-btn"}
            onClick={() => selectView(v)}
          >
            {viewLabel(i18n, v)}
          </button>
        ))}
      </div>

      <div
        id="planning-panel"
        role="tabpanel"
        aria-labelledby={`planning-tab-${view}`}
      >
        {view === "today" && <DayView dateKey={todayKey()} showOverdue />}
        {view === "tomorrow" && (
          <DayView dateKey={toDateKey(addDays(now, 1))} />
        )}
        {view === "weekend" && <DayColumns dateKeys={getWeekendKeys(now)} />}
        {view === "week" && <DayColumns dateKeys={getWorkWeekKeys(now)} />}
        {view === "month" && <MonthView dateKeys={getMonthKeys(now)} />}
      </div>
    </main>
  );
}
