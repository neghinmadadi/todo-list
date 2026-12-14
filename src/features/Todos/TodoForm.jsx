import { useRef, useState } from 'react';
import TextInputWithLabel from '../../shared/TextInputWithLabel.jsx';
import {isValidTodoTitle, MAX_TITLE_LENGTH} from '../../utils/todoValidation.js';
import styles from "./TodoForm.module.css";

function TodoForm({onAddTodo}) {

    const inputRef = useRef();
    const [workingTodoTitle, setWorkingTodoTitle] = useState('');

    const handleAddTodo = (event) => {
        event.preventDefault();

        onAddTodo(workingTodoTitle.trim());
        // reset the input field
        setWorkingTodoTitle('');
        inputRef.current.focus();
    };
    
    return (
        <form className={styles.form} onSubmit={handleAddTodo}>
            <TextInputWithLabel
                ref={inputRef}
                value={workingTodoTitle}
                onChange={(event) => setWorkingTodoTitle(event.target.value)}
                elementId="todoTitle"
                labelText="Todo"
                maxLength={MAX_TITLE_LENGTH}
            />
            
            <button type="submit" disabled={!isValidTodoTitle(workingTodoTitle)}>
                Add Todo
            </button>
        </form>
    );
}

export default TodoForm;
