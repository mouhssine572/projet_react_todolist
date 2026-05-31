import React, { createContext, useContext, useState, useReducer } from "react";
import { todoReducer, initialState, TODO_ACTIONS } from "../reducers/TodoReducers.js";
import useTodoApi from "../hooks/useTodoApi";


// 1. On crée le contexte
const TodoContext = createContext();

// 2. Le Provider qui gère la logique
export const TodoProvider = ({ children }) => {
  const { fetchTodos} = useTodoApi();
  // État global du reducer
  const [state, dispatch] = useReducer(todoReducer, initialState);
  
  const actions = {
    addTodo: (text) => {
      const newTodo = {
        id: Date.now(),
        text: text,
        completed: false,
      };
      dispatch({ type: TODO_ACTIONS.ADD, payload: newTodo });
    },

    deleteTodo: (id) => {
      dispatch({ type: TODO_ACTIONS.DELETE, payload: id });
    },

    toggleTodo: (id) => { 
      dispatch({ type: TODO_ACTIONS.TOGGLE, payload: id });
    },

    startEditTodo: (id) => {
      dispatch({ type: TODO_ACTIONS.START_EDIT, payload: id });
    },

    cancelEditTodo: (id) => {
      dispatch({ type: TODO_ACTIONS.CANCEL_EDIT, payload: id });
    },
    
    updateTodo: (id, newText) => {
      dispatch({ type: TODO_ACTIONS.UPDATE, payload: { id, newText } });  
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