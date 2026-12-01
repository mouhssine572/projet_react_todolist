export const TODO_ACTIONS = {
  ADD: "ADD", // Pour ajouter une nouvelle tâche
  UPDATE: "UPDATE", // Pour mettre à jour le texte d'une tâche existante
  DELETE: "DELETE", // Pour supprimer une tâche
  TOGGLE: "TOGGLE", // Pour basculer l'état de complétion d'une tâche
  START_EDIT: "START_EDIT", // Pour commencer à éditer une tâche
  CANCEL_EDIT: "CANCEL_EDIT", // Pour annuler l'édition d'une tâche
  SET_TODOS: "SET_TODOS", // Pour définir la liste complète des tâches
  SET_FILTER: "SET_FILTER", // Pour définir le filtre actuel (all, active, completed)
  SET_LOADING: "SET_LOADING", // Pour gérer l'état de chargement lors de la récupération des todos depuis une API
  SET_ERROR: "SET_ERROR", // Pour gérer les erreurs lors de la récupération des todos depuis une API
};

export const initialState = {
  todos: [
    { id: 1, text: "Todo 1", isEditing: false, completed: true },
    { id: 2, text: "Todo 2", isEditing: false, completed: false },
    { id: 3, text: "Todo 3", isEditing: false, completed: false },
  ],
  filter: "all", // all, active, completed
  isLoading: false, // Pour gérer l'état de chargement lors de la récupération des todos depuis une API
  error: null, // Pour gérer les erreurs lors de la récupération des todos depuis une API
};

export const todoReducer = (state, action) => {
  switch (action.type) {
    case TODO_ACTIONS.SET_TODOS:
      return {
        ...state,
        todos: action.payload,
      };

    case TODO_ACTIONS.ADD:
      return {
        ...state,
        todos: [...state.todos, action.payload],
      };

    // TODO: Implémentez les autres actions
    case TODO_ACTIONS.UPDATE:
      return {
        ...state,
        todos: state.todos.map((todo) =>
          todo.id === action.payload.id
            ? { ...todo, text: action.payload.newText }
            : todo,
        ),
      };

    case TODO_ACTIONS.DELETE:
      return {
        ...state,
        todos: state.todos.filter((todo) => todo.id !== action.payload),
      };

    case TODO_ACTIONS.TOGGLE:
      return {
        ...state,
        todos: state.todos.map((todo) =>
          todo.id === action.payload
            ? { ...todo, completed: !todo.completed }
            : todo,
        ),
      };

    case TODO_ACTIONS.START_EDIT:
      return {
        ...state,
        todos: state.todos.map((todo) =>
          todo.id === action.payload ? { ...todo, isEditing: true } : todo,
        ),
      };

    case TODO_ACTIONS.CANCEL_EDIT:
      return {
        ...state,
        todos: state.todos.map((todo) =>
          todo.id === action.payload ? { ...todo, isEditing: false } : todo,
        ),
      };

    case TODO_ACTIONS.SET_FILTER:
      return {
        ...state,
        filter: action.payload,
      };

    case TODO_ACTIONS.SET_LOADING:
      return {
        ...state,
        isLoading: action.payload,
      };

    case TODO_ACTIONS.SET_ERROR:
      return {
        ...state,
        error: action.payload,
      };

    default:
      return state;
  }
};
