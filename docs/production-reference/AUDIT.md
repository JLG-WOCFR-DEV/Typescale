# Current production-pipeline audit

Audit date: 2026-09-19. Scope: `fonte-exports`, `ufo`, `compile-font`,
`fonte-construction`, `variable-masters`, `charset-fr` and `scripts/make_font.py`.

## What the current application can prove

- The authored parametric construction produces interpolation-compatible `n` and `o` outlines.
- The project adds `.notdef` and space when exporting a UFO.
- The current UFO exporter writes UFO 3 glyph contours, advances, basic metrics, family/style names,
  weight class and version 0.1.
- With two masters, it writes a `wght` designspace from 400 to 700 with Regular and Bold instances.
- The browser compiler creates a loadable OpenType binary for quick proofing.

This reference exercises those exact TypeScript modules in
`scripts/production-reference-export.test.ts`; it does not copy their logic into Python.

## Gaps found before the native build

1. **Repertoire.** `charset-fr.ts` describes 112 characters across lowercase, uppercase, 32
   precomposed French characters, 18 punctuation/space characters and ten figures. It does not
   create them. The authored construction provides two letters only. The list also needs an
   editorial review for required spaces, quotes, symbols and decomposed-mark behavior.
2. **Accents and layout.** Exported UFOs contain no anchors, components, groups, kerning pairs or
   `features.fea`. There is no basis yet for `kern`, `liga`, `mark` or `mkmk`.
3. **Naming and styles.** The UFO has basic family/style fields, weight class and a 0.1 source
   version. It lacks an explicit style-map family/style policy, vendor identity, license strings,
   production version policy and reviewed STAT axis values.
4. **Metrics.** The source has ascender, descender, x-height and cap height, but no explicit hhea,
   OS/2 typo/win or line-gap policy. The resulting current build proves that fontmake fills values;
   it does not prove they are the intended values.
5. **Glyph naming/order.** The pedagogical exporter uses literal characters as glyph names before
   compilation and does not emit a public glyph order. This small Latin proof compiles, but it is
   not a reviewed naming policy for a larger font.
6. **Build products.** The downloaded `make_font.py` chooses the designspace when present and then
   builds a variable font only. It does not build both static styles, WOFF2, a specimen, inspection
   records or QA reports.
7. **Browser binary naming.** The audit found that the `opentype.js` result begins with `OTTO` and
   contains `CFF `. The browser compiler API and download were consequently renamed to OpenType,
   `.otf` and `font/otf`; the preserved artifact verifies that the name now matches the payload. A
   TrueType `glyf` writer would still be required if `.ttf` becomes a product requirement.
8. **Delivery evidence.** No install test, platform matrix, licensing decision, retained QA
   exceptions or version-named Fontra tutorial existed in the exported package.

## Results of this bounded reference

The actual app export compiled with fontmake 3.12.1 into Regular/Bold TrueType fonts and a variable
TrueType font. fontTools 4.64.0 read all six TTF/WOFF2 files with strict checksum checking. All 24
local assertions for expected cmap entries, core tables, TrueType flavor and non-clipping win bounds
passed. A second complete build with `SOURCE_DATE_EPOCH=0` produced the same inspection report and
SHA-256 hashes.

FontBakery 1.1.0 universal checks did not pass, as expected for a discovery source. The retained
report records missing uppercase counterparts and NBSP, absent TrueType smart-dropout instructions,
vertical-metric conflicts, and missing STAT axis-value records. FontBakery also raises one internal
error while its family/style length check traverses the empty STAT axis-value array. These are
evidence for the next source/export work, not approved exceptions for a release.

The HTML specimen loads the generated WOFF2 files locally and limits proof text to the actual
repertoire. A Portly-managed HTTP session in Google Chrome reached `document.fonts.status = loaded`;
explicit checks succeeded for Regular 400, Bold 700 and the variable face at 550. The browser
version was not exposed by that inspection session. The fonts were not installed. Rendering on
macOS and Windows, clipping review, visual interpolation review, complete editorial coverage,
license selection and novice/Fontra validation remain open.
