import { useLingui } from "@lingui/react";
import { Plus } from "lucide-react";

// Titre d'une colonne, avec la période couverte si besoin (ex. Q1, 0 h - 6 h).
// onAdd : affiche un bouton + qui crée une tâche dans cette colonne
export default function ColumnTitle({ id, title, range = null, onAdd = null }) {
  const { i18n } = useLingui();
  const addLabel = i18n._("planning.addTo", { column: title });

  return (
    <div className="planning-column-header">
      <h2 id={`planning-column-${id}`}>
        {title}
        {range && (
          <>
            {" "}
            <span className="planning-column-range">{range}</span>
          </>
        )}
      </h2>
      {onAdd && (
        <button
          type="button"
          className="icon-button planning-add"
          onClick={onAdd}
          aria-label={addLabel}
          title={addLabel}
        >
          <Plus size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
