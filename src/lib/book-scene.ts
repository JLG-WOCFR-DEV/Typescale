import { Renderer, Box, Plane, Geometry, Program, Texture, Vec3 } from 'ogl';
import { sectionSurface, foldedSection, sewingTube } from './book-geometry';
import { bookDistance, bookProjection, bookTransform, projectBookPoint } from './book-camera';
import type { OGLRenderingContext } from 'ogl';
import {
    INITIAL_BOOK,
    BOOK_SPREADS,
    type BookState,
    type BookPartId,
    type BookView,
} from '../data/book-anatomy';
import { bookPages, type BookCopy, type BookPage } from './book-pages';

export type BookMarker = { id: BookPartId; x: number; y: number; visible: boolean };
export type BookScene = {
    update: (state: BookState) => void;
    resize: () => void;
    dispose: () => void;
};
const vertex = `attribute vec3 position, normal; attribute vec2 uv;
uniform mat4 modelMatrix, viewProjection; uniform vec3 uScale; uniform float uCurl,uFold;
varying vec3 vNormal, vWorld; varying vec2 vUv;
void main(){vUv=uv; vNormal=normalize(mat3(modelMatrix)*(normal/(uScale*uScale))); vec3 p=position; p.y+=sin(uv.x*3.14159)*uCurl+exp(-abs(p.x)*2.7)*uFold;vWorld=(modelMatrix*vec4(p,1.)).xyz; gl_Position=viewProjection*vec4(vWorld,1.);}`;
const fragment = `precision highp float;
uniform vec3 uColor; uniform float uKind,uSelected,uSprinkled,uText,uRegion; uniform sampler2D uTexture,uBackTexture; uniform float uTwoSided;
varying vec3 vNormal,vWorld; varying vec2 vUv;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
 vec3 n=normalize(vNormal); if(!gl_FrontFacing)n=-n;
 vec3 c=uColor;
 if(uText>.5)c=(!gl_FrontFacing&&uTwoSided>.5)?texture2D(uBackTexture,vec2(1.-vUv.x,vUv.y)).rgb:texture2D(uTexture,vUv).rgb;
 if(uKind==1.){float weave=sin(vUv.x*1600.)*sin(vUv.y*1600.); c*=.96+.04*weave;}
 if(uKind==2.){
  float lines=.88+.12*smoothstep(.2,.65,fract(vWorld.y*190.)); c*=lines;
  if(uSprinkled>.5){vec2 p=(abs(vWorld.x)>1.5?vWorld.zy:vWorld.xy)*95.;vec2 cell=floor(p);float r=hash(cell);float spot=length(fract(p)-vec2(.5));if(r>.78&&spot<.1+r*.19)c=mix(c,vec3(.26,.12,.12),.75);}
 }
 if(uKind==3.){float d=length((vUv-.5)*vec2(2.,2.8));gl_FragColor=vec4(.16,.13,.09,.22*exp(-d*d*5.));return;}
 float grain=hash(floor(vUv*vec2(1200.,1500.))); c*=.985+.03*grain;
 float light=.6+.4*max(dot(n,normalize(vec3(-.4,.7,1.))),0.);
 float selection=uSelected;
 if(uRegion==1.)selection*=step(vWorld.z,-2.12);
 if(uRegion==2.)selection*=step(2.12,vWorld.z);
 if(uRegion==3.)selection*=step(1.5,vWorld.x);
 c*=light; c=mix(c,vec3(.61,.08,.16),selection*(uRegion>0.?.5:.07));
 gl_FragColor=vec4(c,1.);
}`;

