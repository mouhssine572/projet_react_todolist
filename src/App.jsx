import React, { useEffect } from "react";
import { TodoProvider } from "./contexts/TodoContext";
import TodoList from "./components/TodoList/TodoList";
import Header from "./components/Layout/Header";
import Footer from "./components/Layout/Footer";
import "./App.css";
import { Routes, Route, Navigate } from "react-router";
import { PATHS } from "./paths";
import PageNotFinished from "./components/ErrorPages/PageNotFinished";
import PageNotFound from "./components/ErrorPages/PageNotFound";
import { i18n } from "./i18n";
import LangSelector from "./components/Layout/LangSelector";  
import Navbar from "./components/Layout/Navbar";

function App() {
  useEffect(() => {
    document.title = i18n._("app.title");
  }, []);

  return (
    <TodoProvider>
      <Navbar />
      <LangSelector />
      <Routes>
        <Route path={PATHS.HOME.href} element={<TodoList />} />
        <Route path={PATHS.TODOS.href} element={<PageNotFinished />} />
        {/* Redirection de la racine vers home */}
        <Route path="/" element={<Navigate to={PATHS.HOME.href} replace />} />
        {/*Route pour les pages non trouvées*/}
        <Route path="*" element={<PageNotFound />} />
      </Routes>
      <Footer />
    </TodoProvider>
  );
}

export default App;