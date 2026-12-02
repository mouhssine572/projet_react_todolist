import { Trans, useLingui } from "@lingui/react";
import { useTodoContext } from "../../contexts/TodoContext";
import { todayKey } from "../../utils/date";
import { canSkip } from "../../utils/repeat";
import {
  repeatCountText,
  repeatDate,
  repeatLastText,
} from "../../utils/repeatText";

const SHOWN = 12; // dernières fois affichées

// Suivi d'une tâche répétitive : combien de fois faite ou manquée, la dernière
// fois, et les plus récentes une par une
export default function RepeatTracking({ todo }) {
  const { i18n } = useLingui();
  const { actions, selectors } = useTodoContext();
  const info = selectors.getRepeatInfo(todo);
  if (!info) return null;
  const isNotDone = info.last && info.last.status !== "done";

  const handleSkip = () => {
    actions.skipOccurrence(todo.id);
    actions.closeTodo();
  };

  return (
    <section className="repeat-tracking" aria-labelledby="repeat-title">
      <h3 id="repeat-title">
        <Trans id="repeat.tracking">Suivi</Trans>
      </h3>
      <p>{repeatCountText(i18n, info)}</p>
      <p className={isNotDone ? "repeat-not-done" : ""}>
        {repeatLastText(i18n, info.last)}
      </p>

      {info.history.length > 0 && (
        <ol className="repeat-history">
          {info.history.slice(-SHOWN).map(({ date, done }) => {
            const label = done
              ? i18n._("repeat.entry.done", { date: repeatDate(i18n, date) })
              : i18n._("repeat.entry.missed", { date: repeatDate(i18n, date) });
            return (
              <li key={date} className={done ? "is-done" : ""} title={label}>
                <span aria-hidden="true">{done ? "✓" : "✕"}</span>
                <span className="visually-hidden">{label}</span>
              </li>
            );
          })}
        </ol>
      )}

      {canSkip(todo, todayKey()) && (
        <button type="button" onClick={handleSkip}>
          <Trans id="repeat.skip">Noter comme manquée</Trans>
        </button>
      )}
    </section>
  );
}
