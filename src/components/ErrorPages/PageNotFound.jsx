import React from "react";
import { Trans } from "@lingui/react";
import { i18n } from "../../i18n";

export default function PageNotFound() {
  return (
    <div className="page-not-found">
      <h1>
        <Trans id="error.404.title">404 - Page Not Found</Trans>
      </h1>
      <p>
        <img
          src="/error404.jpg"
          alt={i18n._("error.404.alt")}
          style={{ width: "600px", height: "auto" }}
        />
      </p>
      <p>
        <Trans id="error.404.description">
          The page you are looking for does not exist.
        </Trans>
      </p>
    </div>
  );
}
