import { useEffect, useReducer } from 'react';
import TodoList from './TodoList/TodoList.jsx';
import TodoForm from './TodoForm.jsx';
import SortBy from '../../shared/SortBy.jsx';
import useDebounce from '../../utils/useDebounce.js';
import FilterInput from '../../shared/FilterInput.jsx';

import { TODO_ACTIONS, initialTodoState, todoReducer } from '../../reducers/todoReducer.js';
import { useAuth } from '../../contexts/AuthContext.jsx';

function TodosPage() {

    const [state, dispatch] = useReducer(todoReducer, initialTodoState);
    const {
        todoList,
        error,
        filterError,
        isTodoListLoading,
        sortBy,
        sortDirection,
        filterTerm,
        dataVersion,
    } = state;

    const debouncedFilterTerm = useDebounce(filterTerm, 300);

    const {token} = useAuth();

    useEffect(() => {
        async function fetchTodos() {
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
                    
                } else if (response.status === 401) {
                    throw new Error('Unauthorized Access');
                } else {
                    throw new Error(`Failed to fetch todos: ${response.status}`);
                }
            } catch(error) {
                const isFilterError = (debouncedFilterTerm !== '' || sortBy !== initialTodoState.sortBy || sortDirection !== initialTodoState.sortDirection);
                dispatch({
                    type: TODO_ACTIONS.FETCH_ERROR,
                    payload: {
                        message: (isFilterError ? `Error filtering/sorting todos: ${error.message}` : `Error fetching todos: ${error.message}`),
                        isFilterError,
                    }
                });
            }
        }

        if (token) {
            fetchTodos();
        }
    }, [token, sortBy, sortDirection, debouncedFilterTerm]);

    // create a function to reset all the filters
    const handleResetFilters = () => {
        dispatch({type: TODO_ACTIONS.RESET_FILTERS,});
    };

    // create a handler for new filter term
    const handleFilterChange = (newTerm) => {
        dispatch({
            type: TODO_ACTIONS.SET_FILTER,
            payload: {newTerm}
        });
    };

    async function addTodo(todoTitle) {
        const tempTodo = {
            id: Date.now(),
            title: todoTitle,
            isCompleted: false
        }
        // update todoList (optimistically)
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
                const verifiedTodo = await response.json();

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
        // store the original todo for potential rollback
        const previousTodo = todoList.find(todo => todo.id === id);
        // optimistically update the todo as completed in the list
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
        }
    }

    async function updateTodo(editedTodo) {
        // store the original todo for potential rollback
        const originalTodo = todoList.find(todo => todo.id === editedTodo.id);
        // Optimistically update todoList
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
            }
        } catch(error) {
            dispatch({
                type: TODO_ACTIONS.UPDATE_TODO_ERROR,
                payload: {
                    originalTodo,
                    message: `Error: ${error.name} | ${error.message}`,
                }
            });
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
                        onClick={() => dispatch({type: TODO_ACTIONS.CLEAR_ERROR})}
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
                        onClick={() => dispatch({type: TODO_ACTIONS.CLEAR_FILTER_ERROR})}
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
            <SortBy 
                sortBy={sortBy} 
                sortDirection={sortDirection} 
                onSortByChange={(newSortBy) => dispatch({
                    type: TODO_ACTIONS.SET_SORT,
                    payload: {sortBy: newSortBy, sortDirection}
                })} 
                onSortDirectionChange={(newSortDirection) => dispatch({
                    type: TODO_ACTIONS.SET_SORT,
                    payload: {sortBy, sortDirection: newSortDirection}
                })}
            />
            <FilterInput filterTerm={filterTerm} onFilterChange={handleFilterChange}/>
            <TodoForm onAddTodo={addTodo} />
            <TodoList todoList={todoList} onCompleteTodo={completeTodo} onUpdateTodo={updateTodo} dataVersion={dataVersion} />
        </div>
    )
}

export default TodosPage;
