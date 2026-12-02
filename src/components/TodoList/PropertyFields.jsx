import { Trans } from "@lingui/react";
import { todayKey } from "../../utils/date";
import {
  ListSelect,
  PrioritySelect,
  QuarterSelect,
  RepeatSelect,
} from "./TodoFields";

// Échéance, moment, priorité, liste et répétition : communs aux fenêtres de
// création et de modification. fields : valeurs ("" = aucun) ; setField(nom)(valeur)
export default function PropertyFields({ fields, setField, canRepeat = true }) {
  // Une répétition part d'une date : aujourd'hui si aucune n'est choisie
  const handleFreqChange = (freq) => {
    setField("freq")(freq);
    if (freq && !fields.dueDate) setField("dueDate")(todayKey());
  };

  return (
    <>
      <label>
        <Trans id="todo.form.dueDate">Échéance</Trans>
        <input
          type="date"
          value={fields.dueDate}
          required={Boolean(fields.freq)}
          onChange={(e) => setField("dueDate")(e.target.value)}
        />
      </label>
      <label>
        <Trans id="todo.form.quarter">Moment</Trans>
        <QuarterSelect value={fields.quarter} onChange={setField("quarter")} />
      </label>
      {canRepeat && (
        <label className={fields.freq ? "" : "todo-dialog-wide"}>
          <Trans id="repeat.field">Répéter</Trans>
          <RepeatSelect value={fields.freq} onChange={handleFreqChange} />
        </label>
      )}
      {canRepeat && fields.freq && (
        <label>
          <Trans id="repeat.until">Jusqu'au (facultatif)</Trans>
          <input
            type="date"
            value={fields.until}
            min={fields.dueDate}
            onChange={(e) => setField("until")(e.target.value)}
          />
        </label>
      )}
      {canRepeat && fields.freq && (
        <label className="todo-dialog-check todo-dialog-wide">
          <input
            type="checkbox"
            checked={fields.keep}
            onChange={(e) => setField("keep")(e.target.checked)}
          />
          <span>
            <Trans id="repeat.keep">Garder jusqu'à ce que ce soit fait</Trans>
            <small>
              <Trans id="repeat.keepHint">
                Sinon, une fois non cochée est notée manquée quand la suivante
                arrive.
              </Trans>
            </small>
          </span>
        </label>
      )}
      <label>
        <Trans id="todo.form.priority">Priorité</Trans>
        <PrioritySelect
          value={fields.priority}
          onChange={setField("priority")}
        />
      </label>
      <label>
        <Trans id="todo.form.list">Liste</Trans>
        <ListSelect value={fields.listId} onChange={setField("listId")} />
      </label>
    </>
  );
}
