import { useState } from "react";
import { Trans, useLingui } from "@lingui/react";
import { Archive, ListPlus, Pencil } from "lucide-react";
import { useTodoContext } from "../../contexts/TodoContext";
import { formatDateKey, todayKey } from "../../utils/date";
import SubtaskForm from "./SubtaskForm";
import {
  ListSelect,
  ParentSelect,
  PriorityBadge,
  PrioritySelect,
  TodoRelations,
} from "./TodoFields";

// Formulaire d'édition : texte, échéance, priorité, liste et tâche mère
function TodoEditForm({ todo, onClose }) {
  const { i18n } = useLingui();
  const { actions, selectors } = useTodoContext();
  const [text, setText] = useState(todo.text);
  const [dueDate, setDueDate] = useState(todo.dueDate ?? "");
  const [priority, setPriority] = useState(todo.priority ?? "");
  const [listId, setListId] = useState(todo.listId ?? "");
  const [parentId, setParentId] = useState(
    selectors.getParentTodo(todo)?.id ?? "",
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedText = text.trim();
    if (!trimmedText) return;
    actions.updateTodo(todo.id, {
      text: trimmedText,
      dueDate: dueDate || null,
      priority: priority || null,
      listId: listId || null,
      parentId: parentId || null,
    });
    onClose();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  };

  return (
    <form
      className="todo-edit-form"
      onSubmit={handleSubmit}
      onKeyDown={handleKeyDown}
    >
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label={i18n._("todo.item.edit")}
        autoFocus
      />
      <input
        type="date"
        value={dueDate}
        onChange={(e) => setDueDate(e.target.value)}
        aria-label={i18n._("todo.form.dueDate")}
      />
      <PrioritySelect
        value={priority}
        onChange={setPriority}
        aria-label={i18n._("todo.form.priority")}
      />
      <ListSelect
        value={listId}
        onChange={setListId}
        aria-label={i18n._("todo.form.list")}
      />
      <ParentSelect
        todoId={todo.id}
        value={parentId}
        onChange={setParentId}
        aria-label={i18n._("todo.subtask.parent")}
      />
      <button type="submit">
        <Trans id="todo.item.save">Enregistrer</Trans>
      </button>
      <button type="button" onClick={onClose}>
        <Trans id="todo.item.cancel">Annuler</Trans>
      </button>
    </form>
  );
}

// depth : niveau de la sous-tâche sous sa tâche mère, pour le décalage
export default function TodoItem({ todo, depth = 0 }) {
  const { i18n } = useLingui();
  const { actions, selectors } = useTodoContext();
  // L'édition est un état purement visuel : il reste local au composant.
  const [isEditing, setIsEditing] = useState(false);
  const [isAddingSubtask, setIsAddingSubtask] = useState(false);
  const indent = { "--depth": depth };

  const isOverdue =
    !todo.completed && todo.dueDate && todo.dueDate < todayKey();

  // Permet d'éditer au clavier (Entrée ou F2), pas seulement au double-clic
  const handleTextKeyDown = (e) => {
    if (e.key === "Enter" || e.key === "F2") {
      e.preventDefault();
      setIsEditing(true);
    }
  };

  // Les sous-tâches partent avec la tâche : on demande confirmation
  const handleDelete = () => {
    const count = selectors.countSubtasks(todo.id);
    const message = i18n._("todo.subtask.deleteConfirm", {
      text: todo.text,
      count,
    });
    if (count === 0 || window.confirm(message)) actions.deleteTodo(todo.id);
  };

  if (isEditing) {
    return (
      <div className="todo-container" style={indent}>
        <TodoEditForm todo={todo} onClose={() => setIsEditing(false)} />
      </div>
    );
  }

  return (
    <div
      className={`todo-container ${todo.completed ? "completed" : ""}`}
      style={indent}
    >
      <div className="checkbox-wrapper-14">
        <input
          id={`todo-${todo.id}`}
          type="checkbox"
          className="switch"
          checked={todo.completed}
          onChange={() => actions.toggleTodo(todo.id)}
          aria-label={todo.text}
        />
      </div>

      <div className="todo-main">
        <p
          tabIndex={0}
          onDoubleClick={() => setIsEditing(true)}
          onKeyDown={handleTextKeyDown}
          title={i18n._("todo.item.editHint")}
        >
          {todo.text}
        </p>
        <TodoRelations todo={todo} />
      </div>

      <PriorityBadge priority={todo.priority} />

      {todo.dueDate && (
        <span
          className={`todo-due-date ${isOverdue ? "overdue" : ""}`}
          title={isOverdue ? i18n._("todo.item.overdue") : undefined}
        >
          {formatDateKey(todo.dueDate, i18n.locale)}
        </span>
      )}

      <div className="todo-actions">
        <button
          type="button"
          className="icon-button"
          onClick={() => setIsAddingSubtask(!isAddingSubtask)}
          aria-expanded={isAddingSubtask}
          aria-label={i18n._("todo.subtask.add")}
          title={i18n._("todo.subtask.add")}
        >
          <ListPlus size={16} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="icon-button"
          onClick={() => setIsEditing(true)}
          aria-label={i18n._("todo.item.editButton")}
          title={i18n._("todo.item.editButton")}
        >
          <Pencil size={16} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="icon-button"
          onClick={() => actions.archiveTodo(todo.id)}
          aria-label={i18n._("todo.item.archive")}
          title={i18n._("todo.item.archive")}
        >
          <Archive size={16} aria-hidden="true" />
        </button>
        <button type="button" onClick={handleDelete}>
          <Trans id="todo.item.delete">Supprimer</Trans>
        </button>
      </div>

      {isAddingSubtask && (
        <SubtaskForm parent={todo} onClose={() => setIsAddingSubtask(false)} />
      )}
    </div>
  );
}
