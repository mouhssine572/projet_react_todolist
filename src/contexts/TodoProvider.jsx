import { useCallback, useEffect, useReducer, useRef } from "react";
import { TodoContext } from "./TodoContext";
import {
  todoReducer,
  initialState,
  TODO_ACTIONS,
} from "../reducers/TodoReducers.js";
import * as todoStorage from "../services/todoStorage";
import { getDescendantIds, getListPath } from "../utils/lists";
import { todayKey } from "../utils/date";
import {
  catchUp,
  catchUpAll,
  completeTodo,
  getRepeatStats,
  reopenTodo,
  skipOccurrence,
  withRepeatRule,
} from "../utils/repeat";
import { applyTodoChanges } from "../utils/todoChanges";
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
  // et à revenir à un état cohérent après une erreur. Les tâches répétitives
  // dont la date suivante est arrivée avancent à ce moment-là.
  const loadedDay = useRef(null);
  const reload = useCallback(async () => {
    const today = todayKey();
    loadedDay.current = today;
    try {
      const [savedTodos, lists] = await Promise.all([
        todoStorage.fetchTodos(),
        todoStorage.fetchLists(),
      ]);
      const update = catchUpAll(savedTodos, today);
      if (update.length > 0) await todoStorage.saveTodoChanges({ update });
      const todos = applyTodoChanges(savedTodos, { update });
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

  // Page restée ouverte jusqu'au lendemain : on recharge en y revenant
  useEffect(() => {
    const handleVisibility = () => {
      if (!document.hidden && loadedDay.current !== todayKey()) reload();
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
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

  // Plusieurs changements enregistrés ensemble (voir utils/todoChanges.js)
  const applyChanges = (changes) =>
    runOptimistic({ type: TODO_ACTIONS.APPLY_CHANGES, payload: changes }, () =>
      todoStorage.saveTodoChanges(changes),
    );

  const setArchived = (ids, archived) =>
    ids.map((id) => ({ id, fields: { archived } }));

  const actions = {
    // fields : { text, dueDate, priority, listId, parentId, milestone, quarter,
    // repeat: { freq, until, keep } }
    addTodo: (fields) =>
      runOptimistic(null, async () => {
        // L'id est généré par le stockage : on attend sa réponse avant d'afficher.
        const todo = await todoStorage.createTodo(withRepeatRule(fields));
        dispatch({ type: TODO_ACTIONS.ADD, payload: todo });
        return todo;
      }),

    // Cocher ou décocher une tâche répétitive touche aussi sa série
    updateTodo: (id, fields) => {
      const todo = state.todos.find((t) => t.id === id);
      if (!todo) return;
      const { completed, ...others } = withRepeatRule(fields, todo);
      const update = [{ id, fields: others }];
      if (completed === undefined || completed === Boolean(todo.completed)) {
        return applyChanges({ update });
      }

      const todos = applyTodoChanges(state.todos, { update });
      const updated = todos.find((t) => t.id === id);
      const changes = (completed ? completeTodo : reopenTodo)(
        updated,
        todos,
        todayKey(),
      );
      return applyChanges({
        ...changes,
        update: [...update, ...changes.update],
      });
    },

    // Tâche répétitive : note la fois en cours comme manquée et passe à la suivante
    skipOccurrence: (id) => {
      const todo = state.todos.find((t) => t.id === id);
      return applyChanges(skipOccurrence(todo, state.todos, todayKey()));
    },

    toggleTodo: (id) => {
      const todo = state.todos.find((t) => t.id === id);
      if (!todo) return;
      return actions.updateTodo(id, { completed: !todo.completed });
    },

    // Supprime la tâche et toutes ses sous-tâches ; annulable juste après
    deleteTodo: (id) =>
      runOptimistic({ type: TODO_ACTIONS.DELETE, payload: id }, () =>
        todoStorage.deleteTodo(id),
      ),

    undoDelete: () => {
      const create = state.lastDeleted;
      if (!create) return;
      dispatch({ type: TODO_ACTIONS.FORGET_DELETED });
      return applyChanges({ create });
    },

    forgetDeleted: () => dispatch({ type: TODO_ACTIONS.FORGET_DELETED }),

    dismissError: () =>
      dispatch({ type: TODO_ACTIONS.SET_ERROR, payload: null }),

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
      applyChanges({
        update: setArchived(getDescendantIds(state.todos, id), true),
      }),

    // Restaure la tâche, ses sous-tâches et ses tâches mères archivées. Une tâche
    // répétitive reprend à la date du moment, sans compter la pause comme manquée.
    restoreTodo: (id) => {
      const parentIds = getListPath(state.todos, id)
        .filter((todo) => todo.archived && todo.id !== id)
        .map((todo) => todo.id);
      const ids = [...parentIds, ...getDescendantIds(state.todos, id)];
      const update = setArchived(ids, false);
      const todos = applyTodoChanges(state.todos, { update });
      const resumed = todos
        .filter((todo) => ids.includes(todo.id))
        .flatMap((todo) =>
          catchUp(todo, todos, todayKey(), { recordMissed: false }),
        );
      return applyChanges({ update: [...update, ...resumed] });
    },

    archiveCompleted: () =>
      applyChanges({
        update: setArchived(
          archivableTodos.map((todo) => todo.id),
          true,
        ),
      }),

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
      applyChanges({
        remove: state.todos
          .filter((todo) => todo.archived)
          .map((todo) => todo.id),
      }),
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

    // Sous-tâches directes, sauf celles archivées sans être faites et les copies
    // des fois passées d'une sous-tâche répétitive
    getChildTodos: (todo) =>
      state.todos.filter(
        (child) =>
          child.parentId === todo.id &&
          !child.repeatOf &&
          (child.completed || !child.archived || todo.archived),
      ),

    // Nombre de sous-tâches, à tous les niveaux, archivées comprises
    countSubtasks: (id) => getSubtasks(id).length,

    // Avancement des sous-tâches ; celles archivées sans être faites (abandonnées)
    // ne comptent pas, et une sous-tâche répétitive compte pour une seule
    getSubtaskStats: (id) => {
      const todos = state.todos.filter(
        (todo) => todo.id === id || !todo.repeatOf,
      );
      const ids = getDescendantIds(todos, id);
      return countStats(
        todos.filter(
          (todo) =>
            todo.id !== id &&
            ids.includes(todo.id) &&
            (todo.completed || !todo.archived),
        ),
      );
    },

    // Bilan de la série d'une tâche répétitive ou d'une de ses fois passées
    // ({ series, done, missed, last, history }), null pour une tâche ordinaire
    getRepeatInfo: (todo) => {
      const series = todo.repeatOf
        ? state.todos.find((t) => t.id === todo.repeatOf)
        : todo;
      if (!series || (!series.repeat && !series.history?.length)) return null;
      return { series, ...getRepeatStats(series, todayKey()) };
    },

    // Tâches mères possibles : toutes, sauf la tâche et ses propres sous-tâches.
    // La mère actuelle reste proposée même si elle est archivée.
    getParentChoices: (todo) => {
      const excluded = getDescendantIds(state.todos, todo.id);
      return state.todos.filter(
        (t) =>
          !excluded.includes(t.id) &&
          ((!t.archived && !t.repeatOf) || t.id === todo.parentId),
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
