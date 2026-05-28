import { useState } from "react";
import { useTodoContext } from "../../contexts/TodoContext";
import TodoItem from "./TodoItem";

export default function TodoList() {
  const { state, actions, selectors } = useTodoContext();
  const [taskText, setTaskText] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmedText = taskText.trim();
    if (!trimmedText) return;
    actions.addTodo(trimmedText);
    setTaskText("");
  };

  const todos = selectors.getTodos();
  const stats = selectors.getStats();

  return (
    <main className="todo-app">
      <h1>Ma Todo List</h1>
      <div className="stats">
        <p>{stats.completed}/{stats.total} tâches terminées, {stats.active} restantes</p>
      </div>

      <form className="todo-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={taskText}
          onChange={(event) => setTaskText(event.target.value)}
        />
        <button type="submit">Ajouter</button>
        <br />
        <button type="button" onClick={() => actions.setFilter("all")}>Tous</button>
        <button type="button" onClick={() => actions.setFilter("active")}>Actifs</button>
        <button type="button" onClick={() => actions.setFilter("completed")}>Terminés</button>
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
