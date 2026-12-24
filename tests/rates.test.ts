import { describe, expect, it } from "vitest";
import {
  advance,
  coneVolume,
  dependent,
  linkedRate,
  RelatedRatesModel,
  rules,
  settings,
  trend,
} from "../src/common/model/RelatedRatesModel.js";
import { RelatedRatesPreferencesModel } from "../src/preferences/RelatedRatesPreferencesModel.js";

describe("related rates", () => {
  it("differentiates both Rule Lab equations with the expected sign", () => {
    expect(linkedRate("chain", 2, 0.5)).toBe(2);
    expect(linkedRate("implicit", 3, 0.5)).toBeCloseTo(-2 / 3);
    expect(linkedRate("sliding-ladder", 3, -0.5)).toBe(0.375);
  });

  it("compares two sizes at the same input rate", () => {
    expect(linkedRate("conical-tank", 1, 1) / linkedRate("conical-tank", 2, 1)).toBe(4);
    expect(linkedRate("oil-slick", 1, 1) / linkedRate("oil-slick", 2, 1)).toBe(2);
  });

  it("preserves the geometric constraints and stops at the bound", () => {
    const tank = advance("conical-tank", 2, 1, 100);
    expect(tank.size).toBe(6);
    expect(tank.elapsed).toBeCloseTo(coneVolume(6) - coneVolume(2));
    expect(tank.stopped).toBe(true);
    const ladder = advance("sliding-ladder", 3, -1, 9);
    expect(ladder.size).toBe(0.5);
    expect(ladder.elapsed).toBe(2.5);
    expect(ladder.size ** 2 + dependent("sliding-ladder", ladder.size) ** 2).toBeCloseTo(25);
    const model = new RelatedRatesModel("conical-tank");
    model.timer.isPlayingProperty.value = true;
    model.step(1000);
    expect(model.sizeProperty.value).toBe(6);
    expect(model.timer.isPlayingProperty.value).toBe(false);
    model.dispose();
  });

  it("differentiates every Rule Lab relation correctly", () => {
    for (const rule of rules) {
      const { min, max } = settings[rule];
      for (const u of [min + 0.3, (min + max) / 2, max - 0.3]) {
        const h = 1e-6;
        const numeric = (dependent(rule, u + h) - dependent(rule, u - h)) / (2 * h);
        expect(linkedRate(rule, u, 0.7)).toBeCloseTo(numeric * 0.7, 6);
      }
    }
  });

  it("knows whether the linked rate speeds up or slows down", () => {
    expect(trend("conical-tank", 2, 1)).toBe("smaller");
    expect(trend("oil-slick", 2, 1)).toBe("smaller");
    expect(trend("sliding-ladder", 3, 0.5)).toBe("larger");
    expect(trend("chain", 2, 0.5)).toBe("larger");
    expect(trend("chain", 2, 0)).toBe("same");
    // |cos u| shrinks toward u = π/2 and grows past it.
    expect(trend("sine", 1, 0.5)).toBe("smaller");
    expect(trend("sine", 2, 0.5)).toBe("larger");
  });

  it("judges a prediction at the moment it is made and resets with the relation", () => {
    const model = new RelatedRatesModel("rule-lab");
    model.revealStep();
    expect(model.revealed.value).toBe(0);
    model.prediction.commit("smaller");
    expect(model.prediction.answeredAs).toBe("larger");
    expect(model.explored.value).toBe(true);
    model.revealStep();
    model.revealStep();
    expect(model.revealed.value).toBe(2);
    model.rule.value = "implicit";
    expect(model.prediction.choiceProperty.value).toBeNull();
    expect(model.explored.value).toBe(false);
    expect(model.revealed.value).toBe(0);
    expect(model.sizeProperty.value).toBe(settings.implicit.start);
    model.dispose();
  });

  it("clears an old prediction on manual edits while preserving it as time advances", () => {
    const model = new RelatedRatesModel("conical-tank");
    model.prediction.commit("smaller");
    model.stepOnce(0.2);
    expect(model.prediction.answeredAs).toBe("smaller");
    model.rateProperty.value = 0;
    expect(model.prediction.answeredAs).toBeNull();
    expect(model.prediction.choiceProperty.value).toBeNull();
    // Exploring after a prediction keeps the graph and derivation open.
    expect(model.explored.value).toBe(true);
    model.prediction.commit("same");
    expect(model.prediction.answeredAs).toBe("same");
    model.sizeProperty.value = 2.5;
    expect(model.prediction.answeredAs).toBeNull();
    model.dispose();
  });
  it("opens the graph and derivation without a prediction when predictFirst is off, and closes them live", () => {
    const preferences = new RelatedRatesPreferencesModel();
    preferences.predictFirstProperty.value = false;
    const model = new RelatedRatesModel("sliding-ladder", preferences);
    expect(model.explored.value).toBe(false);
    expect(model.evidenceShownProperty.value).toBe(true);
    model.revealStep();
    model.revealStep();
    expect(model.revealed.value).toBe(2);
    preferences.predictFirstProperty.value = true;
    expect(model.evidenceShownProperty.value).toBe(false);
    expect(model.revealed.value).toBe(0);
    model.revealStep();
    expect(model.revealed.value).toBe(0);
    model.prediction.commit("larger");
    expect(model.evidenceShownProperty.value).toBe(true);
    model.dispose();
    preferences.reset();
    expect(preferences.predictFirstProperty.value).toBe(true);
  });

  it("cannot advance from the end of the range that the input rate points to", () => {
    const model = new RelatedRatesModel("rule-lab");
    model.rule.value = "circle";
    expect(model.canAdvanceProperty.value).toBe(true);
    model.sizeProperty.value = settings.circle.max;
    expect(model.canAdvanceProperty.value).toBe(false);
    model.timer.isPlayingProperty.value = true;
    model.step(0.1);
    expect(model.timer.isPlayingProperty.value).toBe(false);
    expect(model.timer.timeProperty.value).toBe(0);
    expect(model.sizeProperty.value).toBe(settings.circle.max);
    // Time may pass at a zero rate, and a reversed rate moves away from the end.
    model.rateProperty.value = 0;
    expect(model.canAdvanceProperty.value).toBe(true);
    model.rateProperty.value = -0.5;
    expect(model.canAdvanceProperty.value).toBe(true);
    model.sizeProperty.value = settings.circle.min;
    expect(model.canAdvanceProperty.value).toBe(false);
    model.dispose();
  });

  it("stops offering to advance once playback arrives at the end", () => {
    const model = new RelatedRatesModel("sliding-ladder");
    model.stepOnce(100);
    expect(model.sizeProperty.value).toBe(settings["sliding-ladder"].max);
    expect(model.canAdvanceProperty.value).toBe(false);
    model.dispose();
  });

  it("resets its whole state", () => {
    const model = new RelatedRatesModel("rule-lab");
    model.rule.value = "sine";
    model.rateProperty.value = -0.25;
    model.sizeProperty.value = 4;
    model.stepOnce(0.2);
    model.prediction.commit("larger");
    model.revealStep();
    model.timer.isPlayingProperty.value = true;
    model.reset();
    expect(model.rule.value).toBe("chain");
    expect(model.sizeProperty.value).toBe(settings.chain.start);
    expect(model.rateProperty.value).toBe(settings.chain.rate);
    expect(model.timer.timeProperty.value).toBe(0);
    expect(model.timer.isPlayingProperty.value).toBe(false);
    expect(model.prediction.choiceProperty.value).toBeNull();
    expect(model.prediction.answeredAs).toBeNull();
    expect(model.prediction.verdictProperty.value).toBeNull();
    expect(model.explored.value).toBe(false);
    expect(model.revealed.value).toBe(0);
    expect(model.canAdvanceProperty.value).toBe(true);
    model.dispose();
  });
});
