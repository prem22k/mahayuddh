/** Opens "Choose a question" from anywhere; the solve bar owns the dialog. */
export const OPEN_PICKER = "open-question-picker";
export const openQuestionPicker = () => window.dispatchEvent(new Event(OPEN_PICKER));
