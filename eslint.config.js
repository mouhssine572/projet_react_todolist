import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import json from "@eslint/json";
import css from "@eslint/css";
import prettier from "eslint-config-prettier";
import prettierPlugin from "eslint-plugin-prettier";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
  // 1. Ignorer le dossier de build
  globalIgnores(["dist"]),

  // 2. Configuration pour les fichiers JavaScript et React (JSX)
  {
    files: ["**/*.{js,jsx,mjs,cjs}"],
    // Les plugins react-hooks et react-refresh sont déjà déclarés par leurs configs dans "extends"
    plugins: {
      prettier: prettierPlugin,
    },
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    rules: {
      // Intégration des règles Prettier
      ...prettier.rules,
      "prettier/prettier": "error",

      // Règles ESLint personnalisées pour React / JS
      "no-unused-vars": "warn",
      "no-console": "warn",
      "prefer-const": "error",
      "no-var": "error",
      eqeqeq: "error",
    },
  },

  // Tests : les fichiers d'aide exportent des fonctions, pas des composants
  {
    files: ["src/**/*.test.{js,jsx}", "src/test/**"],
    rules: { "react-refresh/only-export-components": "off" },
  },

  // 3. Configuration pour les fichiers JSON
  {
    files: ["src/**/*.json"],
    plugins: {
      json,
      prettier: prettierPlugin,
    },
    language: "json/json",
    extends: ["json/recommended"],
    rules: {
      ...prettier.rules,
      "prettier/prettier": "error",
    },
  },

  // 4. Configuration pour les fichiers CSS
  {
    files: ["src/**/*.css"],
    plugins: {
      css,
      prettier: prettierPlugin,
    },
    language: "css/css",
    extends: ["css/recommended"],
    rules: {
      // Les couleurs sont des variables définies dans src/index.css, que la
      // règle ne voit pas depuis les autres fichiers
      "css/no-invalid-properties": ["error", { allowUnknownVariables: true }],
      ...prettier.rules,
      "prettier/prettier": "error",
    },
  },
]);
