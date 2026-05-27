import { useState } from "react";
import { useTodoContext } from "../../contexts/TodoContext";
import TodoItem from "./TodoItem";

export default function TodoList() {
  const { state: { todos }, addTodo } = useTodoContext();
  const [taskText, setTaskText] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmedText = taskText.trim();
    if (!trimmedText) return;
    addTodo(trimmedText);
    setTaskText("");
  };

  return (
    <main className="todo-app">
      <h1>Ma Todo List</h1>

      <form className="todo-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={taskText}
          onChange={(event) => setTaskText(event.target.value)}
        />
        <button type="submit">Ajouter</button>
      </form>

      {todos.length > 0 ? (
        <div className="todo-list">
          {todos.map((todo) => (
            <TodoItem key={todo.id} todo={todo} />
          ))}
        </div>
      ) : (
        <p>Aucune tâche affichée.</p>
      )}
    </main>
  );
}
