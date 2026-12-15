import {
  BasicActionsKeyboardHelpSection,
  ComboBoxKeyboardHelpSection,
  SliderControlsKeyboardHelpSection,
  TwoColumnKeyboardHelpContent,
} from "scenerystack/scenery-phet";
import { HandleKeyboardHelpSection } from "../../common/HandleKeyboardHelpSection.js";

export class RuleLabKeyboardHelpContent extends TwoColumnKeyboardHelpContent {
  public constructor() {
    super(
      // The relation is chosen from a combo box.
      [new ComboBoxKeyboardHelpSection(), new BasicActionsKeyboardHelpSection()],
      [new SliderControlsKeyboardHelpSection(), new HandleKeyboardHelpSection(["horizontal"])],
    );
  }
}
