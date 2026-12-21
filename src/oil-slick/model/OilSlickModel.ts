import { RelatedRatesModel } from "../../common/model/RelatedRatesModel.js";
import type { RelatedRatesPreferencesModel } from "../../preferences/RelatedRatesPreferencesModel.js";

export class OilSlickModel extends RelatedRatesModel {
  public constructor(preferences?: RelatedRatesPreferencesModel) {
    super("oil-slick", preferences);
  }
}
