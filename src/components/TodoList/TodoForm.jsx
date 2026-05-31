import { useTodoContext } from "../../contexts/TodoContext";

import { useState } from "react";

export default function TodoForm() {

    const { state, actions } = useTodoContext();
    const [taskText, setTaskText] = useState("");

    const handleSubmit = (event) => {
        event.preventDefault();
        const trimmedText = taskText.trim();
        if (!trimmedText) return;
        actions.addTodo(trimmedText);
        setTaskText("");
    };


    return (
        <form className="todo-form" onSubmit={handleSubmit}>
            <input
                type="text"
                placeholder="Entrez votre prochaine tâche ..."
                value={taskText}
                onChange={(event) => setTaskText(event.target.value)}
            />

            <button type="submit">Ajouter</button>

            <div className="filter-buttons">
                <button className={state.filter == "all" ? "filter-btn-active" : "filter-btn"} type="button" onClick={() => actions.setFilter("all")}>Tous</button>
                <button className={state.filter == "active" ? "filter-btn-active":"filter-btn"} type="button" onClick={() => actions.setFilter("active")}>Actifs</button>
                <button className={state.filter == "completed" ? "filter-btn-active":"filter-btn"} type="button" onClick={() => actions.setFilter("completed")}>Terminés</button>
            </div>

            <div className="form-status">
                {state.isLoading && <p>Chargement...</p>}
                {state.error && <p className="error">Erreur : {state.error}</p>}
            </div>
        </form>
    );
}