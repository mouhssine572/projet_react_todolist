import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  pointerWithin,
  rectIntersection,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { Trans, useLingui } from "@lingui/react";
import { GripVertical } from "lucide-react";
import { useTodoContext } from "../../contexts/TodoContext";
import { fromDateKey, todayKey } from "../../utils/date";
import { getListPath } from "../../utils/lists";
import { PriorityBadge } from "../TodoList/TodoFields";

// Glisser-déposer entre les colonnes (semaine, week-end) : déposer une tâche
// sur un autre jour change sa date d'échéance.
// - souris : on attrape la carte (5 px de mouvement avant de démarrer, pour
//   que le simple clic sur la case à cocher fonctionne toujours)
// - tactile : appui long (250 ms) pour ne pas gêner le défilement
// - clavier : poignée ⋮⋮, Espace pour attraper, ← / → pour changer de jour,
//   Espace pour déposer, Échap pour annuler

const dayName = (dateKey, locale) =>
  fromDateKey(dateKey).toLocaleDateString(locale, {
    weekday: "long",
    day: "numeric",
  });

// Souris : d'abord la colonne sous le pointeur ; clavier : chevauchement des rectangles
function collisionDetection(args) {
  const hits = pointerWithin(args);
  return hits.length > 0 ? hits : rectIntersection(args);
}

// Au clavier, ← / → sautent directement à la colonne voisine
function columnCoordinates(event, { context, currentCoordinates }) {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[event.code];
  const { active, collisionRect, droppableRects, droppableContainers, over } =
    context;
  if (!step || !active || !collisionRect) return undefined;

  event.preventDefault();
  const columns = droppableContainers
    .getEnabled()
    .map((container) => ({
      id: container.id,
      rect: droppableRects.get(container.id),
    }))
    .filter((column) => column.rect)
    .sort((a, b) => a.rect.left - b.rect.left);
  const currentId = over?.id ?? active.data.current?.todo.dueDate;
  const next = columns[columns.findIndex((c) => c.id === currentId) + step];
  if (!next) return currentCoordinates;

  return {
    x: next.rect.left + (next.rect.width - collisionRect.width) / 2,
    y: currentCoordinates.y,
  };
}

function CardContent({ todo, handle = null }) {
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
    </>
  );
}

function PlanningCard({ todo }) {
  const { i18n } = useLingui();
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, isDragging } =
    useDraggable({
      id: todo.id,
      data: { todo },
      attributes: { roleDescription: i18n._("planning.dnd.roleDescription") },
    });
  // Souris et tactile sur toute la carte ; clavier uniquement sur la poignée,
  // pour qu'Espace sur la case à cocher la coche au lieu de démarrer un déplacement
  const { onKeyDown, ...pointerListeners } = listeners ?? {};

  return (
    <li
      ref={setNodeRef}
      {...pointerListeners}
      className={`planning-card ${todo.completed ? "completed" : ""} ${
        isDragging ? "is-dragging" : ""
      }`}
    >
      <CardContent
        todo={todo}
        handle={
          <button
            type="button"
            ref={setActivatorNodeRef}
            className="planning-card-handle icon-button"
            {...attributes}
            onKeyDown={onKeyDown}
            aria-label={i18n._("planning.dnd.move", { text: todo.text })}
            title={i18n._("planning.dnd.move", { text: todo.text })}
          >
            <GripVertical size={16} aria-hidden="true" />
          </button>
        }
      />
    </li>
  );
}

function DayColumn({ dateKey, children }) {
  const { i18n } = useLingui();
  const { setNodeRef, isOver } = useDroppable({ id: dateKey });
  const isToday = dateKey === todayKey();

  return (
    <section
      ref={setNodeRef}
      data-date-key={dateKey}
      className={`planning-column ${isToday ? "is-today" : ""} ${
        isOver ? "is-over" : ""
      }`}
      aria-labelledby={`planning-day-${dateKey}`}
      aria-current={isToday ? "date" : undefined}
    >
      <h2 id={`planning-day-${dateKey}`}>{dayName(dateKey, i18n.locale)}</h2>
      {children}
    </section>
  );
}

// Une colonne par jour (semaine de travail ou week-end)
export default function DayColumns({ dateKeys }) {
  const { i18n } = useLingui();
  const { actions, selectors } = useTodoContext();
  const [activeTodo, setActiveTodo] = useState(null);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 5 },
    }),
    useSensor(KeyboardSensor, { coordinateGetter: columnCoordinates }),
  );

  const textOf = (active) => active.data.current?.todo.text ?? "";
  const day = (over) => dayName(over.id, i18n.locale);

  const handleDragEnd = ({ active, over }) => {
    setActiveTodo(null);
    const todo = active.data.current?.todo;
    if (todo && over && over.id !== todo.dueDate) {
      actions.updateTodo(todo.id, { dueDate: over.id });
    }
  };

  // Messages lus par les lecteurs d'écran pendant le déplacement
  const accessibility = {
    screenReaderInstructions: {
      draggable: i18n._("planning.dnd.instructions"),
    },
    announcements: {
      onDragStart: ({ active }) =>
        i18n._("planning.dnd.start", { text: textOf(active) }),
      onDragOver: ({ active, over }) =>
        over
          ? i18n._("planning.dnd.over", {
              text: textOf(active),
              day: day(over),
            })
          : i18n._("planning.dnd.outside", { text: textOf(active) }),
      onDragEnd: ({ active, over }) =>
        over
          ? i18n._("planning.dnd.drop", {
              text: textOf(active),
              day: day(over),
            })
          : i18n._("planning.dnd.cancel", { text: textOf(active) }),
      onDragCancel: ({ active }) =>
        i18n._("planning.dnd.cancel", { text: textOf(active) }),
    },
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collisionDetection}
      accessibility={accessibility}
      onDragStart={({ active }) => setActiveTodo(active.data.current?.todo)}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveTodo(null)}
    >
      <div className="planning-columns">
        {dateKeys.map((dateKey) => {
          const todos = selectors.getTodosDueOn(dateKey);
          return (
            <DayColumn key={dateKey} dateKey={dateKey}>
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
            </DayColumn>
          );
        })}
      </div>

      {/* Copie de la carte qui suit le pointeur pendant le déplacement */}
      <DragOverlay>
        {activeTodo && (
          <div className="planning-card planning-card-overlay">
            <CardContent todo={activeTodo} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
