import { Bounds2 } from "scenerystack/dot";
import { describe, expect, it } from "vitest";
import { arrowFactor } from "../src/common/arrowFactor.js";
import { format } from "../src/common/LessonView.js";
import { linkedRate } from "../src/common/model/RelatedRatesModel.js";

describe("format", () => {
  it("never shows a minus sign on zero", () => {
    expect(format(linkedRate("sliding-ladder", 3, 0))).toBe("0");
    expect(format(linkedRate("implicit", 3, 0))).toBe("0");
    expect(format(linkedRate("circle", 0, 0.5))).toBe("0");
    expect(format(-0.004)).toBe("0");
    expect(format(-0.006)).toBe("-0.01");
    expect(format(-1.5)).toBe("-1.5");
  });
});

describe("arrowFactor", () => {
  const area = new Bounds2(0, 0, 100, 200);

  it("leaves arrows that fit alone", () => {
    expect(arrowFactor([], area, 150)).toBe(1);
    expect(arrowFactor([{ x: 50, y: 50, dx: 50, dy: 0 }], area, 150)).toBe(1);
  });

  it("shortens every arrow by what the tightest one needs", () => {
    const right = { x: 80, y: 100, dx: 40, dy: 0 };
    const down = { x: 10, y: 100, dx: 0, dy: 400 };
    expect(arrowFactor([right], area, 150)).toBe(0.5);
    expect(arrowFactor([right, down], area, 150)).toBe(0.25);
    expect(arrowFactor([{ x: 80, y: 20, dx: 0, dy: -40 }], area, 150)).toBe(0.5);
  });

  it("caps the length", () => {
    expect(arrowFactor([{ x: 10, y: 0, dx: 0, dy: 200 }], area, 50)).toBe(0.25);
  });
});
