import { Trans, useLingui } from "@lingui/react";
import { Sparkles, Trash2 } from "lucide-react";
import { useTodoContext } from "../../contexts/TodoContext";

// Propose de charger des exemples quand l'application est vide,
// puis de les retirer une fois qu'on a fait le tour.
export default function DemoDataControls() {
  const { i18n } = useLingui();
  const { state, actions, selectors } = useTodoContext();

  if (state.isLoading) return null;

  if (selectors.hasDemoData()) {
    return (
      <div className="demo-data demo-data-loaded">
        <p>
          <Trans id="demo.loaded">
            Des exemples sont affichés. Vos propres tâches et listes seront
            conservées si vous les retirez.
          </Trans>
        </p>
        <button type="button" onClick={actions.clearDemoData}>
          <Trash2 size={16} aria-hidden="true" />
          <Trans id="demo.clear">Retirer les exemples</Trans>
        </button>
      </div>
    );
  }

  if (state.todos.length > 0 || state.lists.length > 0) return null;

  return (
    <div className="demo-data">
      <p>
        <Trans id="demo.intro">
          Votre liste est vide. Chargez des exemples pour découvrir le planning,
          les listes, les priorités et les archives.
        </Trans>
      </p>
      <button type="button" onClick={() => actions.loadDemoData(i18n.locale)}>
        <Sparkles size={16} aria-hidden="true" />
        <Trans id="demo.load">Charger des exemples</Trans>
      </button>
    </div>
  );
}
