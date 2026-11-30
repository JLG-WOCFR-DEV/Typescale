import type { LocaleShape } from '../../catalog-shape';
import type { bookCourseFr } from '../fr/book-course';
export const bookCourseEn = {
    title: 'The anatomy of a book',
    label: '23 · Book',
    intro: 'A book is a text, a sequence of pages and an assembled object. Move from its cover to the act of reading, observing what protects, connects and organises.',
    workshop: 'Open the book workshop',
    pageCourse: 'Reading a page',
    paragraphCourse: 'Building a paragraph',
    model: 'Explore the book',
    scope: 'Two contemporary examples: a cloth-covered hardback with sewn gatherings and endpapers, and an adhesive-bound paperback. Paperbacks can also be sewn; a hard cover does not guarantee sewing. Teaching models with illustrative proportions and movements.',
    bindings: { hardback: 'Cloth hardback', paperback: 'Adhesive paperback' },
    binding: 'Book construction',
    views: { closed: 'Closed', open: 'Open', exploded: 'Exploded view' },
    diagramViews: {
        closed: 'Schematic outside view',
        open: 'Schematic spread',
        exploded: 'Schematic exploded section',
    },
    view: 'Book view',
    finishes: {
        natural: 'Natural edges',
        sprinkled: 'Speckled paper',
        stencil: 'Garden stencil',
        panorama: 'River panorama',
    },
    fan: 'Fan the leaves',
    unfolded: 'Unfolded artwork across three edges',
    head: 'Head',
    fore: 'Fore-edge',
    tail: 'Tail',
    turnCorner: 'Drag the corner to turn the page',
    fitBook: 'Fit the book',
    finish: 'Edge finish',
    orientation: 'Book orientation',
    magnification: 'Zoom and reset',
    reset: 'Reset the view',
    flat: '2D view and text',
    three: '3D view',
    loading: 'Preparing the 3D book…',
    unavailable: 'The 3D view is unavailable. The 2D view and all explanations remain accessible.',
    canvas: 'Three-dimensional book',
    gestures: 'Drag horizontally to turn; scroll vertically to read.',
    left: 'Rotate left',
    right: 'Rotate right',
    up: 'View more from above',
    down: 'View more from below',
    zoomIn: 'Zoom in on the book',
    zoomOut: 'Zoom out from the book',
    parts: 'Parts of the book',
    locate: 'Locate this part',
    previous: 'Previous excerpt',
    next: 'Next excerpt',
    spread: 'Selected spread',
    excerpts:
        'Eight excerpts from an invented 128-page book. Jumps between them are not consecutive pages. An animation demonstrates turning one leaf, rather than every intervening page.',
    blank: 'Page intentionally blank',
    insideCover: 'Inside of the cover, unpaginated',
    flyleaf: 'Endpaper flyleaf, unpaginated',
    verso: 'Verso · left page',
    recto: 'Recto · right page',
    bookTitle: 'The garden library',
    author: 'Camille Rivage',
    publisher: 'Clairière Editions · invented book',
    prose: 'In the morning, the library opens onto the garden. Light travels along the shelves and reaches the large table. A reader puts down a notebook. She finds a sentence left the day before and slowly picks up its thread.',
    prose2: 'The book lies open in her hands. By the fold, a shadow follows the paper’s curve; at the outer edge, white space accommodates a thumb without interrupting the words. Reading advances through small crossings.',
    caption: 'Figure 1 — The garden, an original geometric construction.',
    note: '1. This scene and all references in this book are invented.',
    spreads: {
        halfTitle: {
            title: 'The half-title',
            note: 'Here the half-title carries only the title, on a recto. On the left is an endpaper flyleaf in the hardback, or the inside cover in the paperback. The half-title page is counted but its folio is not printed.',
        },
        title: {
            title: 'Title and publication details',
            note: 'The main title is on recto page 3; invented publication details occupy verso page 2. Their position varies between editions.',
        },
        contents: {
            title: 'The contents',
            note: 'Headings and page numbers provide a finding aid. A table of contents may also appear at the back of a volume.',
        },
        opening: {
            title: 'The chapter opening',
            note: 'This chapter starts on an odd-numbered page. The preceding verso is blank. This editorial choice is not a universal requirement.',
        },
        notes: {
            title: 'Body text and notes',
            note: 'Running head, folio and note each have a function. The note stays distinct without becoming too small to read.',
        },
        figure: {
            title: 'Illustration and caption',
            note: 'The image belongs to the reading sequence. Its caption identifies the subject; white space separates it from adjacent text.',
        },
        bibliography: {
            title: 'The bibliography',
            note: 'A repeated structure aids consultation. Invented entries demonstrate hanging indents and alphabetical organisation.',
        },
        index: {
            title: 'Index and colophon',
            note: 'The index locates specific subjects; the colophon records production information. Their functions differ from the contents.',
        },
    },
    contentsLines: ['Light · 9', 'Passages · 23', 'The garden · 35'],
    bibliographyLines: [
        'Rivage, Camille. Hours of paper. Invented Editions, 2025.',
        'Vallon, Noé. Reading in the garden. Imaginary Collection, 2024.',
    ],
    indexLines: ['Garden, 9, 35', 'Reading, 9, 23', 'White space, 23, 35'],
    colophon:
        'Set for this course in the active family. Demonstration book: no actual print run, printer or legal deposit.',
    chapters: [
        {
            id: 'book-outside',
            title: 'The outside of the object',
            body: 'Boards protect the volume’s faces; the spine brings its thickness together visually. The joint articulates the spine and the board. The head is the top, the tail the bottom. The fore-edge is opposite the spine. The squares are the cover’s projection beyond the text block.',
            nuance: 'The front and back covers are the outside faces. A board is a material component; its inside face is not an additional cover.',
        },
        {
            id: 'book-inside',
            title: 'The inner construction',
            body: 'A leaf has two pages, recto and verso. Folded leaves nested together form a gathering; assembled gatherings form the text block. In this hardback, sewing connects the gatherings and endpapers attach the block to the cover.',
            nuance: 'In the paperback shown here, the spine is prepared and glued to the flexible cover. Other methods combine sewing and adhesive: inspect the actual construction rather than infer everything from the cover.',
        },
        {
            id: 'book-editorial',
            title: 'Editorial organisation',
            body: 'The first pages introduce and identify the work. The main text organises chapters, illustrations and notes. The final pages offer reference tools and production information.',
            nuance: 'A folio is a printed page number; a page may be counted without displaying it. A running head helps orientation. Contents, bibliography and index answer different questions: where does a chapter start, which sources are cited, where can a subject be found?',
        },
        {
            id: 'book-reading',
            title: 'The book in use',
            body: 'In this left-to-right Latin-script book, the recto is on the right and odd-numbered; the verso is on the left and even-numbered. The spread is the visual unit a reader encounters, while the leaf is the physical unit the hand turns.',
            nuance: 'Opening depends on paper, grain direction, sewing or adhesive and spine construction. Allow for what remains visible by the fold when planning the inner margin. Other writing and binding traditions follow other directions.',
        },
    ],
    partsCopy: {
        front: [
            'Front cover',
            'The outside front face introduces the book. Cloth covers a board in the hardback; the paperback has a flexible cover.',
        ],
        back: [
            'Back cover',
            'The outside rear face may carry a synopsis and publication details; their presence is not a structural requirement.',
        ],
        spine: [
            'Spine',
            'The side where the leaves are assembled. Distinguish the text-block spine from the covering spine that protects it.',
        ],
        joint: [
            'Joint',
            'The articulation between spine and board lets the cover open without pulling the entire text block with it.',
        ],
        head: [
            'Head',
            'The upper part of the volume, including its head edge. It is opposite the tail.',
        ],
        tail: [
            'Tail',
            'The bottom of the volume. A page’s foot is a layout concept; the tail is a physical orientation.',
        ],
        edge: [
            'Edges',
            'Leaf edges visible when the book is closed: head, tail and fore-edge. They may remain natural or receive a finish.',
        ],
        overhang: [
            'Squares',
            'The boards’ projection beyond the leaves helps protect their edges. Its extent varies with the construction.',
        ],
        boards: [
            'Rigid boards',
            'Boards covered in cloth in this example. The exploded view separates the cover to show their thickness.',
        ],
        leaf: [
            'Leaf and pages',
            'One piece of paper has two faces: two pages. Turning a leaf hides a recto and reveals its verso.',
        ],
        gathering: [
            'Gathering',
            'Folded leaves nested together. The exploded detail opens one gathering; not every book consists of sewn gatherings.',
        ],
        block: [
            'Text block',
            'The assembled leaves, before or independently of their cover. Fine lines along the edges represent sheets.',
        ],
        endpapers: [
            'Endpapers',
            'In this hardback, a pastedown is attached to the inside board and a flyleaf accompanies opening. They connect and protect.',
        ],
        sewing: [
            'Sewing',
            'Thread passes through the folds and connects gatherings. Visible loops simplify this route rather than reconstruct a particular historical stitch.',
        ],
        glue: [
            'Spine adhesive',
            'In this paperback, adhesive connects the prepared text-block spine to the cover. The diagram exaggerates the layer for visibility.',
        ],
        finish: [
            'Sprinkling and edge finishes',
            'Sprinkling (French jaspure or jaspages) creates spots by projecting colour onto the edges. Marbling transfers floating patterns; gilding applies metal leaf. Printing an image on the edges is a different process again.',
        ],
    },
    jaspageTitle: 'Sprinkled edges: jaspages',
    jaspage:
        'When a book is closed, its edges become a decorative surface. Sprinkling distributes droplets of colour across them: one or several colours, with fine or denser coverage. It differs from the veins and combed patterns of marbling, the reflection of gilding and printed images.',
    jaspageNote:
        'Choose speckled paper to inspect the droplets, the stencil to follow its two inks, or the panorama to read the landscape from head to tail. Fan the leaves and watch the image separate. These original patterns explore production techniques used in the editions below.',
    bnf: 'Vocabulary: BnF, Qu’est-ce que la reliure ?',
    tschichold: 'Editorial analysis: Jan Tschichold, Livre et typographie, Allia.',
    finishSource: 'Edges and decoration: BnF, medieval manuscript cataloguing manual.',
} satisfies LocaleShape<typeof bookCourseFr>;
