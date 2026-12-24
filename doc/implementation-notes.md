# Related Rates — Implementation Notes

How the four screens share one model and lesson view, preserve geometric constraints during
playback, and gate derivations behind a trend prediction. Equations, ranges and defaults are in
[model.md](./model.md).

## Architecture

One shared model (`src/common/model/RelatedRatesModel.ts`) and view
(`src/common/RelatedRatesView.ts`) branch on `model.kind`; each screen folder (`src/rule-lab/`,
`src/conical-tank/`, `src/sliding-ladder/`, `src/oil-slick/`) holds thin `*Screen.ts`,
`*Model.ts`, `*ScreenView.ts` and `*KeyboardHelpContent.ts` wrappers.

| File | Responsibility |
|---|---|
| `src/common/model/RelatedRatesModel.ts` | Per-scene `settings`, `dependent`, `linkedRate`, `trend`, geometry-preserving `advance`, derivation step counter (`revealed`), `explored` gate, `Prediction` and `TimeModel` |
| `src/common/model/Prediction.ts` | Shared commitment/verdict helper judged at commit time and re-armed on listed Properties |
| `src/common/RelatedRatesView.ts` | 4-step `derivation()` strings, scene drawings (`drawRule`, `drawTank`, `drawLadder`, `drawOil`), mini `|rate|` graph (`drawRateGraph`), velocity arrows and `PlotHandle` wiring |
| `src/common/LessonView.ts`, `GatedNode.ts` | Shared Calculus I lesson scaffold and evidence gate (kept aligned with Limit Explorer, Mean Value Theorem, Riemann Sum Builder and Slope Fields) |
| `src/RelatedRatesConstants.ts` | Scene geometry (`TANK_PICTURE`, `LADDER_PICTURE`, `OIL_PICTURE`, `MINI_GRAPH`), `ARROW_SECONDS`, `MAX_ARROW`, `MIN_ARROW`, `ARROW_INSET`, `DERIVATION_SPACING`, `KEYBOARD_SIZE_STEP = 0.04` and physical dimensions (`ladderLength = 5`, `tankHeight = 6`) |

## Key design decisions

- **Geometry-preserving `advance()` rather than Euler stepping.** Stepping `h` or `r` with
  `dh/dt · Δt` would let accumulated volume or area drift off `V = πh³/12` or `A = πr²`. Instead,
  `advance()` updates the driven extensive quantity (`V`, `A`, `u` or `x`) linearly, inverts the
  constraint for the new measurement, clamps to the domain boundary, and passes the exact arrival
  time `result.elapsed` to `timer.advance(...)` before stopping playback.
- **Judged-at-commit prediction (`Prediction` + `advancing` guard).** `trend()` evaluates a
  centered finite difference of `|linkedRate|` at the moment the student clicks `larger` / `same` /
  `smaller`, so playing the animation into a boundary does not flip a verdict retroactively. An
  `advancing` flag inside `stepOnce()` keeps the verdict during playback while clearing it on
  manual slider/handle edits; meanwhile `model.explored` keeps `GatedNode` (the `|rate|` mini-graph
  and **Next step** derivation) open until the relation changes or Reset All runs.
- **`predictFirst` can open the gate up front.** `model.evidenceShownProperty` is `explored`, or-ed
  with the inverse of the predict-first preference when the screen passes the preferences model in.
  The graph gate, **Next step** and `revealStep()` all read it. Turning the preference back on
  closes an unexplored gate live and hides the derivation lines, whose last line answers the
  prediction.

## Query parameters and preferences

Declared in `src/preferences/relatedRatesQueryParameters.ts`; the live copy is a Property on
`RelatedRatesPreferencesModel`, with its control in Preferences → Simulation. `main.ts` passes the
one preferences model to all four screens, which hand it to their models.

| Parameter | Type | Default | Effect |
|---|---|---|---|
| `predictFirst` | boolean | `true` | The `\|rate\|` graph and **Next step** wait for a trend prediction. `?predictFirst=false` opens them from the start for a lecture demo or a worked-example review; the prediction buttons still give feedback. Live. |
- **`LessonView.ts`, `Prediction.ts` and `GatedNode.ts` are shared across the math sims.** Keep
  copies identical apart from the sim-prefix Color/String imports and propagate fixes across all
  sims that carry them.

## Accessibility

- `RelatedRatesScreenSummaryContent` (wired through `LessonView`) announces the active relation,
  current measurement, both rates, revealed derivation lines and prediction verdict; `GatedNode`
  withholds gated evidence from both screen and PDOM until the first prediction is made.
- Play-area `PlotHandle` nodes (curve point on Rule Lab; water surface on Conical Tank; ladder
  foot and top on Sliding Ladder; rim on Oil Slick) pause playback on drag start and support arrow/
  WASD keys (`KEYBOARD_SIZE_STEP = 0.04`, `shiftDragDelta: 0.25`), documented by
  `HandleKeyboardHelpSection` on each screen's `*KeyboardHelpContent`.
  The value label shows on keyboard focus too, and the new measurement and linked rate are
  announced once the keys settle.

## Testing

- `tests/rates.test.ts` — checks every relation's analytical `linkedRate` against finite
  differences, `trend()` classifications, exact `advance()` conservation and boundary arrival
  times, `explored` / prediction clearing vs playback persistence, and the gate with `predictFirst`
  off and switched back on.
- `tests/display.test.ts` — zero never formatted as "-0", and the common velocity-arrow factor.
- `tests/prediction.test.ts` — shared `Prediction` commit, snapshot grading, re-arming and listener
  disposal.
- `tests/TimeModel.test.ts` and `tests/memory-leak.test.ts` — clock unit tests and WeakRef/GC
  disposal across `RelatedRatesModel`, `TimeModel` and all four screen models, plus no listener
  growth on the long-lived `predictFirstProperty`.
- `tests/browser/keyboard-drag.spec.ts` (`npm run test:browser`) — Playwright checks on keyboard
  picture handles and live screen-summary announcements for predictions and derivations.
