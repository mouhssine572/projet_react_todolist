// Couche d'accès aux données des tâches.
//
// Toutes les fonctions sont asynchrones et lèvent une erreur en cas d'échec :
// le reste de l'application ne sait pas où les tâches sont stockées.
// Aujourd'hui c'est le localStorage du navigateur ; demain un vrai backend
// (ex. Supabase) pourra remplacer ce fichier sans toucher aux composants.

const STORAGE_KEY = "todolist.todos";

function readAll() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  const todos = JSON.parse(raw);
  if (!Array.isArray(todos)) {
    throw new Error("Données de tâches invalides dans le stockage");
  }
  return todos;
}

function writeAll(todos) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

export async function fetchTodos() {
  return readAll();
}

// dueDate : "AAAA-MM-JJ" ou null si la tâche n'a pas d'échéance
export async function createTodo(text, dueDate = null) {
  const todo = {
    id: crypto.randomUUID(),
    text,
    completed: false,
    dueDate,
    createdAt: new Date().toISOString(),
  };
  writeAll([...readAll(), todo]);
  return todo;
}

export async function updateTodo(id, fields) {
  const todos = readAll();
  const existing = todos.find((todo) => todo.id === id);
  if (!existing) {
    throw new Error(`Tâche introuvable : ${id}`);
  }
  const updated = { ...existing, ...fields };
  writeAll(todos.map((todo) => (todo.id === id ? updated : todo)));
  return updated;
}

export async function deleteTodo(id) {
  writeAll(readAll().filter((todo) => todo.id !== id));
}
