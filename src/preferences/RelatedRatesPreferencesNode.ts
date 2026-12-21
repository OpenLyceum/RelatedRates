/**
 * RelatedRatesPreferencesNode.ts
 *
 * Custom preferences UI shown in Preferences → Simulation. Controls are bound
 * to RelatedRatesPreferencesModel Properties (whose initial values come from
 * relatedRatesQueryParameters).
 */
import { Text, VBox } from "scenerystack/scenery";
import { PhetFont } from "scenerystack/scenery-phet";
import { Checkbox } from "scenerystack/sun";
import type { Tandem } from "scenerystack/tandem";
import { StringManager } from "../i18n/StringManager.js";
import RelatedRatesColors from "../RelatedRatesColors.js";
import RelatedRatesNamespace from "../RelatedRatesNamespace.js";
import type { RelatedRatesPreferencesModel } from "./RelatedRatesPreferencesModel.js";

export class RelatedRatesPreferencesNode extends VBox {
  public constructor(preferencesModel: RelatedRatesPreferencesModel, tandem?: Tandem) {
    const prefStrings = StringManager.getInstance().getPreferences();

    // The Preferences dialog is always white, so use the dark "light control surface"
    // colors (readable on white in both default and projector profiles), not textColorProperty
    // (which is near-white in default mode and would be invisible on the white dialog).
    const header = new Text(prefStrings.titleStringProperty, {
      font: new PhetFont({ size: 18, weight: "bold" }),
      fill: RelatedRatesColors.controlSurfaceTextColorProperty,
    });

    const predictFirstCheckbox = new Checkbox(
      preferencesModel.predictFirstProperty,
      new Text(prefStrings.predictFirstStringProperty, {
        font: new PhetFont(14),
        fill: RelatedRatesColors.controlSurfaceTextColorProperty,
        maxWidth: 500,
      }),
      {
        checkboxColor: RelatedRatesColors.controlSurfaceTextColorProperty,
        checkboxColorBackground: RelatedRatesColors.controlSurfaceColorProperty,
        spacing: 8,
        ...(tandem && { tandem: tandem.createTandem("predictFirstCheckbox") }),
      },
    );

    super({
      align: "left",
      spacing: 12,
      children: [header, predictFirstCheckbox],
    });
  }
}

RelatedRatesNamespace.register("RelatedRatesPreferencesNode", RelatedRatesPreferencesNode);
