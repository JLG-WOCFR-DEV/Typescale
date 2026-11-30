/** ZIP STORE (no compression). Enough to download a UFO package. */

const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
        let c = i;
        for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        t[i] = c >>> 0;
    }
    return t;
})();

function crc32(data: Uint8Array): number {
    let c = 0xffffffff;
    for (let i = 0; i < data.length; i++) c = CRC_TABLE[(c ^ data[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
}

function u16(n: number): Uint8Array {
    return Uint8Array.of(n & 0xff, (n >>> 8) & 0xff);
}

function u32(n: number): Uint8Array {
    return Uint8Array.of(n & 0xff, (n >>> 8) & 0xff, (n >>> 16) & 0xff, (n >>> 24) & 0xff);
}

function concat(parts: Uint8Array[]): Uint8Array {
    const len = parts.reduce((n, p) => n + p.length, 0);
    const out = new Uint8Array(len);
    let o = 0;
    for (const p of parts) {
        out.set(p, o);
        o += p.length;
    }
    return out;
}

export type ZipFile = { name: string; text: string };

function portableZipPath(input: string): string {
    const normalized = input.replace(/\\/g, '/');
    if (!normalized || normalized.startsWith('/') || /^[A-Za-z]:\//.test(normalized)) {
        throw new Error(`Chemin ZIP absolu interdit : ${input}`);
    }
    const parts = normalized.split('/');
    if (
        parts.some(
            part =>
                !part ||
                part === '.' ||
                part === '..' ||
                /[<>:"|?*]/.test(part) ||
                [...part].some(char => (char.codePointAt(0) ?? 0) < 32) ||
                /[. ]$/.test(part)
        )
    ) {
        throw new Error(`Chemin ZIP non portable : ${input}`);
    }
    return normalized;
}

export function zipStore(files: ZipFile[]): Blob {
    const enc = new TextEncoder();
    const locals: Uint8Array[] = [];
    const centrals: Uint8Array[] = [];
    let offset = 0;

    for (const file of files) {
        const name = enc.encode(portableZipPath(file.name));
        const data = enc.encode(file.text);
        const crc = crc32(data);
        const local = concat([
            Uint8Array.of(0x50, 0x4b, 0x03, 0x04),
            u16(20),
            u16(0x0800),
            u16(0),
            u16(0),
            u16(0),
            u32(crc),
            u32(data.length),
            u32(data.length),
            u16(name.length),
            u16(0),
            name,
            data,
        ]);
        const central = concat([
            Uint8Array.of(0x50, 0x4b, 0x01, 0x02),
            u16(20),
            u16(20),
            u16(0x0800),
            u16(0),
            u16(0),
            u16(0),
            u32(crc),
            u32(data.length),
            u32(data.length),
            u16(name.length),
            u16(0),
            u16(0),
            u16(0),
            u16(0),
            u32(0),
            u32(offset),
            name,
        ]);
        locals.push(local);
        centrals.push(central);
        offset += local.length;
    }

    const central = concat(centrals);
    const end = concat([
        Uint8Array.of(0x50, 0x4b, 0x05, 0x06),
        u16(0),
        u16(0),
        u16(files.length),
        u16(files.length),
        u32(central.length),
        u32(offset),
        u16(0),
    ]);

    return new Blob([concat([...locals, central, end]) as BlobPart], {
        type: 'application/zip',
    });
}

export function downloadBlob(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    // The browser may read the URL asynchronously after the click, especially for PDFs.
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
