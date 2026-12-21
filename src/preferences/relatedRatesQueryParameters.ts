/**
 * relatedRatesQueryParameters.ts
 *
 * Sim-specific startup query parameters. This is the single place where every
 * sim-specific query parameter is declared and documented. Public-facing
 * parameters (intended for end users / sharing links) must set `public: true`.
 *
 * ── How to add a query parameter ──────────────────────────────────────────────
 * 1. Add an entry below with a `type`, `defaultValue`, and (if user-facing)
 *    `public: true`. Add `isValidValue` to bound numeric ranges.
 * 2. If it should also be user-editable at runtime, surface it as a preference
 *    in RelatedRatesPreferencesModel (initialize that Property from this query parameter).
 *
 * Usage: append e.g. `?predictFirst=false` to the sim URL.
 */
import { logGlobal } from "scenerystack/phet-core";
import { QueryStringMachine } from "scenerystack/query-string-machine";
import RelatedRatesNamespace from "../RelatedRatesNamespace.js";

const relatedRatesQueryParameters = QueryStringMachine.getAll({
  /**
   * Whether the |rate| graph and the "Next step" derivation wait until the student
   * predicts whether |output rate| grows, stays the same or shrinks. On by default:
   * the graph and the final line of the derivation answer that question. Turn it
   * off for a lecture demo or a worked-example review, where the teacher wants the
   * graph and the derivation from the start; the prediction buttons still give
   * feedback.
   */
  predictFirst: {
    type: "boolean",
    defaultValue: true,
    public: true,
  },
});

RelatedRatesNamespace.register("relatedRatesQueryParameters", relatedRatesQueryParameters);

// Log query parameters (for the console / PhET-iO).
logGlobal("phet.chipper.queryParameters");

export default relatedRatesQueryParameters;
