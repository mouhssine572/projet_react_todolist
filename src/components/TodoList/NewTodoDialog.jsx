import { useState } from "react";
import { Trans, useLingui } from "@lingui/react";
import { X } from "lucide-react";
import { useTodoContext } from "../../contexts/TodoContext";
import DialogFrame from "./DialogFrame";
import PropertyFields from "./PropertyFields";

function NewTodoForm({ defaults }) {
  const { i18n } = useLingui();
  const { actions } = useTodoContext();
  const [fields, setFields] = useState({
    text: "",
    dueDate: defaults.dueDate ?? "",
    quarter: String(defaults.quarter ?? ""),
    freq: "",
    until: "",
    keep: false,
    priority: defaults.priority ?? "",
    listId: defaults.listId ?? "",
    milestone: Boolean(defaults.milestone),
  });

  const setField = (name) => (value) =>
    setFields((current) => ({ ...current, [name]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const text = fields.text.trim();
    if (!text) return;
    const todo = await actions.addTodo({
      text,
      dueDate: fields.dueDate || null,
      quarter: Number(fields.quarter) || null,
      priority: fields.priority || null,
      listId: fields.listId || null,
      milestone: fields.milestone,
      repeat: fields.freq
        ? {
            freq: fields.freq,
            until: fields.until || null,
            keep: fields.keep,
          }
        : null,
    });
    // En cas d'échec, la fenêtre reste ouverte avec la saisie
    if (todo) actions.closeNewTodo();
  };

  return (
    <div className="todo-dialog-content">
      <header>
        <h2 id="new-todo-title">
          <Trans id="todo.new.title">Nouvelle tâche</Trans>
        </h2>
        <button
          type="button"
          className="icon-button"
          onClick={actions.closeNewTodo}
          aria-label={i18n._("todo.dialog.close")}
          title={i18n._("todo.dialog.close")}
        >
          <X size={18} aria-hidden="true" />
        </button>
      </header>

      <form
        data-dirty={fields.text !== ""}
        className="todo-dialog-form"
        onSubmit={handleSubmit}
      >
        <input
          type="text"
          required
          data-autofocus
          className="todo-dialog-wide todo-dialog-name"
          value={fields.text}
          onChange={(e) => setField("text")(e.target.value)}
          placeholder={i18n._("todo.new.placeholder")}
          aria-label={i18n._("todo.dialog.text")}
        />
        <PropertyFields fields={fields} setField={setField} />
        <label className="todo-dialog-check todo-dialog-wide">
          <input
            type="checkbox"
            checked={fields.milestone}
            onChange={(e) => setField("milestone")(e.target.checked)}
          />
          <Trans id="todo.milestone">Tâche phare</Trans>
        </label>
        <button type="submit" className="todo-dialog-save todo-dialog-wide">
          <Trans id="todo.form.add">Ajouter</Trans>
        </button>
      </form>
    </div>
  );
}

// Fenêtre de création. S'ouvre avec actions.openNewTodo({ dueDate, listId… })
export default function NewTodoDialog() {
  const { state, actions } = useTodoContext();
  if (!state.newTodo) return null;
  return (
    <DialogFrame titleId="new-todo-title" onClose={actions.closeNewTodo}>
      <NewTodoForm defaults={state.newTodo} />
    </DialogFrame>
  );
}
