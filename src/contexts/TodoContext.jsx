import React, { createContext, useContext, useState } from "react";

// 1. On crée le contexte
const TodoContext = createContext();

// 2. Le Provider qui gère la logique
export const TodoProvider = ({ children }) => {
  
  // Un simple état vide
  const [todos, setTodos] = useState([]);
  
  // Ajouter un todo
  const addTodo = (text) => {
    const newTodo = {
      id: Date.now(),
      text: text,
      completed: false,
    };
    const nouvelleListe = todos.concat(newTodo);
    setTodos(nouvelleListe);
  };

  // Supprimer un todo
  const deleteTodo = (id) => {
    const nouvelleListe = todos.filter((todo) => todo.id !== id);
    setTodos(nouvelleListe);
  }

  const startEditTodo = (id) =>{
    setTodos(todos.map((todo) => {
      if(todo.id === id){
        return Object.assign({}, todo, { isEditing: true });
      }
      return todo;
    }))
  }

  const cancelEditTodo = (id) =>{
    setTodos(todos.map((todo) => {
      if(todo.id === id){
        return Object.assign({}, todo, { isEditing: false });
      }
      return todo;
    }))
  }

  // Compléter un todo
  const toggleTodo = (id) => {
    setTodos(todos.map((todo) => {
      if(todo.id === id){
        return Object.assign({}, todo, { completed: !todo.completed });
      }
      return todo;
    }));
  }

  const updateTodo = (id, newText) => {
    setTodos(todos.map((todo) => {
      if(todo.id === id){
        return Object.assign({}, todo, { text: newText, isEditing: false });
      }
      return todo;
    }));
  }

  return (
    <TodoContext.Provider
      value={{
        todos,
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