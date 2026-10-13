# Production reference build report

This is a bounded pipeline proof, not a release-ready font.

- Python: `3.12.13`
- fontTools: `4.64.0`
- FontBakery exit codes: `[1, 1]` (static family, then variable font)
- FontBakery statuses found in JSON: `{'ERROR': 1, 'FAIL': 17, 'INFO': 12, 'PASS': 249, 'SKIP': 124, 'WARN': 7}`
- Local inspection checks: `24/24` passed

The full machine-readable evidence is in `inspection.json` and `fontbakery.json`; the complete FontBakery messages are retained in `fontbakery.md`.

## Exceptions and open production work

- Only `n`, `o`, space and `.notdef` exist. Missing-script and repertoire failures are expected and must not be waived for a real release.
- There are no accents, anchors, components, kerning groups/pairs, OpenType features, figures, punctuation, capitals or italics.
- FontBakery reports missing uppercase counterparts, NBSP, TrueType smart-dropout instructions and conflicting/excessive vertical metrics in the current export.
- The variable font STAT table has no axis-value records; FontBakery 1.1.0 also raises one internal ERROR while inspecting that absence.
- Style linking and vertical metrics have only been inspected from binaries; macOS and Windows installation/rendering were not tested.
- Outline interpolation is exercised by the VF, but visual review and clipping review still require a human.
- Fontra import/export and a version-named novice tutorial remain pending human validation.
