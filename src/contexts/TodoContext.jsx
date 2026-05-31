import React, { createContext, useContext, useState, useReducer } from "react";
import { todoReducer, initialState, TODO_ACTIONS } from "../reducers/TodoReducers.js";
import useTodoApi from "../hooks/useTodoApi";


// 1. On crée le contexte
const TodoContext = createContext();

// 2. Le Provider qui gère la logique
export const TodoProvider = ({ children }) => {

  const {
    todos: apiTodos,
    loading: apiLoading,
    error: apiError,
    fetchTodosAPI,
    addTodoAPI,
    updateTodoAPI,
    deleteTodoAPI,
  } = useTodoApi();


  // État global du reducer
  const [state, dispatch] = useReducer(todoReducer, initialState);
 
  React.useEffect(() => {
    fetchTodosAPI();
  }, []);

  React.useEffect(() => {
    dispatch({ type: TODO_ACTIONS.SET_LOADING, payload: apiLoading });
    dispatch({ type: TODO_ACTIONS.SET_TODOS, payload: apiTodos });
    dispatch({ type: TODO_ACTIONS.SET_ERROR, payload: apiError });
  }, [apiTodos, apiLoading, apiError]);

  
  const actions = {
    addTodo: async(text) => {

      const previousTodos = state.todos;

      const newTodo = {
        id: Date.now(),
        text: text,
        completed: false,
        isEditing: false,
      };
      
      dispatch({ type: TODO_ACTIONS.SET_ERROR, payload: null });
      dispatch({ type: TODO_ACTIONS.ADD, payload: newTodo });

      try {
        await addTodoAPI({ 
          text: text,
          completed: newTodo.completed,
          userId: 1, // On peut hardcoder un userId pour l'exemple
         }); // Appel à l'API pour ajouter le todo
      } catch (err) {
        dispatch({ type: TODO_ACTIONS.SET_ERROR, payload: err.message });
        dispatch({ type: TODO_ACTIONS.SET_TODOS, payload: previousTodos }); // On restaure l'état précédent
      }
    },

    deleteTodo: async (id) => {

      const previousTodos = state.todos;

      dispatch({ type: TODO_ACTIONS.SET_ERROR, payload: null }); // Réinitialiser l'erreur avant de tenter la suppression
      dispatch({ type: TODO_ACTIONS.DELETE, payload: id });

      try {
        await deleteTodoAPI(id); // Appel à l'API pour supprimer le todo
      }
      catch (err) {
        dispatch({ type: TODO_ACTIONS.SET_ERROR, payload: err.message }); // En cas d'erreur, on stocke le message d'erreur
        dispatch({ type: TODO_ACTIONS.SET_TODOS, payload: previousTodos }); // On restaure l'état précédent
      }
      
    },

    toggleTodo: async(id) => { 

      const toggledTodo = state.todos.find((todo) => todo.id === id);
      const previousTodos = state.todos;

      dispatch({ type: TODO_ACTIONS.SET_ERROR, payload: null }); // Réinitialiser l'erreur avant de tenter la suppression
      dispatch({ type: TODO_ACTIONS.TOGGLE, payload: id });

      try{
        if(toggledTodo){
          await updateTodoAPI(id, { completed: !toggledTodo.completed }); // Appel à l'API pour mettre à jour le todo
        } else {
          throw new Error("Todo non trouvé");
        }
      }catch(err){
        dispatch({ type: TODO_ACTIONS.SET_ERROR, payload: err.message }); // En cas d'erreur, on stocke le message d'erreur
        dispatch({ type: TODO_ACTIONS.SET_TODOS, payload: previousTodos }); // On restaure l'état précédent
      }
    },

    startEditTodo: (id) => {
      dispatch({ type: TODO_ACTIONS.START_EDIT, payload: id });
    },

    cancelEditTodo: (id) => {
      dispatch({ type: TODO_ACTIONS.CANCEL_EDIT, payload: id });
    },
    
    updateTodo: async(id, newText) => {
      const previousTodos = state.todos;

      dispatch({ type: TODO_ACTIONS.SET_ERROR, payload: null }); // Réinitialiser l'erreur avant de tenter la suppression
      dispatch({ type: TODO_ACTIONS.UPDATE, payload: { id, newText } });  

      try {
        await updateTodoAPI(id, { text: newText }); // Appel à l'API pour mettre à jour le todo
      } catch (err) {
        dispatch({ type: TODO_ACTIONS.SET_ERROR, payload: err.message });
        dispatch({ type: TODO_ACTIONS.SET_TODOS, payload: previousTodos });
      }
    },

    setFilter: (filter) => {
      dispatch({ type: TODO_ACTIONS.SET_FILTER, payload: filter });
    }
  };

  // Sélecteurs 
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
      const active = total - completed;
      return { total, completed, active };
    }
  };

  const value = {
    state,
    actions,
    selectors,
  };


  return (
    <TodoContext.Provider value={value}>
      {children}
    </TodoContext.Provider>
  );
};

export const useTodoContext = () => {
  return useContext(TodoContext);
};