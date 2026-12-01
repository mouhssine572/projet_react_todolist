import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { lingui } from "@lingui/vite-plugin";

export default defineConfig({
  // Sur GitHub Pages, le site est servi sous /<nom-du-dépôt>/ :
  // le workflow de déploiement fournit ce chemin via BASE_PATH.
  base: process.env.BASE_PATH || "/",
  // lingui() compile les fichiers .po importés dans src/i18n.js
  plugins: [react(), lingui()],
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.js"],
  },
});
