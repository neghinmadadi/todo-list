import { MAX_TITLE_LENGTH } from '../utils/todoValidation.js';

function FilterInput({filterTerm, onFilterChange}) {

    return (
        <div>
            <label htmlFor="filterInput">Search todos</label>
            <input 
                type="text"
                id="filterInput"
                value={filterTerm}
                onChange={(e) => onFilterChange(e.target.value)}
                placeholder="Search by title..."
                maxLength={MAX_TITLE_LENGTH}
            />
        </div>
    )
}

export default FilterInput;

