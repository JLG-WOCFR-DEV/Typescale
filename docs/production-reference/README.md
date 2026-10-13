# Production reference: bounded discovery proof

This directory proves the local path from the Atelier's actual construction and export modules to
UFO/designspace, static TrueType fonts, a variable TrueType font, WOFF2 files and retained QA
reports. It is deliberately a four-glyph discovery project: `.notdef`, space, `n` and `o`.

It does not claim the French editorial repertoire from `charset-fr.ts`, production-ready accents,
macOS or Windows installation, novice usability, or a reviewed Fontra workflow. See
`qa/SUMMARY.md` and the full FontBakery report for current failures.

## Rebuild

From the repository root, using Node already installed for the application:

```sh
npm test -- scripts/production-reference-export.test.ts
/opt/homebrew/bin/python3.12 -m venv /private/tmp/typescale-production-reference-venv
/private/tmp/typescale-production-reference-venv/bin/python -m pip install \
  --disable-pip-version-check -r docs/production-reference/requirements.lock
PATH=/private/tmp/typescale-production-reference-venv/bin:/opt/homebrew/bin:/usr/bin:/bin \
  /private/tmp/typescale-production-reference-venv/bin/python \
  scripts/production-reference-build.py
```

In this repository all bounded commands are run through Portly. The commands above are the payloads
for those jobs. The exporter test is a regression guard: it imports `constructionN`,
`constructionO`, `ufoFiles`, `withCoreGlyphs` and `designspaceXml` from the application rather than
maintaining a second exporter.

Serve this directory over local HTTP to inspect the WOFF2 specimen; do not install the fonts:

```sh
python3 -m http.server --directory docs/production-reference 8040
```

Use Portly for that server when needed. Opening `specimen.html` shows only strings supported by the
reference font, so fallback cannot masquerade as repertoire coverage.

## Evidence

- `source.json`: authored construction parameters and scope.
- `Atelier-Construction-Proof-atelier.json`: portable Regular/Bold project for importing back into
  the app and opening in Épreuve.
- `source/`: UFO 3 masters and designspace written by the current app modules.
- `build/`: static Regular/Bold TTF, variable TTF and matching WOFF2 artifacts.
- `qa/inspection.json`: hashes, tables, cmap, names, metrics, bounds and explicit local checks.
- `qa/fontbakery.json` and `qa/fontbakery.md`: complete FontBakery universal-profile results.
- `qa/browser-compile-inspection.json`: evidence that the renamed browser compiler emits the
  advertised OpenType/CFF payload; `qa/browser-compile-output.otf` preserves the inspected binary.
- `qa/environment.txt`: exact installed Python dependency graph.
- `qa/web-specimen.json`: local Chrome `document.fonts` result for Regular 400, Bold 700 and the
  variable font at 550.

The primary tool references used for this proof are the
[fontmake package documentation](https://pypi.org/project/fontmake/),
[fontTools TTFont documentation](https://fonttools.readthedocs.io/en/latest/ttLib/ttFont.html),
[fontTools WOFF2 documentation](https://fonttools.readthedocs.io/en/latest/ttLib/woff2.html), and
[FontBakery 1.1.0 CLI documentation](https://fontbakery.readthedocs.io/en/stable/user/USAGE.html).

## Work required for an editorial font

The production project must separately define and draw the complete announced repertoire, including
capitals, figures, punctuation and French characters. Accented glyphs need reviewed components,
anchors and NFC/NFD behavior. Spacing, kerning groups and pairs, `kern`, `mark`, `mkmk` and any
ligatures require authored data and real-text proofs. Naming, style linking, vertical metrics,
hinting policy, STAT records, clipping, versioning and licensing require decisions and validation.
The resulting package must then be installed and exercised on macOS and Windows, and the Fontra
tutorial must be checked by a novice against an explicitly named Fontra version.
