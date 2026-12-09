/** واجهة موحدة للتخزين والاستعادة */
export { loadState, saveState, clearState, isMuted, setMuted, addAttempt, loadAttempts, saveAttempts } from "./storage";
export { summaryToAttempt as buildPersistedSummary } from "./report";
