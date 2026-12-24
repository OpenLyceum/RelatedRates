# AGENTS.md — Related Rates

Sim-specific context for AI assistants. General SceneryStack guidance: [OpenLyceum/.github/AGENTS.md](https://github.com/OpenLyceum/.github/blob/main/AGENTS.md).

## Project

Related Rates (`related-rates`) links the rates of two quantities tied by an equation. One shared model and view (`src/common/`) branch on `model.kind`; the four screen folders are thin wrappers.

- **Rule Lab:** a combo box of relations (y = u², y = √u, y = sin u, xy = 12, x² + y² = 25). The moving point carries two velocity arrows: du/dt horizontal, dy/dt vertical.
- **Conical Tank, Sliding Ladder, Oil Slick:** a picture with draggable handles and velocity arrows, and a graph of |output rate| against the measurement at the current input rate. Arrows show the distance covered in 3 s, in the picture's own scale; when one would leave the picture, `arrowFactor()` shortens all of them by the same factor and a "not to scale" note appears. The tank is drawn to r = h/2. The ladder runs to x = 4.95 m, where dy/dt reaches about 7 dx/dt.
- **Every screen:**
  - Both rates are shown live.
  - "Next step" reveals the derivation (relation, differentiate, substitute, result) with the current values.
  - The prediction asks whether |output rate| will grow, stay the same or shrink as the measurement increases with the input rate fixed. It is judged by `trend()` when it is made, so the verdict does not drift during play.

## Key files

| File | Purpose |
|---|---|
| `src/common/model/RelatedRatesModel.ts` | `settings`, `dependent`, `linkedRate`, `trend`, `advance` (geometry-preserving time step), prediction and derivation state |
| `src/common/arrowFactor.ts` | One scale factor that keeps all of a picture's velocity arrows inside it |
| `src/common/RelatedRatesView.ts` | Symbols and `derivation()` per relation, pictures, arrows, rate graph, handles |
| `src/preferences/relatedRatesQueryParameters.ts` | Sim query parameters (`predictFirst`), the initial values of the Preferences → Simulation Properties |
| `src/common/LessonView.ts` | Canonical Calculus I scaffold, kept identical with Limit Explorer, Mean Value Theorem and Riemann Sum Builder apart from the sim prefix |
| `tests/rates.test.ts` | Each relation's derivative against a numeric slope, trends, geometry and boundary timing, prediction state |
| `tests/display.test.ts` | Number formatting and `arrowFactor` |
| `tests/browser/keyboard-drag.spec.ts` | Keyboard picture handles and their announcements; prediction and derivation in the screen description |

## Predict, then reveal

The |rate| graph and "Next step" open once the student predicts the trend (`model.explored`). They stay open while the student explores, until the relation changes. The verdict itself still clears on manual edits, as before.

The `predictFirst` query parameter (default `true`) seeds `RelatedRatesPreferencesModel.predictFirstProperty`, a Preferences → Simulation checkbox. The view and `revealStep()` gate on `model.evidenceShownProperty` (`explored`, or always open when the preference is off), not on `explored` directly. Every screen takes the preferences model as its first argument and passes it to its model.

`src/common/model/Prediction.ts` (the commitment and its verdict, judged when made; listed properties re-arm it) and `src/common/GatedNode.ts` (hides the evidence, on screen and in the PDOM, behind a dashed placeholder of the same size) are shared by the math sims. Two commits in a row can share a verdict, so feedback text depends on `answeredAsProperty` and announcements listen to `committedEmitter`, not to the verdict. Keep the copies identical apart from the Colors import, and copy a fix to every sim that has them.

## Compliance carve-outs

None. This sim follows the template, the compliance audit and the skill probes without approved deviations.

## Testing

`tests/rates.test.ts` covers derivatives, trends, geometry-preserving `advance()` and prediction gating; `tests/prediction.test.ts` covers `Prediction`; `tests/browser/keyboard-drag.spec.ts` covers keyboard handles and live descriptions; `tests/memory-leak.test.ts` covers disposal. Details in [`doc/implementation-notes.md`](doc/implementation-notes.md).

## Accessibility

Follow [Baton/ACCESSIBILITY.md](https://github.com/OpenLyceum/Baton/blob/main/ACCESSIBILITY.md): PDOM names, per-screen `*ScreenSummaryContent`, and keyboard-help content. Document any intentional deviations under Compliance carve-outs.
