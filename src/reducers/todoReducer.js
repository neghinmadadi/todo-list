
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
    RESET_FILTERS: 'RESET_FILTERS',
};

export const initialTodoState = {
    todoList: [],
    error: '',
    filterError: '',
    isTodoListLoading: false,
    sortBy: 'createdAt',
    sortDirection: 'decs',
    filterTerm: '',
    dataVersion: 0
};

export function todoReducer(state, action) {
    console.log('Dispatched: ', action);
    console.log('Previous State: ', state);
    switch(action.type) {
        case TODO_ACTIONS.FETCH_START: {
            const nextState = {
                ...state,
                isTodoListLoading: true,
                error: '',
                filterError: '',
            };
            // console.log('Next State: ', nextState);
            return nextState;
        };
        case TODO_ACTIONS.FETCH_SUCCESS: {
            const nextState = {
                ...state,
                isTodoListLoading: false,
                todoList: action.playload,
                filterError: '',
            }
            // console.log('Next State: ', nextState);
            return nextState;
        };
        case TODO_ACTIONS.FETCH_ERROR: {
            const nextState = {
                ...state,
                isTodoListLoading: false,
                error: action.playload.errorMessage,
                filterError: action.playload.filterErrorMessage,
            }
            console.log('Next State: ', nextState);
            return nextState;
        };
        default:
            throw new Error(`Unknown action type: ${action.type}`);
    }
}

