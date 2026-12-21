import { RelatedRatesModel } from "../../common/model/RelatedRatesModel.js";
import type { RelatedRatesPreferencesModel } from "../../preferences/RelatedRatesPreferencesModel.js";

export class ConicalTankModel extends RelatedRatesModel {
  public constructor(preferences?: RelatedRatesPreferencesModel) {
    super("conical-tank", preferences);
  }
}
