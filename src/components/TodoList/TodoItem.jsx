import { useTodoContext } from "../../contexts/TodoContext";
import React , { useState } from "react";

export default function TodoItem({ todo }) {
  const { actions } = useTodoContext();

  const [editText, setEditText] = useState(todo.text);

  const handleEditSubmit = (e) => {
    e.preventDefault();
    const trimmedText = editText.trim();
    if (!trimmedText) return;
    actions.updateTodo(todo.id, trimmedText);
    actions.cancelEditTodo(todo.id);
  }

  const handleKeyDown = (e) => {
    if(e.key === "Escape"){
        e.preventDefault();
        setEditText(todo.text);
        actions.cancelEditTodo(todo.id);
    } else if(e.key === "Enter"){
        e.preventDefault();
        handleEditSubmit(e);
    }
  }


  return (
    <div className={`todo-container ${todo.completed ? "completed" : ""}`}>
      {todo.isEditing ?  (
        <form>
          <input 
            type="text" 
            value={editText} 
            onChange={(e) => setEditText(e.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus
          />
        </form>
      ) : (
        <p onDoubleClick={() => actions.startEditTodo(todo.id)}>
          {todo.text}
        </p>
      )}
      
      <div className="todo-actions">
        <button type="button" onClick={() => actions.deleteTodo(todo.id)}>
          Supprimer
        </button>
        <input type="checkbox" checked={todo.completed} onChange={() => actions.toggleTodo(todo.id)} />
      </div>
    </div>
  );
}
