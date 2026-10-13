# Native TrueType hinting fixture

Checked on 19 September 2026. This note documents the small native-instruction fixture added to the existing FreeType comparison corpus. It is evidence for one engine, file and raster protocol, not a general ranking of hinting systems.

## Source and licence

- Family and fixture ID: IBM Plex Sans, `ibm-plex-sans`.
- Existing local package: `@fontsource/ibm-plex-sans@5.3.0`; no archive was downloaded for this work.
- Source asset: `node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff2`.
- Source SHA-256: `3b646991d30055a93a4ecc499713d4347953a74a947ecab435ab72070cbdab0e`.
- Decompressed sfnt SHA-256: `bdd6fab160206c95b830db10e810d3239b31d97354ae012958a7c6d9df6ede21`.
- Licence: SIL Open Font License 1.1. The package licence file is retained by the dependency and its SHA-256 is `d0283623ef57e722fd0eb688a8041589670c608ab780cd3612d06ba6f153d3fd`.
- Upstream project: [IBM Plex](https://github.com/IBM/plex). Package and binary provenance remain explicit because this fixture uses Fontsource’s Latin WOFF2 build rather than claiming identity with every upstream binary.

The application commits only inspection metadata and small grayscale bitmaps. It does not duplicate the font binary.

## Instruction evidence

The decompressed font uses TrueType `glyf` outlines and contains `cvt `, `fpgm` and `prep`. The generator reads each glyph program directly with fontTools:

| Glyph | Program bytes | Program SHA-256                                                    |
| ----- | ------------: | ------------------------------------------------------------------ |
| `n`   |            29 | `16df515336a53dbe81f993fb72ea5f029626f3550875e4f7e794b5ede936ed81` |
| `o`   |            19 | `5832fda300ea7a00302378de02065e022f03c22218c0433bec84fafb82a4ccaa` |

This distinguishes native bytecode from fonts that merely contain shared TrueType instruction tables. EB Garamond and Inter remain useful negative controls: their fixture files contain `prep`, but their `n` and `o` glyph programs are empty.

## Raster evidence

FreeType 2.14.3 renders `n` and `o` at 11, 16 and 24 ppem in 8-bit grayscale. The three modes remain:

- `native`: `FT_LOAD_RENDER | FT_LOAD_NO_AUTOHINT | FT_LOAD_TARGET_NORMAL`, allowing the native TrueType instructions while preventing the auto-hinter from replacing them;
- `unhinted`: `FT_LOAD_RENDER | FT_LOAD_NO_HINTING | FT_LOAD_TARGET_NORMAL`, explicitly disabling hinting;
- `autohint`: `FT_LOAD_RENDER | FT_LOAD_FORCE_AUTOHINT | FT_LOAD_TARGET_NORMAL`.

For IBM Plex Sans, every native `n` and `o` sample differs from its unhinted counterpart at all three sizes. The committed test compares placement and bitmap bytes, so `native` is not a label applied to identical output. Examples include `n` at 16 ppem changing from an unhinted 7 × 9 bitmap with 582/64 advance to a native 7 × 8 bitmap with 576/64 advance, and `o` at 24 ppem changing from 12 × 14 with 860/64 advance to 12 × 12 with 832/64 advance.

## Overshoot observation

The source-unit bounds are recorded separately from raster output. IBM Plex Sans `n` spans y=0…528; `o` spans y=-12…528. Relative to `n`, this particular `o` has 12 units of lower overshoot and no upper overshoot. The data records signed top and bottom deltas instead of assuming that a round glyph overshoots on both sides.

These source bounds explain a design relationship; they do not prove how every rasterizer will round it at every size. The committed FreeType bitmaps provide the separate rendering evidence.

## Reproduction and limits

Run the pinned local environment through Portly:

```text
/private/tmp/typescale-hinting-venv/bin/python scripts/generate-hinting-fixtures.py --check
npm test -- src/data/hinting-fixtures.test.ts --maxWorkers=2
```

The generator records FreeType, fontTools and Python versions, the exact load flags, DPI, pixel mode, source and decompressed hashes. Results cover macOS Homebrew FreeType grayscale rendering at 72 dpi only. They do not cover Windows ClearType, DirectWrite, CoreText, subpixel modes, variable instances, color fonts or other glyphs.
