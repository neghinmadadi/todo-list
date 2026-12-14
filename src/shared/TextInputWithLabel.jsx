import styles from "./TextInputWithLabel.module.css"

function TextInputWithLabel({elementId, labelText, maxLength, onChange, ref, value}) {

    return (
        <div className={styles.field}>
            <label htmlFor={elementId}>{labelText}</label>
            <input
                type="text"
                id={elementId}
                ref={ref}
                value={value}
                onChange={onChange}
                maxLength={maxLength}
            />
        </div>
    )
}

export default TextInputWithLabel

