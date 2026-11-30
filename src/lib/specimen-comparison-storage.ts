async function database(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('atelier-specimen-comparison', 1);
        let blocked = false;
        request.onupgradeneeded = () => request.result.createObjectStore('comparison');
        request.onblocked = () => {
            blocked = true;
            reject(new Error('Comparison storage blocked'));
        };
        request.onsuccess = () => {
            if (blocked) request.result.close();
            else resolve(request.result);
        };
        request.onerror = () => reject(request.error);
    });
}

async function transaction(mode: IDBTransactionMode, value?: unknown): Promise<unknown> {
    const db = await database();
    try {
        return await new Promise((resolve, reject) => {
            const tx = db.transaction('comparison', mode);
            const store = tx.objectStore('comparison');
            const request =
                mode === 'readonly'
                    ? store.get('current')
                    : value === null
                      ? store.delete('current')
                      : store.put(value, 'current');
            // Only a committed transaction is a successful save, including font bytes.
            tx.oncomplete = () => resolve(request.result);
            tx.onabort = () => reject(tx.error ?? new Error('Comparison transaction aborted'));
            tx.onerror = () => reject(tx.error);
        });
    } finally {
        db.close();
    }
}

export const readSpecimenComparison = () => transaction('readonly');
export const writeSpecimenComparison = (value: unknown) => transaction('readwrite', value);
