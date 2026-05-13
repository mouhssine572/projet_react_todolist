import js from "@eslint/js";
import globals from "globals";
import json from "@eslint/json";
import css from "@eslint/css";
import prettier from "eslint-config-prettier";
import prettierPlugin from "eslint-plugin-prettier";
import { defineConfig } from "eslint/config";

export default defineConfig([
  {
    files: ["src/**/*.{js,mjs,cjs}"],
    plugins: {
      js,
      prettier: prettierPlugin,
    },
    extends: ["js/recommended"],
    languageOptions: { globals: globals.browser },
    rules: {
      // Intégration des règles Prettier
      ...prettier.rules,
      "prettier/prettier": "error",

      // Règles ESLint personnalisées pour Vanilla JS
      "no-unused-vars": "warn",
      "no-console": "warn",
      "prefer-const": "error",
      "no-var": "error",
      eqeqeq: "error",
    },
  },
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
  {
    files: ["src/**/*.css"],
    plugins: {
      css,
      prettier: prettierPlugin,
    },
    language: "css/css",
    extends: ["css/recommended"],
    rules: {
      ...prettier.rules,
      "prettier/prettier": "error",
    },
  },
]);
