import { Link } from "react-router";
import { Trans, useLingui } from "@lingui/react";
import { addDays, formatDateKey, toDateKey, todayKey } from "../../utils/date";
import { planningHref } from "../../paths";

// Onglet du planning qui montre ce jour (null s'il n'y en a pas)
function planningView(dateKey) {
  if (dateKey === todayKey()) return "today";
  if (dateKey === toDateKey(addDays(new Date(), 1))) return "tomorrow";
  return null;
}

// Cadre résumant les tâches dont l'échéance tombe le jour donné. Pour aujourd'hui
// et demain, tout le cadre est un lien vers le planning du jour.
export default function DayStats({ dateKey, stats }) {
  const { i18n } = useLingui();
  const isToday = dateKey === todayKey();
  const view = planningView(dateKey);
  const title = isToday ? (
    <Trans id="home.stats.today">Aujourd'hui</Trans>
  ) : (
    formatDateKey(dateKey, i18n.locale)
  );

  return (
    <section className="day-stats" aria-labelledby="day-stats-title">
      <h2 id="day-stats-title">
        {view ? <Link to={planningHref(view)}>{title}</Link> : title}
      </h2>

      {stats.total === 0 ? (
        <p className="day-stats-empty">
          <Trans id="home.stats.empty">Aucune tâche prévue ce jour.</Trans>
        </p>
      ) : (
        <dl className="day-stats-grid">
          <div>
            <dt>
              <Trans id="home.stats.total">Tâches</Trans>
            </dt>
            <dd>{stats.total}</dd>
          </div>
          <div>
            <dt>
              <Trans id="home.stats.completed">Réalisées</Trans>
            </dt>
            <dd>{stats.completed}</dd>
          </div>
          <div>
            <dt>
              <Trans id="home.stats.remaining">Restantes</Trans>
            </dt>
            <dd>{stats.active}</dd>
          </div>
        </dl>
      )}
    </section>
  );
}
