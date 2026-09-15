export type TtfCoverRequest = {
    kind: 'cover';
    id: number;
    buffer: ArrayBuffer;
    chars: string[];
};

export type TtfCoverResponse =
    | { kind: 'cover'; id: number; ok: true; chars: string[] }
    | { kind: 'cover'; id: number; ok: false; message: string };
