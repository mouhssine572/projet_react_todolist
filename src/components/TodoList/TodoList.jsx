
import { useTodoContext } from "../../contexts/TodoContext";
import TodoItem from "./TodoItem";
import TodoForm from "./TodoForm";

export default function TodoList() {
  
  const { selectors } = useTodoContext();

  const todos = selectors.getTodos();
  const stats = selectors.getStats();

  return (
    <main className="todo-app">
      <h1>Ma Todo List</h1>
      <div className="stats">
        <p>{stats.completed}/{stats.total} tâches terminées, {stats.active} restantes</p>
      </div>
      <div className="todo-form-container">
        <TodoForm/>
      </div>
      
      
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
