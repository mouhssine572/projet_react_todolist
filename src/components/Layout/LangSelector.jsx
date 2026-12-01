import { activate } from "../../i18n.js";
import React from "react";

export default function LangSelector() {
  return (
    <div className="lang-selector">
      <button onClick={() => activate("en")}>EN</button>
      <button onClick={() => activate("fr")}>FR</button>
    </div>
  );
}
