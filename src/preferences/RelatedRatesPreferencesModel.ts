/**
 * RelatedRatesPreferencesModel.ts
 *
 * Model for the simulation-specific preferences shown in Preferences →
 * Simulation. Each preference Property takes its initial value from the
 * corresponding query parameter in relatedRatesQueryParameters.
 *
 * The sim's one preference is whether the rate graph and the derivation wait
 * for the student's prediction.
 */
import { BooleanProperty } from "scenerystack/axon";
import type { Tandem } from "scenerystack/tandem";
import RelatedRatesNamespace from "../RelatedRatesNamespace.js";
import relatedRatesQueryParameters from "./relatedRatesQueryParameters.js";

export class RelatedRatesPreferencesModel {
  /** Whether gated evidence waits for the student's prediction. */
  public readonly predictFirstProperty: BooleanProperty;

  public constructor(tandem?: Tandem) {
    this.predictFirstProperty = new BooleanProperty(
      relatedRatesQueryParameters.predictFirst,
      tandem ? { tandem: tandem.createTandem("predictFirstProperty") } : undefined,
    );
  }

  public reset(): void {
    this.predictFirstProperty.reset();
  }
}

RelatedRatesNamespace.register("RelatedRatesPreferencesModel", RelatedRatesPreferencesModel);
