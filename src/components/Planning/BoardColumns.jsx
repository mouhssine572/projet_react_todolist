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
import { priorityClass } from "../../utils/priority";
import CardContent from "./CardContent";
import ColumnTitle from "./ColumnTitle";

// Colonnes avec glisser-déposer (jours de la semaine, moments de la journée) :
// déposer une tâche dans une autre colonne change son jour ou son moment.
// - souris : on attrape la carte (5 px de mouvement avant de démarrer, pour
//   que le simple clic sur la case à cocher fonctionne toujours)
// - tactile : appui long (250 ms) pour ne pas gêner le défilement
// - clavier : poignée ⋮⋮, Espace pour attraper, ← / → pour changer de colonne,
//   Espace pour déposer, Échap pour annuler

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
    .sort((a, b) => a.rect.top - b.rect.top || a.rect.left - b.rect.left);
  const currentId = over?.id ?? active.data.current?.columnId;
  const next = columns[columns.findIndex((c) => c.id === currentId) + step];
  if (!next) return currentCoordinates;

  return {
    x: next.rect.left + (next.rect.width - collisionRect.width) / 2,
    // Reste dans la colonne visée, même sur une autre rangée
    y: Math.max(
      next.rect.top,
      Math.min(
        currentCoordinates.y,
        next.rect.top + next.rect.height - collisionRect.height,
      ),
    ),
  };
}

function PlanningCard({ todo, columnId = null, dateFormat }) {
  const { i18n } = useLingui();
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, isDragging } =
    useDraggable({
      id: todo.id,
      data: { todo, columnId },
      attributes: { roleDescription: i18n._("planning.dnd.roleDescription") },
    });
  // Souris et tactile sur toute la carte ; clavier uniquement sur la poignée,
  // pour qu'Espace sur la case à cocher la coche au lieu de démarrer un déplacement
  const { onKeyDown, ...pointerListeners } = listeners ?? {};

  return (
    <li
      ref={setNodeRef}
      {...pointerListeners}
      className={`planning-card ${priorityClass(todo.priority)} ${todo.completed ? "completed" : ""} ${
        isDragging ? "is-dragging" : ""
      }`}
    >
      <CardContent
        todo={todo}
        dateFormat={dateFormat}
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

function Cards({ todos, columnId, dateFormat }) {
  return (
    <ul className="planning-cards">
      {todos.map((todo) => (
        <PlanningCard
          key={todo.id}
          todo={todo}
          columnId={columnId}
          dateFormat={dateFormat}
        />
      ))}
    </ul>
  );
}

function Column({ column }) {
  const { id, title, range, todos, isCurrent, onAdd } = column;
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <section
      ref={setNodeRef}
      data-column={id}
      className={`planning-column ${isCurrent ? "is-today" : ""} ${
        isOver ? "is-over" : ""
      }`}
      aria-labelledby={`planning-column-${id}`}
      aria-current={isCurrent ? "date" : undefined}
    >
      <ColumnTitle id={id} title={title} range={range} onAdd={onAdd} />
      {todos.length > 0 ? (
        <Cards todos={todos} columnId={id} />
      ) : (
        <p className="planning-empty">
          <Trans id="planning.nothing">Rien de prévu</Trans>
        </p>
      )}
    </section>
  );
}

// columns : [{ id, title, range, todos, isCurrent, onAdd }]
// trays : bandeaux au-dessus des colonnes, d'où l'on peut prendre des tâches
//         [{ id, title, todos, dateFormat }] ; un bandeau vide n'est pas affiché
// onDrop(todo, columnId) : la tâche a changé de colonne
export default function BoardColumns({ columns, trays = [], onDrop }) {
  const { i18n } = useLingui();
  const [activeTodo, setActiveTodo] = useState(null);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 5 },
    }),
    useSensor(KeyboardSensor, { coordinateGetter: columnCoordinates }),
  );

  const textOf = (active) => active.data.current?.todo.text ?? "";
  const titleOf = (over) => columns.find((c) => c.id === over.id)?.title ?? "";

  const handleDragEnd = ({ active, over }) => {
    setActiveTodo(null);
    const { todo, columnId } = active.data.current ?? {};
    if (todo && over && over.id !== columnId) onDrop(todo, over.id);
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
              column: titleOf(over),
            })
          : i18n._("planning.dnd.outside", { text: textOf(active) }),
      onDragEnd: ({ active, over }) =>
        over
          ? i18n._("planning.dnd.drop", {
              text: textOf(active),
              column: titleOf(over),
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
      {trays
        .filter((tray) => tray.todos.length > 0)
        .map((tray) => (
          <section
            key={tray.id}
            className={`planning-tray planning-tray-${tray.id}`}
            aria-labelledby={`planning-column-${tray.id}`}
          >
            <ColumnTitle id={tray.id} title={tray.title} />
            <Cards todos={tray.todos} dateFormat={tray.dateFormat} />
          </section>
        ))}

      <div className={`planning-columns planning-columns-${columns.length}`}>
        {columns.map((column) => (
          <Column key={column.id} column={column} />
        ))}
      </div>

      {/* Copie de la carte qui suit le pointeur pendant le déplacement */}
      <DragOverlay>
        {activeTodo && (
          <div
            className={`planning-card planning-card-overlay ${priorityClass(activeTodo.priority)}`}
          >
            <CardContent todo={activeTodo} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