function drawPage(canvas: HTMLCanvasElement, page: BookPage, family: string) {
    const context = canvas.getContext('2d');
    if (!context) return;
    const ctx = context;
    ctx.fillStyle = '#eee8d9';
    ctx.fillRect(0, 0, 512, 768);
    ctx.fillStyle = '#25231e';
    let y = page.kind === 'title' ? 185 : 115;
    const centered = page.kind === 'title';
    function line(text: string, size = 21, weight = '400') {
        ctx.font = weight + ' ' + size + 'px ' + family;
        const words = text.split(/\s+/);
        let row = '';
        for (const word of words) {
            const next = row ? row + ' ' + word : word;
            if (ctx.measureText(next).width > 374 && row) {
                ctx.fillText(row, centered ? (512 - ctx.measureText(row).width) / 2 : 68, y);
                y += size * 1.5;
                row = word;
            } else row = next;
        }
        ctx.fillText(row, centered ? (512 - ctx.measureText(row).width) / 2 : 68, y);
        y += size * 1.8;
    }
    if (page.kind === 'blank') return;
    ctx.font = '14px ' + family;
    ctx.fillText(page.running, 68, 42);
    if (page.heading) {
        line(page.heading, 36, '500');
        y += 20;
    }
    if (page.kind === 'figure') {
        ctx.strokeStyle = '#77725e';
        ctx.lineWidth = 2;
        ctx.strokeRect(70, 120, 372, 210);
        ctx.beginPath();
        ctx.moveTo(256, 120);
        ctx.lineTo(256, 330);
        ctx.moveTo(70, 225);
        ctx.lineTo(442, 225);
        ctx.stroke();
        y = 365;
    }
    for (const p of page.paragraphs) {
        line(p, page.kind === 'list' ? 20 : 21);
        y += 14;
    }
    if (page.note) {
        y = 660;
        ctx.fillRect(68, 634, 125, 1);
        line(page.note, 15);
    }
    if (page.folio !== null) {
        ctx.font = '17px ' + family;
        ctx.fillText(String(page.folio), 248, 732);
    }
}

function sheet(gl: OGLRenderingContext, side: number, bend = 0.16): Geometry {
    const positions: number[] = [],
        normals: number[] = [],
        uvs: number[] = [],
        indices: number[] = [];
    for (let j = 0; j <= 2; j++)
        for (let i = 0; i <= 32; i++) {
            const u = i / 32,
                x = u * 3.2,
                y = bend * Math.exp(-x * 2.7) + 0.025 * Math.sin(u * Math.PI);
            const slope =
                -bend * 2.7 * Math.exp(-x * 2.7) +
                ((0.025 * Math.PI) / 3.2) * Math.cos(u * Math.PI);
            positions.push(x * side, y, (j / 2 - 0.5) * 4.55);
            normals.push(-slope * side, 1, 0);
            uvs.push(side > 0 ? u : 1 - u, 1 - j / 2);
            if (j < 2 && i < 32) {
                const a = j * 33 + i;
                if (side > 0) indices.push(a, a + 33, a + 1, a + 1, a + 33, a + 34);
                else indices.push(a, a + 1, a + 33, a + 1, a + 34, a + 33);
            }
        }
    return new Geometry(gl, {
        position: { size: 3, data: new Float32Array(positions) },
        normal: { size: 3, data: new Float32Array(normals) },
        uv: { size: 2, data: new Float32Array(uvs) },
        index: { data: new Uint16Array(indices) },
    });
}
function spineGeometry(gl: OGLRenderingContext): Geometry {
    const p: number[] = [],
        n: number[] = [],
        uv: number[] = [],
        ix: number[] = [];
    for (let j = 0; j < 2; j++)
        for (let i = 0; i <= 24; i++) {
            const a = (i / 24 - 0.5) * Math.PI;
            p.push(-Math.cos(a) * 0.16, Math.sin(a) * 0.22, (j - 0.5) * 4.8);
            n.push(-Math.cos(a), Math.sin(a), 0);
            uv.push(i / 24, j);
            if (j === 0 && i < 24) ix.push(i, i + 1, i + 25, i + 1, i + 26, i + 25);
        }
    return new Geometry(gl, {
        position: { size: 3, data: new Float32Array(p) },
        normal: { size: 3, data: new Float32Array(n) },
        uv: { size: 2, data: new Float32Array(uv) },
        index: { data: new Uint16Array(ix) },
    });
}

