import { Trans } from "@lingui/react";
import { ListSelect, PrioritySelect, QuarterSelect } from "./TodoFields";

// Échéance, moment, priorité et liste : communs aux fenêtres de création et de
// modification. fields : valeurs ("" = aucun) ; setField(nom)(valeur)
export default function PropertyFields({ fields, setField }) {
  return (
    <>
      <label>
        <Trans id="todo.form.dueDate">Échéance</Trans>
        <input
          type="date"
          value={fields.dueDate}
          onChange={(e) => setField("dueDate")(e.target.value)}
        />
      </label>
      <label>
        <Trans id="todo.form.quarter">Moment</Trans>
        <QuarterSelect value={fields.quarter} onChange={setField("quarter")} />
      </label>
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
