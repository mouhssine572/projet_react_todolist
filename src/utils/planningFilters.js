import { getDescendantIds, getListPath } from "./lists";
import { PRIORITIES } from "./priority";

// Filtres du planning, gardés dans l'adresse de la page (?list=…&priority=…) :
// ils restent en place en changeant d'onglet ou en rechargeant.
export const NONE = "none"; // sans liste / sans priorité

export function readFilters(searchParams, lists) {
  const list = searchParams.get("list") ?? "";
  const priority = searchParams.get("priority") ?? "";
  return {
    list: list === NONE || lists.some((l) => l.id === list) ? list : "",
    priority: [...PRIORITIES, NONE].includes(priority) ? priority : "",
    milestones: searchParams.has("milestones"),
    subtasks: searchParams.has("subtasks"),
  };
}

// Renvoie la fonction qui dit si une tâche passe les filtres.
// - liste : la liste choisie et ses sous-listes
// - tâches phares et sous-tâches des tâches phares (à tous les niveaux) :
//   l'un, l'autre, ou les deux ensemble
export function createTodoFilter(filters, { todos, lists }) {
  const listIds =
    filters.list && filters.list !== NONE
      ? getDescendantIds(lists, filters.list)
      : null;

  const matchesList = (todo) => {
    if (!filters.list) return true;
    return listIds ? listIds.includes(todo.listId) : !todo.listId;
  };
  const matchesPriority = (todo) =>
    !filters.priority || (todo.priority || NONE) === filters.priority;
  const isUnderMilestone = (todo) =>
    getListPath(todos, todo.id).some((t) => t.id !== todo.id && t.milestone);
  const matchesMilestone = (todo) =>
    (!filters.milestones && !filters.subtasks) ||
    (filters.milestones && Boolean(todo.milestone)) ||
    (filters.subtasks && isUnderMilestone(todo));

  return (todo) =>
    matchesList(todo) && matchesPriority(todo) && matchesMilestone(todo);
}
