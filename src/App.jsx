import { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router";
import { useLingui } from "@lingui/react";
import { TodoProvider } from "./contexts/TodoProvider";
import NewTodoDialog from "./components/TodoList/NewTodoDialog";
import TodoDialog from "./components/TodoList/TodoDialog";
import TodoList from "./components/TodoList/TodoList";
import Home from "./components/Home/Home";
import ListsPage from "./components/Lists/ListsPage";
import ListDetail from "./components/Lists/ListDetail";
import ArchivePage from "./components/Archives/ArchivePage";
import PlanningPage from "./components/Planning/PlanningPage";
import Footer from "./components/Layout/Footer";
import LangSelector from "./components/Layout/LangSelector";
import ThemeToggle from "./components/Layout/ThemeToggle";
import Messages from "./components/Layout/Messages";
import Navbar from "./components/Layout/Navbar";
import PageNotFound from "./components/ErrorPages/PageNotFound";
import { PATHS } from "./paths";
import "./App.css";

function App() {
  const { i18n } = useLingui();

  // Met à jour le titre de l'onglet à chaque changement de langue
  useEffect(() => {
    document.title = i18n._("app.title");
  }, [i18n, i18n.locale]);

  return (
    <TodoProvider>
      <header className="app-header">
        <Navbar />
        <div className="page-options">
          <LangSelector />
          <ThemeToggle />
        </div>
      </header>
      <Routes>
        <Route path={PATHS.HOME.href} element={<Home />} />
        <Route path={PATHS.TODOS.href} element={<TodoList />} />
        <Route path={PATHS.PLANNING.href} element={<PlanningPage />} />
        <Route path={PATHS.LISTS.href} element={<ListsPage />} />
        <Route path={`${PATHS.LISTS.href}/:listId`} element={<ListDetail />} />
        <Route path={PATHS.ARCHIVES.href} element={<ArchivePage />} />
        {/* Redirection de la racine vers home */}
        <Route path="/" element={<Navigate to={PATHS.HOME.href} replace />} />
        {/* Route pour les pages non trouvées */}
        <Route path="*" element={<PageNotFound />} />
      </Routes>
      <Footer />
      <Messages />
      <TodoDialog />
      <NewTodoDialog />
    </TodoProvider>
  );
}

export default App;
