import { useTodoContext } from "../../contexts/TodoContext";
import React , { useState } from "react";

export default function TodoItem({ todo }) {
  const { deleteTodo, toggleTodo, startEditTodo, cancelEditTodo, updateTodo } = useTodoContext();

  const [editText, setEditText] = useState(todo.text);

  const handleEditSubmit = (e) => {
    e.preventDefault();
    const trimmedText = editText.trim();
    if (!trimmedText) return;
    updateTodo(todo.id, trimmedText);
  }

  const handleKeyDown = (e) => {
    if(e.key === "Escape"){
        setEditText(todo.text);
        cancelEditTodo(todo.id);
    } else if(e.key === "Enter"){
        handleEditSubmit(e);
    }
}


  return (
    <div className={`todo-container ${todo.completed ? "completed" : ""}`}>
      {todo.isEditing ?  (
        <form onKeyDown={handleKeyDown}>
          <input type="text" value={editText} onChange={(e) => setEditText(e.target.value) }/>
        </form>
      ) : (
        <p onDoubleClick={() => startEditTodo(todo.id)}>
          {todo.text}
        </p>
      )}
      
      <div className="todo-actions">
        <button type="button" onClick={() => deleteTodo(todo.id)}>
          Supprimer
        </button>
        <input type="checkbox" checked={todo.completed} onChange={() => toggleTodo(todo.id)} />
      </div>
    </div>
  );
}
