import { useLingui } from "@lingui/react";
import { useTodoContext } from "../../contexts/TodoContext";

// Suppression d'une tâche, avec confirmation si elle emporte des sous-tâches ou
// si elle est archivée
export function useDeleteTodo() {
  const { i18n } = useLingui();
  const { actions, selectors } = useTodoContext();

  return (todo) => {
    const count = selectors.countSubtasks(todo.id);
    let message = null;
    if (count > 0) {
      message = i18n._("todo.subtask.deleteConfirm", {
        text: todo.text,
        count,
      });
    } else if (todo.archived) {
      message = i18n._("archives.deleteConfirm", { text: todo.text });
    }
    if (!message || window.confirm(message)) actions.deleteTodo(todo.id);
  };
}
