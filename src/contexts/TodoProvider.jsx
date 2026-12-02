import { useCallback, useEffect, useReducer } from "react";
import { TodoContext } from "./TodoContext";
import {
  todoReducer,
  initialState,
  TODO_ACTIONS,
} from "../reducers/TodoReducers.js";
import * as todoStorage from "../services/todoStorage";
import { getDescendantIds, getListPath } from "../utils/lists";
import { priorityRank } from "../utils/priority";
import { buildDemoData } from "../data/demoData";

// Fonctions de tri des tâches, selon state.sort
const SORTERS = {
  created: (a, b) => (a.createdAt ?? "").localeCompare(b.createdAt ?? ""),
  priority: (a, b) =>
    priorityRank(a.priority) - priorityRank(b.priority) ||
    SORTERS.created(a, b),
  // Tâches datées d'abord (de la plus proche à la plus lointaine), puis les autres
  dueDate: (a, b) => {
    if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
    if (a.dueDate) return -1;
    if (b.dueDate) return 1;
    return SORTERS.created(a, b);
  },
};

const countStats = (todos) => {
  const completed = todos.filter((todo) => todo.completed).length;
  return { total: todos.length, completed, active: todos.length - completed };
};

export function TodoProvider({ children }) {
  // Le reducer est l'unique source de vérité côté interface.
  const [state, dispatch] = useReducer(todoReducer, initialState);

  // Tâches non archivées : les seules visibles hors de la page Archives
  const activeTodos = state.todos.filter((todo) => !todo.archived);

  // Sous-tâches d'une tâche, à tous les niveaux
  const getSubtasks = (id) => {
    const ids = getDescendantIds(state.todos, id);
    return state.todos.filter(
      (todo) => todo.id !== id && ids.includes(todo.id),
    );
  };

  // Tâches terminées qu'on peut archiver : une tâche mère attend que toutes
  // ses sous-tâches soient terminées
  const archivableTodos = activeTodos.filter(
    (todo) =>
      todo.completed &&
      getSubtasks(todo.id).every((sub) => sub.completed || sub.archived),
  );

  // Recharge tâches et listes depuis le stockage. Sert au chargement initial
  // et à revenir à un état cohérent après une erreur.
  const reload = useCallback(async () => {
    try {
      const [todos, lists] = await Promise.all([
        todoStorage.fetchTodos(),
        todoStorage.fetchLists(),
      ]);
      dispatch({ type: TODO_ACTIONS.SET_DATA, payload: { todos, lists } });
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
      return await persist();
    } catch (err) {
      dispatch({ type: TODO_ACTIONS.SET_ERROR, payload: err.message });
      await reload();
      return null;
    }
  };

  const actions = {
    // fields : { text, dueDate, priority, listId, parentId, milestone, quarter }
    addTodo: (fields) =>
      runOptimistic(null, async () => {
        // L'id est généré par le stockage : on attend sa réponse avant d'afficher.
        const todo = await todoStorage.createTodo(fields);
        dispatch({ type: TODO_ACTIONS.ADD, payload: todo });
        return todo;
      }),

    updateTodo: (id, fields) =>
      runOptimistic(
        { type: TODO_ACTIONS.UPDATE, payload: { id, fields } },
        () => todoStorage.updateTodo(id, fields),
      ),

    toggleTodo: (id) => {
      const todo = state.todos.find((t) => t.id === id);
      if (!todo) return;
      return actions.updateTodo(id, { completed: !todo.completed });
    },

    // Supprime la tâche et toutes ses sous-tâches
    deleteTodo: (id) =>
      runOptimistic({ type: TODO_ACTIONS.DELETE, payload: id }, () =>
        todoStorage.deleteTodo(id),
      ),

    // Renvoie la liste créée (ou null en cas d'erreur)
    addList: (name, parentId = null) =>
      runOptimistic(null, async () => {
        const list = await todoStorage.createList(name, parentId);
        dispatch({ type: TODO_ACTIONS.ADD_LIST, payload: list });
        return list;
      }),

    renameList: (id, name) => {
      const fields = { name };
      return runOptimistic(
        { type: TODO_ACTIONS.UPDATE_LIST, payload: { id, fields } },
        () => todoStorage.updateList(id, fields),
      );
    },

    // Supprime la liste, ses sous-listes et toutes leurs tâches
    deleteList: (id) =>
      runOptimistic(
        {
          type: TODO_ACTIONS.DELETE_LISTS,
          payload: getDescendantIds(state.lists, id),
        },
        () => todoStorage.deleteList(id),
      ),

    // Fenêtre de détail d'une tâche
    openTodo: (id) => dispatch({ type: TODO_ACTIONS.OPEN_TODO, payload: id }),

    closeTodo: () => dispatch({ type: TODO_ACTIONS.OPEN_TODO, payload: null }),

    // Fenêtre de création ; defaults : champs déjà remplis (date, liste…)
    openNewTodo: (defaults = {}) =>
      dispatch({ type: TODO_ACTIONS.OPEN_NEW_TODO, payload: defaults }),

    closeNewTodo: () =>
      dispatch({ type: TODO_ACTIONS.OPEN_NEW_TODO, payload: null }),

    setFilter: (filter) =>
      dispatch({ type: TODO_ACTIONS.SET_FILTER, payload: filter }),

    setSort: (sort) => dispatch({ type: TODO_ACTIONS.SET_SORT, payload: sort }),

    // Archivage : la tâche disparaît des vues et des statistiques, sans être
    // supprimée. Ses sous-tâches la suivent : une tâche archivée n'a donc
    // jamais de sous-tâche encore visible.
    archiveTodo: (id) =>
      Promise.all(
        getDescendantIds(state.todos, id).map((todoId) =>
          actions.updateTodo(todoId, { archived: true }),
        ),
      ),

    // Restaure la tâche, ses sous-tâches et ses tâches mères archivées
    restoreTodo: (id) => {
      const parentIds = getListPath(state.todos, id)
        .filter((todo) => todo.archived && todo.id !== id)
        .map((todo) => todo.id);
      return Promise.all(
        [...parentIds, ...getDescendantIds(state.todos, id)].map((todoId) =>
          actions.updateTodo(todoId, { archived: false }),
        ),
      );
    },

    archiveCompleted: () =>
      Promise.all(
        archivableTodos.map((todo) =>
          actions.updateTodo(todo.id, { archived: true }),
        ),
      ),

    // Charge les listes et tâches d'exemple, dans la langue donnée
    loadDemoData: (locale) =>
      runOptimistic(null, async () => {
        await todoStorage.addDemoData(buildDemoData(locale));
        await reload();
      }),

    // Retire les exemples ; les tâches et listes de l'utilisateur sont conservées
    clearDemoData: () =>
      runOptimistic(null, async () => {
        await todoStorage.removeDemoData();
        await reload();
      }),

    // Supprime définitivement toutes les tâches archivées
    emptyArchive: () =>
      Promise.all(
        state.todos
          .filter((todo) => todo.archived)
          .map((todo) => actions.deleteTodo(todo.id)),
      ),
  };

  // Tâches d'une liste et de toutes ses sous-listes (toutes si listId est null)
  const todosInTree = (listId) => {
    if (!listId) return activeTodos;
    const ids = getDescendantIds(state.lists, listId);
    return activeTodos.filter((todo) => ids.includes(todo.listId));
  };

  const selectors = {
    // Tâches à afficher, filtrées et triées.
    // listId : uniquement les tâches de cette liste ; undefined : toutes les tâches
    getTodos: (listId) => {
      let todos =
        listId === undefined
          ? activeTodos
          : activeTodos.filter((todo) => (todo.listId ?? null) === listId);

      if (state.filter === "active") {
        todos = todos.filter((todo) => !todo.completed);
      } else if (state.filter === "completed") {
        todos = todos.filter((todo) => todo.completed);
      }

      return [...todos].sort(SORTERS[state.sort] ?? SORTERS.created);
    },

    // Tâche mère d'une sous-tâche (null s'il n'y en a pas, ou plus)
    getParentTodo: (todo) =>
      (todo.parentId && state.todos.find((t) => t.id === todo.parentId)) ||
      null,

    // Sous-tâches directes, sauf celles archivées sans être faites
    getChildTodos: (todo) =>
      state.todos.filter(
        (child) =>
          child.parentId === todo.id &&
          (child.completed || !child.archived || todo.archived),
      ),

    // Nombre de sous-tâches, à tous les niveaux, archivées comprises
    countSubtasks: (id) => getSubtasks(id).length,

    // Avancement des sous-tâches ; celles archivées sans être faites (abandonnées)
    // ne comptent pas
    getSubtaskStats: (id) =>
      countStats(
        getSubtasks(id).filter((todo) => todo.completed || !todo.archived),
      ),

    // Tâches mères possibles : toutes, sauf la tâche et ses propres sous-tâches.
    // La mère actuelle reste proposée même si elle est archivée.
    getParentChoices: (todo) => {
      const excluded = getDescendantIds(state.todos, todo.id);
      return state.todos.filter(
        (t) =>
          !excluded.includes(t.id) && (!t.archived || t.id === todo.parentId),
      );
    },

    hasArchivableTodos: () => archivableTodos.length > 0,

    // Statistiques d'une liste, sous-listes comprises (toutes les tâches sans listId)
    getStats: (listId = null) => countStats(todosInTree(listId)),

    // Statistiques des tâches dont l'échéance tombe le jour donné ("AAAA-MM-JJ")
    getStatsForDate: (dateKey) =>
      countStats(activeTodos.filter((todo) => todo.dueDate === dateKey)),

    // Planning : tâches dont l'échéance tombe le jour donné, les plus prioritaires d'abord
    getTodosDueOn: (dateKey) =>
      activeTodos
        .filter((todo) => todo.dueDate === dateKey)
        .sort(SORTERS.priority),

    // Planning : tâches non terminées dont l'échéance est passée
    getOverdueTodos: (todayDateKey) =>
      activeTodos
        .filter(
          (todo) =>
            !todo.completed && todo.dueDate && todo.dueDate < todayDateKey,
        )
        .sort(SORTERS.dueDate),

    // Ensemble des jours qui ont au moins une tâche, pour le calendrier
    getDueDates: () =>
      new Set(activeTodos.map((todo) => todo.dueDate).filter(Boolean)),

    // Vrai si des données d'exemple sont chargées
    hasDemoData: () =>
      state.todos.some((todo) => todo.demo) ||
      state.lists.some((list) => list.demo),

    // Tâches archivées, les plus récentes en premier
    getArchivedTodos: () =>
      state.todos
        .filter((todo) => todo.archived)
        .sort((a, b) => SORTERS.created(b, a)),
  };

  return (
    <TodoContext.Provider value={{ state, actions, selectors }}>
      {children}
    </TodoContext.Provider>
  );
}
