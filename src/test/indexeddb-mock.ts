import { vi } from 'vitest';

type StoreSchema = {
    keyPath: string;
    indexes: Map<string, string>;
};

type FakeDbData = {
    version: number;
    schemas: Map<string, StoreSchema>;
    stores: Map<string, Map<string, unknown>>;
};

type FakeRequest<T = unknown> = {
    result: T;
    error: DOMException | Error | null;
    onsuccess: ((event: Event) => void) | null;
    onerror: ((event: Event) => void) | null;
    onupgradeneeded?: ((event: Event) => void) | null;
    onblocked?: ((event: Event) => void) | null;
};

type QueuedOp = {
    storeName: string;
    kind: 'get' | 'getAll' | 'put' | 'delete' | 'clear';
    key?: string;
    value?: unknown;
    request: FakeRequest;
};

export type FakeIndexedDbController = {
    databases: Map<string, FakeDbData>;
    stats: {
        opens: number;
        readwriteTransactions: number;
        readonlyTransactions: number;
        putsByStore: Record<string, number>;
        deletesByStore: Record<string, number>;
    };
    resetStats(): void;
    failOpen(error: Error | DOMException | null): void;
    blockNextOpen(blocked: boolean): void;
    failNextWriteWithQuota(enabled: boolean): void;
    abortWriteTransactionNumber(txNumber: number | null): void;
    holdOpen(held: boolean): void;
    uninstall(): void;
};

function cloneValue<T>(value: T): T {
    return structuredClone(value);
}

/**
 * Shared, zero-dependency in-memory IndexedDB simulator for Vitest.
 * Supports multi-store atomic transactions (commit-on-complete, full rollback on abort/error),
 * upgrade events, blocked upgrades, quota errors, and exact transaction-step crash injection.
 */
