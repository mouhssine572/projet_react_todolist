import { Trans, useLingui } from "@lingui/react";
import { formatDateKey, todayKey } from "../../utils/date";

// Cadre résumant les tâches dont l'échéance tombe le jour donné
export default function DayStats({ dateKey, stats }) {
  const { i18n } = useLingui();
  const isToday = dateKey === todayKey();

  return (
    <section className="day-stats" aria-labelledby="day-stats-title">
      <h2 id="day-stats-title">
        {isToday ? (
          <Trans id="home.stats.today">Aujourd'hui</Trans>
        ) : (
          formatDateKey(dateKey, i18n.locale)
        )}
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
