import Calendar from "react-calendar";
import { useLingui } from "@lingui/react";
import { fromDateKey, toDateKey } from "../../utils/date";
import "react-calendar/dist/Calendar.css";
import "./Calendar.css";

// Calendrier du mois : un point marque les jours qui ont des tâches.
// Cliquer sur un jour le sélectionne (dates au format "AAAA-MM-JJ").
export default function MyCalendar({ selectedDate, onSelectDate, dueDates }) {
  const { i18n } = useLingui();

  return (
    <div className="calendar-wrapper">
      <Calendar
        className="custom-calendar"
        locale={i18n.locale}
        value={fromDateKey(selectedDate)}
        onChange={(date) => onSelectDate(toDateKey(date))}
        tileContent={({ date, view }) =>
          view === "month" && dueDates.has(toDateKey(date)) ? (
            <span className="calendar-dot" aria-hidden="true" />
          ) : null
        }
      />
    </div>
  );
}
