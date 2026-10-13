## verdict

1. **Mobile framing — partial.** `fr-mobile-open.jpg` and `resize-open-390.jpg` now show the complete default open book. `resize.json` corroborates canvas/host width equality through 1265→320→390→667→1265, and `BookCanvas.tsx:55` observes the responsive host. However, `resize-open-320.jpg` still clips the default book at both horizontal canvas edges: the left cover exits the scene at its left boundary and the right page exits at its right boundary. The stale-size cause is fixed; the narrower aspect still needs camera fitting at zoom 1. The original finding required both 320px and 390px confirmation.
2. **Reverse leaf face assignment — resolved.** The refreshed in-motion reverse capture shows outgoing publication text on the exposed reverse surface. `book-scene.ts:529` assigns the front to the destination right page and the back to the outgoing left page for reverse travel; forward mapping stays intact. The focused surface-content test checks those distinct contents. The motion evidence remains explicitly from the isolated fixture importing the production engine; no production OS motion preference was changed.
3. **Visible 2D sewing path — resolved.** Both `fr-2d.jpg` and `part-2d-sewing.jpg` show the numbered label clear of the complete red connection, with a leader ending beside the thread. The nested fold and definition remain visible together.

No additional regressions from this fix batch were identified in the scoped evidence. This is a verdict pass on the three recorded findings, not a new general audit.

## remaining

Fit the complete default open book inside the 320px viewport's canvas at zoom 1, while retaining deliberate user zoom. Recapture `resize-open-320.jpg` and confirm `fr-mobile-open.jpg` remains complete at 390px. Texture assignment and the 2D sewing annotation are clear.

disposition: fix
