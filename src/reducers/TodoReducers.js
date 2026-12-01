export const TODO_ACTIONS = {
  SET_TODOS: "SET_TODOS", // Remplace la liste complète (chargement initial, resynchronisation)
  ADD: "ADD", // Ajoute une tâche
  UPDATE: "UPDATE", // Met à jour les champs d'une tâche existante
  DELETE: "DELETE", // Supprime une tâche
  SET_FILTER: "SET_FILTER", // Change le filtre affiché (all, active, completed)
  SET_LOADING: "SET_LOADING", // Indique un chargement en cours
  SET_ERROR: "SET_ERROR", // Stocke le message de la dernière erreur
};

export const initialState = {
  todos: [],
  filter: "all", // all, active, completed
  isLoading: true, // true tant que le chargement initial n'est pas terminé
  error: null,
};

export const todoReducer = (state, action) => {
  switch (action.type) {
    case TODO_ACTIONS.SET_TODOS:
      return { ...state, todos: action.payload };

    case TODO_ACTIONS.ADD:
      return { ...state, todos: [...state.todos, action.payload] };

    case TODO_ACTIONS.UPDATE:
      return {
        ...state,
        todos: state.todos.map((todo) =>
          todo.id === action.payload.id
            ? { ...todo, ...action.payload.fields }
            : todo,
        ),
      };

    case TODO_ACTIONS.DELETE:
      return {
        ...state,
        todos: state.todos.filter((todo) => todo.id !== action.payload),
      };

    case TODO_ACTIONS.SET_FILTER:
      return { ...state, filter: action.payload };

    case TODO_ACTIONS.SET_LOADING:
      return { ...state, isLoading: action.payload };

    case TODO_ACTIONS.SET_ERROR:
      return { ...state, error: action.payload };

    default:
      return state;
  }
};
