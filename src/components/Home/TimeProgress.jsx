import { useEffect, useState } from "react";
import { Trans, useLingui } from "@lingui/react";
import { getPeriodProgress } from "../../utils/date";

const PERIODS = ["day", "week", "month", "year"];

// Appels explicites à i18n._ pour que `yarn extract` trouve les textes
function periodLabel(i18n, period) {
  switch (period) {
    case "day":
      return i18n._("home.time.day");
    case "week":
      return i18n._("home.time.week");
    case "month":
      return i18n._("home.time.month");
    default:
      return i18n._("home.time.year");
  }
}

// Temps restant, dans l'unité qui convient à la longueur de la période
function remainingLabel(i18n, period, progress) {
  const percent = progress.remainingPercent;
  if (period === "day") {
    return i18n._("home.time.remainingHours", {
      percent,
      hours: Math.floor(progress.totalMinutes / 60),
      minutes: String(progress.minutes).padStart(2, "0"),
    });
  }
  if (period === "year") {
    return i18n._("home.time.remainingDays", { percent, days: progress.days });
  }
  return i18n._("home.time.remainingDaysHours", {
    percent,
    days: progress.days,
    hours: progress.hours,
  });
}

const computeAll = () =>
  Object.fromEntries(PERIODS.map((p) => [p, getPeriodProgress(p)]));

// Barres indiquant la part restante de la journée, de la semaine, du mois et de l'année
export default function TimeProgress() {
  const { i18n } = useLingui();
  const [progress, setProgress] = useState(computeAll);

  // Mise à jour toutes les 30 secondes
  useEffect(() => {
    const timer = setInterval(() => setProgress(computeAll()), 30000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="time-progress" aria-labelledby="time-progress-title">
      <h2 id="time-progress-title">
        <Trans id="home.time.title">Temps restant</Trans>
      </h2>

      {PERIODS.map((period) => {
        const label = periodLabel(i18n, period);
        const value = remainingLabel(i18n, period, progress[period]);
        const percent = progress[period].remainingPercent;
        return (
          <div key={period} className="time-progress-row">
            <span className="time-progress-name">{label}</span>
            <div
              className={`time-progress-bar time-progress-${period}`}
              role="progressbar"
              aria-label={label}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
              aria-valuetext={value}
            >
              <div
                className="time-progress-fill"
                style={{ width: `${percent}%` }}
              />
            </div>
            <span className="time-progress-value">{value}</span>
          </div>
        );
      })}
    </section>
  );
}
