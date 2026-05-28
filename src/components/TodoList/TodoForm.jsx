import { useTodoContext } from "../../contexts/TodoContext";

import { useState } from "react";

export default function TodoForm() {

    const { actions } = useTodoContext();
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
                value={taskText}
                onChange={(event) => setTaskText(event.target.value)}
            />
            <button type="submit">Ajouter</button>
            <br />
            <button type="button" onClick={() => actions.setFilter("all")}>Tous</button>
            <button type="button" onClick={() => actions.setFilter("active")}>Actifs</button>
            <button type="button" onClick={() => actions.setFilter("completed")}>Terminés</button>
        </form>
    );
}