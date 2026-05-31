import { useState, useEffect } from "react";

const BASE_URL = "https://dummyjson.com";
export const USER_ID = 1;

const useTodoApi = () => {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

    // Récupérer tous les todos
    const fetchTodosAPI = async (limit = 10) => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`${BASE_URL}/todos?limit=${limit}`);

      if (!response.ok) {
        throw new Error(`Erreur HTTP : ${response.status}`);
      }

      const data = await response.json();
      // Adapter les données de l'API au format local
      const adaptedTodos = data.todos.map((todo) => ({
        id: todo.id,
        text: todo.todo,
        completed: todo.completed,
        isEditing: false,
        userId: todo.userId,
      }));

      setTodos(adaptedTodos);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
    };

    // Ajouter un nouveau todo
    const addTodoAPI = async (todo) => {
    try {
      setLoading(true);
      setError(null);

        const response = await fetch('https://dummyjson.com/todos/add', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                todo: todo.text,
                completed: todo.completed,
                userId: todo.userId,
            })
        });

        if (!response.ok) {
            throw new Error(`Erreur HTTP : ${response.status}`);
        }

        const newTodo = await response.json();
        setTodos((prevTodos) => {

            const nextId = prevTodos.length > 0 ? Math.max(...prevTodos.map(t => t.id)) + 1 : 1;

            const adaptedTodo = {
                id: nextId,               // On remplace l’id factice (255) par l’id maximum des todos locales incrémenté de 1.
                text: newTodo.todo,       
                completed: newTodo.completed,
                isEditing: false,         
                userId: newTodo.userId
            };

            return [...prevTodos, adaptedTodo];
        });


      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    // Mettre à jour un todo existant
    const updateTodoAPI = async (id, updatedFields) => {

    const apiBody = {};

    if (updatedFields.text !== undefined) {
        apiBody.todo = updatedFields.text;
    }

    if (updatedFields.completed !== undefined) {
        apiBody.completed = updatedFields.completed;
    }

    try {
      setLoading(true);
      setError(null);

        const response = await fetch(`https://dummyjson.com/todos/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(apiBody)
        });
        
        if (!response.ok) {
            if(response.status === 404){
                setTodos((prevTodos) => prevTodos.map((todo) => todo.id === id ? { ...todo, ...updatedFields } : todo));
                return;
            }
            throw new Error(`Erreur HTTP : ${response.status}`);
        }

        const updatedTodo = await response.json();
            
        setTodos((prevTodos) => {
            return prevTodos.map((todo)=>{
                if(todo.id === id){
                    return{ ...todo, ...updatedFields };
                }else{
                    return todo;
                }
            });
        });


    } catch (err) {
        setError(err.message);
    } finally {
        setLoading(false);
    }
    };

    // Supprimer un todo
    const deleteTodoAPI = async (id) => {
        try {
            setLoading(true);
            setError(null);

                const response = await fetch(`https://dummyjson.com/todos/${id}`, {
                    method: 'DELETE'
                });
                
                if (!response.ok) {
                    if(response.status === 404){
                        setTodos((prevTodos) => prevTodos.filter((todo) => todo.id !== id));
                        return;
                    }
                    throw new Error(`Erreur HTTP : ${response.status}`);
                }
                    
                setTodos((prevTodos) => {
                    return prevTodos.filter((todo) => todo.id !== id);
                });
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

  return {
    todos,
    loading,
    error,
    fetchTodosAPI,
    addTodoAPI,
    updateTodoAPI,
    deleteTodoAPI
  };
};

export default useTodoApi;