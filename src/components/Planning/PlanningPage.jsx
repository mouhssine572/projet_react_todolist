import { useSearchParams } from "react-router";
import { Trans, useLingui } from "@lingui/react";
import { useTodoContext } from "../../contexts/TodoContext";
import {
  addDays,
  formatDayHeading,
  fromDateKey,
  getMonthWeeks,
  getPeriodKeys,
  getWeekendKeys,
  getWorkWeekKeys,
  toDateKey,
  todayKey,
} from "../../utils/date";
import { createTodoFilter, readFilters } from "../../utils/planningFilters";
import { QUARTERS, quarterHours, quarterOf } from "../../utils/quarter";
import BoardColumns from "./BoardColumns";
import PlanningFilters from "./PlanningFilters";
import StaticColumns from "./StaticColumns";
import "./Planning.css";

const VIEWS = [
  "today",
  "tomorrow",
  "weekend",
  "week",
  "month",
  "semester",
  "year",
];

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

// Un jour en quatre quarts de six heures. Au-dessus : les tâches sans moment
// précis et, pour aujourd'hui, celles en retard ; on les glisse dans un quart
// pour les planifier.
function QuarterColumns({ dateKey, todosOn, overdue = [] }) {
  const { i18n } = useLingui();
  const { actions } = useTodoContext();
  const todos = todosOn(dateKey);
  const currentQuarter = dateKey === todayKey() ? quarterOf(new Date()) : null;

  return (
    <>
      <p className="planning-day-title">
        {formatDayHeading(dateKey, i18n.locale)}
      </p>
      <BoardColumns
        trays={[
          {
            id: "overdue",
            title: i18n._("planning.overdue"),
            todos: overdue,
            dateFormat: { weekday: "long", day: "numeric", month: "long" },
          },
          {
            id: "unplaced",
            title: i18n._("quarter.none"),
            todos: todos.filter((todo) => !todo.quarter),
          },
        ]}
        columns={QUARTERS.map((quarter) => ({
          id: `q${quarter}`,
          title: `Q${quarter}`,
          range: quarterHours(i18n, quarter),
          todos: todos.filter((todo) => todo.quarter === quarter),
          isCurrent: quarter === currentQuarter,
        }))}
        onDrop={(todo, columnId) =>
          actions.updateTodo(todo.id, {
            dueDate: dateKey,
            quarter: Number(columnId.slice(1)),
          })
        }
      />
    </>
  );
}

// Une colonne par jour (semaine de travail, week-end)
function DayColumns({ dateKeys, todosOn }) {
  const { i18n } = useLingui();
  const { actions } = useTodoContext();
  return (
    <BoardColumns
      columns={dateKeys.map((dateKey) => ({
        id: dateKey,
        title: fromDateKey(dateKey).toLocaleDateString(i18n.locale, {
          weekday: "long",
          day: "numeric",
        }),
        todos: todosOn(dateKey),
        isCurrent: dateKey === todayKey(),
      }))}
      onDrop={(todo, dateKey) =>
        actions.updateTodo(todo.id, { dueDate: dateKey })
      }
    />
  );
}

// Le mois en quatre semaines
function WeekColumns({ todosOn }) {
  const { i18n } = useLingui();
  const dayOf = (dateKey) => fromDateKey(dateKey).getDate();
  return (
    <StaticColumns
      perRow={4}
      todosOn={todosOn}
      columns={getMonthWeeks().map((dateKeys, i) => ({
        id: `week-${i + 1}`,
        title: i18n._("planning.weekNumber", { number: i + 1 }),
        range: `${dayOf(dateKeys[0])} – ${dayOf(dateKeys.at(-1))}`,
        dateKeys,
      }))}
    />
  );
}

// Une colonne par mois (semestre, année)
function MonthColumns({ period, todosOn }) {
  const { i18n } = useLingui();
  const days = getPeriodKeys(period);
  // "2026-07-01" -> "2026-07"
  const monthOf = (dateKey) => dateKey.slice(0, 7);
  const months = [...new Set(days.map(monthOf))];
  return (
    <StaticColumns
      perRow={6}
      todosOn={todosOn}
      columns={months.map((month) => ({
        id: month,
        title: fromDateKey(`${month}-01`).toLocaleDateString(i18n.locale, {
          month: "long",
        }),
        dateKeys: days.filter((dateKey) => monthOf(dateKey) === month),
      }))}
    />
  );
}

// Page "Planning" : les tâches à faire sur une période (du jour à l'année)
export default function PlanningPage() {
  const { i18n } = useLingui();
  const { state, selectors } = useTodoContext();
  const [searchParams, setSearchParams] = useSearchParams();
  const view = VIEWS.includes(searchParams.get("view"))
    ? searchParams.get("view")
    : "today";
  const now = new Date();

  const filters = readFilters(searchParams, state.lists);
  const matchesFilters = createTodoFilter(filters, state);
  const todosOn = (dateKey) =>
    selectors.getTodosDueOn(dateKey).filter(matchesFilters);

  // Change un paramètre de l'adresse en gardant les autres ("" : le retire)
  const setParam = (name, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(name, value);
    else next.delete(name);
    setSearchParams(next);
  };
  const selectView = (nextView) => setParam("view", nextView);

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

      <PlanningFilters
        filters={filters}
        onChange={setParam}
        onReset={() => setSearchParams({ view })}
      />

      <div
        id="planning-panel"
        role="tabpanel"
        aria-labelledby={`planning-tab-${view}`}
      >
        {view === "today" && (
          <QuarterColumns
            dateKey={todayKey()}
            todosOn={todosOn}
            overdue={selectors
              .getOverdueTodos(todayKey())
              .filter(matchesFilters)}
          />
        )}
        {view === "tomorrow" && (
          <QuarterColumns
            dateKey={toDateKey(addDays(now, 1))}
            todosOn={todosOn}
          />
        )}
        {view === "weekend" && (
          <DayColumns dateKeys={getWeekendKeys(now)} todosOn={todosOn} />
        )}
        {view === "week" && (
          <DayColumns dateKeys={getWorkWeekKeys(now)} todosOn={todosOn} />
        )}
        {view === "month" && <WeekColumns todosOn={todosOn} />}
        {(view === "semester" || view === "year") && (
          <MonthColumns period={view} todosOn={todosOn} />
        )}
      </div>
    </main>
  );
}
