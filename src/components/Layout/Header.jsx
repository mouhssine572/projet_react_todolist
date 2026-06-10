import { Link } from "react-router";
import { Trans } from "@lingui/react";

export default function Header() {
  return (
    <header className="app-header">
      <nav>
        <ul>
          <li>
            <Link to="/todos">
              <Trans id="app.nav.home">Home</Trans>
            </Link>
          </li>
          <li>
            <Link to="/todos">
              <Trans id="app.nav.lists">My Lists</Trans>
            </Link>
          </li>
          <li>
            <Link to="/todos">
              <Trans id="app.nav.contact">Contact</Trans>
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
