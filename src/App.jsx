import { useEffect } from "react";
import { Routes, Route, Navigate } from "react-router";
import { useLingui } from "@lingui/react";
import { TodoProvider } from "./contexts/TodoProvider";
import TodoList from "./components/TodoList/TodoList";
import Home from "./components/Home/Home";
import Footer from "./components/Layout/Footer";
import LangSelector from "./components/Layout/LangSelector";
import Navbar from "./components/Layout/Navbar";
import PageNotFinished from "./components/ErrorPages/PageNotFinished";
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
      <Navbar />
      <LangSelector />
      <Routes>
        <Route path={PATHS.HOME.href} element={<Home />} />
        <Route path={PATHS.TODOS.href} element={<TodoList />} />
        <Route path={`${PATHS.TODOS.href}/:listId`} element={<TodoList />} />
        <Route path={PATHS.ARCHIVES.href} element={<PageNotFinished />} />
        {/* Redirection de la racine vers home */}
        <Route path="/" element={<Navigate to={PATHS.HOME.href} replace />} />
        {/* Route pour les pages non trouvées */}
        <Route path="*" element={<PageNotFound />} />
      </Routes>
      <Footer />
    </TodoProvider>
  );
}

export default App;
