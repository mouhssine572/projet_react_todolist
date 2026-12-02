import { useRef, useState } from "react";
import { Trans, useLingui } from "@lingui/react";
import { useTodoContext } from "../../contexts/TodoContext";
import { PrioritySelect } from "./TodoFields";

// Ajout de sous-tâches, dans la fenêtre d'une tâche. La liste est celle de la
// tâche mère.
export default function SubtaskForm({ parent }) {
  const { i18n } = useLingui();
  const { actions } = useTodoContext();
  const textRef = useRef(null);
  const [text, setText] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedText = text.trim();
    if (!trimmedText) return;
    actions.addTodo({
      text: trimmedText,
      dueDate: dueDate || null,
      priority: priority || null,
      listId: parent.listId ?? null,
      parentId: parent.id,
    });
    setText("");
    setDueDate("");
    setPriority("");
    textRef.current?.focus();
  };

  return (
    <form
      className="subtask-form"
      aria-label={i18n._("todo.subtask.add")}
      onSubmit={handleSubmit}
    >
      <input
        ref={textRef}
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={i18n._("todo.subtask.placeholder")}
        aria-label={i18n._("todo.subtask.placeholder")}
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
      <button type="submit">
        <Trans id="todo.form.add">Ajouter</Trans>
      </button>
    </form>
  );
}
