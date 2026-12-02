import { useLingui } from "@lingui/react";
import { X } from "lucide-react";
import { useTodoContext } from "../../contexts/TodoContext";

// Dernière erreur de chargement ou d'enregistrement
export default function ErrorMessage() {
  const { i18n } = useLingui();
  const { state, actions } = useTodoContext();
  if (!state.error) return null;
  return (
    <div className="message message-error" role="alert">
      <p>{i18n._("todo.form.error", { error: state.error })}</p>
      <button
        type="button"
        className="icon-button"
        onClick={actions.dismissError}
        aria-label={i18n._("message.dismiss")}
        title={i18n._("message.dismiss")}
      >
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
