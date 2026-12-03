import { useCallback, useEffect, useReducer, useState } from 'react';
import TodoList from './TodoList/TodoList.jsx';
import TodoForm from './TodoForm.jsx';
import SortBy from '../../shared/SortBy.jsx';
import useDebounce from '../../utils/useDebounce.js';
import FilterInput from '../../shared/FilterInput.jsx';

import { TODO_ACTIONS, initialTodoState, todoReducer } from '../../reducers/todoReducer.js';

function TodosPage({token}) {

    const [todoList, setTodoList] = useState([]);
    const [error, setError] = useState('');
    const [isTodoListLoading, setIsTodoListLoading] = useState(false);

    const [sortBy, setSortBy] = useState('createdAt');
    const [sortDirection, setSortDirection] = useState('desc');

    const [filterTerm, setFilterTerm] = useState('');
    const debouncedFilterTerm = useDebounce(filterTerm, 300);

    const [dataVersion, setDataVersion] = useState(0);

    const [filterError, setFilterError] = useState('');

    const [state, dispatch] = useReducer(todoReducer, initialTodoState);
    // const {
    //     todoList,
    //     error,
    //     filterError,
    //     isTodoListLoading,
    //     sortBy,
    //     sortDirection,
    //     filterTerm,
    //     dataVersion,
    // } = state;

    useEffect(() => {
        async function fetchTodos() {
            setIsTodoListLoading(true);
            setError('');
            dispatch({type: TODO_ACTIONS.FETCH_START});

            try {
                const paramsObject = {
                    sortBy,
                    sortDirection,
                    limit: 100,
                };
                if (debouncedFilterTerm) {
                    paramsObject.find = debouncedFilterTerm;
                }
                const params = new URLSearchParams(paramsObject);
                const options = {
                    headers: {
                        'X-CSRF-TOKEN': token,
                    },
                    credentials: 'include',
                };
                const response = await fetch(`/api/tasks?${params}`, options);
                if (response.ok) {
                    const data = await response.json();
                    const fetchedTodos = data.tasks.map(({id, title, isCompleted}) => ({id, title, isCompleted}));
                    dispatch({
                        type: TODO_ACTIONS.FETCH_SUCCESS,
                        payload: {todos: fetchedTodos},
                    });
                    setTodoList(fetchedTodos);
                    setFilterError('');
                } else if (response.status === 401) {
                    throw new Error('Unauthorized Access');
                } else {
                    throw new Error(`Failed to fetch todos: ${response.status}`);
                }
            } catch(error) {
                const isFilterError = (debouncedFilterTerm !== '' || sortBy !== 'createdAt' || sortDirection !== 'desc');
                dispatch({
                    type: TODO_ACTIONS.FETCH_ERROR,
                    payload: {
                        message: (isFilterError ? `Error filtering/sorting todos: ${error.message}` : `Error fetching todos: ${error.message}`),
                        isFilterError,
                    }
                });
                if (debouncedFilterTerm || sortBy !== 'createdAt' || sortDirection !== 'desc') {
                    setFilterError(`Error filtering/sorting todos: ${error.message}`);
                } else {
                    setError(`Error fetching todos: ${error.message}`);
                }
            } finally {
                setIsTodoListLoading(false);
            }
        }

        if (token) {
            fetchTodos();
        }
    }, [token, sortBy, sortDirection, debouncedFilterTerm]);

    // create a function to reset all the filters
    const handleResetFilters = () => {
        dispatch({type: TODO_ACTIONS.RESET_FILTERS,});
        setFilterTerm('');
        setSortBy('createdAt');
        setSortDirection('desc');
        setFilterError('');
    };

    // create a function to invalidate cache
    const invalidateCache = useCallback(() => {
        setDataVersion(previous => previous + 1);
    }, []);

    // create a handler for new filter term
    const handleFilterChange = (newTerm) => {
        setFilterTerm(newTerm);
    };

    async function addTodo(todoTitle) {
        setError('');
        const tempTodo = {
            id: Date.now(),
            title: todoTitle,
            isCompleted: false
        }
        // update todoList
        setTodoList(previous => [tempTodo, ...previous]);
        // keep new todo id for possible rollback
        dispatch({
            type: TODO_ACTIONS.ADD_TODO_START,
            payload: {tempId: tempTodo.id, todoTitle}
        });

        try {
            const response = await fetch('/api/tasks', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': token,
                },
                credentials: 'include',
                body: JSON.stringify({title: tempTodo.title, isCompleted: tempTodo.isCompleted})
            });
            if (response.ok) {
                // create the verified todo
                // const {id, title, isCompleted} = await response.json();
                const verifiedTodo = await response.json();
    
                setTodoList(previous => (previous.map(todo => todo.id === tempTodo.id ? verifiedTodo : todo)));
                invalidateCache();

                dispatch({
                    type: TODO_ACTIONS.ADD_TODO_SUCCESS,
                    payload: {
                        tempId: tempTodo.id,
                        verifiedTodo,
                    }
                });
            } else {
                throw new Error(`Failed to add the new todo: ${response.status}`);
            }
        } catch(error) {
            setTodoList(previous => (previous.filter(todo => todo.id !== tempTodo.id)));
            setError(`Error: ${error.name} | ${error.message}`);

            dispatch({
                type: TODO_ACTIONS.ADD_TODO_ERROR,
                payload: {
                    message: `Error: ${error.name} | ${error.message}`,
                    tempId: tempTodo.id,
                },
            });
        }
    }

   async function completeTodo(id) {
        setError('');
        // store the original todo for potential rollback
        const previousTodo = todoList.find(todo => todo.id === id);
        // optimistically update the todo as completed in the list
        setTodoList(previous => previous.map(todo => todo.id === id ? {...todo, isCompleted: true} : todo));

        dispatch({
            type: TODO_ACTIONS.COMPLETE_TODO_START,
            payload: {id}
        });

        try {
            const response = await fetch(`/api/tasks/${id}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': token,
                },
                credentials: 'include',
                body: JSON.stringify({isCompleted: true})
            });
            if (!response.ok) {
                throw new Error(`Failed to update the task as completed: ${response.status}`);
            } else {
                dispatch({
                    type: TODO_ACTIONS.COMPLETE_TODO_SUCCESS,
                });
                invalidateCache();
            }
        } catch(error) {
            dispatch({
                type: TODO_ACTIONS.COMPLETE_TODO_ERROR,
                payload: {
                    id,
                    previousTodo,
                    message: `Error: ${error.name} | ${error.message}`,
                }
            });
            setTodoList(previous => (previous.map(todo => todo.id === id ? previousTodo : todo)));
            setError(`Error: ${error.name} | ${error.message}`);
        }
    }

    async function updateTodo(editedTodo) {
        setError('');
        // store the original todo for potential rollback
        const originalTodo = todoList.find(todo => todo.id === editedTodo.id);
        // Optimistically update todoList
        setTodoList(previous => previous.map(todo => todo.id === editedTodo.id ? editedTodo : todo));

        dispatch({
            type: TODO_ACTIONS.UPDATE_TODO_START,
            payload: {editedTodo}
        });

        try {
            const response = await fetch(`/api/tasks/${editedTodo.id}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': token,
                },
                credentials: 'include',
                body: JSON.stringify({title: editedTodo.title, isCompleted: editedTodo.isCompleted})
            });
            if (!response.ok) {
                throw new Error(`Failed to edit the task: ${response.status}`);
            } else {
                dispatch({
                    type: TODO_ACTIONS.UPDATE_TODO_SUCCESS,
                });
                invalidateCache();
            }
        } catch(error) {
            dispatch({
                type: TODO_ACTIONS.UPDATE_TODO_ERROR,
                payload: {
                    originalTodo,
                    message: `Error: ${error.name} | ${error.message}`,
                }
            });

            setTodoList(previous => (previous.map(todo => todo.id === editedTodo.id ? originalTodo : todo)));
            setError(`Error: ${error.name} | ${error.message}`);
        }  
    }

    return (
        <div>
            {/* add error display section */}
            {(error) && 
                <div>
                    <p role="alert">{error}</p>
                    <button
                        type="button"
                        onClick={() => setError('')}
                    >
                        Clear Error
                    </button>
                </div>
            }
            {/* filter error section */}
            {(filterError) && 
                <div>
                    <p role="alert">{filterError}</p>
                    <button
                        type="button"
                        onClick={() => setFilterError('')}
                    >
                        Clear Filter Error
                    </button>
                    <button
                        type="button"
                        onClick={handleResetFilters}
                    >
                        Reset Filters
                    </button>
                </div>
            }
            {/* add loading indicator */}
            {isTodoListLoading && <p>Loading todos...</p>}
            <SortBy sortBy={sortBy} sortDirection={sortDirection} onSortByChange={setSortBy} onSortDirectionChange={setSortDirection}/>
            <FilterInput filterTerm={filterTerm} onFilterChange={handleFilterChange}/>
            <TodoForm onAddTodo={addTodo} />
            <TodoList todoList={todoList} onCompleteTodo={completeTodo} onUpdateTodo={updateTodo} dataVersion={dataVersion} />
        </div>
    )
}

export default TodosPage;
