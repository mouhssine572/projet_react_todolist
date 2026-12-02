import { useSearchParams } from "react-router";
import { Trans, useLingui } from "@lingui/react";
import { useTodoContext } from "../../contexts/TodoContext";
import {
  addDays,
  formatDayHeading,
  getPeriodKeys,
  getWeekendKeys,
  getWorkWeekKeys,
  toDateKey,
  todayKey,
} from "../../utils/date";
import { NoTasks, TodoItems } from "../TodoList/TodoItems";
import DayColumns from "./DayColumns";
import "./Planning.css";

// Périodes longues, affichées jour par jour
const LONG_PERIODS = ["month", "semester", "year"];
const VIEWS = ["today", "tomorrow", "weekend", "week", ...LONG_PERIODS];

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
    case "month":
      return i18n._("planning.month");
    case "semester":
      return i18n._("planning.semester");
    default:
      return i18n._("planning.year");
  }
}

function emptyLabel(i18n, period) {
  switch (period) {
    case "month":
      return i18n._("planning.monthEmpty");
    case "semester":
      return i18n._("planning.semesterEmpty");
    default:
      return i18n._("planning.yearEmpty");
  }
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

// Mois, semestre ou année : les jours qui ont des tâches, dans l'ordre
function PeriodView({ period }) {
  const { i18n } = useLingui();
  const { selectors } = useTodoContext();
  const days = getPeriodKeys(period)
    .map((dateKey) => ({ dateKey, todos: selectors.getTodosDueOn(dateKey) }))
    .filter((day) => day.todos.length > 0);

  if (days.length === 0) {
    return <p className="no-tasks">{emptyLabel(i18n, period)}</p>;
  }

  return days.map(({ dateKey, todos }) => (
    <section
      key={dateKey}
      className="planning-period-day"
      aria-labelledby={`planning-period-${dateKey}`}
    >
      <h2 id={`planning-period-${dateKey}`}>
        {formatDayHeading(dateKey, i18n.locale)}
      </h2>
      <TodoItems todos={todos} />
    </section>
  ));
}

// Page "Planning" : les tâches à faire sur une période (du jour à l'année)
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
        {LONG_PERIODS.includes(view) && <PeriodView period={view} />}
      </div>
    </main>
  );
}
