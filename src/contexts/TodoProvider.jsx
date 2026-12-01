import { useCallback, useEffect, useReducer } from "react";
import { TodoContext } from "./TodoContext";
import {
  todoReducer,
  initialState,
  TODO_ACTIONS,
} from "../reducers/TodoReducers.js";
import * as todoStorage from "../services/todoStorage";

export function TodoProvider({ children }) {
  // Le reducer est l'unique source de vérité côté interface.
  const [state, dispatch] = useReducer(todoReducer, initialState);

  // Recharge la liste depuis le stockage. Sert au chargement initial
  // et à revenir à un état cohérent après une erreur.
  const reload = useCallback(async () => {
    try {
      const todos = await todoStorage.fetchTodos();
      dispatch({ type: TODO_ACTIONS.SET_TODOS, payload: todos });
    } catch (err) {
      dispatch({ type: TODO_ACTIONS.SET_ERROR, payload: err.message });
    }
  }, []);

  useEffect(() => {
    reload().finally(() =>
      dispatch({ type: TODO_ACTIONS.SET_LOADING, payload: false }),
    );
  }, [reload]);

  // Mise à jour optimiste : l'interface change tout de suite, puis on enregistre.
  // Si l'enregistrement échoue, on affiche l'erreur et on recharge le stockage.
  const runOptimistic = async (optimisticAction, persist) => {
    dispatch({ type: TODO_ACTIONS.SET_ERROR, payload: null });
    if (optimisticAction) dispatch(optimisticAction);
    try {
      await persist();
    } catch (err) {
      dispatch({ type: TODO_ACTIONS.SET_ERROR, payload: err.message });
      await reload();
    }
  };

  const actions = {
    addTodo: (text, dueDate = null) =>
      runOptimistic(null, async () => {
        // L'id est généré par le stockage : on attend sa réponse avant d'afficher.
        const todo = await todoStorage.createTodo(text, dueDate);
        dispatch({ type: TODO_ACTIONS.ADD, payload: todo });
      }),

    deleteTodo: (id) =>
      runOptimistic({ type: TODO_ACTIONS.DELETE, payload: id }, () =>
        todoStorage.deleteTodo(id),
      ),

    toggleTodo: (id) => {
      const todo = state.todos.find((t) => t.id === id);
      if (!todo) return;
      const fields = { completed: !todo.completed };
      return runOptimistic(
        { type: TODO_ACTIONS.UPDATE, payload: { id, fields } },
        () => todoStorage.updateTodo(id, fields),
      );
    },

    updateTodoText: (id, text) => {
      const fields = { text };
      return runOptimistic(
        { type: TODO_ACTIONS.UPDATE, payload: { id, fields } },
        () => todoStorage.updateTodo(id, fields),
      );
    },

    setFilter: (filter) =>
      dispatch({ type: TODO_ACTIONS.SET_FILTER, payload: filter }),
  };

  const selectors = {
    getTodos: () => {
      switch (state.filter) {
        case "active":
          return state.todos.filter((todo) => !todo.completed);
        case "completed":
          return state.todos.filter((todo) => todo.completed);
        default:
          return state.todos;
      }
    },

    getStats: () => {
      const total = state.todos.length;
      const completed = state.todos.filter((todo) => todo.completed).length;
      return { total, completed, active: total - completed };
    },

    // Statistiques des tâches dont l'échéance tombe le jour donné ("AAAA-MM-JJ")
    getStatsForDate: (dateKey) => {
      const todos = state.todos.filter((todo) => todo.dueDate === dateKey);
      const completed = todos.filter((todo) => todo.completed).length;
      return {
        total: todos.length,
        completed,
        active: todos.length - completed,
      };
    },

    // Ensemble des jours qui ont au moins une tâche, pour le calendrier
    getDueDates: () =>
      new Set(state.todos.map((todo) => todo.dueDate).filter(Boolean)),
  };

  return (
    <TodoContext.Provider value={{ state, actions, selectors }}>
      {children}
    </TodoContext.Provider>
  );
}