export function installFakeIndexedDb(): FakeIndexedDbController {
    const databases = new Map<string, FakeDbData>();
    const stats = {
        opens: 0,
        readwriteTransactions: 0,
        readonlyTransactions: 0,
        putsByStore: {} as Record<string, number>,
        deletesByStore: {} as Record<string, number>,
    };

    let openError: Error | DOMException | null = null;
    let blockOpen = false;
    let quotaOnNextWrite = false;
    let abortOnWriteTxNumber: number | null = null;
    let holdOpenForever = false;

    function getOrCreateDb(name: string): FakeDbData {
        let db = databases.get(name);
        if (!db) {
            db = { version: 0, schemas: new Map(), stores: new Map() };
            databases.set(name, db);
        }
        return db;
    }

    function makeConnection(dbData: FakeDbData) {
        return {
            get objectStoreNames() {
                const names = [...dbData.stores.keys()];
                return {
                    contains: (name: string) => dbData.stores.has(name),
                    length: names.length,
                    [Symbol.iterator]: () => names[Symbol.iterator](),
                };
            },
            createObjectStore(name: string, options?: { keyPath?: string }) {
                const keyPath = options?.keyPath ?? 'id';
                const schema: StoreSchema = { keyPath, indexes: new Map() };
                dbData.schemas.set(name, schema);
                if (!dbData.stores.has(name)) {
                    dbData.stores.set(name, new Map());
                }
                return {
                    createIndex(indexName: string, key: string) {
                        schema.indexes.set(indexName, key);
                        return { name: indexName, keyPath: key };
                    },
                };
            },
            close() {
                /* no-op for in-memory simulator */
            },
            transaction(storeNames: string | string[], mode: IDBTransactionMode = 'readonly') {
                const names = Array.isArray(storeNames) ? storeNames : [storeNames];
                for (const name of names) {
                    if (!dbData.stores.has(name)) {
                        throw new DOMException(`Object store "${name}" not found`, 'NotFoundError');
                    }
                }
                const isWrite = mode === 'readwrite';
                if (isWrite) stats.readwriteTransactions += 1;
                else stats.readonlyTransactions += 1;
                const currentWriteTxNumber = isWrite ? stats.readwriteTransactions : 0;

                // Work on staged copies for atomic commit/rollback semantics.
                const staged = new Map<string, Map<string, unknown>>();
                for (const name of names) {
                    const orig = dbData.stores.get(name)!;
                    const copy = new Map<string, unknown>();
                    for (const [k, v] of orig.entries()) copy.set(k, cloneValue(v));
                    staged.set(name, copy);
                }

                const ops: QueuedOp[] = [];
                let scheduled = false;
                let aborted = false;

                const tx = {
                    error: null as DOMException | Error | null,
                    oncomplete: null as ((event: Event) => void) | null,
                    onabort: null as ((event: Event) => void) | null,
                    onerror: null as ((event: Event) => void) | null,
                    abort() {
                        aborted = true;
                        tx.error = new DOMException('Transaction aborted', 'AbortError');
                    },
                    objectStore(name: string) {
                        const storeMap = staged.get(name);
                        const schema = dbData.schemas.get(name);
                        if (!storeMap || !schema) {
                            throw new DOMException(
                                `Store "${name}" not in transaction`,
                                'NotFoundError'
                            );
                        }
                        const enqueue = (op: Omit<QueuedOp, 'storeName' | 'request'>) => {
                            const req: FakeRequest = {
                                result: undefined,
                                error: null,
                                onsuccess: null,
                                onerror: null,
                            };
                            ops.push({ ...op, storeName: name, request: req });
                            scheduleFlush();
                            return req;
                        };
                        return {
                            get: (key: string) => enqueue({ kind: 'get', key }),
                            getAll: () => enqueue({ kind: 'getAll' }),
                            put: (value: unknown) => {
                                if (!isWrite) {
                                    throw new DOMException(
                                        'Cannot write in readonly transaction',
                                        'ReadOnlyError'
                                    );
                                }
                                return enqueue({ kind: 'put', value: cloneValue(value) });
                            },
                            delete: (key: string) => {
                                if (!isWrite) {
                                    throw new DOMException(
                                        'Cannot delete in readonly transaction',
                                        'ReadOnlyError'
                                    );
                                }
                                return enqueue({ kind: 'delete', key });
                            },
                            clear: () => {
                                if (!isWrite) {
                                    throw new DOMException(
                                        'Cannot clear in readonly transaction',
                                        'ReadOnlyError'
                                    );
                                }
                                return enqueue({ kind: 'clear' });
                            },
                        };
                    },
                };

                function scheduleFlush() {
                    if (scheduled) return;
                    scheduled = true;
                    queueMicrotask(() => {
                        if (isWrite && quotaOnNextWrite) {
                            quotaOnNextWrite = false;
                            const err = new DOMException(
                                'QuotaExceededError',
                                'QuotaExceededError'
                            );
                            tx.error = err;
                            for (const op of ops) {
                                op.request.error = err;
                                op.request.onerror?.(new Event('error'));
                            }
                            tx.onerror?.(new Event('error'));
                            tx.onabort?.(new Event('abort'));
                            return;
                        }
                        if (
                            isWrite &&
                            abortOnWriteTxNumber !== null &&
                            currentWriteTxNumber === abortOnWriteTxNumber
                        ) {
                            abortOnWriteTxNumber = null;
                            const err = new DOMException('Simulated crash abort', 'AbortError');
                            tx.error = err;
                            tx.onerror?.(new Event('error'));
                            tx.onabort?.(new Event('abort'));
                            return;
                        }

                        // Execute queued operations against staged maps
                        for (let i = 0; i < ops.length; i++) {
                            if (aborted) break;
                            const op = ops[i];
                            const map = staged.get(op.storeName)!;
                            const schema = dbData.schemas.get(op.storeName)!;
                            if (op.kind === 'get') {
                                const val = op.key !== undefined ? map.get(op.key) : undefined;
                                op.request.result = val !== undefined ? cloneValue(val) : undefined;
                            } else if (op.kind === 'getAll') {
                                op.request.result = [...map.values()].map(cloneValue);
                            } else if (op.kind === 'put') {
                                const keyVal = String(
                                    (op.value as Record<string, unknown>)[schema.keyPath]
                                );
                                map.set(keyVal, cloneValue(op.value));
                                stats.putsByStore[op.storeName] =
                                    (stats.putsByStore[op.storeName] ?? 0) + 1;
                                op.request.result = keyVal;
                            } else if (op.kind === 'delete') {
                                if (op.key !== undefined) map.delete(op.key);
                                stats.deletesByStore[op.storeName] =
                                    (stats.deletesByStore[op.storeName] ?? 0) + 1;
                                op.request.result = undefined;
                            } else if (op.kind === 'clear') {
                                map.clear();
                                op.request.result = undefined;
                            }
                            op.request.onsuccess?.(new Event('success'));
                        }

                        if (aborted) {
                            tx.onabort?.(new Event('abort'));
                            return;
                        }

                        // Commit staged changes atomically
                        if (isWrite) {
                            for (const [name, copy] of staged.entries()) {
                                dbData.stores.set(name, copy);
                            }
                        }
                        tx.oncomplete?.(new Event('complete'));
                    });
                }

                // Ensure empty transactions also complete cleanly
                scheduleFlush();
                return tx;
            },
        };
    }

    vi.stubGlobal('indexedDB', {
        open(name: string, version = 1) {
            stats.opens += 1;
            const request: FakeRequest = {
                result: undefined,
                error: null,
                onsuccess: null,
                onerror: null,
                onupgradeneeded: null,
                onblocked: null,
            };
            queueMicrotask(() => {
                if (holdOpenForever) return;
                if (openError) {
                    request.error = openError;
                    request.onerror?.(new Event('error'));
                    return;
                }
                if (blockOpen) {
                    blockOpen = false;
                    request.onblocked?.(new Event('blocked'));
                    return;
                }
                const dbData = getOrCreateDb(name);
                const conn = makeConnection(dbData);
                request.result = conn;
                if (dbData.version < version) {
                    dbData.version = version;
                    request.onupgradeneeded?.(new Event('upgradeneeded'));
                }
                request.onsuccess?.(new Event('success'));
            });
            return request;
        },
        deleteDatabase(name: string) {
            const request: FakeRequest = {
                result: undefined,
                error: null,
                onsuccess: null,
                onerror: null,
            };
            queueMicrotask(() => {
                databases.delete(name);
                request.onsuccess?.(new Event('success'));
            });
            return request;
        },
    });

    return {
        databases,
        stats,
        resetStats() {
            stats.opens = 0;
            stats.readwriteTransactions = 0;
            stats.readonlyTransactions = 0;
            stats.putsByStore = {};
            stats.deletesByStore = {};
        },
        failOpen(error) {
            openError = error;
        },
        blockNextOpen(blocked) {
            blockOpen = blocked;
        },
        failNextWriteWithQuota(enabled) {
            quotaOnNextWrite = enabled;
        },
        abortWriteTransactionNumber(txNumber) {
            abortOnWriteTxNumber = txNumber;
        },
        holdOpen(held) {
            holdOpenForever = held;
        },
        uninstall() {
            vi.unstubAllGlobals();
        },
    };
}
