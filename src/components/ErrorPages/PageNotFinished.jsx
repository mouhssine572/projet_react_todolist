import React from "react";
import { Trans } from "@lingui/react";
import { i18n } from "../../i18n";

export default function PageNotFinished() {
  return (
    <div className="page-not-finished">
      <h1>
        <Trans id="error.503.service.unavailable">
          503 - Service indisponible
        </Trans>
      </h1>
      <p>
        <Trans id="error.503.description">
          The service you are looking for is currently unavailable.
        </Trans>
      </p>
    </div>
  );
}
