import { useEffect, useState } from "react";
import { useLingui } from "@lingui/react";
import { getDayProgress } from "../../utils/date";

// Barre indiquant la part de la journée restante (la journée commence à 00h00)
export default function DayProgress() {
  const { i18n } = useLingui();
  const [progress, setProgress] = useState(() => getDayProgress());

  // Mise à jour toutes les 30 secondes
  useEffect(() => {
    const timer = setInterval(() => setProgress(getDayProgress()), 30000);
    return () => clearInterval(timer);
  }, []);

  const { remainingPercent, remainingHours, remainingMinutes } = progress;
  const label = i18n._("home.day.remaining", {
    percent: remainingPercent,
    hours: remainingHours,
    minutes: String(remainingMinutes).padStart(2, "0"),
  });

  return (
    <section className="day-progress">
      <p className="day-progress-label">{label}</p>
      <div
        className="day-progress-bar"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={remainingPercent}
        aria-valuetext={label}
        aria-label={i18n._("home.day.title")}
      >
        <div
          className="day-progress-fill"
          style={{ width: `${remainingPercent}%` }}
        />
      </div>
    </section>
  );
}
