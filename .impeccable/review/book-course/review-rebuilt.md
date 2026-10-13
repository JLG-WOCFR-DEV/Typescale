disposition: fix

Inputs: no independent QUALITY BAR card or decision reference was supplied for this user-fixed code-led extension. No required capture is missing. Unread: unchanged registry/shell/history code and complete qualification logs. This is a fresh full review after the scene rebuild, performed by an independent subagent from the supplied files; the original `review.md` remains intact.

## persistence

Pass. PRODUCT.md, DESIGN.md and the surface contract persist. The documented user-fixed extension accounts for FORM having no direction-roll seed. No comp, plate or comp-diff requirement applies. The incumbent paper/ink/proof interface, Plex chrome, numbered rooms and optional workshops remain the governing world.

Evidence pass. The 48 freshly supplied matrix images cover both rooms, FR/EN, Standard/Confort/Projection, and the four requested CSS viewports; their four contact sheets were inspected. JPEG resampling still follows the previously documented gutter/export behavior. All eight closed/open/exploded/late binding captures, natural/sprinkled evidence, complete 2D view, mobile open/dialog, two full pages, 16 3D part captures, 16 corresponding 2D captures, part contact sheets and two in-motion frames exist and show their named state. The direct `fr-2d.jpg` and `part-2d-sewing.jpg` supersede the obsolete montage cell. The mobile clipping is an implementation defect visible in valid evidence, not a malformed screenshot. The parent confirms that capture uses zoom 1 and the default open half-title state.

The motion probe imports the production scene engine and overrides only the motion preference in the fixture. Its two images are valid evidence of curved in-motion geometry, with the supplied aria-busy observation; they do not establish every face's content correctness. `fr-turn.jpg` remains a settled production state. The production reduced-motion preference remains respected.

The supplied qualification completed with exit 0: formatting, lint, TypeScript, build and 443 tests across 100 files are reported passing. The inspected log tail confirms the 3,589,094-byte bundle against 3,600,000 bytes, 71 font files, and the 42,752-byte delayed scene chunk. React Doctor reports 82/100 and no changed-scope issues. These checks do not supersede visual findings or constitute a screen-reader audit.

## fidelity

