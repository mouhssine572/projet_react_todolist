import { TodoProvider } from "./contexts/TodoContext";
import TodoList from "./components/TodoList/TodoList";
import "./App.css";

function App() {
  return (
    <TodoProvider>
      <TodoList />
    </TodoProvider>
  );
}

export default App;