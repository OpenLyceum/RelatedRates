import { RelatedRatesModel } from "../../common/model/RelatedRatesModel.js";
import type { RelatedRatesPreferencesModel } from "../../preferences/RelatedRatesPreferencesModel.js";

export class SlidingLadderModel extends RelatedRatesModel {
  public constructor(preferences?: RelatedRatesPreferencesModel) {
    super("sliding-ladder", preferences);
  }
}
