import React, { createContext, useContext, useState, useReducer } from "react";
import { todoReducer, initialState, TODO_ACTIONS } from "../reducers/TodoReducers.js";


// 1. On crée le contexte
const TodoContext = createContext();

// 2. Le Provider qui gère la logique
export const TodoProvider = ({ children }) => {
  
  // État global du reducer
  const [state, dispatch] = useReducer(todoReducer, initialState);
  
  // Ajouter un todo
  const addTodo = (text) => {
    const newTodo = {
      id: Date.now(),
      text: text,
      completed: false,
    };
    dispatch({ type: TODO_ACTIONS.ADD, payload: newTodo });
  };

  // Supprimer un todo
  const deleteTodo = (id) => {
    dispatch({ type: TODO_ACTIONS.DELETE, payload: id });
  }

  const startEditTodo = (id) =>{
    dispatch({ type: TODO_ACTIONS.START_EDIT, payload: id });
  }

  const cancelEditTodo = (id) =>{
    dispatch({ type: TODO_ACTIONS.CANCEL_EDIT, payload: id });
  }

  // Compléter un todo
  const toggleTodo = (id) => {
    dispatch({ type: TODO_ACTIONS.TOGGLE, payload: id });
  }

  const updateTodo = (id, newText) => {
    dispatch({ type: TODO_ACTIONS.UPDATE, payload: { id, newText } });  
  }

  return (
    <TodoContext.Provider
      value={{
        state,
        addTodo,
        deleteTodo,
        toggleTodo,
        startEditTodo,
        cancelEditTodo,
        updateTodo
      }}
    >
      {children}
    </TodoContext.Provider>
  );
};

export const useTodoContext = () => {
  return useContext(TodoContext);
};