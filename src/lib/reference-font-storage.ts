export type ReferenceFontFile = {
    key: string;
    faceId: string;
    slot: string;
    name: string;
    buffer: ArrayBuffer;
};

// Reference fonts are library assets, separate from students' project exports.
async function database(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('atelier-reference-fonts', 1);
        request.onupgradeneeded = () =>
            request.result.createObjectStore('fonts', { keyPath: 'key' });
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

async function transaction<T>(
    mode: IDBTransactionMode,
    action: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
    const db = await database();
    try {
        return await new Promise<T>((resolve, reject) => {
            const tx = db.transaction('fonts', mode);
            const request = action(tx.objectStore('fonts'));
            // A successful request does not prove that the transaction committed.
            tx.oncomplete = () => resolve(request.result);
            tx.onabort = () => reject(tx.error ?? new Error('Storage transaction aborted'));
            tx.onerror = () => reject(tx.error);
        });
    } finally {
        db.close();
    }
}

export const readReferenceFiles = () =>
    transaction('readonly', store => store.getAll()) as Promise<ReferenceFontFile[]>;
export const writeReferenceFile = (file: ReferenceFontFile) =>
    transaction('readwrite', store => store.put(file));
export const deleteReferenceFile = (key: string) =>
    transaction('readwrite', store => store.delete(key));
