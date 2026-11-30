import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { INITIAL_BOOK } from '../data/book-anatomy';
import { bookCourseFr } from '../i18n/resources/fr/book-course';
import { createBookScene } from './book-scene';

const gpu = vi.hoisted(() => ({
    shapes: [] as { remove: ReturnType<typeof vi.fn>; draw: ReturnType<typeof vi.fn> }[],
    programs: [] as {
        remove: ReturnType<typeof vi.fn>;
        uniforms: Record<string, { value: unknown }>;
    }[],
    textures: [] as object[],
    gl: {
        clearColor: vi.fn(),
        clear: vi.fn(),
        deleteTexture: vi.fn(),
        isContextLost: vi.fn(() => false),
        getProgramParameter: vi.fn(() => true),
        TRIANGLES: 4,
        LINK_STATUS: 1,
        COLOR_BUFFER_BIT: 1,
        DEPTH_BUFFER_BIT: 2,
        canvas: { width: 0, height: 0 },
    },
}));
vi.mock('ogl', () => {
    class Geometry {
        remove = vi.fn();
        draw = vi.fn();
        constructor() {
            gpu.shapes.push(this);
        }
    }
    class Program {
        remove = vi.fn();
        use = vi.fn();
        program = {};
        uniforms: Record<string, { value: unknown }>;
        constructor(_gl: unknown, options: { uniforms: Record<string, { value: unknown }> }) {
            this.uniforms = options.uniforms;
            gpu.programs.push(this);
        }
    }
    class Texture {
        texture = {};
        needsUpdate = false;
        image: HTMLCanvasElement;
        constructor(_gl: unknown, options: { image: HTMLCanvasElement }) {
            this.image = options.image;
            gpu.textures.push(this.texture);
        }
    }
    class Vec3 extends Array<number> {
        constructor(x = 0, y = 0, z = 0) {
            super(x, y, z);
        }
        set(x: number, y: number, z: number) {
            this[0] = x;
            this[1] = y;
            this[2] = z;
        }
    }
    class Renderer {
        gl = gpu.gl;
        setDepthMask = vi.fn();
        setViewport = vi.fn();
        setSize(width: number, height: number) {
            gpu.gl.canvas = { width, height };
        }
    }
    return { Renderer, Geometry, Box: Geometry, Plane: Geometry, Program, Texture, Vec3 };
});
let frames: Map<number, FrameRequestCallback>, nextFrame: number, reduced: boolean;
function frame(now: number) {
    const pending = [...frames.values()];
    frames.clear();
    pending.forEach(callback => callback(now));
}
beforeEach(() => {
    gpu.shapes.length = 0;
    gpu.programs.length = 0;
    gpu.textures.length = 0;
    vi.clearAllMocks();
    frames = new Map();
    nextFrame = 0;
    reduced = false;
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
        frames.set(++nextFrame, cb);
        return nextFrame;
    });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
    vi.stubGlobal('matchMedia', () => ({
        get matches() {
            return reduced;
        },
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
    }));
    vi.spyOn(performance, 'now').mockReturnValue(1000);
    const contexts = new WeakMap<HTMLCanvasElement, CanvasRenderingContext2D>();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
        function (this: HTMLCanvasElement) {
            let context = contexts.get(this);
            if (context) return context;
            context = {
                fillRect: vi.fn(),
                fillText: vi.fn(),
                measureText: () => ({ width: 100 }),
                strokeRect: vi.fn(),
                beginPath: vi.fn(),
                moveTo: vi.fn(),
                lineTo: vi.fn(),
                stroke: vi.fn(),
            } as unknown as CanvasRenderingContext2D;
            contexts.set(this, context);
            return context;
        }
    );
});
afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});
it('renders only on demand, settles interrupted turns and bypasses motion when requested', () => {
    const canvas = document.createElement('canvas');
    const scene = createBookScene(canvas, bookCourseFr, 'serif', vi.fn(), vi.fn());
    frame(1000);
    expect(frames.size).toBe(0);
    scene.update({ ...INITIAL_BOOK, view: 'open', spread: 1 });
    frame(1200);
    expect(frames.size).toBe(1);
    expect(gpu.programs.some(p => Number(p.uniforms.uCurl.value) > 0)).toBe(true);
    const leaf = gpu.programs.find(p => p.uniforms.uTwoSided.value === 1)!;
    expect(leaf.uniforms.uTexture.value).not.toBe(leaf.uniforms.uBackTexture.value);
    expect(canvas).toHaveAttribute('aria-busy', 'true');
    scene.update({ ...INITIAL_BOOK, view: 'open', spread: 2 });
    frame(2000);
    expect(frames.size).toBe(0);
    expect(canvas).toHaveAttribute('aria-busy', 'false');
    reduced = true;
    scene.update({ ...INITIAL_BOOK, view: 'open', spread: 3 });
    frame(2100);
    expect(frames.size).toBe(0);
    expect(gpu.programs.every(p => Math.abs(Number(p.uniforms.uCurl.value)) < 1e-6)).toBe(true);
    scene.dispose();
});
it('keeps the outgoing left page on the back of a reverse-turning leaf', () => {
    const scene = createBookScene(
        document.createElement('canvas'),
        bookCourseFr,
        'serif',
        vi.fn(),
        vi.fn()
    );
    reduced = true;
    scene.update({ ...INITIAL_BOOK, view: 'open', spread: 1 });
    frame(1100);
    reduced = false;
    const leaf = gpu.programs.find(p => p.uniforms.uTwoSided.value === 1)!;
    const front = leaf.uniforms.uTexture.value as { image: HTMLCanvasElement };
    const back = leaf.uniforms.uBackTexture.value as { image: HTMLCanvasElement };
    const frontText = vi.mocked(front.image.getContext('2d')!.fillText);
    const backText = vi.mocked(back.image.getContext('2d')!.fillText);
    frontText.mockClear();
    backText.mockClear();
    scene.update({ ...INITIAL_BOOK, view: 'open', spread: 0 });
    const words = (mock: typeof frontText) => mock.mock.calls.map(call => call[0]).join(' ');
    expect(words(frontText)).toContain(bookCourseFr.bookTitle);
    expect(words(frontText)).not.toContain(bookCourseFr.publisher);
    expect(words(backText)).toContain(bookCourseFr.publisher);
    expect(words(backText)).not.toContain(bookCourseFr.bookTitle);
    scene.dispose();
});
it('reports context loss and releases every allocated resource exactly once', () => {
    const canvas = document.createElement('canvas'),
        failure = vi.fn();
    const scene = createBookScene(canvas, bookCourseFr, 'serif', vi.fn(), failure);
    canvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true }));
    expect(failure).toHaveBeenCalledOnce();
    scene.dispose();
    scene.dispose();
    expect(frames.size).toBe(0);
    expect(gpu.shapes.every(s => s.remove.mock.calls.length === 1)).toBe(true);
    expect(gpu.programs.every(p => p.remove.mock.calls.length === 1)).toBe(true);
    expect(gpu.gl.deleteTexture).toHaveBeenCalledTimes(gpu.textures.length);
    canvas.dispatchEvent(new Event('webglcontextlost'));
    expect(failure).toHaveBeenCalledOnce();
});
it('cleans partial allocations when a shader fails to initialize', () => {
    gpu.gl.getProgramParameter.mockReturnValueOnce(false);
    expect(() =>
        createBookScene(document.createElement('canvas'), bookCourseFr, 'serif', vi.fn(), vi.fn())
    ).toThrow('initialization failed');
    expect(gpu.shapes.every(s => s.remove.mock.calls.length === 1)).toBe(true);
    expect(gpu.programs.every(p => p.remove.mock.calls.length === 1)).toBe(true);
    expect(gpu.gl.deleteTexture).toHaveBeenCalledTimes(gpu.textures.length);
});

it('scrubs a leaf, can restore it and settles an interrupted cover hinge', () => {
    const canvas = document.createElement('canvas');
    const scene = createBookScene(canvas, bookCourseFr, 'serif', vi.fn(), vi.fn());
    frame(1000);
    const open = { ...INITIAL_BOOK, view: 'open' as const };
    scene.update(open);
    frame(1360);
    expect(Number(canvas.dataset.openFraction)).toBeCloseTo(0.5);
    vi.mocked(performance.now).mockReturnValue(1360);
    scene.update(INITIAL_BOOK);
    frame(1500);
    expect(Number(canvas.dataset.openFraction)).toBeLessThan(0.5);
    frame(2100);
    expect(canvas.dataset.openFraction).toBe('0.000');
    scene.update(open);
    frame(2200);
    scene.scrubTurn?.(1, 0.49);
    frame(2216);
    expect(canvas.dataset.turnFraction).toBe('0.490');
    expect(frames.size).toBe(0);
    scene.scrubTurn?.(1, null);
    frame(2232);
    expect(canvas).toHaveAttribute('aria-busy', 'false');
    scene.dispose();
});
