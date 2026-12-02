import { useLayoutEffect, useRef, useState } from "react";
import { Trans, useLingui } from "@lingui/react";
import { Archive, ArchiveRestore, Trash2, X } from "lucide-react";
import { useTodoContext } from "../../contexts/TodoContext";
import { formatDateKey, toDateKey } from "../../utils/date";
import SubtaskForm from "./SubtaskForm";
import {
  ListSelect,
  MilestoneStar,
  OverdueMark,
  ParentSelect,
  PrioritySelect,
  QuarterSelect,
} from "./TodoFields";
import { useDeleteTodo } from "./useDeleteTodo";
import "./TodoDialog.css";

// Valeurs des champs du formulaire ("" = aucun)
const toFields = (todo, parent) => ({
  text: todo.text,
  completed: Boolean(todo.completed),
  milestone: Boolean(todo.milestone),
  dueDate: todo.dueDate ?? "",
  quarter: String(todo.quarter ?? ""),
  priority: todo.priority ?? "",
  listId: todo.listId ?? "",
  parentId: parent?.id ?? "",
});

function Subtasks({ todo, onOpen }) {
  const { i18n } = useLingui();
  const { actions, selectors } = useTodoContext();
  const subtasks = selectors.getChildTodos(todo);
  const { completed, total } = selectors.getSubtaskStats(todo.id);

  return (
    <section className="todo-dialog-subtasks" aria-labelledby="subtasks-title">
      <h3 id="subtasks-title">
        <Trans id="todo.dialog.subtasks">Sous-tâches</Trans>
        {total > 0 && ` ${completed}/${total}`}
      </h3>
      {subtasks.length > 0 && (
        <ul>
          {subtasks.map((subtask) => (
            <li
              key={subtask.id}
              className={subtask.completed ? "completed" : ""}
            >
              <input
                type="checkbox"
                checked={Boolean(subtask.completed)}
                onChange={() => actions.toggleTodo(subtask.id)}
                aria-label={subtask.text}
              />
              <OverdueMark todo={subtask} />
              <MilestoneStar todo={subtask} />
              <button
                type="button"
                className="todo-open"
                onClick={() => onOpen(subtask.id)}
              >
                {subtask.text}
              </button>
              {subtask.dueDate && (
                <span className="todo-dialog-date">
                  {formatDateKey(subtask.dueDate, i18n.locale)}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
      {/* Une tâche archivée n'a pas de sous-tâche visible : pas d'ajout */}
      {!todo.archived && <SubtaskForm parent={todo} />}
    </section>
  );
}

function TodoDetails({ todo, formRef }) {
  const { i18n } = useLingui();
  const { actions, selectors } = useTodoContext();
  const deleteTodo = useDeleteTodo();
  const titleRef = useRef(null);
  const parent = selectors.getParentTodo(todo);
  const [initial] = useState(() => toFields(todo, parent));
  const [fields, setFields] = useState(initial);
  const isDirty = Object.keys(fields).some((k) => fields[k] !== initial[k]);

  // À l'ouverture, et en passant d'une tâche à une autre
  useLayoutEffect(() => titleRef.current?.focus(), []);

  const setField = (name) => (value) =>
    setFields((current) => ({ ...current, [name]: value }));

  // Renvoie false si le texte est vide
  const save = () => {
    const text = fields.text.trim();
    if (!text) return false;
    if (isDirty) {
      actions.updateTodo(todo.id, {
        ...fields,
        text,
        dueDate: fields.dueDate || null,
        quarter: Number(fields.quarter) || null,
        priority: fields.priority || null,
        listId: fields.listId || null,
        parentId: fields.parentId || null,
      });
    }
    return true;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (save()) actions.closeTodo();
  };

  // Ouvrir une autre tâche enregistre d'abord les changements de celle-ci
  const openOther = (id) => {
    if (save()) actions.openTodo(id);
  };

  return (
    <div className="todo-dialog-content">
      <header>
        <h2 id="todo-dialog-title" ref={titleRef} tabIndex={-1}>
          <OverdueMark todo={{ ...fields, archived: todo.archived }} />{" "}
          <MilestoneStar todo={fields} /> {todo.text}
        </h2>
        <button
          type="button"
          className="icon-button"
          onClick={actions.closeTodo}
          aria-label={i18n._("todo.dialog.close")}
          title={i18n._("todo.dialog.close")}
        >
          <X size={18} aria-hidden="true" />
        </button>
      </header>

      {/* data-dirty : un clic hors de la fenêtre ne doit pas perdre de saisie */}
      <form
        ref={formRef}
        data-dirty={isDirty}
        className="todo-dialog-form"
        onSubmit={handleSubmit}
      >
        <label className="todo-dialog-wide">
          <Trans id="todo.dialog.text">Tâche</Trans>
          <input
            type="text"
            required
            value={fields.text}
            onChange={(e) => setField("text")(e.target.value)}
          />
        </label>
        <label className="todo-dialog-wide">
          <Trans id="todo.dialog.status">Statut</Trans>
          <select
            value={fields.completed ? "done" : "todo"}
            onChange={(e) => setField("completed")(e.target.value === "done")}
          >
            <option value="todo">{i18n._("todo.dialog.status.todo")}</option>
            <option value="done">{i18n._("todo.dialog.status.done")}</option>
          </select>
        </label>
        <label>
          <Trans id="todo.form.dueDate">Échéance</Trans>
          <input
            type="date"
            value={fields.dueDate}
            onChange={(e) => setField("dueDate")(e.target.value)}
          />
        </label>
        <label>
          <Trans id="todo.form.quarter">Moment</Trans>
          <QuarterSelect
            value={fields.quarter}
            onChange={setField("quarter")}
          />
        </label>
        <label>
          <Trans id="todo.form.priority">Priorité</Trans>
          <PrioritySelect
            value={fields.priority}
            onChange={setField("priority")}
          />
        </label>
        <label>
          <Trans id="todo.form.list">Liste</Trans>
          <ListSelect value={fields.listId} onChange={setField("listId")} />
        </label>
        <label className="todo-dialog-wide">
          <Trans id="todo.subtask.parent">Tâche mère</Trans>
          <ParentSelect
            todo={todo}
            value={fields.parentId}
            onChange={setField("parentId")}
          />
        </label>
        {parent && (
          <button
            type="button"
            className="todo-dialog-link todo-dialog-wide"
            onClick={() => openOther(parent.id)}
          >
            {i18n._("todo.dialog.openParent", { text: parent.text })}
          </button>
        )}
        <label className="todo-dialog-check todo-dialog-wide">
          <input
            type="checkbox"
            checked={fields.milestone}
            onChange={(e) => setField("milestone")(e.target.checked)}
          />
          <Trans id="todo.milestone">Tâche phare</Trans>
        </label>
        {todo.createdAt && (
          <p className="todo-dialog-date todo-dialog-wide">
            {i18n._("todo.dialog.createdAt", {
              date: formatDateKey(
                toDateKey(new Date(todo.createdAt)),
                i18n.locale,
              ),
            })}
          </p>
        )}
        <button type="submit" className="todo-dialog-save todo-dialog-wide">
          <Trans id="todo.item.save">Enregistrer</Trans>
        </button>
      </form>

      <Subtasks todo={todo} onOpen={openOther} />

      <footer className="todo-dialog-footer">
        {todo.archived ? (
          <button
            type="button"
            onClick={() => {
              actions.restoreTodo(todo.id);
              actions.closeTodo();
            }}
          >
            <ArchiveRestore size={16} aria-hidden="true" />
            <Trans id="archives.restore">Restaurer</Trans>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              actions.archiveTodo(todo.id);
              actions.closeTodo();
            }}
          >
            <Archive size={16} aria-hidden="true" />
            <Trans id="todo.item.archive">Archiver</Trans>
          </button>
        )}
        <button type="button" onClick={() => deleteTodo(todo)}>
          <Trash2 size={16} aria-hidden="true" />
          <Trans id="todo.item.delete">Supprimer</Trans>
        </button>
      </footer>
    </div>
  );
}

// <dialog> natif : le navigateur garde le focus dans la fenêtre et le rend à
// l'élément d'origine à la fermeture
function DialogFrame({ todo }) {
  const { actions } = useTodoContext();
  const dialogRef = useRef(null);
  const formRef = useRef(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    dialog.querySelector("#todo-dialog-title")?.focus();
    return () => dialog.close();
  }, []);

  const handleBackdropClick = (e) => {
    const isDirty = formRef.current?.dataset.dirty === "true";
    if (e.target === dialogRef.current && !isDirty) actions.closeTodo();
  };

  return (
    <dialog
      ref={dialogRef}
      className="todo-dialog"
      aria-labelledby="todo-dialog-title"
      onCancel={actions.closeTodo} // touche Échap
      onClick={handleBackdropClick}
    >
      <TodoDetails key={todo.id} todo={todo} formRef={formRef} />
    </dialog>
  );
}

// Fenêtre d'une tâche : toutes ses informations, et le seul endroit où on les
// modifie. S'ouvre avec actions.openTodo(id), depuis n'importe quelle page.
export default function TodoDialog() {
  const { state } = useTodoContext();
  const todo = state.todos.find((t) => t.id === state.openTodoId);
  return todo ? <DialogFrame todo={todo} /> : null;
}
