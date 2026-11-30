import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { readSpecimenComparison, writeSpecimenComparison } from './specimen-comparison-storage';

const result = { result: { version: 1 } };
const store = { get: vi.fn(() => result), put: vi.fn(() => result), delete: vi.fn(() => result) };
const tx = {
    objectStore: () => store,
    oncomplete: null as (() => void) | null,
    onabort: null as (() => void) | null,
    onerror: null as (() => void) | null,
    error: null,
};
const db = { transaction: () => tx, close: vi.fn(), createObjectStore: vi.fn() };
const request = {
    result: db,
    onsuccess: null as (() => void) | null,
    onblocked: null as (() => void) | null,
};
beforeEach(() => {
    vi.clearAllMocks();
    tx.oncomplete = null;
    tx.onabort = null;
    vi.stubGlobal('indexedDB', { open: () => request });
});
afterEach(() => vi.unstubAllGlobals());

async function open() {
    tx.oncomplete = null;
    request.onsuccess!();
    await vi.waitFor(() => expect(tx.oncomplete).toBeTypeOf('function'));
}

it('reports success only after the full record transaction commits', async () => {
    const value = { version: 1, text: 'AV', font: new Uint8Array([1, 2]).buffer };
    let settled = false;
    const writing = writeSpecimenComparison(value).then(() => {
        settled = true;
    });
    await open();
    expect(store.put).toHaveBeenCalledWith(value, 'current');
    expect(settled).toBe(false);
    tx.oncomplete!();
    await writing;
    expect(settled).toBe(true);
    expect(db.close).toHaveBeenCalledOnce();
});

it('reads the record and deletes it when a comparison is closed', async () => {
    const reading = readSpecimenComparison();
    await open();
    tx.oncomplete!();
    await expect(reading).resolves.toEqual(result.result);
    const deleting = writeSpecimenComparison(null);
    await open();
    expect(store.delete).toHaveBeenCalledWith('current');
    tx.oncomplete!();
    await deleting;
});

it('rejects aborted writes and blocked opens without leaving a late connection open', async () => {
    const writing = writeSpecimenComparison({ version: 1 });
    await open();
    tx.onabort!();
    await expect(writing).rejects.toThrow('aborted');
    expect(db.close).toHaveBeenCalledOnce();
    const reading = readSpecimenComparison();
    request.onblocked!();
    await expect(reading).rejects.toThrow('blocked');
    request.onsuccess!();
    expect(db.close).toHaveBeenCalledTimes(2);
});
