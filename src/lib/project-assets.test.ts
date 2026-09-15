import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
    deleteProjectAssets,
    duplicateProjectAssets,
    loadProjectFont,
    resetProjectAssetsForTests,
    saveProjectFont,
} from './project-assets';
import { MAX_FONT_IMPORT_BYTES } from './import-limits';

type StoredRecord = {
    key: string;
    projectId: string;
    name: string;
    type: string;
    buffer: ArrayBuffer;
};

type RequestLike = {
    onsuccess: ((event: Event) => void) | null;
    onerror: ((event: Event) => void) | null;
    result: unknown;
    error: DOMException | Error | null;
};

type TransactionLike = {
    oncomplete: ((event: Event) => void) | null;
    onabort: ((event: Event) => void) | null;
    onerror: ((event: Event) => void) | null;
    error: DOMException | Error | null;
};

type PendingOp =
    | { kind: 'put'; value: StoredRecord }
    | { kind: 'get'; key: string }
    | { kind: 'delete'; key: string };

type Pending = {
    request: RequestLike;
    transaction: TransactionLike;
    op: PendingOp;
    requestSucceeded: boolean;
};

function fontFile(bytes: number[] = [0, 1, 2, 3], name = 'Essai.ttf') {
    return new File([new Uint8Array(bytes)], name, { type: 'font/ttf' });
}

async function expectPending(promise: Promise<unknown>) {
    const pending = Symbol('pending');
    expect(
        await Promise.race([
            promise.then(
                () => 'settled',
                () => 'settled'
            ),
            Promise.resolve(pending),
        ])
    ).toBe(pending);
}

function installIndexedDb() {
    const durable = new Map<string, StoredRecord>();
    const pending: Pending[] = [];
    const connections: Array<{ close: ReturnType<typeof vi.fn> }> = [];
    let holdCompletes = false;
    let openError: Error | null = null;
    let nextRequestError: DOMException | Error | null = null;

    const createRequest = (): RequestLike => ({
        onsuccess: null,
        onerror: null,
        result: undefined,
        error: null,
    });

    function remove(item: Pending) {
        const index = pending.indexOf(item);
        if (index >= 0) pending.splice(index, 1);
    }

    function commit(item: Pending) {
        if (item.op.kind === 'put') durable.set(item.op.value.key, item.op.value);
        if (item.op.kind === 'delete') durable.delete(item.op.key);
        remove(item);
        item.transaction.oncomplete?.(new Event('complete'));
    }

    function settle(item: Pending) {
        if (nextRequestError) {
            const error = nextRequestError;
            nextRequestError = null;
            item.request.error = error;
            item.transaction.error = error;
            item.request.onerror?.(new Event('error'));
            item.transaction.onerror?.(new Event('error'));
            item.transaction.onabort?.(new Event('abort'));
            remove(item);
            return;
        }
        if (item.op.kind === 'get') item.request.result = durable.get(item.op.key);
        if (item.op.kind === 'put') item.request.result = item.op.value.key;
        item.requestSucceeded = true;
        item.request.onsuccess?.(new Event('success'));
        if (!holdCompletes) commit(item);
    }

    function enqueue(transaction: TransactionLike, op: PendingOp) {
        const item: Pending = {
            request: createRequest(),
            transaction,
            op,
            requestSucceeded: false,
        };
        pending.push(item);
        queueMicrotask(() => settle(item));
        return item.request;
    }

    vi.stubGlobal('indexedDB', {
        open() {
            const request = createRequest();
            const connection = { close: vi.fn() };
            queueMicrotask(() => {
                if (openError) {
                    request.error = openError;
                    request.onerror?.(new Event('error'));
                    return;
                }
                connections.push(connection);
                request.result = {
                    objectStoreNames: { contains: (name: string) => name === 'assets' },
                    close: connection.close,
                    transaction(_name: string, _mode: IDBTransactionMode) {
                        const transaction: TransactionLike & {
                            objectStore: () => {
                                put: (value: StoredRecord) => RequestLike;
                                get: (key: string) => RequestLike;
                                delete: (key: string) => RequestLike;
                            };
                        } = {
                            oncomplete: null,
                            onabort: null,
                            onerror: null,
                            error: null,
                            objectStore() {
                                return {
                                    put: (value: StoredRecord) =>
                                        enqueue(transaction, { kind: 'put', value }),
                                    get: (key: string) =>
                                        enqueue(transaction, { kind: 'get', key }),
                                    delete: (key: string) =>
                                        enqueue(transaction, { kind: 'delete', key }),
                                };
                            },
                        };
                        return transaction;
                    },
                };
                request.onsuccess?.(new Event('success'));
            });
            return request;
        },
    });

    return {
        durable,
        connections,
        holdCompletes() {
            holdCompletes = true;
        },
        resumeCompletes() {
            holdCompletes = false;
        },
        failOpen(error: Error) {
            openError = error;
        },
        failNextRequest(error: DOMException | Error) {
            nextRequestError = error;
        },
        async waitForRequest() {
            return vi.waitFor(() => {
                const item = pending.at(-1);
                expect(item?.requestSucceeded).toBe(true);
                return item!;
            });
        },
        completeLast() {
            const item = pending.at(-1);
            if (!item) throw new Error('No pending IndexedDB transaction');
            commit(item);
        },
        abortLast() {
            const item = pending.at(-1);
            if (!item) throw new Error('No pending IndexedDB transaction');
            item.transaction.error = new DOMException('The transaction was aborted.', 'AbortError');
            remove(item);
            item.transaction.onabort?.(new Event('abort'));
        },
    };
}

