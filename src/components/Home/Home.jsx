import { useState } from "react";
import { Link } from "react-router";
import { Trans } from "@lingui/react";
import { useTodoContext } from "../../contexts/TodoContext";
import { todayKey } from "../../utils/date";
import { PATHS } from "../../paths";
import Loading from "../Layout/Loading";
import DayStats from "./DayStats";
import TimeProgress from "./TimeProgress";
import DemoDataControls from "./DemoDataControls";
import MyCalendar from "./Calendar";
import "./Home.css";

export default function Home() {
  const { state, selectors } = useTodoContext();
  // Jour affiché dans le cadre : aujourd'hui par défaut, ou le jour cliqué dans le calendrier
  const [selectedDate, setSelectedDate] = useState(todayKey);

  return (
    <main className="home">
      <h1>
        <Trans id="home.title">Bienvenue</Trans>
      </h1>

      <DemoDataControls />

      <div className="home-content">
        <div className="home-summary">
          <TimeProgress />
          {state.isLoading ? (
            <Loading />
          ) : (
            <DayStats
              dateKey={selectedDate}
              stats={selectors.getStatsForDate(selectedDate)}
            />
          )}
          <Link className="home-link" to={PATHS.TODOS.href}>
            <Trans id="home.seeTodos">Voir toutes mes tâches</Trans>
          </Link>
        </div>

        <MyCalendar
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          dueDates={selectors.getDueDates()}
        />
      </div>
    </main>
  );
}
