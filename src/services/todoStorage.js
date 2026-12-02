// Couche d'accès aux données (tâches et listes).
//
// Toutes les fonctions sont asynchrones et lèvent une erreur en cas d'échec :
// le reste de l'application ne sait pas où les données sont stockées.
// Aujourd'hui c'est le localStorage du navigateur ; demain un vrai backend
// (ex. Supabase) pourra remplacer ce fichier sans toucher aux composants.
//
// Tâche : { id, text, completed, archived, dueDate, priority, listId, parentId,
//           milestone, quarter, repeat, history, createdAt }
//   archived : true si la tâche est rangée dans les archives
//   dueDate  : "AAAA-MM-JJ" ou null
//   priority : "high" | "medium" | "low" | null
//   listId   : id de la liste, ou null si la tâche n'est dans aucune liste
//   parentId : id de la tâche mère, ou null si ce n'est pas une sous-tâche
//   milestone : true pour une tâche phare (étoile)
//   quarter  : moment de la journée, de 1 (0 h - 6 h) à 4 (18 h - 24 h), ou null
//   repeat, history : répétition et dates passées (voir utils/repeat.js)
// Liste : { id, name, parentId, createdAt } (parentId null = liste racine)

import { getDescendantIds } from "../utils/lists";
import { applyTodoChanges } from "../utils/todoChanges";

const TODOS_KEY = "todolist.todos";
const LISTS_KEY = "todolist.lists";

function readAll(key) {
  const raw = localStorage.getItem(key);
  if (!raw) return [];
  const items = JSON.parse(raw);
  if (!Array.isArray(items)) {
    throw new Error(`Données invalides dans le stockage (${key})`);
  }
  return items;
}

function writeAll(key, items) {
  localStorage.setItem(key, JSON.stringify(items));
}

function updateItem(key, id, fields) {
  const items = readAll(key);
  const existing = items.find((item) => item.id === id);
  if (!existing) {
    throw new Error(`Élément introuvable : ${id}`);
  }
  const updated = { ...existing, ...fields };
  writeAll(
    key,
    items.map((item) => (item.id === id ? updated : item)),
  );
  return updated;
}

// --- Tâches ---

export async function fetchTodos() {
  return readAll(TODOS_KEY);
}

export async function createTodo({
  text,
  dueDate = null,
  priority = null,
  listId = null,
  parentId = null,
  milestone = false,
  quarter = null,
  repeat = null,
  history = [],
}) {
  const todo = {
    id: crypto.randomUUID(),
    text,
    completed: false,
    archived: false,
    dueDate,
    priority,
    listId,
    parentId,
    milestone,
    quarter,
    repeat,
    history,
    createdAt: new Date().toISOString(),
  };
  writeAll(TODOS_KEY, [...readAll(TODOS_KEY), todo]);
  return todo;
}

export async function updateTodo(id, fields) {
  return updateItem(TODOS_KEY, id, fields);
}

// Enregistre plusieurs changements d'un coup, tous ou aucun
// (format : voir utils/todoChanges.js)
export async function saveTodoChanges(changes) {
  writeAll(TODOS_KEY, applyTodoChanges(readAll(TODOS_KEY), changes));
}

// Supprime la tâche et toutes ses sous-tâches
export async function deleteTodo(id) {
  const todos = readAll(TODOS_KEY);
  const removedIds = getDescendantIds(todos, id);
  writeAll(
    TODOS_KEY,
    todos.filter((todo) => !removedIds.includes(todo.id)),
  );
}

// --- Listes ---

export async function fetchLists() {
  return readAll(LISTS_KEY);
}

export async function createList(name, parentId = null) {
  const list = {
    id: crypto.randomUUID(),
    name,
    parentId,
    createdAt: new Date().toISOString(),
  };
  writeAll(LISTS_KEY, [...readAll(LISTS_KEY), list]);
  return list;
}

export async function updateList(id, fields) {
  return updateItem(LISTS_KEY, id, fields);
}

// Supprime la liste, toutes ses sous-listes et toutes leurs tâches
export async function deleteList(id) {
  const lists = readAll(LISTS_KEY);
  const removedIds = getDescendantIds(lists, id);
  writeAll(
    LISTS_KEY,
    lists.filter((list) => !removedIds.includes(list.id)),
  );
  writeAll(
    TODOS_KEY,
    readAll(TODOS_KEY).filter((todo) => !removedIds.includes(todo.listId)),
  );
}

// --- Données d'exemple (marquées demo: true) ---

// Retire les éléments d'exemple, sans toucher aux données de l'utilisateur
export async function removeDemoData() {
  writeAll(
    LISTS_KEY,
    readAll(LISTS_KEY).filter((list) => !list.demo),
  );
  writeAll(
    TODOS_KEY,
    readAll(TODOS_KEY).filter((todo) => !todo.demo),
  );
}

// Ajoute les exemples (en remplaçant ceux déjà chargés, s'il y en a)
export async function addDemoData({ lists, todos }) {
  await removeDemoData();
  writeAll(LISTS_KEY, [...readAll(LISTS_KEY), ...lists]);
  writeAll(TODOS_KEY, [...readAll(TODOS_KEY), ...todos]);
}