describe('project assets', () => {
    it('conserve le TTF dans le repli mémoire quand IndexedDB est indisponible', async () => {
        resetProjectAssetsForTests();
        const file = fontFile();

        await saveProjectFont('projet-a', file);
        const stored = await loadProjectFont('projet-a');

        expect(stored?.name).toBe('Essai.ttf');
        expect([...new Uint8Array(stored?.buffer ?? new ArrayBuffer(0))]).toEqual([0, 1, 2, 3]);

        await duplicateProjectAssets('projet-a', 'projet-b');
        expect((await loadProjectFont('projet-b'))?.name).toBe('Essai.ttf');

        await deleteProjectAssets('projet-a');
        expect(await loadProjectFont('projet-a')).toBeNull();
    });

    it('refuse de conserver une fonte au-delà du plafond', async () => {
        const file = new File([], 'Enorme.ttf', { type: 'font/ttf' });
        Object.defineProperty(file, 'size', { value: MAX_FONT_IMPORT_BYTES + 1 });

        await expect(saveProjectFont('projet-a', file)).rejects.toThrow(/import limit/);
    });

    describe('IndexedDB transactions', () => {
        let idb: ReturnType<typeof installIndexedDb>;

        beforeEach(() => {
            resetProjectAssetsForTests();
            idb = installIndexedDb();
        });

        afterEach(() => {
            vi.unstubAllGlobals();
        });

        it('reste en attente après le succès de requête puis refuse le statut durable si la transaction est annulée', async () => {
            idb.holdCompletes();
            const save = saveProjectFont('projet-a', fontFile());
            await idb.waitForRequest();
            await expectPending(save);

            idb.abortLast();
            await expect(save).resolves.toBe(false);
            expect(idb.durable.size).toBe(0);
            expect(idb.connections[0]?.close).toHaveBeenCalledOnce();

            idb.resumeCompletes();
            const stored = await loadProjectFont('projet-a');
            expect(stored).toMatchObject({ name: 'Essai.ttf', storage: 'memory' });
            expect([...new Uint8Array(stored?.buffer ?? new ArrayBuffer(0))]).toEqual([0, 1, 2, 3]);
        });

        it('annonce une conservation durable seulement après le commit', async () => {
            idb.holdCompletes();
            const save = saveProjectFont('projet-a', fontFile([4, 5, 6], 'Commit.ttf'));
            await idb.waitForRequest();
            await expectPending(save);

            idb.completeLast();
            await expect(save).resolves.toBe(true);
            expect(idb.connections[0]?.close).toHaveBeenCalledOnce();

            idb.resumeCompletes();
            const stored = await loadProjectFont('projet-a');
            expect(stored).toMatchObject({ name: 'Commit.ttf', storage: 'indexeddb' });
            expect([...new Uint8Array(stored?.buffer ?? new ArrayBuffer(0))]).toEqual([4, 5, 6]);
            expect(idb.connections[1]?.close).toHaveBeenCalledOnce();
        });

        it('duplique et supprime un fichier seulement après des transactions commitées', async () => {
            expect(await saveProjectFont('projet-a', fontFile([7, 8], 'Source.ttf'))).toBe(true);
            await duplicateProjectAssets('projet-a', 'projet-b');

            const copy = await loadProjectFont('projet-b');
            expect(copy).toMatchObject({ name: 'Source.ttf', storage: 'indexeddb' });
            expect([...new Uint8Array(copy?.buffer ?? new ArrayBuffer(0))]).toEqual([7, 8]);

            await deleteProjectAssets('projet-a');
            expect(await loadProjectFont('projet-a')).toBeNull();
            expect((await loadProjectFont('projet-b'))?.name).toBe('Source.ttf');
            expect(idb.connections.length).toBeGreaterThan(0);
            for (const connection of idb.connections) {
                expect(connection.close).toHaveBeenCalledOnce();
            }
        });

        it('conserve le fichier en mémoire si la requête IndexedDB échoue', async () => {
            idb.failNextRequest(new DOMException('The request failed.', 'UnknownError'));
            await expect(saveProjectFont('projet-a', fontFile())).resolves.toBe(false);
            expect(idb.durable.size).toBe(0);
            expect(idb.connections[0]?.close).toHaveBeenCalledOnce();

            const stored = await loadProjectFont('projet-a');
            expect(stored).toMatchObject({ name: 'Essai.ttf', storage: 'memory' });
        });

        it('conserve le fichier en mémoire si l’ouverture d’IndexedDB échoue', async () => {
            idb.failOpen(new Error('IndexedDB open failed'));
            await expect(saveProjectFont('projet-a', fontFile())).resolves.toBe(false);
            expect(idb.connections).toHaveLength(0);

            const stored = await loadProjectFont('projet-a');
            expect(stored).toMatchObject({ name: 'Essai.ttf', storage: 'memory' });
        });
    });
});
