/**
 * arrowFactor.ts
 *
 * One scale factor for all the velocity arrows of a picture, so that each fits in the
 * picture and their lengths keep the ratio of the rates they show.
 */

import type { Bounds2 } from "scenerystack/dot";

/** An arrow from (x, y) to (x + dx, y + dy), in plot pixels. */
export type ArrowVector = { readonly x: number; readonly y: number; readonly dx: number; readonly dy: number };

/** The largest factor, up to 1, that keeps every arrow within `area` and `maxLength`. */
export function arrowFactor(arrows: readonly ArrowVector[], area: Bounds2, maxLength: number): number {
  // The share of `delta` that fits between `start` and the edge it points to.
  const share = (start: number, delta: number, min: number, max: number) =>
    delta === 0 ? 1 : Math.max(0, ((delta > 0 ? max : min) - start) / delta);
  return Math.min(
    1,
    ...arrows.flatMap(({ x, y, dx, dy }) => [
      maxLength / Math.hypot(dx, dy),
      share(x, dx, area.minX, area.maxX),
      share(y, dy, area.minY, area.maxY),
    ]),
  );
}
