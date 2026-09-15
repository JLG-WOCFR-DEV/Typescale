import { MAX_FONT_IMPORT_BYTES } from './import-limits';

const DB_NAME = 'atelier-project-assets';
const DB_VERSION = 1;
const STORE_NAME = 'assets';
const PROOF_FONT = 'proof-font';

export type StoredProjectFont = {
    projectId: string;
    name: string;
    type: string;
    buffer: ArrayBuffer;
    storage: 'indexeddb' | 'memory';
};

type StoredAsset = Omit<StoredProjectFont, 'storage'> & {
    key: string;
};

const memoryFallback = new Map<string, StoredAsset>();

function keyFor(projectId: string): string {
    return `${projectId}:${PROOF_FONT}`;
}

function openDatabase(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        if (!globalThis.indexedDB) {
            reject(new Error('IndexedDB unavailable'));
            return;
        }
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onerror = () => reject(request.error ?? new Error('IndexedDB open failed'));
        request.onupgradeneeded = () => {
            const database = request.result;
            if (!database.objectStoreNames.contains(STORE_NAME)) {
                database.createObjectStore(STORE_NAME, { keyPath: 'key' });
            }
        };
        request.onsuccess = () => resolve(request.result);
    });
}

async function transact<T>(
    mode: IDBTransactionMode,
    operation: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
    const database = await openDatabase();
    try {
        return await new Promise<T>((resolve, reject) => {
            const transaction = database.transaction(STORE_NAME, mode);
            const request = operation(transaction.objectStore(STORE_NAME));
            // A successful request does not prove that the transaction committed.
            transaction.oncomplete = () => resolve(request.result);
            transaction.onabort = () =>
                reject(transaction.error ?? new Error('IndexedDB transaction aborted'));
            transaction.onerror = () =>
                reject(transaction.error ?? new Error('IndexedDB transaction failed'));
            request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'));
        });
    } finally {
        database.close();
    }
}

export async function saveProjectFont(
    projectId: string,
    file: File,
    buffer?: ArrayBuffer
): Promise<boolean> {
    if (file.size > MAX_FONT_IMPORT_BYTES || (buffer?.byteLength ?? 0) > MAX_FONT_IMPORT_BYTES) {
        throw new Error('Font file exceeds the import limit');
    }
    const asset: StoredAsset = {
        key: keyFor(projectId),
        projectId,
        name: file.name,
        type: file.type || 'font/ttf',
        buffer: buffer ?? (await file.arrayBuffer()),
    };
    memoryFallback.set(asset.key, asset);
    try {
        await transact('readwrite', store => store.put(asset));
        return true;
    } catch {
        // Le repli mémoire conserve le fichier pour la session en cours.
        return false;
    }
}

export async function loadProjectFont(projectId: string): Promise<StoredProjectFont | null> {
    const key = keyFor(projectId);
    try {
        const stored = await transact<StoredAsset | undefined>('readonly', store => store.get(key));
        if (stored) {
            memoryFallback.set(key, stored);
            return { ...stored, storage: 'indexeddb' };
        }
    } catch {
        // IndexedDB peut être désactivé en navigation privée ; essayer le repli mémoire.
    }
    const memory = memoryFallback.get(key);
    return memory ? { ...memory, storage: 'memory' } : null;
}

export async function deleteProjectAssets(projectId: string): Promise<void> {
    const key = keyFor(projectId);
    memoryFallback.delete(key);
    try {
        await transact('readwrite', store => store.delete(key));
    } catch {
        // Rien d’autre à faire si IndexedDB est indisponible.
    }
}

export async function duplicateProjectAssets(
    sourceProjectId: string,
    targetProjectId: string
): Promise<void> {
    const source = await loadProjectFont(sourceProjectId);
    if (!source) return;
    await saveProjectFont(
        targetProjectId,
        new File([source.buffer], source.name, { type: source.type })
    );
}

export function resetProjectAssetsForTests() {
    memoryFallback.clear();
}
