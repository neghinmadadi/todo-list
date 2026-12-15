import { useEffect, useReducer, useState } from "react";
import { useSearchParams } from "react-router";
import StatusFilter from "../shared/StatusFilter.jsx";
import TodoList from "../features/Todos/TodoList/TodoList.jsx";
import TodoForm from "../features/Todos/TodoForm.jsx";
import SortBy from "../shared/SortBy.jsx";
import useDebounce from "../utils/useDebounce.js";
import FilterInput from "../shared/FilterInput.jsx";
import {
  TODO_ACTIONS,
  initialTodoState,
  todoReducer,
} from "../reducers/todoReducer.js";
import { useAuth } from "../contexts/AuthContext.jsx";
import styles from "./TodosPage.module.css";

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
  const { token } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const statusFilter = searchParams.get("status") || "all";
  const pageParam = parseInt(searchParams.get("page") ?? "0", 10);
  const limitParam = parseInt(searchParams.get("limit") ?? "99", 10);
  const page = Number.isFinite(pageParam) && pageParam >= 0 ? pageParam : 0;
  const limit = Number.isFinite(limitParam) && limitParam > 0 ? limitParam : 99;

  const [hasNext, setHasNext] = useState(false);

  useEffect(() => {
    async function fetchTodos() {
      dispatch({ type: TODO_ACTIONS.FETCH_START });

      try {
        const paramsObject = {
          sortBy,
          sortDirection,
          page: String(page + 1),
          limit: String(limit),
        };
        if (debouncedFilterTerm) {
          paramsObject.find = debouncedFilterTerm;
        }
        const params = new URLSearchParams(paramsObject);
        const options = {
          headers: {
            "X-CSRF-TOKEN": token,
          },
          credentials: "include",
        };
        const response = await fetch(
          `/api/tasks?${params.toString()}`,
          options,
        );
        if (response.ok) {
          const data = await response.json();
          const fetchedTodos = data.tasks.map(({ id, title, isCompleted }) => ({
            id,
            title,
            isCompleted,
          }));
          dispatch({
            type: TODO_ACTIONS.FETCH_SUCCESS,
            payload: { todos: fetchedTodos },
          });
          setHasNext(data.pagination.hasNext);
        } else if (response.status === 404) {
          // the API answers 404 (not 200 with an empty list) when no todos match,
          // so treat it as an empty result instead of an error
          dispatch({
            type: TODO_ACTIONS.FETCH_SUCCESS,
            payload: { todos: [] },
          });
          setHasNext(false);
        } else if (response.status === 401) {
          throw new Error("Unauthorized Access");
        } else {
          throw new Error(`Failed to fetch todos: ${response.status}`);
        }
      } catch (error) {
        console.error(error);
        // set a specific message and reset options when error is connected to sort or search
        const isFilterError =
          debouncedFilterTerm !== "" ||
          sortBy !== initialTodoState.sortBy ||
          sortDirection !== initialTodoState.sortDirection;
        dispatch({
          type: TODO_ACTIONS.FETCH_ERROR,
          payload: {
            message: isFilterError
              ? "Couldn't load todos with your current search or sort. Try again, or reset the filters."
              : "Couldn't load your todos. Check your connection and try again.",
            isFilterError,
          },
        });
      }
    }

    if (token) {
      fetchTodos();
    }
  }, [token, sortBy, sortDirection, debouncedFilterTerm, limit, page]);

  const handlePageChange = (nextPage) => {
    const safePage = Math.max(0, nextPage);
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("page", String(safePage));
    nextParams.set("limit", String(limit));
    setSearchParams(nextParams);
  };

  // a new search or sort starts over at the first page
  const resetToFirstPage = () => {
    if (page !== 0) {
      handlePageChange(0);
    }
  };

  const handleResetFilters = () => {
    dispatch({ type: TODO_ACTIONS.RESET_FILTERS });
    resetToFirstPage();
  };

  const handleFilterChange = (newTerm) => {
    dispatch({
      type: TODO_ACTIONS.SET_FILTER,
      payload: { newTerm },
    });
    resetToFirstPage();
  };

  async function addTodo(todoTitle) {
    const tempTodo = {
      id: Date.now(),
      title: todoTitle,
      isCompleted: false,
    };
    // update todoList (optimistically)
    dispatch({
      type: TODO_ACTIONS.ADD_TODO_START,
      payload: { tempId: tempTodo.id, todoTitle },
    });

    try {
      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-TOKEN": token,
        },
        credentials: "include",
        body: JSON.stringify({
          title: tempTodo.title,
          isCompleted: tempTodo.isCompleted,
        }),
      });
      if (response.ok) {
        // replace the temp id with the server's copy (the real id)
        const verifiedTodo = await response.json();

        dispatch({
          type: TODO_ACTIONS.ADD_TODO_SUCCESS,
          payload: {
            tempId: tempTodo.id,
            verifiedTodo,
          },
        });
      } else {
        throw new Error(`Failed to add the new todo: ${response.status}`);
      }
    } catch (error) {
      console.error(error);
      dispatch({
        type: TODO_ACTIONS.ADD_TODO_ERROR,
        payload: {
          message: "Couldn't add your todo. Please try again.",
          tempId: tempTodo.id,
        },
      });
    }
  }

  async function completeTodo(id) {
    // toggles completion: checking completes a todo, unchecking reopens it
    // store the original todo for potential rollback
    const previousTodo = todoList.find((todo) => todo.id === id);
    const nextIsCompleted = !previousTodo.isCompleted;
    // optimistically show the new state before the server confirms it
    dispatch({
      type: TODO_ACTIONS.COMPLETE_TODO_START,
      payload: { id, isCompleted: nextIsCompleted },
    });

    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-TOKEN": token,
        },
        credentials: "include",
        body: JSON.stringify({ isCompleted: nextIsCompleted }),
      });
      if (!response.ok) {
        throw new Error(
          `Failed to update the task's completion: ${response.status}`,
        );
      } else {
        dispatch({
          type: TODO_ACTIONS.COMPLETE_TODO_SUCCESS,
        });
      }
    } catch (error) {
      console.error(error);
      dispatch({
        type: TODO_ACTIONS.COMPLETE_TODO_ERROR,
        payload: {
          id,
          previousTodo,
          message: "Couldn't update the todo. Please try again.",
        },
      });
    }
  }

  async function updateTodo(editedTodo) {
    // store the original todo for potential rollback
    const originalTodo = todoList.find((todo) => todo.id === editedTodo.id);
    // Optimistically update todoList
    dispatch({
      type: TODO_ACTIONS.UPDATE_TODO_START,
      payload: { editedTodo },
    });

    try {
      const response = await fetch(`/api/tasks/${editedTodo.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-TOKEN": token,
        },
        credentials: "include",
        body: JSON.stringify({
          title: editedTodo.title,
          isCompleted: editedTodo.isCompleted,
        }),
      });
      if (!response.ok) {
        throw new Error(`Failed to edit the task: ${response.status}`);
      } else {
        dispatch({
          type: TODO_ACTIONS.UPDATE_TODO_SUCCESS,
        });
      }
    } catch (error) {
      console.error(error);
      dispatch({
        type: TODO_ACTIONS.UPDATE_TODO_ERROR,
        payload: {
          originalTodo,
          message: "Couldn't save your changes. Please try again.",
        },
      });
    }
  }

  return (
    <div className={styles.page}>
      {error && (
        <div className={styles.errorBanner}>
          <p role="alert">{error}</p>
          <button
            type="button"
            onClick={() => dispatch({ type: TODO_ACTIONS.CLEAR_ERROR })}
          >
            Clear Error
          </button>
        </div>
      )}

      {filterError && (
        <div className={styles.errorBanner}>
          <p role="alert">{filterError}</p>
          <button
            type="button"
            onClick={() => dispatch({ type: TODO_ACTIONS.CLEAR_FILTER_ERROR })}
          >
            Clear Filter Error
          </button>
          <button type="button" onClick={handleResetFilters}>
            Reset Filters
          </button>
        </div>
      )}

      {isTodoListLoading && <p className={styles.loading}>Loading todos...</p>}

      <TodoForm onAddTodo={addTodo} />

      <div className={styles.controls}>
        <SortBy
          sortBy={sortBy}
          sortDirection={sortDirection}
          onSortByChange={(newSortBy) => {
            dispatch({
              type: TODO_ACTIONS.SET_SORT,
              payload: { sortBy: newSortBy, sortDirection },
            });
            resetToFirstPage();
          }}
          onSortDirectionChange={(newSortDirection) => {
            dispatch({
              type: TODO_ACTIONS.SET_SORT,
              payload: { sortBy, sortDirection: newSortDirection },
            });
            resetToFirstPage();
          }}
        />
        <StatusFilter />
        <FilterInput
          filterTerm={filterTerm}
          onFilterChange={handleFilterChange}
        />
      </div>

      <TodoList
        todoList={todoList}
        onCompleteTodo={completeTodo}
        onUpdateTodo={updateTodo}
        dataVersion={dataVersion}
        statusFilter={statusFilter}
        searchTerm={debouncedFilterTerm}
      />

      <div className={styles.pagination}>
        <button
          type="button"
          onClick={() => handlePageChange(page - 1)}
          disabled={page === 0}
        >
          Previous
        </button>
        <span>Page {page + 1}</span>
        <button
          type="button"
          onClick={() => handlePageChange(page + 1)}
          disabled={!hasNext}
        >
          Next
        </button>
      </div>
    </div>
  );
}

export default TodosPage;
