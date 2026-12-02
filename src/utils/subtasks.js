// Les tâches forment un arbre : une sous-tâche a le parentId de sa tâche mère.

// Place chaque sous-tâche sous sa mère, avec sa profondeur, en gardant l'ordre
// donné. Une tâche dont la mère n'est pas dans `todos` (autre jour, autre liste,
// filtrée, supprimée) s'affiche au premier niveau.
export function nestTodos(todos) {
  const ids = new Set(todos.map((todo) => todo.id));
  const visit = (siblings, depth) =>
    siblings.flatMap((todo) => [
      { todo, depth },
      ...visit(
        todos.filter((child) => child.parentId === todo.id),
        depth + 1,
      ),
    ]);
  return visit(
    todos.filter((todo) => !ids.has(todo.parentId)),
    0,
  );
}
