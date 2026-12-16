# Implementation notes — Related Rates

Developer-facing architecture notes for `related-rates`.

## Architecture

One shared model (`src/common/model/RelatedRatesModel.ts`) and shared view
(`src/common/RelatedRatesView.ts`) branch on `model.scene` / `model.kind`. The four screen
directories are thin wrappers that instantiate the scene-specific model, view, and
keyboard-help content:

- `src/rule-lab/` — `RuleLabScreen.ts`, `model/RuleLabModel.ts`, `view/RuleLabScreenView.ts`, `view/RuleLabKeyboardHelpContent.ts`
- `src/conical-tank/` — `ConicalTankScreen.ts`, `model/ConicalTankModel.ts`, `view/ConicalTankScreenView.ts`, `view/ConicalTankKeyboardHelpContent.ts`
- `src/sliding-ladder/` — `SlidingLadderScreen.ts`, `model/SlidingLadderModel.ts`, `view/SlidingLadderScreenView.ts`, `view/SlidingLadderKeyboardHelpContent.ts`
- `src/oil-slick/` — `OilSlickScreen.ts`, `model/OilSlickModel.ts`, `view/OilSlickScreenView.ts`, `view/OilSlickKeyboardHelpContent.ts`

### Shared modules (`src/common/`)

| File | Responsibility |
|---|---|
| `src/common/model/RelatedRatesModel.ts` | `settings`, `dependent`, `linkedRate`, `trend`, `advance`, prediction/verdict state (`prediction`, `answer`), `revealed` derivation step counter, and `TimeModel` composition |
| `src/common/RelatedRatesView.ts` | Per-relation symbols and 4-step `derivation()`, play-area drawings (`drawRule`, `drawTank`, `drawLadder`, `drawOil`), mini rate graph (`drawRateGraph`), velocity arrows, and draggable handles |
| `src/common/LessonView.ts` | Canonical Calculus lesson scaffold shared file-for-file with Limit Explorer, Mean Value Theorem, Riemann Sum Builder, and Slope Fields (sim-prefix imports only). Owns layout, `Plot` / `PlotHandle`, control factories, summary wiring, and `pdomOrder` |
| `src/common/RelatedRatesScreenSummaryContent.ts` | Shared `ScreenSummaryContent` subclass used by `LessonView` for all four screens |
| `src/common/HandleKeyboardHelpSection.ts` | Reusable keyboard-help section for horizontal and/or vertical handle movement and Shift fine steps |
| `src/common/TimeModel.ts` | Composable play/pause clock; `stepOnce` calls `timer.advance(result.elapsed)` for exact boundary timing |
| `src/common/RelatedRatesPanel.ts`, `RelatedRatesButtonOptions.ts`, `RelatedRatesScreenIcons.ts` | Themed panels, flat button/combo-box options, and home/navbar screen icons |

### Core files and preferences

- Bootstrap chain: `src/main.ts` imports `./brand.js` first (`main → brand → splash → assert → init`), registers all four screens, and wires Preferences (Visual: Projector Mode and Interactive Highlights; Simulation: `RelatedRatesPreferencesNode`; Language: dynamic locale).
- Constants and theme: named layout pixels, picture geometry (`TANK_PICTURE`, `LADDER_PICTURE`, `OIL_PICTURE`, `MINI_GRAPH`), `ARROW_SECONDS`, `MAX_ARROW`, `KEYBOARD_SIZE_STEP`, and model dimensions (`ladderLength`, `tankHeight`) live in `src/RelatedRatesConstants.ts`. Profile colors live in `src/RelatedRatesColors.ts`; namespace registration in `src/RelatedRatesNamespace.ts`; localized strings in `src/i18n/` (`strings_en.json`, `strings_es.json`, `strings_fr.json`) via `src/i18n/StringManager.ts`.
- Preferences shell: `src/preferences/RelatedRatesPreferencesModel.ts`, `src/preferences/RelatedRatesPreferencesNode.ts`, and `src/preferences/relatedRatesQueryParameters.ts` provide the standard preferences/query-parameter plumbing (currently empty until sim-specific preferences are added).

## Interactive handles and state synchronization

- `RelatedRatesView.addHandles` creates play-area `PlotHandle` nodes (curve point on Rule Lab; water surface on Conical Tank; ladder foot and ladder top on Sliding Ladder; circular edge on Oil Slick) that drive the same `model.sizeProperty` as the slider and pause playback on drag start.
- Each handle displays the live measurement readout beside the handle while being dragged.
- An internal `advancing` guard in `RelatedRatesModel.stepOnce` distinguishes time-step updates from manual slider/handle edits so predictions persist during playback but clear immediately when the student manually changes size, rate, or relation.

## Accessibility

- **Screen summaries:** `LessonView` instantiates `RelatedRatesScreenSummaryContent` with per-screen `playArea`, `controlArea`, and `interactionHint` strings from `StringManager`, plus a live `currentDetailsContent` `DerivedProperty` announcing the active relation, measurements, both rates, revealed derivation lines, and prediction feedback.
- **PDOM traversal:** `LessonView.finish` wraps `[this.plot, controls, notes, resetButton]` in a child `Node` with `pdomOrder` (never setting `pdomOrder` on `ScreenView`).
- **Keyboard drag and help:** Every handle registers a `KeyboardDragListener` (`KEYBOARD_SIZE_STEP = 0.04` model units per press, `shiftDragDelta: 0.25` for fine steps). Each screen's `*KeyboardHelpContent` combines `BasicActionsKeyboardHelpSection`, `SliderControlsKeyboardHelpSection`, `HandleKeyboardHelpSection` (matching that screen's handle axes), and `ComboBoxKeyboardHelpSection` on Rule Lab.

## Disposal

- `RelatedRatesModel.dispose()` disposes `timer` and all owned `Property` / `NumberProperty` instances.
- `PlotHandle` inside `src/common/LessonView.ts` is file-private (documented under Compliance carve-outs in `AGENTS.md`).

## Testing and tooling

Requires Node `>=26` (enforced by `engines` / `devEngines` in `package.json`), TypeScript 7, Biome, Knip, and dependency-cruiser.

- `tests/rates.test.ts` — checks every relation's derivative against a numerical slope, `trend()` classifications, geometry-preserving `advance()` and boundary timing, and prediction clearing/persistence.
- `tests/TimeModel.test.ts` — `TimeModel` play/pause/advance/reset coverage.
- `tests/memory-leak.test.ts` — `describeDisposalLeaks` for `RelatedRatesModel`, `TimeModel`, and all four screen models, plus verification that each screen model disposes its composed `timer`.
- `tests/browser/keyboard-drag.spec.ts` — Playwright tests for keyboard handle dragging and prediction/derivation announcements in the screen summary.
- `tests/soak/headless.soak.ts` and `tests/soak/browser.spec.ts` — headless and browser memory-soak suites.
- `tests/fuzz/fuzz.spec.ts` — Playwright pointer and keyboard fuzz smoke test.
- `tests/architecture.node-test.ts` and `tests/biome-plugins.node-test.ts` — architecture and lint-plugin self-tests.
