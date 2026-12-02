import { Trans } from "@lingui/react";
import { useTodoContext } from "../../contexts/TodoContext";
import Loading from "../Layout/Loading";
import { ListTree, NewListForm } from "./ListTree";
import "./Lists.css";

// Page "Listes" : l'arbre complet des listes, pour les créer et les organiser
export default function ListsPage() {
  const { state } = useTodoContext();

  return (
    <main className="lists-page">
      <h1>
        <Trans id="lists.title">Mes listes</Trans>
      </h1>

      <div className="lists-panel">
        {state.lists.length === 0 && !state.isLoading && (
          <p className="lists-empty">
            <Trans id="lists.empty">
              Aucune liste pour l'instant. Créez-en une ci-dessous.
            </Trans>
          </p>
        )}
        {state.isLoading && <Loading />}
        <ListTree parentId={null} />
        <NewListForm />
      </div>
    </main>
  );
}
