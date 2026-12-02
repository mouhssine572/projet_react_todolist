// Les listes forment un arbre : chaque liste a un parentId (null = liste racine).
// getDescendantIds et getListPath servent aussi pour les sous-tâches, qui ont
// le même champ parentId.

export function getChildLists(lists, parentId) {
  return lists.filter((list) => (list.parentId ?? null) === (parentId ?? null));
}

// L'id donné + les ids de toutes ses sous-listes, à tous les niveaux
export function getDescendantIds(lists, id) {
  const ids = [id];
  for (let i = 0; i < ids.length; i++) {
    for (const list of lists) {
      if (list.parentId === ids[i] && !ids.includes(list.id)) {
        ids.push(list.id);
      }
    }
  }
  return ids;
}

// Chemin depuis la racine jusqu'à la liste, ex. [Travail, Projet A]
export function getListPath(lists, id) {
  const path = [];
  let current = lists.find((list) => list.id === id);
  while (current && !path.includes(current)) {
    path.unshift(current);
    const parentId = current.parentId;
    current = parentId ? lists.find((list) => list.id === parentId) : null;
  }
  return path;
}

// Arbre aplati dans l'ordre d'affichage, avec la profondeur de chaque liste
export function flattenListTree(lists, parentId = null, depth = 0) {
  return getChildLists(lists, parentId).flatMap((list) => [
    { ...list, depth },
    ...flattenListTree(lists, list.id, depth + 1),
  ]);
}
