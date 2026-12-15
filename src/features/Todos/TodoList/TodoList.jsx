
import { useMemo } from 'react';
import TodoListItem from './TodoListItem.jsx';
import styles from "./TodoList.module.css";

function TodoList({todoList, onCompleteTodo, onUpdateTodo, dataVersion, statusFilter, searchTerm}) {
    
    // recompute only when todos, the status filter or dataVersion change
    const filteredTodoList = useMemo(() => {
        const filterTodos = () => {
            if (statusFilter === 'active') {
                return todoList.filter(todo => !todo.isCompleted);
            } else if (statusFilter === 'completed') {
                return todoList.filter(todo => todo.isCompleted);
            } else {
                return todoList;
            }
        }

        return {
            version: dataVersion,
            todos: filterTodos(),
        }
    }, [dataVersion, todoList, statusFilter]);

    const getEmptyMessage = () => {
        if (searchTerm) {
            return (`No todos match "${searchTerm}".`)
        }
        switch (statusFilter) {
        case 'completed':
            return 'No completed todos yet. Complete some tasks to see them here.';
        case 'active':
            return 'No active todos. Add a todo above to get started.';
        case 'all':
        default:
            return 'Add todo above to get started.';
        }
    };
    
    return ( filteredTodoList.todos.length === 0
        ? <p className={styles.empty}>{getEmptyMessage()}</p> 
        : (<ul className={styles.list}>
            {filteredTodoList.todos.map(todo => (
                <TodoListItem
                    key={todo.id}
                    todo={todo}
                    onCompleteTodo={onCompleteTodo}
                    onUpdateTodo={onUpdateTodo}
                />
            ))}
            </ul>)
    );
}

export default TodoList;


