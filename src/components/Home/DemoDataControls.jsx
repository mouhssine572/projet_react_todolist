import { Trans, useLingui } from "@lingui/react";
import { Sparkles, Trash2 } from "lucide-react";
import { useTodoContext } from "../../contexts/TodoContext";

// Propose de charger des exemples (ajoutés aux données de l'utilisateur),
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

  const isEmpty = state.todos.length === 0 && state.lists.length === 0;

  return (
    <div className="demo-data">
      <p>
        {isEmpty ? (
          <Trans id="demo.intro">
            Votre liste est vide. Chargez des exemples pour découvrir le
            planning, les listes, les priorités et les archives.
          </Trans>
        ) : (
          <Trans id="demo.introWithData">
            Envie de voir toutes les fonctionnalités ? Chargez des exemples :
            ils s'ajoutent à vos tâches et se retirent en un clic.
          </Trans>
        )}
      </p>
      <button type="button" onClick={() => actions.loadDemoData(i18n.locale)}>
        <Sparkles size={16} aria-hidden="true" />
        <Trans id="demo.load">Charger des exemples</Trans>
      </button>
    </div>
  );
}
