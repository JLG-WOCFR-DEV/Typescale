## verdict

1. **Mobile framing — resolved.** The refreshed `resize-open-320.jpg` now shows the complete default open book with space around both cover edges. `resize-open-390.jpg` and `fr-mobile-open.jpg` retain complete framing at 390px; the 667px and 1265px captures remain complete. `resize.json` records equal canvas/host widths through the live resize sequence. `bookDistance` adjusts the default camera for narrow aspect ratios while preserving the user's zoom factor, and the focused projection test covers the open-book envelope at the supplied narrow and wide aspects.

Fixes 2 and 3 remain resolved as recorded in `verdict.md`; their implementation is unchanged. No regressions from the camera-fitting change were identified in the supplied scoped captures.

## remaining

Clear. This ship verdict covers the scored fixes, not the whole surface.

disposition: ship
