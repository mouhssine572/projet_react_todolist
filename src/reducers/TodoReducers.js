import { getDescendantIds } from "../utils/lists";
import { applyTodoChanges } from "../utils/todoChanges";

export const TODO_ACTIONS = {
  SET_DATA: "SET_DATA", // Remplace tâches et listes (chargement, resynchronisation)
  ADD: "ADD", // Ajoute une tâche
  APPLY_CHANGES: "APPLY_CHANGES", // Crée, modifie et supprime plusieurs tâches d'un coup
  DELETE: "DELETE", // Supprime une tâche et ses sous-tâches
  FORGET_DELETED: "FORGET_DELETED", // La dernière suppression n'est plus annulable
  ADD_LIST: "ADD_LIST", // Ajoute une liste
  UPDATE_LIST: "UPDATE_LIST", // Met à jour une liste (ex. renommage)
  DELETE_LISTS: "DELETE_LISTS", // Supprime des listes et leurs tâches
  SET_FILTER: "SET_FILTER", // Change le filtre affiché (all, active, completed)
  SET_SORT: "SET_SORT", // Change l'ordre d'affichage (created, priority, dueDate)
  OPEN_TODO: "OPEN_TODO", // Ouvre la fenêtre d'une tâche (null : la ferme)
  OPEN_NEW_TODO: "OPEN_NEW_TODO", // Ouvre la fenêtre de création (null : la ferme)
  SET_LOADING: "SET_LOADING", // Indique un chargement en cours
  SET_ERROR: "SET_ERROR", // Stocke le message de la dernière erreur
};

export const initialState = {
  todos: [],
  lists: [],
  filter: "all", // all, active, completed
  sort: "created", // created, priority, dueDate
  openTodoId: null, // tâche affichée dans la fenêtre de détail
  newTodo: null, // valeurs de départ de la tâche en cours de création
  isLoading: true, // true tant que le chargement initial n'est pas terminé
  error: null,
  lastDeleted: null, // tâches de la dernière suppression (la tâche, puis ses sous-tâches)
};

const updateById = (items, id, fields) =>
  items.map((item) => (item.id === id ? { ...item, ...fields } : item));

// La fenêtre d'une tâche se ferme si la tâche n'existe plus
const closeIfGone = (state) =>
  !state.openTodoId || state.todos.some((todo) => todo.id === state.openTodoId)
    ? state
    : { ...state, openTodoId: null };

export const todoReducer = (state, action) =>
  closeIfGone(reduce(state, action));

const reduce = (state, action) => {
  switch (action.type) {
    case TODO_ACTIONS.SET_DATA:
      return {
        ...state,
        todos: action.payload.todos,
        lists: action.payload.lists,
      };

    case TODO_ACTIONS.ADD:
      return { ...state, todos: [...state.todos, action.payload] };

    case TODO_ACTIONS.APPLY_CHANGES:
      return {
        ...state,
        todos: applyTodoChanges(state.todos, action.payload),
      };

    case TODO_ACTIONS.DELETE: {
      const ids = getDescendantIds(state.todos, action.payload);
      return {
        ...state,
        todos: state.todos.filter((todo) => !ids.includes(todo.id)),
        lastDeleted: ids.map((id) => state.todos.find((t) => t.id === id)),
      };
    }

    case TODO_ACTIONS.FORGET_DELETED:
      return { ...state, lastDeleted: null };

    case TODO_ACTIONS.ADD_LIST:
      return { ...state, lists: [...state.lists, action.payload] };

    case TODO_ACTIONS.UPDATE_LIST:
      return {
        ...state,
        lists: updateById(
          state.lists,
          action.payload.id,
          action.payload.fields,
        ),
      };

    case TODO_ACTIONS.DELETE_LISTS: {
      const ids = action.payload;
      return {
        ...state,
        lists: state.lists.filter((list) => !ids.includes(list.id)),
        todos: state.todos.filter((todo) => !ids.includes(todo.listId)),
        // La liste de la tâche supprimée n'existe peut-être plus
        lastDeleted: null,
      };
    }

    case TODO_ACTIONS.SET_FILTER:
      return { ...state, filter: action.payload };

    case TODO_ACTIONS.SET_SORT:
      return { ...state, sort: action.payload };

    case TODO_ACTIONS.OPEN_TODO:
      // Une erreur plus ancienne ne concerne pas la fenêtre qu'on ouvre
      return { ...state, openTodoId: action.payload, error: null };

    case TODO_ACTIONS.OPEN_NEW_TODO:
      return { ...state, newTodo: action.payload, error: null };

    case TODO_ACTIONS.SET_LOADING:
      return { ...state, isLoading: action.payload };

    case TODO_ACTIONS.SET_ERROR:
      // Après un échec, les données sont rechargées : rien à annuler
      return {
        ...state,
        error: action.payload,
        lastDeleted: action.payload ? null : state.lastDeleted,
      };

    default:
      return state;
  }
};
