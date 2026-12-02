import { useEffect, useState } from "react";
import { Trans, useLingui } from "@lingui/react";
import { useTodoContext } from "../../contexts/TodoContext";
import ErrorMessage from "./ErrorMessage";

const UNDO_DELAY = 8000; // ms

// « Tâche supprimée · Annuler ». Le délai s'arrête tant que la souris ou le
// focus est sur le message.
function UndoDelete({ deleted }) {
  const { i18n } = useLingui();
  const { actions } = useTodoContext();
  const [isPaused, setIsPaused] = useState(false);
  const { forgetDeleted } = actions;

  useEffect(() => {
    if (isPaused) return undefined;
    const timer = setTimeout(forgetDeleted, UNDO_DELAY);
    return () => clearTimeout(timer);
    // forgetDeleted change à chaque rendu, sans changer d'effet : l'ajouter
    // relancerait le délai
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPaused]);

  return (
    <div
      className="message"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      <p>{i18n._("message.deleted", { text: deleted[0].text })}</p>
      <button type="button" onClick={actions.undoDelete}>
        <Trans id="message.undo">Annuler</Trans>
      </button>
    </div>
  );
}

// Messages en bas de l'écran, sur toutes les pages. Quand une fenêtre est
// ouverte, c'est elle qui affiche l'erreur (voir DialogFrame).
export default function Messages() {
  const { state } = useTodoContext();
  const hasDialog = Boolean(state.openTodoId || state.newTodo);
  return (
    <div className="messages">
      {!hasDialog && <ErrorMessage />}
      <div role="status">
        {state.lastDeleted && (
          <UndoDelete
            key={state.lastDeleted[0].id}
            deleted={state.lastDeleted}
          />
        )}
      </div>
    </div>
  );
}
