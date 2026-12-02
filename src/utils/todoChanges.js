// Applique d'un coup plusieurs changements à la liste des tâches :
// { create: [tâches], update: [{ id, fields }], remove: [ids] }.
// Sert à l'affichage (reducer) et à l'enregistrement (stockage).
export function applyTodoChanges(
  todos,
  { create = [], update = [], remove = [] },
) {
  const byId = new Map(todos.map((todo) => [todo.id, todo]));
  for (const { id, fields } of update) {
    if (!byId.has(id)) throw new Error(`Élément introuvable : ${id}`);
    byId.set(id, { ...byId.get(id), ...fields });
  }
  for (const id of remove) byId.delete(id);
  return [...byId.values(), ...create];
}
