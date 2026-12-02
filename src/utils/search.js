// Texte comparable : sans majuscules ni accents ("Sœur" -> "soeur")
function normalizeText(text) {
  return text
    .toLowerCase()
    .replaceAll("œ", "oe")
    .replaceAll("æ", "ae")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

// Renvoie la fonction qui dit si un texte contient tous les mots recherchés,
// dans n'importe quel ordre ; une partie de mot suffit. Recherche vide : tout passe.
export function createSearch(query) {
  const words = normalizeText(query).split(/\s+/).filter(Boolean);
  return (text) => {
    const target = normalizeText(text);
    return words.every((word) => target.includes(word));
  };
}