| Element / promise | State | Evidence |
| --- | --- | --- |
| TYPE: Plex chrome, active-family specimens | match | Matrix captures and full pages retain the existing hierarchy. `BookSpread` and the scene texture painter receive the active family; the probe's serif font is confined to its explicitly identified test fixture. |
| GROUND: paper/ink/proof | match | The incumbent page ground and restrained correction red remain consistent. Material shading is confined to the book canvas. |
| MATERIAL: distinct hardback and paperback | adaptation | Closed captures now distinguish dark rigid overhanging boards with rounded case spine from ochre flush thin paper and a square spine. Open/exploded captures show the flexible paperback sheet and adhesive connection. Continuous geometry in `book-geometry.ts` models folded sheets and a connected sewing strand. The restrained procedural rendering is appropriate to the disclosed illustrative teaching model; it no longer substitutes identical constructions. |
| THESIS: reading first, optional practice | match | Both complete pages present self-contained explanations and examples, followed by optional workshop entry. Reported storage/capacity tests preserve the read-only path; no source changes to that contract were identified in this rebuild. |
| STORY: five page comparisons | match | Colour, rhythm, paragraph composition, white space and hierarchy remain complete with comparative specimens, specific annotations and caveats. |
| STORY: four book chapters, original excerpts and jaspages | match | Exterior, construction, editorial organisation and reading remain present. Eight excerpt types and their roles remain defined. Natural/sprinkled material is visible; FR/EN explain the difference from marbling, gilding and printing and label the simulation. |
| Hardback assembly and paperback adhesive | adaptation | Nested continuous bifolia, folded endpapers and the connected thread replace loose one-sided sheets and detached dashes. The detailed captures show the loops and separations. The copy explicitly labels sewing as a schematic route and does not claim a historical stitch reconstruction. The paperback exploded view shows a continuous unfolded wrapper, distinct adhesive and text block. |
| Spread-dependent page mass | match | Hardback and paperback half-title captures show the left flyleaf/inside cover without a thick left stack; late captures put almost all page mass on the left. `BOOK_SPREADS` drives both the 3D stacks and the 2D section. |
| FIRST VIEWPORT: course order and responsive chrome | adaptation | All 48 top captures retain title, introduction and contents order. Enlarged 320px text reasonably pushes later content below the fold. Named controls wrap and the short-landscape dialog retains its two-column arrangement. |
| FIRST VIEWPORT: mobile book framing | contradicted | `fr-mobile-open.jpg` cuts away much of the left page at default zoom. `BookCanvas.tsx` observes the canvas itself while OGL assigns its inline size; the narrower host can therefore clip a canvas left at desktop dimensions after resizing. The parent independently confirms this cause. |
| FORM: forward turn and independent leaf faces | match | Separate front/back textures exist, and the forward branch retains outgoing right/target left while exposing the target right underneath. The actual fixture capture shows the curved leaf. |
| FORM: reverse turn | contradicted | `book-scene.ts:529` paints slot 2 from old left and slot 3 from new right for reverse travel. Reverse starts at rotation π (`:451`), exposing its back/slot 3, and ends at rotation 0, exposing its front/slot 2. Thus the destination face appears first and the outgoing face appears near landing before the final repaint. This conclusion follows from the texture mapping and rotation code, not from a claim that the still frame proves the full animation. |
| Anatomy selection and 3D markers | match | Every supplied 3D part capture now has its own selected marker, including back, head, tail, joint, body, finish and glue. `parts.json` records visibility. A single marker removes the earlier collision, and the captured presets expose the named part. |
| Annotated 2D fallback | contradicted | Every selection now receives a corresponding anchor and the complete schematic is captured. However, the opaque marker centered at (112,130), radius 19, covers almost the entire small sewing curve around x87–126/y120–154. `fr-2d.jpg` and `part-2d-sewing.jpg` consequently obscure the connection the selected definition is meant to teach. |
| Full HTML, original content and truth | match | Shared `bookPages` continues to supply readable HTML outside WebGL. Full-page evidence includes the course and optional workshop. The invented book, author context and references are labeled fictional; no commercial claims were added. |
| Operational behavior and craft floor | match | Loading/failure text, 2D fallback, named controls, local keyboard scope and reduced-motion code persist. The parent reports the corresponding tests. No decorative kicker, card scaffold, gradient text, rounded chrome, chrome shadow or imitation drawing was introduced. |

## ceiling

No independent QUALITY BAR card was supplied. The rebuilt procedural construction reaches the explanatory level of the approved teaching model: the two bindings have distinct silhouettes and assembly logic, folded forms and sewing are present, page mass changes with the excerpt, and material depth stays inside the canvas. Remaining defects are bounded behavior and annotation problems; another scene rebuild or a new visual direction is unnecessary.

## material_fixes

1. **Restore complete mobile framing after host resize** (FIRST VIEWPORT/FORM): size and observe the responsive canvas host so the default open book fits its actual mobile canvas, then confirm the same reset/open state after desktop-to-390px and desktop-to-320px transitions; preserve deliberate user zoom behavior.
2. **Correct reverse leaf face assignment** (FORM): during reverse travel assign the turning leaf's back to the outgoing left page and its front to the destination right page, preserving readable orientation and the destination underneath; confirm recognizable content near the start, middle and landing in both directions, plus the settled reduced-motion state.
3. **Expose the 2D sewing path beneath its annotation** (STORY/FORM): move the numbered label off the small connection and attach it with a leader/target, so the full red thread curve and nested fold remain visible together with the definition; confirm the direct `fr-2d.jpg` and `part-2d-sewing.jpg` captures.

## keep

Preserve the reconstructed distinction between the bindings, continuous folded geometry, connected sewing, changing page mass, complete selected-part mapping, five page comparisons, four book chapters, jaspages explanation, fictional-content labels, read-only HTML access, optional workshops, FR/EN responsive chrome and the 3,600,000-byte limit without content removal.
