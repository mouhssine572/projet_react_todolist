
import { useTodoContext } from "../../contexts/TodoContext";
import TodoItem from "./TodoItem";
import TodoForm from "./TodoForm";
import { Trans } from '@lingui/react';

export default function TodoList() {
  
  const { selectors } = useTodoContext();

  const todos = selectors.getTodos();
  const stats = selectors.getStats();

  return (
    <main className="todo-app">
      <h1>
        <Trans id="todo.app.title">Ma Todo List</Trans>
      </h1>
      <div className="stats">
        <p>
            {stats.completed}/{stats.total} 
            {" "}
            <Trans id="todo.list.stats.completed">
              tâches terminées
            </Trans>
            , {stats.active} {" "}
            <Trans id="todo.list.stats.remaining">
                restantes
            </Trans>
        </p>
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
        <p>
          <Trans id="todo.list.noTasks"> Aucune tâche affichée.</Trans>
        </p>
      )}
    </main>
  );
}
