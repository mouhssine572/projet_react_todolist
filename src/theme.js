// Thème clair ou sombre, porté par l'attribut data-theme de <html>.
// La valeur de départ est posée par index.html, avant le premier affichage.
const STORAGE_KEY = "todolist.theme";

export function getTheme() {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function saveTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem(STORAGE_KEY, theme);
}
