export const PATHS = {
  TODOS: {
    id: "todos",
    href: "/todos",
  },
  HOME: {
    id: "home",
    href: "/home",
  },
  ARCHIVES: {
    id: "archives",
    href: "/archives",
  },
};

// Adresse de la page d'une liste, ex. /todos/<id>
export const listHref = (listId) => `${PATHS.TODOS.href}/${listId}`;
