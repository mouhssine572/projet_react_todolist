import { createContext, useContext } from "react";

// Le contexte est séparé du Provider (TodoProvider.jsx) pour que le Fast Refresh
// de Vite fonctionne : un fichier .jsx ne doit exporter que des composants.
export const TodoContext = createContext(null);

export const useTodoContext = () => {
  const context = useContext(TodoContext);
  if (!context) {
    throw new Error("useTodoContext doit être utilisé dans un <TodoProvider>");
  }
  return context;
};
