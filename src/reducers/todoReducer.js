
export const TODO_ACTIONS = {
    // fetch/async operations
    FETCH_START: 'FETCH_START',
    FETCH_SUCCESS: 'FETCH_SUCCESS',
    FETCH_ERROR: 'FETCH_ERROR',

    // add todo operations
    ADD_TODO_START: 'ADD_TODO_START',
    ADD_TODO_SUCCESS: 'ADD_TODO_SUCCESS',
    ADD_TODO_ERROR: 'ADD_TODO_ERROR',

    // complete todo operations
    COMPLETE_TODO_START: 'COMPLETE_TODO_START',
    COMPLETE_TODO_SUCCESS: 'COMPLETE_TODO_SUCCESS',
    COMPLETE_TODO_ERROR: 'COMPLETE_TODO_ERROR',

    // update todo operations
    UPDATE_TODO_START: 'UPDATE_TODO_START',
    UPDATE_TODO_SUCCESS: 'UPDATE_TODO_SUCCESS',
    UPDATE_TODO_ERROR: 'UPDATE_TODO_ERROR',

    // UI operations
    SET_SORT: 'SET_SORT',
    SET_FILTER: 'SET_FILTER',
    CLEAR_ERROR: 'CLEAR_ERROR',
    CLEAR_FILTER_ERROR: 'CLEAR_FILTER_ERROR',
    RESET_FILTERS: 'RESET_FILTERS',
};

export const initialTodoState = {
    todoList: [],
    error: '',
    filterError: '',
    isTodoListLoading: false,
    sortBy: 'createdAt',
    sortDirection: 'desc',
    filterTerm: '',
    dataVersion: 0
};

export function todoReducer(state, action) {
    console.log('Dispatched: ', action);
    console.log('Previous State: ', state);
    switch(action.type) {
        // ********************* FETCH_TODO_* cases
        case TODO_ACTIONS.FETCH_START: {
            const nextState = {
                ...state,
                isTodoListLoading: true,
                error: '',
                filterError: '',
            };
            // console.log('Next State: ', nextState);
            return nextState;
        }
        case TODO_ACTIONS.FETCH_SUCCESS: {
            const nextState = {
                ...state,
                isTodoListLoading: false,
                todoList: action.payload.todos,
                filterError: '',
            }
            // console.log('Next State: ', nextState);
            return nextState;
        }
        case TODO_ACTIONS.FETCH_ERROR: {
            const nextState = {
                ...state,
                isTodoListLoading: false,
                error: (action.payload.isFilterError ? '' : action.payload.message),
                filterError: (action.payload.isFilterError ? action.payload.message : '')
            };
            // console.log('Next State: ', nextState);
            return nextState;
        }

        // ********************* ADD_TODO_* cases
        case TODO_ACTIONS.ADD_TODO_START: {
            const newTodo = {
                id: action.payload.tempId,
                title: action.payload.todoTitle,
                isCompleted: false
            }
            const nextState = {
                ...state,
                error: '',
                todoList: [newTodo, ...state.todoList],
            }
            // console.log('Next State: ', nextState);
            return nextState;
        }
        case TODO_ACTIONS.ADD_TODO_SUCCESS: {
            const nextState = {
                ...state,
                todoList: state.todoList.map(todo => todo.id === action.payload.tempId ? action.payload.verifiedTodo : todo),
                dataVersion: state.dataVersion + 1,
            }
            // console.log('SUCCESS Next State: ', nextState);
            return nextState;
        }
        case TODO_ACTIONS.ADD_TODO_ERROR: {
            const nextState = {
                ...state,
                error: action.payload.message,
                todoList: state.todoList.filter(todo => todo.id !== action.payload.tempId),
            }
            // console.log('Next State: ', nextState);
            return nextState;
        }

        // ********************* COMPLETE_TODO_* cases
        case TODO_ACTIONS.COMPLETE_TODO_START: {
            const nextState = {
                ...state,
                error: '',
                todoList: state.todoList.map(todo => todo.id === action.payload.id ? {...todo, isCompleted: true} : todo),
            };
            // console.log('Next State: ', nextState);
            return nextState;
        }
        case TODO_ACTIONS.COMPLETE_TODO_SUCCESS: {
            const nextState = {
                ...state,
                dataVersion: state.dataVersion + 1,
            }
            // console.log('Next State: ', nextState);
            return nextState;
        }
        case TODO_ACTIONS.COMPLETE_TODO_ERROR: {
            const nextState = {
                ...state,
                todoList: state.todoList.map(todo => todo.id === action.payload.id ? action.payload.previousTodo : todo),
                error: action.payload.message
            }
            console.log('Next State: ', nextState);
            return nextState;
        }

        // ********************* UPDATE_TODO_* cases
        case TODO_ACTIONS.UPDATE_TODO_START: {
            const nextState = {
                ...state,
                error: '',
                todoList: state.todoList.map(todo => todo.id === action.payload.editedTodo.id ? action.payload.editedTodo : todo),
            };
            // console.log('Next State: ', nextState);
            return nextState;
        }
        case TODO_ACTIONS.UPDATE_TODO_SUCCESS: {
            const nextState = {
                ...state,
                dataVersion: state.dataVersion + 1
            }
            // console.log('Next State: ', nextState);
            return nextState;
        }
        case TODO_ACTIONS.UPDATE_TODO_ERROR: {
            const nextState = {
                ...state,
                todoList: state.todoList.map(todo => todo.id === action.payload.originalTodo.id ? {...todo, title: action.payload.originalTodo.title} : todo),
                error: action.payload.message
            }
            console.log('Next State: ', nextState);
            return nextState;
        }

        //********************* Event handlers cases */
        case TODO_ACTIONS.SET_FILTER: {
            return {
                ...state,
                filterTerm: action.payload.newTerm
            }
        }
        case TODO_ACTIONS.SET_SORT: {
            return {
                ...state,
                sortBy: action.payload.sortBy,
                sortDirection: action.payload.sortDirection
            }
        }

        //********************* Error Clearing cases */
        case TODO_ACTIONS.CLEAR_ERROR: {
            return {
                ...state,
                error: ''
            }
        }
        case TODO_ACTIONS.CLEAR_FILTER_ERROR: {
            return {
                ...state,
                filterError: ''
            }
        }

        //********************* Reset Filters case
        case TODO_ACTIONS.RESET_FILTERS: {
            return {
                ...state,
                sortBy: initialTodoState.sortBy,
                sortDirection: initialTodoState.sortDirection,
                filterTerm: initialTodoState.filterTerm,
                filterError: initialTodoState.filterError,
            };
        }
        default:
            throw new Error(`Unknown action type: ${action.type}`);
    }
}

