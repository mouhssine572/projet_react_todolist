import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { i18n, I18nProvider, activate, getInitialLocale } from "./i18n";
import { HashRouter } from "react-router";

const root = createRoot(document.getElementById("root"));

async function startApp() {
  await activate(getInitialLocale());

  root.render(
    <StrictMode>
      <HashRouter>
        <I18nProvider i18n={i18n}>
          <App />
        </I18nProvider>
      </HashRouter>
    </StrictMode>,
  );
}

startApp();