export function createBookScene(
    canvas: HTMLCanvasElement,
    copy: BookCopy,
    family: string,
    onMarkers: (markers: BookMarker[]) => void,
    onFailure: () => void,
    motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
): BookScene {
    const renderer = new Renderer({
        canvas,
        alpha: false,
        antialias: true,
        dpr: Math.min(window.devicePixelRatio || 1, 1.5),
        powerPreference: 'low-power',
    });
    const gl = renderer.gl;
    if (!gl || gl.isContextLost()) throw new Error('WebGL unavailable');
    gl.clearColor(0.867, 0.847, 0.8, 1);
    type Mesh = {
        geometry: Geometry;
        program: Program;
        position: Vec3;
        scale: Vec3;
        rotation: Vec3;
        visible: boolean;
        group: BookView | 'scene';
    };
    const scene = 'scene' as const;
    const geometry = new Box(gl),
        flatGeometry = new Plane(gl),
        rightSheet = sheet(gl, 1),
        leftSheet = sheet(gl, -1),
        spine = spineGeometry(gl);
    const programs: Program[] = [],
        textures: Texture[] = [],
        allGeometries = [geometry, flatGeometry, rightSheet, leftSheet, spine];
    const objects: { mesh: Mesh; part: BookPartId; only?: 'hardback' | 'paperback' }[] = [];
    const paper = [0.925, 0.895, 0.82],
        cloth = [0.2, 0.25, 0.245],
        edge = [0.87, 0.84, 0.74];
    const blank = new Texture(gl, {
        image: new Uint8Array([255, 255, 255, 255]),
        width: 1,
        height: 1,
        generateMipmaps: false,
    });
    textures.push(blank);
    function make(
        parent: BookView | 'scene',
        part: BookPartId,
        shape: Geometry,
        color: number[],
        kind = 0,
        texture = blank,
        only?: 'hardback' | 'paperback'
    ) {
        const program = new Program(gl, {
            vertex,
            fragment,
            cullFace: null,
            transparent: kind === 3,
            depthWrite: kind !== 3,
            uniforms: {
                uColor: { value: color },
                uCurl: { value: 0 },
                uFold: { value: 0 },
                uTwoSided: { value: 0 },
                uBackTexture: { value: blank },
                uKind: { value: kind },
                uSelected: { value: 0 },
                uRegion: { value: 0 },
                uSprinkled: { value: 0 },
                uText: { value: texture === blank ? 0 : 1 },
                uTexture: { value: texture },
                modelMatrix: { value: new Float32Array(16) },
                viewProjection: { value: new Float32Array(16) },
                uScale: { value: [1, 1, 1] },
            },
        });
        programs.push(program);
        if (!gl.getProgramParameter(program.program, gl.LINK_STATUS)) {
            for (const shape of allGeometries) shape.remove();
            for (const item of programs) item.remove();
            for (const texture of textures) gl.deleteTexture(texture.texture);
            throw new Error('Book shader initialization failed');
        }
        const mesh: Mesh = {
            geometry: shape,
            program,
            position: new Vec3(),
            scale: new Vec3(1, 1, 1),
            rotation: new Vec3(),
            visible: true,
            group: parent,
        };
        objects.push({ mesh, part, only });
        return mesh;
    }
    function box(
        parent: BookView | 'scene',
        part: BookPartId,
        x: number,
        y: number,
        z: number,
        w: number,
        h: number,
        d: number,
        color: number[],
        kind = 0,
        only?: 'hardback' | 'paperback'
    ) {
        const mesh = make(parent, part, geometry, color, kind, blank, only);
        mesh.position.set(x, y, z);
        mesh.scale.set(w, h, d);
        return mesh;
    }
    const pageCanvases = Array.from({ length: 4 }, () => document.createElement('canvas'));
    const pageTextures = pageCanvases.map(c => {
        c.width = 512;
        c.height = 768;
        const tex = new Texture(gl, { image: c, generateMipmaps: true });
        textures.push(tex);
        return tex;
    });
    const soft = [0.66, 0.6, 0.46];
    function coverTexture(hard: boolean) {
        const c = document.createElement('canvas');
        c.width = 512;
        c.height = 768;
        const ctx = c.getContext('2d');
        if (ctx) {
            ctx.fillStyle = hard ? '#33403e' : '#a89975';
            ctx.fillRect(0, 0, 512, 768);
            ctx.fillStyle = hard ? '#e9e2d0' : '#25231e';
            ctx.textAlign = 'center';
            ctx.font = '26px ' + family;
            ctx.fillText(copy.author, 256, 185);
            ctx.font = '42px ' + family;
            copy.bookTitle.split(' ').forEach((word, i) => ctx.fillText(word, 256, 285 + i * 53));
            ctx.fillRect(240, 600, 32, 2);
        }
        const texture = new Texture(gl, { image: c });
        textures.push(texture);
        return texture;
    }
    const covers = { hardback: coverTexture(true), paperback: coverTexture(false) };
    // Separate constructions: rigid overhanging boards and a rounded case back;
    // flush, thin paper wrapper and square adhesive spine for the paperback.
    box('closed', 'front', 0, 0.19, 0, 3.45, 0.065, 4.8, cloth, 1, 'hardback');
    box('closed', 'back', 0, -0.19, 0, 3.45, 0.065, 4.8, cloth, 1, 'hardback');
    const hardSpine = make('closed', 'spine', spine, cloth, 1, blank, 'hardback');
    hardSpine.position.x = -1.7;
    box('closed', 'front', 0, 0.158, 0, 3.27, 0.016, 4.57, soft, 0, 'paperback');
    box('closed', 'back', 0, -0.158, 0, 3.27, 0.016, 4.57, soft, 0, 'paperback');
    box('closed', 'spine', -1.64, 0, 0, 0.02, 0.332, 4.57, soft, 0, 'paperback');
    box('closed', 'block', 0.025, 0, 0, 3.22, 0.3, 4.53, edge, 2);
    const coverLabel = make('closed', 'front', flatGeometry, cloth, 0, covers.hardback);
    coverLabel.rotation.x = -Math.PI / 2;
    const joint = box('closed', 'joint', -1.58, 0.226, 0, 0.02, 0.004, 4.73, [0.13, 0.18, 0.17]);
    const openBlocks: Mesh[] = [];
    for (const side of [-1, 1]) {
        box('open', 'boards', side * 1.69, -0.254, 0, 3.4, 0.065, 4.8, cloth, 1, 'hardback');
        box('open', 'endpapers', side * 1.67, -0.211, 0, 3.32, 0.015, 4.66, paper, 0, 'hardback');
        const flexible = sectionSurface(
            gl,
            Array.from({ length: 33 }, (_, i) => [
                ((side * i) / 32) * 3.24,
                -0.221 - 0.035 * Math.sin((i / 32) * Math.PI),
            ])
        );
        allGeometries.push(flexible);
        make('open', side < 0 ? 'front' : 'back', flexible, soft, 0, blank, 'paperback');
        openBlocks.push(box('open', 'block', side * 1.62, 0, 0, 3.2, 0.15, 4.55, edge, 2));
    }
    const openLeft = make('open', 'leaf', leftSheet, paper, 0, pageTextures[0]);
    const openRight = make('open', 'leaf', rightSheet, paper, 0, pageTextures[1]);
    const flipping = make('open', 'leaf', rightSheet, paper, 0, pageTextures[2]);
    flipping.program.uniforms.uBackTexture.value = pageTextures[3];
    flipping.program.uniforms.uTwoSided.value = 1;
    box('open', 'spine', 0, -0.26, 0, 0.12, 0.08, 4.8, cloth, 1, 'hardback');
    box('open', 'glue', 0, -0.19, 0, 0.08, 0.1, 4.55, [0.68, 0.52, 0.26], 0, 'paperback');
    for (const y of [2.25, -1.04])
        box('exploded', 'boards', 0, y, 0, 3.45, 0.065, 4.8, cloth, 1, 'hardback');
    box('exploded', 'block', 0, -0.34, 0, 3.25, 0.3, 4.55, edge, 2, 'hardback');
    // Pasted leaf and flyleaf are one continuous folded sheet, not two loose plates.
    const endShape = sectionSurface(gl, foldedSection(0.015, 0.1));
    allGeometries.push(endShape);
    for (const y of [1.46, -0.85]) {
        const end = make('exploded', 'endpapers', endShape, paper, 0, blank, 'hardback');
        end.position.set(-1.6, y, 0);
    }
    const hardCase = make('exploded', 'spine', spine, cloth, 1, blank, 'hardback');
    hardCase.position.set(-2, 0.25, 0);
    for (let i = 0; i < 4; i++) {
        const shape = sectionSurface(gl, foldedSection(0.022 + i * 0.018, 0.1 + i * 0.04));
        allGeometries.push(shape);
        const folded = make('exploded', 'gathering', shape, paper, 0, blank, 'hardback');
        folded.position.set(-1.55, 0.46, 0);
    }
    const threadShape = sewingTube(gl);
    allGeometries.push(threadShape);
    const thread = make(
        'exploded',
        'sewing',
        threadShape,
        [0.53, 0.19, 0.12],
        0,
        blank,
        'hardback'
    );
    thread.position.set(-1.55, 0.46, 0);
    // A paperback cover is one printed sheet opened flat at its two score lines.
    const wrapper = sectionSurface(gl, [
        [-3.4, -0.63],
        [-2, -0.78],
        [-0.17, -0.8],
        [0.17, -0.8],
        [2, -0.78],
        [3.4, -0.63],
    ]);
    allGeometries.push(wrapper);
    make('exploded', 'front', wrapper, soft, 0, blank, 'paperback');
    box('exploded', 'spine', 0, -0.792, 0, 0.34, 0.016, 4.55, soft, 0, 'paperback');
    box('exploded', 'block', 1.7, 0.18, 0, 3.2, 0.3, 4.55, edge, 2, 'paperback');
    box('exploded', 'glue', -0.06, 0.18, 0, 0.035, 0.3, 4.55, [0.68, 0.52, 0.26], 0, 'paperback');
    const shadow = make(scene, 'block', flatGeometry, [0, 0, 0], 3);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -1.1;
    shadow.scale.set(9, 7, 1);
    let state = { ...INITIAL_BOOK },
        lastSpread = -1,
        frame = 0,
        disposed = false,
        flipStarted = 0,
        flipDirection = 1;
    const motion = motionPreference;
    let width = 1,
        height = 1;
    function render(now: number) {
        frame = 0;
        if (disposed) return;
        const distance = bookDistance(state.view, state.zoom, width / height);
        const projection = bookProjection(
            state.yaw,
            state.pitch,
            distance,
            width / height,
            state.view === 'exploded' ? 0.55 : 0
        );
        for (const { mesh, part, only } of objects) {
            if (mesh === shadow) continue;
            mesh.visible = !only || only === state.binding;
            mesh.program.uniforms.uSelected.value =
                part === state.part ||
                (['edge', 'finish', 'head', 'tail'].includes(state.part) && part === 'block') ||
                (state.part === 'overhang' && part === 'front') ||
                (part === 'boards' &&
                    ((state.part === 'front' && mesh.position.y > 0) ||
                        (state.part === 'back' && mesh.position.y < 0)))
                    ? 1
                    : 0;
            mesh.program.uniforms.uRegion.value =
                state.part === 'head'
                    ? 1
                    : state.part === 'tail'
                      ? 2
                      : state.part === 'overhang'
                        ? 3
                        : 0;
            mesh.program.uniforms.uSprinkled.value = state.finish === 'sprinkled' ? 1 : 0;
        }
        const hard = state.binding === 'hardback';
        coverLabel.position.y = hard ? 0.224 : 0.167;
        coverLabel.scale.set(hard ? 3.4 : 3.24, hard ? 4.75 : 4.54, 1);
        coverLabel.program.uniforms.uTexture.value = covers[state.binding];
        joint.position.y = hard ? 0.226 : 0.167;
        joint.scale.z = hard ? 4.73 : 4.54;
        const fraction = BOOK_SPREADS[state.spread].folios[0] / 128;
        const masses = [0.3 * fraction, 0.3 * (1 - fraction)];
        openBlocks.forEach((block, i) => {
            block.scale.y = Math.max(0.001, masses[i]);
            block.position.y = -0.195 + masses[i] / 2;
            block.visible = masses[i] > 0.001;
        });
        [openLeft, openRight].forEach((leaf, i) => {
            leaf.position.y = -0.185 + masses[i];
            leaf.program.uniforms.uFold.value = Math.max(...masses) - masses[i];
        });
        openLeft.visible = hard || fraction > 0;
        const turning = flipStarted > 0 && state.view === 'open' && !motion.matches;
        const progress = turning ? Math.min(1, (now - flipStarted) / 900) : 1;
        flipping.visible = turning && progress < 1;
        canvas.setAttribute('aria-busy', String(flipping.visible));
        canvas.dataset.motion = motion.matches ? 'reduced' : 'full';
        flipping.rotation.z = Math.PI * (flipDirection > 0 ? progress : 1 - progress);
        flipping.program.uniforms.uCurl.value = Math.sin(progress * Math.PI) * 0.6;
        flipping.position.y = -0.18 + Math.max(...masses) + Math.sin(progress * Math.PI) * 0.12;
        if (progress === 1 && flipStarted > 0) finishTurn();
        renderer.setDepthMask(true);
        renderer.setViewport(gl.canvas.width, gl.canvas.height);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        for (const { mesh } of [
            { mesh: shadow },
            ...objects.filter(item => item.mesh !== shadow),
        ]) {
            if (!mesh.visible || (mesh.group !== 'scene' && mesh.group !== state.view)) continue;
            mesh.program.uniforms.modelMatrix.value = bookTransform(
                mesh.position,
                mesh.scale,
                mesh.rotation
            );
            mesh.program.uniforms.viewProjection.value = projection;
            mesh.program.uniforms.uScale.value = mesh.scale;
            mesh.program.use();
            mesh.geometry.draw({ mode: gl.TRIANGLES, program: mesh.program });
        }
        const anchors: Record<BookPartId, number[]> = {
            front: [0.8, 0.24, 1.6],
            back: [0.8, -0.24, 1.6],
            spine: [-1.82, 0, 0],
            joint: [-1.57, 0.23, 1.5],
            head: [0.6, 0, -2.27],
            tail: [0.6, 0, 2.27],
            edge: [1.65, 0, 1],
            overhang: [1.7, 0.22, 1.4],
            boards: [1, 2.3, 1.5],
            leaf: [1.7, openRight.position.y + 0.02, 1.5],
            gathering: [1.3, 0.96, 1.8],
            block: hard ? [1.5, -0.34, 1.7] : [3.2, 0.18, 1.7],
            endpapers: [1.1, 1.7, 1.7],
            sewing: [-1.68, 0.46, 1.6],
            glue: [-0.08, 0.18, 1.65],
            finish: [1.65, 0, 1.4],
        };
        const [ax, ay, az] = anchors[state.part],
            point = projectBookPoint(projection, ax, ay, az);
        onMarkers([
            {
                id: state.part,
                x: (point[0] * 0.5 + 0.5) * width,
                y: (-0.5 * point[1] + 0.5) * height,
                visible: point[2] < 1 && Math.abs(point[0]) < 0.92 && Math.abs(point[1]) < 0.88,
            },
        ]);
        if (turning && progress < 1) schedule();
        else flipStarted = 0;
    }
    function schedule() {
        if (!frame && !disposed) frame = requestAnimationFrame(render);
    }
    function paint(slot: number, page: BookPage) {
        drawPage(pageCanvases[slot], page, family);
        pageTextures[slot].needsUpdate = true;
    }
    function finishTurn() {
        bookPages(state.spread, copy, state.binding).forEach((page, i) => paint(i, page));
        flipStarted = 0;
    }
    function update(next: BookState) {
        if (disposed) return;
        if (next.spread !== lastSpread || next.binding !== state.binding) {
            if (flipStarted) finishTurn();
            const oldPages = bookPages(state.spread, copy, state.binding),
                newPages = bookPages(next.spread, copy, next.binding);
            const animate =
                lastSpread >= 0 &&
                next.spread !== lastSpread &&
                next.binding === state.binding &&
                next.view === 'open' &&
                !motion.matches;
            if (animate) {
                flipDirection = next.spread > lastSpread ? 1 : -1;
                paint(2, flipDirection > 0 ? oldPages[1] : newPages[1]);
                paint(3, flipDirection > 0 ? newPages[0] : oldPages[0]);
                paint(flipDirection > 0 ? 1 : 0, newPages[flipDirection > 0 ? 1 : 0]);
                flipStarted = performance.now();
            } else newPages.forEach((page, i) => paint(i, page));
            lastSpread = next.spread;
        }
        if (next.view !== 'open' && flipStarted) finishTurn();
        state = next;
        schedule();
    }
    function resize() {
        if (disposed) return;
        const bounds = (canvas.parentElement ?? canvas).getBoundingClientRect();
        width = Math.max(1, bounds.width);
        height = Math.max(1, bounds.height);
        renderer.setSize(width, height);
        schedule();
    }
    function lost(event: Event) {
        event.preventDefault();
        onFailure();
    }
    function motionChanged() {
        finishTurn();
        schedule();
    }
    canvas.addEventListener('webglcontextlost', lost);
    motion.addEventListener('change', motionChanged);
    resize();
    update(state);
    return {
        update,
        resize,
        dispose() {
            if (disposed) return;
            disposed = true;
            cancelAnimationFrame(frame);
            canvas.removeEventListener('webglcontextlost', lost);
            motion.removeEventListener('change', motionChanged);
            for (const shape of allGeometries) shape.remove();
            for (const program of programs) program.remove();
            for (const texture of textures) gl.deleteTexture(texture.texture);
        },
    };
}
