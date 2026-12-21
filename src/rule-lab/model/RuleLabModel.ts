import { RelatedRatesModel } from "../../common/model/RelatedRatesModel.js";
import type { RelatedRatesPreferencesModel } from "../../preferences/RelatedRatesPreferencesModel.js";

export class RuleLabModel extends RelatedRatesModel {
  public constructor(preferences?: RelatedRatesPreferencesModel) {
    super("rule-lab", preferences);
  }
}
