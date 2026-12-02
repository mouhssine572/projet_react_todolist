export const PATHS = {
  HOME: {
    id: "home",
    href: "/home",
  },
  TODOS: {
    id: "todos",
    href: "/todos",
  },
  PLANNING: {
    id: "planning",
    href: "/planning",
  },
  LISTS: {
    id: "lists",
    href: "/lists",
  },
  ARCHIVES: {
    id: "archives",
    href: "/archives",
  },
};

// Page Planning ouverte sur un onglet, ex. "today"
export const planningHref = (view) => `${PATHS.PLANNING.href}?view=${view}`;

// Page d'une liste, ex. /lists/<id>
export const listHref = (listId) => `${PATHS.LISTS.href}/${listId}`;

// Page des tâches avec une liste présélectionnée pour la nouvelle tâche
export const newTodoInListHref = (listId) =>
  `${PATHS.TODOS.href}?list=${encodeURIComponent(listId)}`;
