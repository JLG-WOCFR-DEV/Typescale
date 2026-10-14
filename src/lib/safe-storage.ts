/** Safari throws on the property access itself when site storage is blocked. */
export function safeLocalStorage(): Storage | null {
    try {
        return window.localStorage;
    } catch {
        return null;
    }
}
