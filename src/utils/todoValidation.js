// Longest todo title allowed; used by the input's maxLength and by validation
export const MAX_TITLE_LENGTH = 100;

export function isValidTodoTitle(title) {
    const trimmed = title.trim();
    return trimmed !== "" && trimmed.length <= MAX_TITLE_LENGTH;
}
