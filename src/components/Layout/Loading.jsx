import { Trans } from "@lingui/react";

// Affiché avec un léger délai (CSS), pour ne pas clignoter quand c'est rapide
export default function Loading() {
  return (
    <p className="loading" role="status">
      <span className="loading-spinner" aria-hidden="true" />
      <Trans id="todo.form.loading">Chargement...</Trans>
    </p>
  );
}
