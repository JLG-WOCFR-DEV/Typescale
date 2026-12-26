export type BrowserPersistenceState = 'unavailable' | 'granted' | 'not-granted' | 'denied';

export type BrowserStorageEstimate = {
    usageBytes: number | null;
    quotaBytes: number | null;
    remainingBytes: number | null;
    usageRatio: number | null;
    lowSpace: boolean;
};

export type BrowserPersistenceReport = {
    state: BrowserPersistenceState;
    estimate: BrowserStorageEstimate;
};

const LOW_SPACE_REMAINING_BYTES = 50 * 1024 * 1024; // 50 MiB
const LOW_SPACE_USAGE_RATIO = 0.85;

function emptyEstimate(): BrowserStorageEstimate {
    return {
        usageBytes: null,
        quotaBytes: null,
        remainingBytes: null,
        usageRatio: null,
        lowSpace: false,
    };
}

export async function readBrowserStorageEstimate(): Promise<BrowserStorageEstimate> {
    if (typeof navigator === 'undefined' || !navigator.storage?.estimate) {
        return emptyEstimate();
    }
    try {
        const raw = await navigator.storage.estimate();
        const usageBytes =
            typeof raw.usage === 'number' && Number.isFinite(raw.usage) ? raw.usage : null;
        const quotaBytes =
            typeof raw.quota === 'number' && Number.isFinite(raw.quota) && raw.quota > 0
                ? raw.quota
                : null;
        const remainingBytes =
            usageBytes !== null && quotaBytes !== null
                ? Math.max(0, quotaBytes - usageBytes)
                : null;
        const usageRatio =
            usageBytes !== null && quotaBytes !== null ? usageBytes / quotaBytes : null;
        const lowSpace =
            (remainingBytes !== null && remainingBytes < LOW_SPACE_REMAINING_BYTES) ||
            (usageRatio !== null && usageRatio > LOW_SPACE_USAGE_RATIO);
        return { usageBytes, quotaBytes, remainingBytes, usageRatio, lowSpace };
    } catch {
        return emptyEstimate();
    }
}

/**
 * Inspect browser persistence status without triggering a permission prompt.
 */
export async function inspectBrowserStoragePersistence(): Promise<BrowserPersistenceReport> {
    const estimate = await readBrowserStorageEstimate();
    if (typeof navigator === 'undefined' || !navigator.storage?.persisted) {
        return { state: 'unavailable', estimate };
    }
    try {
        const persisted = await navigator.storage.persisted();
        return { state: persisted ? 'granted' : 'not-granted', estimate };
    } catch {
        return { state: 'unavailable', estimate };
    }
}

/**
 * Attempt to enable browser persistent storage ONLY on an explicit user action.
 * Never guarantees durability; reports granted, denied, or unavailable honestly.
 */
export async function requestBrowserStoragePersistence(): Promise<BrowserPersistenceReport> {
    if (typeof navigator === 'undefined' || !navigator.storage?.persist) {
        const estimate = await readBrowserStorageEstimate();
        return { state: 'unavailable', estimate };
    }
    try {
        const granted = await navigator.storage.persist();
        const estimate = await readBrowserStorageEstimate();
        return { state: granted ? 'granted' : 'denied', estimate };
    } catch {
        const estimate = await readBrowserStorageEstimate();
        return { state: 'denied', estimate };
    }
}
