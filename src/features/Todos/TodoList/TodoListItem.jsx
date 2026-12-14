
import TextInputWithLabel from '../../../shared/TextInputWithLabel.jsx';
import {isValidTodoTitle, MAX_TITLE_LENGTH} from '../../../utils/todoValidation.js';
import { useEditableTitle } from '../../../hooks/useEditableTitle.js';
import styles from "./TodoListItem.module.css";

function TodoListItem({todo, onCompleteTodo, onUpdateTodo}) {

    const {
        isEditing,
        workingTitle,
        startEditing,
        cancelEdit,
        updateTitle,
        finishEdit
    } = useEditableTitle(todo.title);


    function handleUpdate(event) {
        if(!isEditing) return;

        event.preventDefault();

        if(!isValidTodoTitle(workingTitle)) return;

        const finalTitle = finishEdit();
        onUpdateTodo({ ...todo, title: finalTitle.trim() });
    }

    
    return (
        <li className={styles.item}>
            <form 
                className={isEditing ? `${styles.form} ${styles.editing}` : styles.form} 
                onSubmit={handleUpdate}
            >
                {isEditing ? (
                    <>
                        <TextInputWithLabel 
                            value={workingTitle} 
                            onChange={(event) => updateTitle(event.target.value)}
                            elementId={`edit${todo.id}`}
                            labelText="Edit todo"
                            maxLength={MAX_TITLE_LENGTH}
                        />
                        <button type="button" onClick={cancelEdit}>Cancel</button>
                        <button 
                            type="button" 
                            onClick={handleUpdate} 
                            disabled={!isValidTodoTitle(workingTitle)}
                        >
                            Update
                        </button>
                    </>
                ) : (
                    <>
                        <input 
                            type="checkbox"
                            className={styles.checkbox}
                            aria-label={`Mark ${todo.title} complete`}
                            checked={todo.isCompleted}
                            onChange={() => onCompleteTodo(todo.id)}
                        />
                        <button 
                            type="button"
                            className={todo.isCompleted ? `${styles.title} ${styles.completed}` : styles.title}
                            aria-label={`Edit ${todo.title}`}
                            onClick={startEditing}
                        >
                            {todo.title}
                        </button>
                    </>
                )}
            </form>
        </li>
    );
}

export default TodoListItem;


