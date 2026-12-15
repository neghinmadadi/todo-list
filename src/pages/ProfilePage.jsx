import { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import styles from "./ProfilePage.module.css";

function ProfilePage() {
    const [totalTodos, setTotalTodos] = useState(0);
    const [completedTodos, setCompletedTodos] = useState(0);
    const [activeTodos, setActiveTodos] = useState(0);

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    const {token, name} = useAuth();

    // fetch all tasks to compute the stats
    // rerun if the user logs in again
    useEffect(() => {
        async function fetchTodoStats() {
            if (!token) return;

            try {
                setIsLoading(true);
                setError('');

                const params = new URLSearchParams({limit: 99});
                const options = {
                    headers: {
                        "X-CSRF-TOKEN": token,
                    },
                    credentials: "include",
                };
                const response = await fetch(`/api/tasks?${params}`, options);
                if (response.status === 401) {
                    throw new Error('Unauthorized');
                }
                // the API answers 404 (not 200 with an empty list) when the user has 0 tasks,
                // so treat it as an empty result instead of an error
                if (response.status === 404) {
                    setTotalTodos(0);
                    setActiveTodos(0);
                    setCompletedTodos(0);
                    return;
                }

                if (!response.ok) {
                    throw new Error('Failed to fetch todos');
                }
                
                const data = await response.json();
                setTotalTodos(data.tasks.length);
                setCompletedTodos(data.tasks.filter(todo => todo.isCompleted).length);
                setActiveTodos(data.tasks.filter(todo => !todo.isCompleted).length);

            } catch(error) {
                console.error(error);
                setError("Couldn't load your statistics. Please try again later.");
            } finally {
                setIsLoading(false);
            }
        }

        fetchTodoStats();
    }, [token]);

    let pageContent;
    if (isLoading) {
        pageContent = <p>Loading stats...</p>;
    } else if (error) {
        pageContent = <p className={styles.error} role="alert">{error}</p>;
    } else if (totalTodos > 0) {
        pageContent = (
            <div>
                <section>
                    <h3>Todos Statistics</h3>
                    <p>Total Todos Count: {totalTodos}</p>
                    <p>{completedTodos ? `Completed Todos Count: ${completedTodos}` : "No completed tasks yet"}</p>
                    <p>{activeTodos ? `Active Todos Count: ${activeTodos}` : "Zero active tasks. Every single task is checked off!"}</p>
                </section>

                <section>
                    <h3>Completion Percentage</h3>
                    <p>{Math.round((completedTodos / totalTodos) * 100)}%</p>
                </section>
            </div>
        )
    } else {
        pageContent = (
            <section>
                <p>No todos yet. Add your tasks to start tracking your stats!</p>
            </section>
        )
    }


    return (
        <div>
            <h2>{`Welcome back ${name}`}</h2>
            {pageContent}
        </div>
    )

}

export default ProfilePage;

