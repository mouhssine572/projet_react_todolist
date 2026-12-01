import { Trans, useLingui } from "@lingui/react";

export default function PageNotFound() {
  const { i18n } = useLingui();

  return (
    <div className="page-not-found">
      <h1>
        <Trans id="error.404.title">404 - Page Not Found</Trans>
      </h1>
      <p>
        <img
          src={`${import.meta.env.BASE_URL}error404.jpg`}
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
